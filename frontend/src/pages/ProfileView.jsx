import { useState, useEffect } from 'react';
import { interactionAPI } from '../api/client';

function ProfileView({ userId, onBack }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [relationship, setRelationship] = useState(null);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { loadProfile(); }, [userId]);

    const loadProfile = async () => {
        setLoading(true);
        try {
            const data = await interactionAPI.viewProfile(userId);
            setProfile(data);
            setRelationship(data.relationship);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        setActionLoading(true);
        try {
            const result = await interactionAPI.like(userId);
            if (result.isMatch) {
                setError(null);
                alert("It's a match!");
            }
            loadProfile();
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnlike = async () => {
        setActionLoading(true);
        try { await interactionAPI.unlike(userId); loadProfile(); }
        catch (err) { setError(err.message); } finally { setActionLoading(false); }
    };

    const handleBlock = async () => {
        if (!confirm('Are you sure you want to block this user?')) return;
        setActionLoading(true);
        try { await interactionAPI.block(userId); onBack(); }
        catch (err) { setError(err.message); } finally { setActionLoading(false); }
    };

    const handleUnblock = async () => {
        setActionLoading(true);
        try { await interactionAPI.unblock(userId); loadProfile(); }
        catch (err) { setError(err.message); } finally { setActionLoading(false); }
    };

    const handleReport = async () => {
        if (!reportReason.trim()) { setError('Please provide a reason'); return; }
        setActionLoading(true);
        try {
            await interactionAPI.report(userId, reportReason);
            setShowReportModal(false);
            setReportReason('');
            alert('User reported successfully');
        } catch (err) { setError(err.message); } finally { setActionLoading(false); }
    };

    const calculateAge = (birthDate) => {
        if (!birthDate) return '?';
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
        return age;
    };

    const formatLastSeen = (lastSeen) => {
        if (!lastSeen) return 'Unknown';
        return new Date(lastSeen).toLocaleString();
    };

    if (loading) return <div className="page"><div className="skeleton" style={{ height: '400px' }} /></div>;
    if (error && !profile) return <div className="page"><div className="empty-state"><p style={{ color: 'var(--color-danger)' }}>{error}</p><button className="mt-2" onClick={onBack}>Back</button></div></div>;
    if (!profile) return <div className="page"><div className="empty-state">Profile not found</div></div>;

    const { user, tags, pictures, canLike } = profile;

    return (
        <div className="page" style={{ maxWidth: '800px' }}>
            <button onClick={onBack} className="mb-2">← Back</button>

            {error && (
                <div className="toast error" onClick={() => setError(null)}>{error}</div>
            )}

            {relationship && (
                <div className="card mb-2" style={{
                    padding: '1rem',
                    borderColor: relationship.matched ? 'var(--color-success)' :
                                 relationship.likedByMe ? 'var(--color-info)' :
                                 relationship.likedByThem ? 'var(--color-warning)' : undefined
                }}>
                    <strong>
                        {relationship.matched && 'You are connected!'}
                        {!relationship.matched && relationship.likedByMe && 'You liked this profile'}
                        {!relationship.matched && relationship.likedByThem && 'This user liked you'}
                        {!relationship.matched && !relationship.likedByMe && !relationship.likedByThem && 'No interaction yet'}
                    </strong>
                </div>
            )}

            <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                    <div className="avatar xl" style={{ flexShrink: 0 }}>
                        {pictures.find(p => p.is_profile) ? (
                            <img src={pictures.find(p => p.is_profile).url} alt="" />
                        ) : (
                            <span style={{ fontSize: '2rem' }}>👤</span>
                        )}
                    </div>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                            {user.first_name} {user.last_name}
                        </h1>
                        <p className="text-muted text-sm" style={{ marginBottom: '0.75rem' }}>@{user.username}</p>
                        <div className="flex gap-2 flex-wrap" style={{ fontSize: '0.85rem' }}>
                            <span>{calculateAge(user.birth_date)} years</span>
                            <span className="text-muted">•</span>
                            <span>{user.gender || 'Not specified'}</span>
                            <span className="text-muted">•</span>
                            <span>{user.city || 'Unknown location'}</span>
                            <span className="text-muted">•</span>
                            <span style={{ color: 'var(--color-accent)' }}>⭐ {user.fame_rating}</span>
                        </div>
                        <div className="mt-1">
                            {user.is_online ? (
                                <span className="badge online">● Online now</span>
                            ) : (
                                <span className="text-muted text-sm">Last seen: {formatLastSeen(user.last_seen)}</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {user.bio && (
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h2 className="mb-1" style={{ fontSize: '1rem' }}>About</h2>
                    <p style={{ lineHeight: '1.6', color: 'var(--color-text-muted)' }}>{user.bio}</p>
                </div>
            )}

            {tags.length > 0 && (
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h2 className="mb-1" style={{ fontSize: '1rem' }}>Interests</h2>
                    <div className="flex flex-wrap gap-1">
                        {tags.map(tag => <span key={tag.id} className="tag">#{tag.name}</span>)}
                    </div>
                </div>
            )}

            {pictures.length > 0 && (
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h2 className="mb-1" style={{ fontSize: '1rem' }}>Photos</h2>
                    <div className="grid-auto">
                        {pictures.map(picture => (
                            <img key={picture.id} src={picture.url} alt="Profile"
                                style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                        ))}
                    </div>
                </div>
            )}

            <div className="flex gap-1 flex-wrap">
                {relationship?.matched ? (
                    <>
                        <button className="primary" style={{ flex: 1 }} disabled>
                            Connected
                        </button>
                        <button onClick={handleUnlike} disabled={actionLoading} className="danger" style={{ flex: 1 }}>
                            Disconnect
                        </button>
                    </>
                ) : (
                    <>
                        {canLike && (
                            <button onClick={handleLike} disabled={actionLoading} className="primary" style={{ flex: 1 }}>
                                {actionLoading ? 'Loading...' : 'Like'}
                            </button>
                        )}
                        {relationship?.likedByMe && (
                            <button onClick={handleUnlike} disabled={actionLoading} style={{ flex: 1 }}>Unlike</button>
                        )}
                    </>
                )}

                {relationship?.canBlock && (
                    <button onClick={handleBlock} disabled={actionLoading} className="danger" style={{ flex: 1 }}>Block</button>
                )}
                {relationship?.canUnblock && (
                    <button onClick={handleUnblock} disabled={actionLoading} style={{ flex: 1 }}>Unblock</button>
                )}
                <button onClick={() => setShowReportModal(true)} style={{ flex: 1 }}>Report</button>
            </div>

            {showReportModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem'
                }}>
                    <div className="card" style={{ padding: '1.5rem', maxWidth: '400px', width: '100%' }}>
                        <h3 className="mb-2">Report User</h3>
                        <div className="mb-2">
                            <label>Reason</label>
                            <textarea value={reportReason}
                                onChange={(e) => setReportReason(e.target.value)}
                                placeholder="Why are you reporting this user?"
                                rows={4} />
                        </div>
                        <div className="flex gap-1">
                            <button onClick={handleReport} disabled={actionLoading} className="danger" style={{ flex: 1 }}>
                                Submit
                            </button>
                            <button onClick={() => { setShowReportModal(false); setReportReason(''); }} style={{ flex: 1 }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProfileView;
