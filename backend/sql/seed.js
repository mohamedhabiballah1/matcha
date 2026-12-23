const { faker } = require('@faker-js/faker');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'matcha_user',
    password: process.env.DB_PASSWORD || 'matcha_password',
    database: process.env.DB_NAME || 'matcha_db',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    keepAlive: true,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000
});

const USER_COUNT = 500;
const PASSWORD = 'Password123'; // Default password for all seed users

// Accounts advertised on the landing page. Keep in sync with
// frontend/src/pages/Landing/demoAccountsData.js. They take the first slots
// of USER_COUNT, so reseeding never breaks the published demo logins.
const DEMO_PAIRS = [
    [
        { username: 'dorcas51124', firstName: 'Myra', city: 'Nice' },
        { username: 'barton.muller97247', firstName: 'Aida', city: 'Lyon' }
    ],
    [
        { username: 'darrell_maggio260', firstName: 'Sigmund', city: 'Grenoble' },
        { username: 'maribel_pfeffer5213', firstName: 'Destiney', city: 'Marseille' }
    ],
    [
        { username: 'gaetano.parisian497', firstName: 'Dino', city: 'Grenoble' },
        { username: 'braulio38185', firstName: 'Terrill', city: 'Bordeaux' }
    ]
];
const DEMO_SOLO = [
    { username: 'eriberto.prohaska5442', firstName: 'Judge', city: 'Grenoble' },
    { username: 'caden_stiedemann203', firstName: 'Esther', city: 'Le Havre' },
    { username: 'francesco_ziemann436', firstName: 'Garrick', city: 'Le Havre' },
    { username: 'audreanne.sipes490', firstName: 'Davin', city: 'Reims' }
];
const DEMO_ACCOUNTS = [...DEMO_PAIRS.flat(), ...DEMO_SOLO];

// Common tags for dating app
const TAGS = [
    'vegan', 'vegetarian', 'fitness', 'gaming', 'geek', 'nerd', 'music', 'travel',
    'photography', 'art', 'cooking', 'reading', 'hiking', 'yoga', 'meditation',
    'coffee', 'wine', 'beer', 'cats', 'dogs', 'nature', 'tech', 'startup',
    'film', 'anime', 'sports', 'running', 'cycling', 'swimming', 'dancing',
    'party', 'chill', 'romantic', 'adventure', 'creative', 'ambitious',
    'foodie', 'bookworm', 'movie', 'concert', 'festival', 'camping',
    'surfing', 'skiing', 'climbing', 'gardening', 'diy', 'fashion',
    'tattoo', 'piercing', 'emo', 'punk', 'jazz', 'classical', 'rock'
];

// Cities with approximate coordinates
const CITIES = [
    { name: 'Paris', lat: 48.8566, lon: 2.3522 },
    { name: 'Lyon', lat: 45.7640, lon: 4.8357 },
    { name: 'Marseille', lat: 43.2965, lon: 5.3698 },
    { name: 'Toulouse', lat: 43.6047, lon: 1.4442 },
    { name: 'Nice', lat: 43.7102, lon: 7.2620 },
    { name: 'Nantes', lat: 47.2184, lon: -1.5536 },
    { name: 'Strasbourg', lat: 48.5734, lon: 7.7521 },
    { name: 'Montpellier', lat: 43.6108, lon: 3.8767 },
    { name: 'Bordeaux', lat: 44.8378, lon: -0.5792 },
    { name: 'Lille', lat: 50.6292, lon: 3.0573 },
    { name: 'Rennes', lat: 48.1173, lon: -1.6778 },
    { name: 'Reims', lat: 49.3988, lon: 3.6243 },
    { name: 'Toulon', lat: 43.1242, lon: 5.9280 },
    { name: 'Le Havre', lat: 49.4944, lon: 0.1079 },
    { name: 'Grenoble', lat: 45.1885, lon: 5.7245 }
];

