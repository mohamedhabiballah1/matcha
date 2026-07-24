import { PageTransition } from '../../components/motion/PageTransition';
import { Card } from '../../components/ui/Card/Card';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { profileAPI } from '../../api/profile';
import { BasicInfoSection } from './BasicInfoSection';
import { TagsSection } from './TagsSection';
import { LocationSection } from '../../components/profile/LocationSection';
import { PicturesSection } from './PicturesSection';
import './ProfileEdit.css';

export default function ProfileEdit() {
  const { user, refresh } = useAuth();
  const toast = useToast();

  const saveBasicInfo = async (form) => {
    await profileAPI.updateProfile(form);
    await refresh();
    toast.show('Profile updated.', { variant: 'success' });
  };

  const saveTags = async (tags) => {
    await profileAPI.updateTags(tags);
    await refresh();
    toast.show('Interests updated.', { variant: 'success' });
  };

  const saveLocation = async (data) => {
    await profileAPI.updateLocation(data);
    await refresh();
    toast.show('Location updated.', { variant: 'success' });
  };

  return (
    <PageTransition>
      <div className="container matcha-profile-edit">
        <h1>Edit profile</h1>

        <section className="matcha-profile-edit__section">
          <h2>Pictures</h2>
          <Card className="matcha-profile-edit__card">
            <PicturesSection pictures={user.pictures || []} onChanged={refresh} />
          </Card>
        </section>

        <section className="matcha-profile-edit__section">
          <h2>Basic info</h2>
          <Card className="matcha-profile-edit__card">
            <BasicInfoSection user={user} onSave={saveBasicInfo} />
          </Card>
        </section>

        <section className="matcha-profile-edit__section">
          <h2>Interests</h2>
          <Card className="matcha-profile-edit__card">
            <TagsSection user={user} onSave={saveTags} />
          </Card>
        </section>

        <section className="matcha-profile-edit__section">
          <h2>Location</h2>
          <Card className="matcha-profile-edit__card">
            <LocationSection user={user} onSave={saveLocation} />
          </Card>
        </section>
      </div>
    </PageTransition>
  );
}
