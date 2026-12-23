import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { SOCKET_URL } from '../api/config';
import { authAPI } from '../api/auth';

const AUTH_RETRY_MS = 5000;

const SocketContext = createContext(null);

/**
 * One Socket.IO connection, opened once `user` is set and closed on
 * logout (DESIGN.md §11.4). In production the socket is on the backend's
 * own domain, where the session cookie isn't sent, so every (re)connection
 * fetches a short-lived token through the REST API and hands it over - see
 * backend/sockets/index.js. socket.io-client reconnects with backoff by
 * default, except when the server refuses the handshake.
 *
 * Event names match the real backend (backend/sockets/index.js), not
 * DESIGN.md's original placeholder names - see the §11.4 decision log.
 */
export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());
  const messageListeners = useRef(new Set());
  const notificationListeners = useRef(new Set());
  const sentListeners = useRef(new Set());
  const errorListeners = useRef(new Set());

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setUnreadMessages(0);
      setUnreadNotifications(0);
      setOnlineUserIds(new Set());
      return;
    }

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      // WebSocket first; polling only for networks that block it
      transports: ['websocket', 'polling'],
      tryAllTransports: true,
      auth: (cb) => {
        authAPI
          .getSocketToken()
          .then(({ token }) => cb({ token }))
          .catch(() => cb({}));
      },
    });
    socketRef.current = socket;

    let retryTimer;
    socket.on('connect_error', () => {
      // inactive = refused by the server, which socket.io never retries
      if (!socket.active) {
        clearTimeout(retryTimer);
        retryTimer = setTimeout(() => socket.connect(), AUTH_RETRY_MS);
      }
    });

    socket.on('counts:update', (counts) => {
      if (typeof counts.unreadMessages === 'number') setUnreadMessages(counts.unreadMessages);
      if (typeof counts.unreadNotifications === 'number') {
        setUnreadNotifications(counts.unreadNotifications);
      }
    });

    socket.on('chat:message', (message) => {
      messageListeners.current.forEach((fn) => fn(message));
    });

    socket.on('notification:new', (notification) => {
      notificationListeners.current.forEach((fn) => fn(notification));
    });

    socket.on('user:online', ({ userId, isOnline }) => {
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        if (isOnline) next.add(userId);
        else next.delete(userId);
        return next;
      });
    });

    // Confirms a message this client sent was saved (with its real id/
    // timestamp), so the sender can reconcile its optimistic echo.
    socket.on('chat:sent', (message) => {
      sentListeners.current.forEach((fn) => fn(message));
    });

    // Generic socket errors (e.g. chat:send to a non-matched or blocked user).
    socket.on('error', (err) => {
      errorListeners.current.forEach((fn) => fn(err));
    });

    return () => {
      clearTimeout(retryTimer);
      socket.disconnect();
    };
  }, [user]);

  const sendMessage = useCallback((receiverId, body) => {
    socketRef.current?.emit('chat:send', { receiverId, body });
  }, []);

  const markMessagesRead = useCallback((senderId) => {
    socketRef.current?.emit('chat:read', { senderId });
  }, []);

  const markNotificationRead = useCallback((notificationId) => {
    socketRef.current?.emit('notification:read', { notificationId });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    socketRef.current?.emit('notification:readAll');
  }, []);

  const onMessage = useCallback((fn) => {
    messageListeners.current.add(fn);
    return () => messageListeners.current.delete(fn);
  }, []);

  const onNotification = useCallback((fn) => {
    notificationListeners.current.add(fn);
    return () => notificationListeners.current.delete(fn);
  }, []);

  const onSent = useCallback((fn) => {
    sentListeners.current.add(fn);
    return () => sentListeners.current.delete(fn);
  }, []);

  const onSocketError = useCallback((fn) => {
    errorListeners.current.add(fn);
    return () => errorListeners.current.delete(fn);
  }, []);

  const isUserOnline = useCallback((userId) => onlineUserIds.has(userId), [onlineUserIds]);

  const value = {
    unreadMessages,
    unreadNotifications,
    isUserOnline,
    sendMessage,
    markMessagesRead,
    markNotificationRead,
    markAllNotificationsRead,
    onMessage,
    onNotification,
    onSent,
    onSocketError,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within a SocketProvider');
  return ctx;
}
