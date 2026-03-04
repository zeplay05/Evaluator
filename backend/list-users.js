const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
    const conn = await mysql.createConnection(process.env.DATABASE_URL);
    const [users] = await conn.query('SELECT id, name, role, email FROM users');
    console.log(JSON.stringify(users, null, 2));
    await conn.end();
}

run().catch(console.error);
