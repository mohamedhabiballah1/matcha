import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../ui/Avatar/Avatar';
import { Badge } from '../ui/Badge/Badge';
import { Spinner } from '../ui/Spinner/Spinner';
import { EmptyState } from '../ui/EmptyState/EmptyState';
import { chatAPI } from '../../api/chat';
import { useSocket } from '../../context/SocketContext';
import './ConversationList.css';

export function ConversationList({ activeUserId }) {
  const [conversations, setConversations] = useState([]);
  const [status, setStatus] = useState('loading');
  const { onMessage, onSent } = useSocket();

  const load = useCallback(() => {
    chatAPI
      .getConversations()
      .then((data) => {
        setConversations(data.conversations || []);
        setStatus('success');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // A new message anywhere can change unread counts, ordering, or add a
  // brand-new conversation - simplest correct thing is to refetch.
  // chat:message covers incoming messages; chat:sent covers this user's
  // own sends, which otherwise never touch this list (chat:message only
  // fires for the receiver's socket, not the sender's).
  useEffect(() => onMessage(load), [onMessage, load]);
  useEffect(() => onSent(load), [onSent, load]);

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-6)' }}>
        <Spinner size={24} />
      </div>
    );
  }

  if (status === 'error') {
    return <EmptyState title="Couldn't load conversations" description="Something went wrong." />;
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        title="No messages yet"
        description="When you match with someone, you can start chatting here."
      />
    );
  }

  return (
    <ul className="matcha-conversation-list">
      {conversations.map((c) => (
        <li key={c.other_user_id}>
          <Link
            to={`/chat/${c.other_user_id}`}
            className={`matcha-conversation-list__item ${
              c.other_user_id === activeUserId ? 'matcha-conversation-list__item--active' : ''
            }`}
          >
            <Avatar name={`${c.first_name} ${c.last_name}`} src={c.profile_picture} online={c.is_online} />
            <div className="matcha-conversation-list__body">
              <span className="matcha-conversation-list__name">{c.first_name}</span>
              <span className="matcha-conversation-list__preview">{c.last_message}</span>
            </div>
            {c.unread_count > 0 && <Badge count={Number(c.unread_count)} label="unread messages" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
