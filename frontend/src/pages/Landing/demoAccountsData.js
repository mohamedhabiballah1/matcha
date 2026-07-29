/**
 * Real rows from the seeded database (backend/sql/seed.js), not invented
 * data. Every seeded account shares one password. The three pairs already
 * like each other back, so chat is unlocked the moment you log into both.
 */
export const DEMO_PASSWORD = 'Password123';

export const DEMO_PAIRS = [
  [
    { username: 'dorcas51124', firstName: 'Myra', city: 'Nice' },
    { username: 'barton.muller97247', firstName: 'Aida', city: 'Lyon' },
  ],
  [
    { username: 'darrell_maggio260', firstName: 'Sigmund', city: 'Grenoble' },
    { username: 'maribel_pfeffer5213', firstName: 'Destiney', city: 'Marseille' },
  ],
  [
    { username: 'gaetano.parisian497', firstName: 'Dino', city: 'Grenoble' },
    { username: 'braulio38185', firstName: 'Terrill', city: 'Bordeaux' },
  ],
];

export const DEMO_SOLO = [
  { username: 'eriberto.prohaska5442', firstName: 'Judge', city: 'Grenoble' },
  { username: 'caden_stiedemann203', firstName: 'Esther', city: 'Le Havre' },
  { username: 'francesco_ziemann436', firstName: 'Garrick', city: 'Le Havre' },
  { username: 'audreanne.sipes490', firstName: 'Davin', city: 'Reims' },
];
