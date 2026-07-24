import { ShieldIcon } from '../../components/icons/ShieldIcon';
import { UsersIcon } from '../../components/icons/UsersIcon';
import { HeartIcon } from '../../components/icons/HeartIcon';
import { SearchIcon } from '../../components/icons/SearchIcon';
import { MapPinIcon } from '../../components/icons/MapPinIcon';
import { StarIcon } from '../../components/icons/StarIcon';
import { ChatIcon } from '../../components/icons/ChatIcon';
import { BellIcon } from '../../components/icons/BellIcon';

/**
 * The mandatory feature set from CLAUDE.md §3, in the language a visitor
 * reads rather than the subject's checklist language. `featured` cells
 * get a tinted background and span two columns in the bento grid.
 */
export const FEATURES = [
  {
    icon: HeartIcon,
    title: 'Smart matching',
    body: 'Suggestions ranked by proximity, shared interests, and fame, filtered to your orientation.',
    featured: true,
  },
  {
    icon: ChatIcon,
    title: 'Real-time chat',
    body: 'The moment two people like each other back, the conversation opens.',
    featured: true,
  },
  {
    icon: ShieldIcon,
    title: 'Secure by hand',
    body: 'Bcrypt hashing, parameterized SQL, email verification. No account-manager library.',
  },
  {
    icon: UsersIcon,
    title: 'Complete profiles',
    body: 'Bio, interest tags, up to five photos, one set as the profile picture.',
  },
  {
    icon: SearchIcon,
    title: 'Advanced search',
    body: 'Filter and sort by age, location, fame rating, and shared tags.',
  },
  {
    icon: MapPinIcon,
    title: 'Location aware',
    body: 'GPS with consent, or a manual city. Nearby matches surface first.',
  },
  {
    icon: StarIcon,
    title: 'Fame rating',
    body: 'A public score built from likes, matches, and profile visits.',
  },
  {
    icon: BellIcon,
    title: 'Live notifications',
    body: 'Likes, views, messages, and matches, delivered in under ten seconds.',
  },
];
