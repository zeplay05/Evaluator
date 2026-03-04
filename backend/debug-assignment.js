const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function run() {
    const conn = await mysql.createConnection(process.env.DATABASE_URL);

    console.log('--- INSPECTING ASSIGNMENT 8 ---');
    const [assignments] = await conn.query('SELECT * FROM assignments WHERE id = 8');
    console.log('Assignment 8:', assignments[0] || 'NOT FOUND');

    if (assignments[0]) {
        const [results] = await conn.query('SELECT * FROM results WHERE assignment_id = 8');
        console.log(`Found ${results.length} results for assignment 8.`);
        if (results.length === 0) {
            console.log('WARNING: Assignment exists but has NO result rows!');
            console.log('Attempting to fix by creating result placeholders...');
            const [indicators] = await conn.query('SELECT id FROM indicators');
            for (const ind of indicators) {
                await conn.query('INSERT IGNORE INTO results (assignment_id, indicator_id) VALUES (?, ?)', [8, ind.id]);
            }
            console.log('Fixed: Created result placeholders for 8.');
        }
    }

    await conn.end();
}

run().catch(console.error);
