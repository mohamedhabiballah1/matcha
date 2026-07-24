/**
 * Real rows from the seeded database (backend/sql/seed.js), not invented
 * data. Every seeded account shares one password. The three pairs already
 * like each other back, so chat is unlocked the moment you log into both.
 */
export const DEMO_PASSWORD = 'Password123';

export const DEMO_PAIRS = [
  [
    { username: 'murray6528', firstName: 'Brett', city: 'Le Havre' },
    { username: 'serenity_bayer79341', firstName: 'Marcel', city: 'Paris' },
  ],
  [
    { username: 'mattie29303', firstName: 'Jewel', city: 'Rennes' },
    { username: 'dedric_rowe8458', firstName: 'Verner', city: 'Reims' },
  ],
  [
    { username: 'abdul40328', firstName: 'Pauline', city: 'Montpellier' },
    { username: 'maegan.smith104', firstName: 'Cary', city: 'Reims' },
  ],
];

export const DEMO_SOLO = [
  { username: 'cordie_boehm7215', firstName: 'Caroline', city: 'Lyon' },
  { username: 'oren72473', firstName: 'Jarret', city: 'Nice' },
  { username: 'maya_roberts22236', firstName: 'Dorothy', city: 'Rennes' },
  { username: 'afton.hane75207', firstName: 'Doug', city: 'Lille' },
];
