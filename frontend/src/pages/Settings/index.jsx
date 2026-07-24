import { PageTransition } from '../../components/motion/PageTransition';
import { Card } from '../../components/ui/Card/Card';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { profileAPI } from '../../api/profile';
import { LocationSection } from '../../components/profile/LocationSection';
import { AccountSection } from './AccountSection';
import { AppearanceSection } from './AppearanceSection';
import './Settings.css';

export default function Settings() {
  const { user, refresh } = useAuth();
  const toast = useToast();

  const saveLocation = async (data) => {
    await profileAPI.updateLocation(data);
    await refresh();
    toast.show('Location updated.', { variant: 'success' });
  };

  return (
    <PageTransition>
      <div className="container matcha-settings">
        <h1>Settings</h1>

        <section className="matcha-settings__section">
          <h2>Account</h2>
          <Card className="matcha-settings__card">
            <AccountSection />
          </Card>
        </section>

        <section className="matcha-settings__section">
          <h2>Appearance</h2>
          <Card className="matcha-settings__card">
            <AppearanceSection />
          </Card>
        </section>

        <section className="matcha-settings__section">
          <h2>Location</h2>
          <Card className="matcha-settings__card">
            <LocationSection user={user} onSave={saveLocation} />
          </Card>
        </section>
      </div>
    </PageTransition>
  );
}
