import { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../api/client';
import io from 'socket.io-client';

function Chat({ onViewProfile }) {
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const socketRef = useRef(null);
    const selectedRef = useRef(null);

    useEffect(() => {
        loadConversations();
        initSocket();
        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, []);

    useEffect(() => { scrollToBottom(); }, [messages]);

    useEffect(() => {
        selectedRef.current = selectedConversation;
    }, [selectedConversation]);

    const initSocket = () => {
        const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
        if (!token) return;

        const newSocket = io('/', { auth: { token } });

        newSocket.on('chat:message', (message) => {
            const sel = selectedRef.current;
            if (sel && message.sender_id === sel.other_user_id) {
                setMessages(prev => [...prev, message]);
            }
            loadConversations();
        });

        newSocket.on('chat:sent', (message) => {
            setMessages(prev => [...prev, message]);
        });

        newSocket.on('error', (data) => setError(data.message));

        socketRef.current = newSocket;
    };

    const loadConversations = async () => {
        try {
            const data = await chatAPI.getConversations();
            setConversations(data.conversations || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (userId) => {
        try {
            const data = await chatAPI.getMessages(userId);
            setMessages(data.messages || []);
            if (socketRef.current) {
                socketRef.current.emit('chat:read', { senderId: userId });
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const selectConversation = (conversation) => {
        setSelectedConversation(conversation);
        loadMessages(conversation.other_user_id);
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedConversation || !socketRef.current) return;
        socketRef.current.emit('chat:send', {
            receiverId: selectedConversation.other_user_id,
            body: newMessage.trim()
        });
        setNewMessage('');
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) return <div className="page"><div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-md)' }} /></div>;

    return (
        <div style={{
            display: 'flex',
            height: 'calc(100vh - 160px)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            margin: '0 1.5rem'
        }}>
            {/* Conversations sidebar */}
            <div className="chat-sidebar" style={{
                width: '300px',
                borderRight: '1px solid var(--color-border)',
                overflowY: 'auto',
                backgroundColor: 'var(--color-surface)',
                flexShrink: 0
            }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                    <h2 style={{ margin: 0, fontSize: '1rem' }}>Messages</h2>
                </div>

                {conversations.length === 0 ? (
                    <div className="empty-state" style={{ padding: '2rem' }}>
                        <p className="text-sm">No conversations yet.<br/>Match with someone to start chatting!</p>
                    </div>
                ) : (
                    conversations.map(conv => (
                        <div
                            key={conv.other_user_id}
                            onClick={() => selectConversation(conv)}
                            style={{
                                padding: '0.75rem 1rem',
                                borderBottom: '1px solid var(--color-border)',
                                cursor: 'pointer',
                                backgroundColor: selectedConversation?.other_user_id === conv.other_user_id
                                    ? 'var(--color-surface-hover)' : 'transparent',
                                transition: 'background var(--transition)'
                            }}
                        >
                            <div className="flex items-center gap-1">
                                <div className="avatar sm">
                                    {conv.profile_picture ? (
                                        <img src={conv.profile_picture} alt="" />
                                    ) : (
                                        <span>{conv.first_name?.[0]}</span>
                                    )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div className="font-bold text-sm">
                                        {conv.first_name} {conv.last_name}
                                    </div>
                                    <div className="text-xs text-muted" style={{
                                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                    }}>
                                        {conv.last_message}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                    <div className="text-xs text-muted">
                                        {formatTime(conv.last_message_at)}
                                    </div>
                                    {conv.unread_count > 0 && (
                                        <span style={{
                                            backgroundColor: 'var(--color-accent)',
                                            color: 'white',
                                            borderRadius: '50%',
                                            minWidth: '18px',
                                            height: '18px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.65rem',
                                            fontWeight: '700',
                                            marginTop: '2px'
                                        }}>
                                            {conv.unread_count}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Chat area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
                {selectedConversation ? (
                    <>
                        <div style={{
                            padding: '0.75rem 1rem',
                            borderBottom: '1px solid var(--color-border)',
                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                            backgroundColor: 'var(--color-surface)'
                        }}>
                            <div className="avatar sm">
                                {selectedConversation.profile_picture ? (
                                    <img src={selectedConversation.profile_picture} alt="" />
                                ) : (
                                    <span>{selectedConversation.first_name?.[0]}</span>
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div className="font-bold text-sm">
                                    {selectedConversation.first_name} {selectedConversation.last_name}
                                </div>
                                <div className="text-xs text-muted">
                                    {selectedConversation.is_online ? (
                                        <span className="badge online" style={{ fontSize: '0.65rem' }}>Online</span>
                                    ) : 'Offline'}
                                </div>
                            </div>
                            <button onClick={() => onViewProfile(selectedConversation.other_user_id)}
                                style={{ fontSize: '0.75rem' }}>
                                View Profile
                            </button>
                        </div>

                        <div style={{
                            flex: 1, overflowY: 'auto', padding: '1rem',
                            display: 'flex', flexDirection: 'column', gap: '0.5rem'
                        }}>
                            {messages.map((message, index) => (
                                <div
                                    key={message.id || index}
                                    style={{
                                        display: 'flex',
                                        justifyContent: message.sender_id === selectedConversation.other_user_id
                                            ? 'flex-start' : 'flex-end'
                                    }}
                                >
                                    <div style={{
                                        maxWidth: '70%',
                                        padding: '0.625rem 0.875rem',
                                        borderRadius: '1rem',
                                        backgroundColor: message.sender_id === selectedConversation.other_user_id
                                            ? 'var(--color-surface)' : 'var(--color-accent)',
                                        color: message.sender_id === selectedConversation.other_user_id
                                            ? 'var(--color-text)' : 'white'
                                    }}>
                                        <div style={{ fontSize: '0.875rem' }}>{message.body}</div>
                                        <div className="text-xs" style={{
                                            opacity: 0.6, marginTop: '0.25rem', textAlign: 'right'
                                        }}>
                                            {formatTime(message.sent_at)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        <form onSubmit={sendMessage} style={{
                            padding: '0.75rem 1rem',
                            borderTop: '1px solid var(--color-border)',
                            display: 'flex', gap: '0.5rem',
                            backgroundColor: 'var(--color-surface)'
                        }}>
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                style={{ flex: 1, borderRadius: 'var(--radius-full)', padding: '0.625rem 1rem' }}
                            />
                            <button type="submit" className="primary" disabled={!newMessage.trim()}>
                                Send
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="empty-state" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div>
                            <h3 className="mb-1">Select a conversation</h3>
                            <p className="text-muted text-sm">Choose someone from the list to start chatting</p>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <div className="toast error" onClick={() => setError(null)}>
                    {error}
                    <span style={{ marginLeft: '0.75rem', cursor: 'pointer' }}>×</span>
                </div>
            )}
        </div>
    );
}

export default Chat;
