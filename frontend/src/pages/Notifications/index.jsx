import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageTransition } from '../../components/motion/PageTransition';
import { Avatar } from '../../components/ui/Avatar/Avatar';
import { Button } from '../../components/ui/Button/Button';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { notificationAPI } from '../../api/notifications';
import { useSocket } from '../../context/SocketContext';
import { formatRelativeTime } from '../../utils/time';
import './Notifications.css';

const MESSAGES = {
  like: (name) => `${name} liked you`,
  match: (name) => `You matched with ${name}`,
  profile_view: (name) => `${name} viewed your profile`,
  message: (name) => `${name} sent you a message`,
  unlike: (name) => `${name} unliked you`,
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState('loading');
  const { onNotification, markNotificationRead, markAllNotificationsRead } = useSocket();

  const load = useCallback(() => {
    notificationAPI
      .getNotifications()
      .then((data) => {
        setNotifications(data.notifications || []);
        setStatus('success');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(
    () =>
      onNotification((notification) => {
        setNotifications((prev) => [notification, ...prev]);
      }),
    [onNotification]
  );

  const handleClick = (n) => {
    if (!n.is_read) {
      markNotificationRead(n.id);
      setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)));
    }
    if (!n.from_user_id) return;
    navigate(n.type === 'message' ? `/chat/${n.from_user_id}` : `/users/${n.from_user_id}`);
  };

  const handleMarkAll = () => {
    markAllNotificationsRead();
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
  };

  const hasUnread = notifications.some((n) => !n.is_read);

  return (
    <PageTransition>
      <div className="container matcha-notifications">
        <div className="matcha-notifications__header">
          <h1>Notifications</h1>
          {hasUnread && (
            <Button variant="ghost" size="sm" onClick={handleMarkAll}>
              Mark all as read
            </Button>
          )}
        </div>

        {status === 'loading' && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
            <Spinner size={28} />
          </div>
        )}

        {status === 'error' && (
          <EmptyState
            title="Couldn't load notifications"
            description="Something went wrong."
            action={
              <Button size="sm" onClick={load}>
                Try again
              </Button>
            }
          />
        )}

        {status === 'success' && notifications.length === 0 && (
          <EmptyState
            title="No notifications yet"
            description="Likes, matches, messages, and profile views will show up here."
          />
        )}

        {status === 'success' && notifications.length > 0 && (
          <ul className="matcha-notifications__list">
            {notifications.map((n) => {
              const name = n.first_name || n.username;
              const text = MESSAGES[n.type] ? MESSAGES[n.type](name) : `${name} did something`;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    className={`matcha-notifications__item ${
                      !n.is_read ? 'matcha-notifications__item--unread' : ''
                    }`}
                    onClick={() => handleClick(n)}
                  >
                    <Avatar name={name} src={n.profile_picture} />
                    <span className="matcha-notifications__body">
                      <span className="matcha-notifications__text">{text}</span>
                      <span className="matcha-notifications__time">{formatRelativeTime(n.created_at)}</span>
                    </span>
                    {!n.is_read && <span className="matcha-notifications__dot" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PageTransition>
  );
}
