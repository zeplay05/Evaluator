const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

async function seed() {
    const connectionString = process.env.DATABASE_URL || 'mysql://root:@localhost:3306/competency_db';
    const url = new URL(connectionString);
    const dbName = url.pathname.substring(1);

    const connectionConfig = {
        host: url.hostname,
        port: url.port || 3306,
        user: url.username,
        password: url.password,
        database: dbName
    };

    try {
        const connection = await mysql.createConnection(connectionConfig);

        const email = 'admin@example.com';
        const password = 'admin123';
        const name = 'System Admin';
        const role = 'Admin';

        console.log(`Checking if admin "${email}" exists...`);
        const [rows] = await connection.query('SELECT * FROM users WHERE email = ?', [email]);

        if (rows.length === 0) {
            console.log('Creating default admin account...');
            const passwordHash = await bcrypt.hash(password, 10);
            await connection.query(
                'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
                [email, passwordHash, name, role]
            );
            console.log('-----------------------------------');
            console.log('Default Admin Created:');
            console.log(`Email: ${email}`);
            console.log(`Password: ${password}`);
            console.log('-----------------------------------');
        } else {
            console.log('Admin account already exists.');
        }

        // Also add some base topics/indicators so the dashboard isn't empty
        const [topicRows] = await connection.query('SELECT * FROM topics LIMIT 1');
        if (topicRows.length === 0) {
            console.log('Adding sample topics and indicators...');
            const [res] = await connection.query('INSERT INTO topics (name, weight) VALUES (?, ?)', ['สมรรถนะที่ 1: การจัดการเรียนรู้', 40.00]);
            const topicId = res.insertId;
            await connection.query('INSERT INTO indicators (topic_id, name, weight, is_evidence_required) VALUES (?, ?, ?, ?)',
                [topicId, 'การออกแบบหน่วยการเรียนรู้', 10.00, 1]);
            await connection.query('INSERT INTO indicators (topic_id, name, weight, is_evidence_required) VALUES (?, ?, ?, ?)',
                [topicId, 'การจัดกิจกรรมการเรียนรู้', 10.00, 0]);
            console.log('Sample data added.');
        }

        await connection.end();
        process.exit(0);
    } catch (err) {
        console.error('Error during seeding:', err.message);
        process.exit(1);
    }
}

seed();