const BIO_TEMPLATES = [
    "Love to travel and explore new places. Looking for someone to share adventures with.",
    "Coffee addict, book lover, and occasional hiker. Let's grab a coffee sometime!",
    "Music is my life. Guitar player, singer, and concert enthusiast.",
    "Foodie who loves cooking and trying new restaurants. Want to be my taste test partner?",
    "Tech geek by day, gamer by night. Looking for my player 2.",
    "Yoga instructor who loves nature and meditation. Peace and love.",
    "Photographer capturing life's beautiful moments. Let me capture ours together.",
    "Animal lover with two cats and a dog. Swipe right if you love pets!",
    "Fitness enthusiast who believes in healthy living. Gym buddy wanted!",
    "Movie buff and Netflix binger. Looking for someone to watch series with.",
    "Creative soul who loves painting and art. Let's create something beautiful together.",
    "Simple person who enjoys the little things in life. Looking for genuine connections.",
    "Adventure seeker who loves hiking and camping. Join me on my next expedition!",
    "Wine lover and sommelier in training. Let's share a bottle sometime.",
    "Startup founder working hard but making time for love. Swipe right!",
    null, null, null, null, null // Some users won't have bios
];

const SEXUAL_PREFS = ['heterosexual', 'homosexual', 'bisexual'];
const GENDERS = ['male', 'female', 'other'];

const DROP_ALL_TABLES = `
    DROP TABLE IF EXISTS notifications, messages, reports, blocks, visits, likes,
        pictures, user_tags, tags, users CASCADE;
`;

async function runSchema() {
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Reset any previous seed data so this script can be re-run safely
    await pool.query(DROP_ALL_TABLES);
    await pool.query(schema);
    console.log('Schema created successfully');
}

async function seedTags() {
    console.log('Seeding tags...');
    for (const tag of TAGS) {
        await pool.query(
            'INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
            [tag]
        );
    }
    console.log(`Seeded ${TAGS.length} tags`);
}

async function seedUsers() {
    console.log(`Seeding ${USER_COUNT} users...`);
    const passwordHash = await bcrypt.hash(PASSWORD, 10);
    const userIds = [];

    for (let i = 0; i < USER_COUNT; i++) {
        const gender = faker.helpers.arrayElement(GENDERS);
        const demo = DEMO_ACCOUNTS[i];
        const city = demo
            ? CITIES.find(c => c.name === demo.city)
            : faker.helpers.arrayElement(CITIES);
        
        // Add some randomness to location
        const lat = city.lat + (Math.random() - 0.5) * 0.1;
        const lon = city.lon + (Math.random() - 0.5) * 0.1;

        const result = await pool.query(
            `INSERT INTO users (
                email, username, first_name, last_name, password_hash,
                is_verified, gender, sexual_pref, bio, birth_date,
                fame_rating, latitude, longitude, city, is_online
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING id`,
            [
                faker.internet.email().toLowerCase(),
                demo ? demo.username : faker.internet.userName().toLowerCase() + i,
                demo ? demo.firstName : faker.person.firstName().substring(0, 100),
                faker.person.lastName().substring(0, 100),
                passwordHash,
                true, // All seed users are verified
                gender,
                // Bisexual demo accounts always see candidates of any gender
                demo ? 'bisexual' : faker.helpers.arrayElement(SEXUAL_PREFS),
                // The app redirects incomplete profiles away from every page, so
                // a demo account without a bio could never open Browse or Search
                faker.helpers.arrayElement(demo ? BIO_TEMPLATES.filter(Boolean) : BIO_TEMPLATES),
                faker.date.between({ from: '1960-01-01', to: '2005-12-31' }),
                0, // fame is recomputed from the real formula after likes/visits are seeded
                lat,
                lon,
                city.name,
                Math.random() > 0.7 // 30% chance to be online
            ]
        );
        
        userIds.push(result.rows[0].id);
        
        if ((i + 1) % 100 === 0) {
            console.log(`  Created ${i + 1} users...`);
        }
    }

    console.log(`Created ${USER_COUNT} users`);
    return userIds;
}

