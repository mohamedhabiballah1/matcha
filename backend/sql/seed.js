const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const runSchema = async () => {
    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        await db.query(schema);
        console.log('Schema created successfully');
    } catch (error) {
        console.error('Schema creation failed:', error.message);
        throw error;
    }
};

const seedDatabase = async () => {
    try {
        // Run schema first
        await runSchema();
        
        console.log('Database initialized successfully');
        console.log('Seed script placeholder - will be implemented in Phase 8');
        
        process.exit(0);
    } catch (error) {
        console.error('Database initialization failed:', error);
        process.exit(1);
    }
};

seedDatabase();
