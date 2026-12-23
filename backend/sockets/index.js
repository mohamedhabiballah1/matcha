const cookie = require('cookie');
const db = require('../config/db');
const { verifySessionToken, verifySocketToken } = require('../middleware/auth');
const MessageModel = require('../models/message');
const NotificationModel = require('../models/notification');

// Store online users: userId -> socketId
const onlineUsers = new Map();

/**
 * Socket.IO connection handler
 */
const socketHandler = (io) => {
    // Middleware to authenticate socket connections
    io.use(async (socket, next) => {
        try {
            // Prefer the short-lived token from GET /api/auth/socket-token,
            // needed when the socket is on another domain than the page. Fall
            // back to the session cookie for same-origin connections.
            const socketToken = socket.handshake.auth?.token;
            const cookies = cookie.parse(socket.handshake.headers.cookie || '');

            if (!socketToken && !cookies.token) {
                return next(new Error('Authentication required'));
            }
            
            const decoded = socketToken
                ? verifySocketToken(socketToken)
                : verifySessionToken(cookies.token);
            
            // Get user from database
            const result = await db.query(
                'SELECT id, username, first_name, last_name FROM users WHERE id = $1',
                [decoded.userId]
            );
            
            if (result.rows.length === 0) {
                return next(new Error('User not found'));
            }
            
            socket.user = result.rows[0];
            next();
        } catch (error) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', async (socket) => {
        const userId = socket.user.id;
        console.log(`User connected: ${socket.user.username} (${userId})`);
        
        // Store user as online
        onlineUsers.set(userId, socket.id);
        
        // Update user's online status in database
        await db.query(
            'UPDATE users SET is_online = TRUE, last_seen = CURRENT_TIMESTAMP WHERE id = $1',
            [userId]
        );
        
        // Join user's personal room for notifications
        socket.join(`user:${userId}`);
        
        // Broadcast user online status
        io.emit('user:online', { userId, isOnline: true });
        
        // Send unread counts to the connected user
        const [unreadMessages, unreadNotifications] = await Promise.all([
            MessageModel.getUnreadCount(userId),
            NotificationModel.getUnreadCount(userId)
        ]);
        
        socket.emit('counts:update', {
            unreadMessages,
            unreadNotifications
        });

        // Handle chat messages
        socket.on('chat:send', async (data) => {
            try {
                const { receiverId, body } = data;
                
                // Verify they are matched
                const matchResult = await db.query(
                    `SELECT * FROM likes 
                     WHERE (liker_id = $1 AND liked_id = $2)
                        OR (liker_id = $2 AND liked_id = $1)`,
                    [userId, receiverId]
                );
                
                if (matchResult.rows.length < 2) {
                    return socket.emit('error', { message: 'Not matched with this user' });
                }
                
                // Check if blocked
                const blockResult = await db.query(
                    `SELECT * FROM blocks 
                     WHERE (blocker_id = $1 AND blocked_id = $2)
                        OR (blocker_id = $2 AND blocked_id = $1)`,
                    [userId, receiverId]
                );
                
                if (blockResult.rows.length > 0) {
                    return socket.emit('error', { message: 'Cannot send message to this user' });
                }
                
                // Save message
                const message = await MessageModel.sendMessage(userId, receiverId, body);

                // Record a "received a message" notification (spec §3.7)
                const notification = await NotificationModel.createNotification(receiverId, 'message', userId);

                // Send to receiver if online
                const receiverSocketId = onlineUsers.get(receiverId);
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit('chat:message', {
                        ...message,
                        sender: socket.user
                    });
                    io.to(receiverSocketId).emit('notification:new', {
                        ...notification,
                        username: socket.user.username,
                        first_name: socket.user.first_name,
                        last_name: socket.user.last_name
                    });

                    // Update unread counts for receiver
                    const [unreadMessages, unreadNotifications] = await Promise.all([
                        MessageModel.getUnreadCount(receiverId),
                        NotificationModel.getUnreadCount(receiverId)
                    ]);
                    io.to(receiverSocketId).emit('counts:update', { unreadMessages, unreadNotifications });
                }

                // Confirm to sender
                socket.emit('chat:sent', message);
                
            } catch (error) {
                console.error('Chat send error:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Handle marking messages as read
        socket.on('chat:read', async (data) => {
            try {
                const { senderId } = data;
                await MessageModel.markAsRead(senderId, userId);
                
                // Update unread count
                const unreadCount = await MessageModel.getUnreadCount(userId);
                socket.emit('counts:update', { unreadMessages: unreadCount });
                
            } catch (error) {
                console.error('Chat read error:', error);
            }
        });

        // Handle joining a chat room
        socket.on('chat:join', (data) => {
            const { roomId } = data;
            socket.join(`chat:${roomId}`);
        });

        // Handle typing indicator
        socket.on('chat:typing', (data) => {
            const { receiverId } = data;
            const receiverSocketId = onlineUsers.get(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('chat:typing', {
                    userId,
                    username: socket.user.username
                });
            }
        });

        // Handle notification read
        socket.on('notification:read', async (data) => {
            try {
                const { notificationId } = data;
                await NotificationModel.markAsRead(notificationId, userId);
                
                const unreadCount = await NotificationModel.getUnreadCount(userId);
                socket.emit('counts:update', { unreadNotifications: unreadCount });
                
            } catch (error) {
                console.error('Notification read error:', error);
            }
        });

        // Handle marking all notifications as read
        socket.on('notification:readAll', async () => {
            try {
                await NotificationModel.markAllAsRead(userId);
                socket.emit('counts:update', { unreadNotifications: 0 });
                
            } catch (error) {
                console.error('Notification read all error:', error);
            }
        });

        // Handle disconnect
        socket.on('disconnect', async () => {
            console.log(`User disconnected: ${socket.user.username} (${userId})`);
            
            // A newer connection (page refresh, second tab) may have replaced
            // this one; the user is still online then
            if (onlineUsers.get(userId) !== socket.id) return;

            // Remove from online users
            onlineUsers.delete(userId);
            
            // Update user's offline status
            await db.query(
                'UPDATE users SET is_online = FALSE, last_seen = CURRENT_TIMESTAMP WHERE id = $1',
                [userId]
            );
            
            // Broadcast user offline status
            io.emit('user:online', { userId, isOnline: false });
        });
    });
};

/**
 * Send notification to a user (can be called from REST API)
 */
const sendNotification = async (io, userId, type, fromUserId) => {
    try {
        const notification = await NotificationModel.createNotification(userId, type, fromUserId);
        
        // Get sender info
        const senderResult = await db.query(
            'SELECT username, first_name, last_name FROM users WHERE id = $1',
            [fromUserId]
        );
        
        if (senderResult.rows.length > 0) {
            const sender = senderResult.rows[0];
            
            // Send to user if online
            const userSocketId = onlineUsers.get(userId);
            if (userSocketId) {
                io.to(userSocketId).emit('notification:new', {
                    ...notification,
                    ...sender
                });
                
                // Update unread count
                const unreadCount = await NotificationModel.getUnreadCount(userId);
                io.to(userSocketId).emit('counts:update', { unreadNotifications: unreadCount });
            }
        }
        
        return notification;
    } catch (error) {
        console.error('Send notification error:', error);
    }
};

/**
 * Check if a user is online
 */
const isUserOnline = (userId) => {
    return onlineUsers.has(userId);
};

module.exports = {
    socketHandler,
    sendNotification,
    isUserOnline,
    onlineUsers
};
