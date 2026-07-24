import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../ui/Avatar/Avatar';
import { Spinner } from '../ui/Spinner/Spinner';
import { EmptyState } from '../ui/EmptyState/EmptyState';
import { ArrowLeftIcon } from '../icons/ArrowLeftIcon';
import { SendIcon } from '../icons/SendIcon';
import { chatAPI } from '../../api/chat';
import { interactionAPI } from '../../api/interactions';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useToast } from '../../context/ToastContext';
import { formatLastSeen } from '../../utils/time';
import './MessageThread.css';

/**
 * Sending happens over the socket (chat:send), not REST - the backend
 * has no send endpoint by design. Messages are appended optimistically
 * (DESIGN.md §11.5) and reconciled with the server's saved copy when
 * `chat:sent` confirms it; a `chat:message` for this thread's sender
 * appends the incoming message and immediately marks it read since the
 * thread is open.
 */
export function MessageThread({ userId, showBack = false }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const { sendMessage, markMessagesRead, onMessage, onSent, onSocketError } = useSocket();

  const [partner, setPartner] = useState(null);
  const [partnerAvatar, setPartnerAvatar] = useState(null);
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'forbidden' | 'error'
  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    setStatus('loading');
    setMessages([]);

    Promise.all([interactionAPI.viewProfile(userId), chatAPI.getMessages(userId)])
      .then(([profileData, messagesData]) => {
        setPartner(profileData.user);
        setPartnerAvatar(profileData.pictures?.find((p) => p.is_profile)?.url || null);
        setMessages(messagesData.messages || []);
        setStatus('success');
        markMessagesRead(userId);
      })
      .catch((err) => setStatus(err.status === 403 ? 'forbidden' : 'error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(
    () =>
      onMessage((message) => {
        if (message.sender_id === userId) {
          setMessages((prev) => [...prev, message]);
          markMessagesRead(userId);
        }
      }),
    [onMessage, userId, markMessagesRead]
  );

  useEffect(
    () =>
      onSent((message) => {
        if (message.receiver_id === userId) {
          setMessages((prev) => [...prev.filter((m) => !m._optimistic), message]);
        }
      }),
    [onSent, userId]
  );

  useEffect(() => onSocketError((err) => toast.show(err.message || 'Failed to send message.', { variant: 'error' })), [
    onSocketError,
    toast,
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `optimistic-${Date.now()}`,
        sender_id: me.id,
        receiver_id: userId,
        body,
        sent_at: new Date().toISOString(),
        is_read: false,
        _optimistic: true,
      },
    ]);
    sendMessage(userId, body);
    setText('');
  };

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
        <Spinner size={24} />
      </div>
    );
  }

  if (status === 'forbidden') {
    return (
      <EmptyState
        title="You can't message this person"
        description="You need to be connected (a mutual like) to chat."
      />
    );
  }

  if (status === 'error') {
    return <EmptyState title="Couldn't load this conversation" description="Something went wrong." />;
  }

  return (
    <div className="matcha-message-thread">
      <div className="matcha-message-thread__header">
        {showBack && (
          <Link to="/chat" className="matcha-message-thread__back" aria-label="Back to conversations">
            <ArrowLeftIcon size={20} />
          </Link>
        )}
        <Avatar name={`${partner.first_name} ${partner.last_name}`} src={partnerAvatar} size="sm" />
        <div>
          <div className="matcha-message-thread__name">{partner.first_name}</div>
          <div className="matcha-message-thread__status">{formatLastSeen(partner.is_online, partner.last_seen)}</div>
        </div>
      </div>

      <div className="matcha-message-thread__scroll" ref={scrollRef}>
        {messages.length === 0 ? (
          <EmptyState title="Say hello" description={`Start the conversation with ${partner.first_name}.`} />
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`matcha-message-thread__bubble ${
                m.sender_id === me.id
                  ? 'matcha-message-thread__bubble--mine'
                  : 'matcha-message-thread__bubble--theirs'
              }`}
            >
              {m.body}
            </div>
          ))
        )}
      </div>

      <form className="matcha-message-thread__composer" onSubmit={handleSend}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          className="matcha-message-thread__input"
          aria-label="Message"
        />
        <button type="submit" className="matcha-message-thread__send" disabled={!text.trim()} aria-label="Send">
          <SendIcon size={18} />
        </button>
      </form>
    </div>
  );
}
