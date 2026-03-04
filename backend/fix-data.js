const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function run() {
    const conn = await mysql.createConnection(process.env.DATABASE_URL);

    // 1. Get all users
    const [users] = await conn.query('SELECT id, name, email, role FROM users');
    console.log('USERS IN DB:');
    console.log(users);

    // 2. Find "Mewie" (Evaluator)
    const mewie = users.find(u => u.name === 'Mewie' && u.role === 'Evaluator');
    if (!mewie) {
        console.log('Mewie (Evaluator) not found.');
        // Maybe search by role if name is different
        const evaluators = users.filter(u => u.role === 'Evaluator');
        console.log('Available Evaluators:', evaluators);
    }

    // 3. Find or Create an Evaluatee
    let evaluatee = users.find(u => u.role === 'Evaluatee');
    if (!evaluatee) {
        console.log('No Evaluatee found. Creating one...');
        const [res] = await conn.query('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
            ['evaluatee1@test.com', 'dummy', 'น้องทดสอบ(เป้าหมาย)', 'Evaluatee']);
        evaluatee = { id: res.insertId, name: 'น้องทดสอบ(เป้าหมาย)' };
    }

    // 4. Create assignment if Mewie exists
    const targetEvaluator = mewie || users.find(u => u.role === 'Evaluator');

    if (targetEvaluator && evaluatee) {
        console.log(`Assigning ${evaluatee.name} to ${targetEvaluator.name}...`);
        // Check if period exists
        const [periods] = await conn.query('SELECT id FROM periods LIMIT 1');
        let periodId;
        if (periods.length === 0) {
            const [pRes] = await conn.query('INSERT INTO periods (name, start_date, end_date) VALUES (?, ?, ?)',
                ['รอบการประเมินที่ 1/2569', '2026-01-01', '2026-12-31']);
            periodId = pRes.insertId;
        } else {
            periodId = periods[0].id;
        }

        const [aRes] = await conn.query('INSERT IGNORE INTO assignments (evaluator_id, evaluatee_id, period_id) VALUES (?, ?, ?)',
            [targetEvaluator.id, evaluatee.id, periodId]);

        let assignmentId;
        if (aRes.insertId) {
            assignmentId = aRes.insertId;
        } else {
            const [existing] = await conn.query('SELECT id FROM assignments WHERE evaluator_id = ? AND evaluatee_id = ? AND period_id = ?',
                [targetEvaluator.id, evaluatee.id, periodId]);
            assignmentId = existing[0].id;
        }

        // 5. Ensure results exist for this assignment
        console.log(`Creating result placeholders for assignment ID: ${assignmentId}...`);
        const [indicators] = await conn.query('SELECT id FROM indicators');
        for (const ind of indicators) {
            await conn.query('INSERT IGNORE INTO results (assignment_id, indicator_id) VALUES (?, ?)',
                [assignmentId, ind.id]);
        }

        console.log('Assignment completed successfully.');
    } else {
        console.log('Could not perform assignment: Missing Evaluator or Evaluatee.');
    }

    await conn.end();
}

run().catch(console.error);