async function seedUserTags(userIds) {
    console.log('Seeding user tags...');
    const tagResult = await pool.query('SELECT id FROM tags');
    const tagIds = tagResult.rows.map(t => t.id);

    let count = 0;
    for (const userId of userIds) {
        // Each user gets 1-5 random tags
        const tagCount = Math.floor(Math.random() * 5) + 1;
        const selectedTags = faker.helpers.arrayElements(tagIds, tagCount);
        
        for (const tagId of selectedTags) {
            await pool.query(
                'INSERT INTO user_tags (user_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [userId, tagId]
            );
        }
        count++;
        
        if (count % 100 === 0) {
            console.log(`  Tagged ${count} users...`);
        }
    }
    
    console.log(`Tagged ${count} users`);
}

async function seedLikes(userIds) {
    console.log('Seeding likes...');
    let count = 0;
    
    // Each user likes 5-15 random other users
    for (const userId of faker.helpers.arrayElements(userIds, Math.min(userIds.length, USER_COUNT))) {
        const likeCount = Math.floor(Math.random() * 11) + 5;
        const targets = faker.helpers.arrayElements(
            userIds.filter(id => id !== userId),
            Math.min(userIds.length - 1, likeCount)
        );
        
        for (const targetId of targets) {
            await pool.query(
                'INSERT INTO likes (liker_id, liked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [userId, targetId]
            );
            count++;
        }
    }
    
    // Demo pairs must match each other so chat is unlocked for them
    for (const [a, b] of DEMO_PAIRS) {
        await pool.query(
            `INSERT INTO likes (liker_id, liked_id)
             SELECT x.id, y.id FROM users x, users y
             WHERE (x.username = $1 AND y.username = $2)
                OR (x.username = $2 AND y.username = $1)
             ON CONFLICT DO NOTHING`,
            [a.username, b.username]
        );
    }

    console.log(`Created ${count} likes`);
}

async function seedPictures(userIds) {
    console.log('Seeding pictures...');
    let count = 0;

    for (const userId of userIds) {
        // Each user gets 1-5 pictures; the first is the profile picture
        const pictureCount = Math.floor(Math.random() * 5) + 1;
        for (let i = 0; i < pictureCount; i++) {
            const seed = `${userId}-${i}`;
            const url = `https://picsum.photos/seed/${seed}/600/800`;
            await pool.query(
                'INSERT INTO pictures (user_id, url, is_profile) VALUES ($1, $2, $3)',
                [userId, url, i === 0]
            );
            count++;
        }
    }

    console.log(`Created ${count} pictures`);
}

async function seedVisits(userIds) {
    console.log('Seeding visits...');
    let count = 0;
    
    for (const visitorId of faker.helpers.arrayElements(userIds, Math.min(userIds.length, 200))) {
        const visitCount = Math.floor(Math.random() * 10) + 1;
        const targets = faker.helpers.arrayElements(
            userIds.filter(id => id !== visitorId),
            Math.min(userIds.length - 1, visitCount)
        );
        
        for (const visitedId of targets) {
            await pool.query(
                'INSERT INTO visits (visitor_id, visited_id, visited_at) VALUES ($1, $2, $3)',
                [visitorId, visitedId, faker.date.recent({ days: 30 })]
            );
            count++;
        }
    }
    
    console.log(`Created ${count} visits`);
}

async function main() {
    try {
        console.log('Starting seed...');
        
        // Run schema first
        await runSchema();
        
        // Seed tags
        await seedTags();
        
        // Seed users
        const userIds = await seedUsers();
        
        // Seed user tags
        await seedUserTags(userIds);

        // Seed pictures
        await seedPictures(userIds);

        // Seed likes
        await seedLikes(userIds);

        // Seed visits
        await seedVisits(userIds);

        // Recompute fame ratings from the real formula now that likes/visits exist
        console.log('Computing fame ratings...');
        const { updateAllFame } = require('../utils/fame');
        await updateAllFame();

        console.log('\nSeed completed successfully!');
        console.log(`\nDefault password for all users: ${PASSWORD}`);
        
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error);
        process.exit(1);
    }
}

main();
