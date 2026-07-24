import { PageTransition } from '../components/motion/PageTransition';
import { Avatar } from '../components/ui/Avatar/Avatar';
import { Button } from '../components/ui/Button/Button';
import { Card } from '../components/ui/Card/Card';
import { useAuth } from '../context/AuthContext';
import { calculateAge } from '../utils/time';
import { GENDER_LABELS, SEXUAL_PREF_LABELS } from '../constants/profileOptions';
import './Profile.css';

export default function Profile() {
  const { user } = useAuth();
  const age = calculateAge(user?.birth_date);
  const profilePicture = user?.pictures?.find((p) => p.is_profile)?.url;
  const otherPictures = user?.pictures?.filter((p) => !p.is_profile) || [];

  return (
    <PageTransition>
      <div className="container matcha-profile-page">
        <div className="matcha-profile-page__header">
          <h1>My profile</h1>
          <Button to="/profile/edit" variant="secondary" size="sm">
            Edit profile
          </Button>
        </div>

        <Card className="matcha-profile-page__card">
          <div className="matcha-profile-page__top">
            <Avatar name={`${user.first_name} ${user.last_name}`} src={profilePicture} size="xl" />
            <div>
              <h2 className="matcha-profile-page__name">
                {user.first_name} {user.last_name}
                {age !== null && <span className="matcha-profile-page__age">, {age}</span>}
              </h2>
              <p className="matcha-profile-page__username">@{user.username}</p>
              <p className="matcha-profile-page__fame">Fame rating: {user.fame_rating ?? 0}</p>
            </div>
          </div>

          {otherPictures.length > 0 && (
            <div className="matcha-profile-page__gallery">
              {otherPictures.map((pic) => (
                <img key={pic.id} src={pic.url} alt="" className="matcha-profile-page__thumb" loading="lazy" />
              ))}
            </div>
          )}

          <dl className="matcha-profile-page__details">
            <div>
              <dt>Gender</dt>
              <dd>{GENDER_LABELS[user.gender] || 'Not set'}</dd>
            </div>
            <div>
              <dt>Sexual preference</dt>
              <dd>{SEXUAL_PREF_LABELS[user.sexual_pref] || 'Bisexual (default)'}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{user.city || 'Not set'}</dd>
            </div>
          </dl>

          {user.bio && (
            <div className="matcha-profile-page__section">
              <h3>Bio</h3>
              <p>{user.bio}</p>
            </div>
          )}

          {user.tags?.length > 0 && (
            <div className="matcha-profile-page__section">
              <h3>Interests</h3>
              <div className="matcha-profile-page__tags">
                {user.tags.map((tag) => (
                  <span key={tag.id} className="matcha-profile-page__tag">
                    #{tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
