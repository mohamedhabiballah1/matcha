import { useState, useEffect } from 'react';
import { notificationAPI } from '../api/client';

function Notifications({ onViewProfile }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        try {
            const data = await notificationAPI.getNotifications();
            setNotifications(data.notifications);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await notificationAPI.markAsRead(notificationId);
            setNotifications(prev => 
                prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
            );
        } catch (err) {
            setError(err.message);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch (err) {
            setError(err.message);
        }
    };

    const getNotificationText = (type) => {
        switch (type) {
            case 'like':
                return 'liked your profile';
            case 'match':
                return 'is now connected with you';
            case 'profile_view':
                return 'viewed your profile';
            case 'message':
                return 'sent you a message';
            case 'unlike':
                return 'disconnected from you';
            default:
                return 'interacted with you';
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    if (loading) return <div style={{ padding: '2rem' }}>Loading notifications...</div>;

    return (
        <div style={{ 
            padding: '2rem', 
            maxWidth: '600px', 
            margin: '0 auto' 
        }}>
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '1rem'
            }}>
                <h1 style={{ margin: 0 }}>Notifications</h1>
                {notifications.some(n => !n.is_read) && (
                    <button onClick={markAllAsRead}>Mark all as read</button>
                )}
            </div>

            {error && (
                <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>
            )}

            {notifications.length === 0 ? (
                <div style={{ 
                    textAlign: 'center', 
                    padding: '3rem',
                    color: '#666'
                }}>
                    No notifications yet
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {notifications.map(notification => (
                        <div
                            key={notification.id}
                            onClick={() => {
                                if (!notification.is_read) {
                                    markAsRead(notification.id);
                                }
                                if (notification.from_user_id) {
                                    onViewProfile(notification.from_user_id);
                                }
                            }}
                            style={{
                                padding: '1rem',
                                backgroundColor: notification.is_read ? 'white' : '#e3f2fd',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                border: '1px solid #eee'
                            }}
                        >
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: '#e0e0e0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {notification.profile_picture ? (
                                    <img src={notification.profile_picture} alt="" style={{ 
                                        width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' 
                                    }} />
                                ) : (
                                    <span>{notification.first_name?.[0]}</span>
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div>
                                    <strong>{notification.first_name} {notification.last_name}</strong>
                                    {' '}{getNotificationText(notification.type)}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.25rem' }}>
                                    {formatTime(notification.created_at)}
                                </div>
                            </div>
                            {!notification.is_read && (
                                <div style={{
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '50%',
                                    backgroundColor: '#2196F3'
                                }} />
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Notifications;
