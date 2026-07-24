import { motion } from 'framer-motion';
import { Logo } from '../../components/brand/Logo';
import { Button } from '../../components/ui/Button/Button';
import { ProfileCard } from '../../components/ui/ProfileCard/ProfileCard';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Two real seeded, already-matched profiles (see demoAccounts.js) used as
// the hero's visual - the actual ProfileCard component with real data,
// not a fake mock-up.
const SHOWCASE_LEFT = {
  username: 'murray6528',
  first_name: 'Brett',
  city: 'Le Havre',
  fame_rating: 35,
  is_online: true,
  birth_date: '1981-01-01',
  profile_picture: 'https://picsum.photos/seed/02658ce4-5e02-462a-bd41-a41ba9db99fc-0/600/800',
};

const SHOWCASE_RIGHT = {
  username: 'serenity_bayer79341',
  first_name: 'Marcel',
  city: 'Paris',
  fame_rating: 30,
  is_online: false,
  birth_date: '2004-01-01',
  profile_picture: 'https://picsum.photos/seed/59d7b50c-1ec0-4355-838c-fd5c07c09b97-0/600/800',
};

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="matcha-landing__hero">
      <div className="container matcha-landing__hero-grid">
        <motion.div
          className="matcha-landing__hero-copy"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
        >
          <Logo variant="mark" size={40} animated />
          <h1 className="matcha-landing__headline">
            Because love, too, can be industrialized.
          </h1>
          <p className="matcha-landing__subtext">
            A dating app built end to end for a 42/1337 school project:
            matching, chat, and notifications, all in real time.
          </p>
          <div className="matcha-landing__hero-ctas">
            <Button to="/#demo-accounts" size="lg">
              Get a test account
            </Button>
            <a
              className="matcha-btn matcha-btn--secondary matcha-btn--lg"
              href="https://github.com/mohamedhabiballah1"
              target="_blank"
              rel="noopener noreferrer"
            >
              View the code
            </a>
          </div>
        </motion.div>

        <motion.div
          className="matcha-landing__hero-showcase"
          initial={reduced ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 0.61, 0.36, 1] }}
        >
          <div className="matcha-landing__showcase-card matcha-landing__showcase-card--back">
            <ProfileCard profile={SHOWCASE_LEFT} tabIndex={-1} aria-hidden="true" />
          </div>
          <div className="matcha-landing__showcase-card matcha-landing__showcase-card--front">
            <ProfileCard profile={SHOWCASE_RIGHT} tabIndex={-1} aria-hidden="true" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
