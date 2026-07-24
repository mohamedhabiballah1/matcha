import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { PageTransition } from '../../components/motion/PageTransition';
import { Avatar } from '../../components/ui/Avatar/Avatar';
import { Button } from '../../components/ui/Button/Button';
import { Spinner } from '../../components/ui/Spinner/Spinner';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { useToast } from '../../context/ToastContext';
import { interactionAPI } from '../../api/interactions';
import { ReportModal } from './ReportModal';
import { calculateAge, formatLastSeen } from '../../utils/time';
import { GENDER_LABELS, SEXUAL_PREF_LABELS } from '../../constants/profileOptions';
import './UserProfile.css';

export default function UserProfile() {
  const { userId } = useParams();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error' | 'forbidden'
  const [activePhoto, setActivePhoto] = useState(0);
  const [liking, setLiking] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const load = useCallback(() => {
    setStatus('loading');
    interactionAPI
      .viewProfile(userId)
      .then((result) => {
        setData(result);
        setActivePhoto(0);
        setStatus('success');
      })
      .catch((err) => {
        setStatus(err.status === 403 ? 'forbidden' : 'error');
      });
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleLikeToggle = async () => {
    setLiking(true);
    try {
      if (data.relationship.likedByMe) {
        await interactionAPI.unlike(userId);
        toast.show('Unliked', { variant: 'info' });
      } else {
        const result = await interactionAPI.like(userId);
        toast.show(result.isMatch ? "It's a match!" : 'Liked', { variant: 'success' });
      }
      load();
    } catch (err) {
      toast.show(err.message || 'Something went wrong.', { variant: 'error' });
    } finally {
      setLiking(false);
    }
  };

  const handleBlockToggle = async () => {
    setBlocking(true);
    try {
      if (data.relationship.blockedByMe) {
        await interactionAPI.unblock(userId);
        toast.show('Unblocked', { variant: 'info' });
      } else {
        await interactionAPI.block(userId);
        toast.show('Blocked', { variant: 'success' });
      }
      load();
    } catch (err) {
      toast.show(err.message || 'Something went wrong.', { variant: 'error' });
    } finally {
      setBlocking(false);
    }
  };

  const handleReport = async (reason) => {
    await interactionAPI.report(userId, reason);
    toast.show('Report submitted. Thank you.', { variant: 'success' });
    setReportOpen(false);
  };

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
        <Spinner size={28} />
      </div>
    );
  }

  if (status === 'forbidden') {
    return (
      <div className="container">
        <EmptyState title="This profile isn't available" description="You can't view this profile." />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="container">
        <EmptyState
          title="Couldn't load this profile"
          description="Something went wrong reaching the server."
          action={
            <Button size="sm" onClick={load}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const { user, tags, pictures, relationship, canLike } = data;
  const age = calculateAge(user.birth_date);

  return (
    <PageTransition>
      <div className="container matcha-user-profile">
        {relationship.matched && (
          <div className="matcha-user-profile__banner matcha-user-profile__banner--matched">
            You're connected with {user.first_name}
            <Button size="sm" variant="ghost" to={`/chat/${userId}`}>
              Message
            </Button>
          </div>
        )}
        {!relationship.matched && relationship.likedByThem && (
          <div className="matcha-user-profile__banner matcha-user-profile__banner--liked">
            {user.first_name} liked you
          </div>
        )}

        <div className="matcha-user-profile__layout">
          <div className="matcha-user-profile__gallery">
            {pictures.length > 0 ? (
              <>
                <div className="matcha-user-profile__carousel">
                  {pictures.map((pic, i) => (
                    <img
                      key={pic.id}
                      src={pic.url}
                      alt=""
                      className="matcha-user-profile__photo"
                      style={{ display: i === activePhoto ? 'block' : 'none' }}
                    />
                  ))}
                </div>
                {pictures.length > 1 && (
                  <div className="matcha-user-profile__dots">
                    {pictures.map((pic, i) => (
                      <button
                        key={pic.id}
                        type="button"
                        aria-label={`Photo ${i + 1}`}
                        className={`matcha-user-profile__dot ${i === activePhoto ? 'matcha-user-profile__dot--active' : ''}`}
                        onClick={() => setActivePhoto(i)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="matcha-user-profile__photo matcha-user-profile__photo--placeholder">
                <Avatar name={user.first_name} size="xl" />
              </div>
            )}
          </div>

          <div className="matcha-user-profile__details">
            <h1 className="matcha-user-profile__name">
              {user.first_name}
              {age !== null && <span className="matcha-user-profile__age">, {age}</span>}
            </h1>
            <p className="matcha-user-profile__status">{formatLastSeen(user.is_online, user.last_seen)}</p>

            <div className="matcha-user-profile__meta">
              {user.city && <span>{user.city}</span>}
              <span>Fame {user.fame_rating ?? 0}</span>
              <span>{GENDER_LABELS[user.gender] || 'Unspecified'}</span>
              {user.sexual_pref && <span>{SEXUAL_PREF_LABELS[user.sexual_pref]}</span>}
            </div>

            {user.bio && <p className="matcha-user-profile__bio">{user.bio}</p>}

            {tags.length > 0 && (
              <div className="matcha-user-profile__tags">
                {tags.map((tag) => (
                  <span key={tag.id} className="matcha-user-profile__tag">
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}

            <div className="matcha-user-profile__actions matcha-user-profile__actions--inline">
              <Button
                variant={relationship.likedByMe ? 'secondary' : 'warm'}
                loading={liking}
                disabled={!relationship.likedByMe && !canLike}
                onClick={handleLikeToggle}
              >
                {relationship.likedByMe ? 'Unlike' : 'Like'}
              </Button>
              <Button variant="secondary" loading={blocking} onClick={handleBlockToggle}>
                {relationship.blockedByMe ? 'Unblock' : 'Block'}
              </Button>
              <Button variant="ghost" onClick={() => setReportOpen(true)}>
                Report
              </Button>
            </div>
            {!relationship.likedByMe && !canLike && !relationship.blockedByMe && (
              <p className="matcha-user-profile__hint">
                Add a profile picture to yours before you can like someone.
              </p>
            )}
          </div>
        </div>

        {/* Sticky bottom action bar on mobile (DESIGN.md §9.3) */}
        <div className="matcha-user-profile__actions matcha-user-profile__actions--sticky">
          <Button
            variant={relationship.likedByMe ? 'secondary' : 'warm'}
            loading={liking}
            disabled={!relationship.likedByMe && !canLike}
            onClick={handleLikeToggle}
            fullWidth
          >
            {relationship.likedByMe ? 'Unlike' : 'Like'}
          </Button>
          <Button variant="secondary" loading={blocking} onClick={handleBlockToggle}>
            {relationship.blockedByMe ? 'Unblock' : 'Block'}
          </Button>
        </div>

        <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} onSubmit={handleReport} />
      </div>
    </PageTransition>
  );
}
