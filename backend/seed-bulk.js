const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const evaluators = [
    { name: 'สมชาย รักดี', email: 'somchai@test.com' },
    { name: 'วิภา แก้วดี', email: 'vipa@test.com' },
    { name: 'อนันต์ สุขใจ', email: 'anan@test.com' }
];

const evaluatees = [
    { name: 'สมศรี มีทรัพย์', email: 'somsri@test.com' },
    { name: 'มานะ ขยันงาน', email: 'mana@test.com' },
    { name: 'ปิติ ใจงาม', email: 'piti@test.com' },
    { name: 'ชูใจ รุ่งเรือง', email: 'chujai@test.com' },
    { name: 'มานี สีทอง', email: 'manee@test.com' },
    { name: 'นันดา ทรัพย์เจริญ', email: 'nanda@test.com' },
    { name: 'สุพจน์ ใจบุญ', email: 'supoj@test.com' },
    { name: 'จันจิรา สุภาพ', email: 'janjira@test.com' }
];

const topics = [
    {
        name: "สมรรถนะที่ 1: การปฏิบัติงานในหน้าที่",
        weight: 20.0,
        indicators: [
            { name: "ความถูกต้องแม่นยำของผลงาน", type: "score_1_4", weight: 5.0, is_evidence_required: 1 },
            { name: "ความรับผิดชอบและวินัยในการทำงาน", type: "score_1_4", weight: 5.0, is_evidence_required: 0 },
            { name: "การปฏิบัติตามระเบียบและข้อบังคับ", type: "yes_no", weight: 5.0, is_evidence_required: 1 },
            { name: "การประสานงานกับหน่วยงานที่เกี่ยวข้อง", type: "score_1_4", weight: 5.0, is_evidence_required: 0 }
        ]
    },
    {
        name: "สมรรถนะที่ 2: พัฒนาการและนวัตกรรม",
        weight: 20.0,
        indicators: [
            { name: "การคิดค้นวิธีการทำงานรูปแบบใหม่", type: "score_1_4", weight: 7.0, is_evidence_required: 1 },
            { name: "การนำเทคโนโลยีดิจิทัลมาประยุกต์ใช้", type: "score_1_4", weight: 7.0, is_evidence_required: 1 },
            { name: "การลดระยะเวลาในการปฏิบัติงาน", type: "yes_no", weight: 6.0, is_evidence_required: 0 }
        ]
    },
    {
        name: "สมรรถนะที่ 3: ระบบมาตรฐานสากล",
        weight: 20.0,
        indicators: [
            { name: "การจัดทำเอกสารคู่มือมาตรฐาน (SOP)", type: "score_1_4", weight: 10.0, is_evidence_required: 1 },
            { name: "การควบคุมคุณภาพและตรวจสอบภายใน", type: "score_1_4", weight: 10.0, is_evidence_required: 1 }
        ]
    },
    {
        name: "สมรรถนะที่ 4: ความสำเร็จและความท้าทาย",
        weight: 20.0,
        indicators: [
            { name: "การบรรลุตัวชี้วัดความสำเร็จ (KPI)", type: "score_1_4", weight: 8.0, is_evidence_required: 1 },
            { name: "การแก้ไขปัญหาเฉพาะหน้าในภาวะวิกฤต", type: "score_1_4", weight: 6.0, is_evidence_required: 0 },
            { name: "ความคิดริเริ่มสร้างสรรค์โครงการใหม่", type: "score_1_4", weight: 6.0, is_evidence_required: 1 }
        ]
    },
    {
        name: "สมรรถนะที่ 5: ภาวะผู้นำและต้นแบบ",
        weight: 20.0,
        indicators: [
            { name: "การเป็นที่ปรึกษาและสอนงาน (Coaching)", type: "score_1_4", weight: 7.0, is_evidence_required: 0 },
            { name: "การสร้างวัฒนธรรมองค์กรที่ดี", type: "score_1_4", weight: 7.0, is_evidence_required: 0 },
            { name: "รางวัลหรือผลงานที่ได้รับการเชิดชูเกียรติ", type: "yes_no", weight: 6.0, is_evidence_required: 1 }
        ]
    }
];

async function seed() {
    const connectionString = process.env.DATABASE_URL || 'mysql://root:@localhost:3306/competency_db';
    const conn = await mysql.createConnection(connectionString);
    const passwordHash = await bcrypt.hash('password123', 10);

    try {
        console.log('--- BULK SEEDING START ---');

        // 1. Clear Data
        console.log('Clearing existing data...');
        await conn.query('SET FOREIGN_KEY_CHECKS = 0');
        await conn.query('TRUNCATE TABLE results');
        await conn.query('TRUNCATE TABLE assignments');
        await conn.query('TRUNCATE TABLE periods');
        await conn.query('TRUNCATE TABLE indicators');
        await conn.query('TRUNCATE TABLE topics');
        // Keep 'Mewie' user, delete others
        await conn.query('DELETE FROM users WHERE name != ?', ['Mewie']);
        await conn.query('SET FOREIGN_KEY_CHECKS = 1');

        // 2. Create Periods
        console.log('Creating assessment periods...');
        const [pRes] = await conn.query('INSERT INTO periods (name, start_date, end_date) VALUES (?, ?, ?)',
            ['ปีงบประมาณ 2569 - รอบที่ 1', '2026-01-01', '2026-06-30']);
        const periodId = pRes.insertId;

        // 3. Create Topics & Indicators
        console.log('Inserting topics and indicators...');
        const indicatorIds = [];
        for (const t of topics) {
            const [tRes] = await conn.query('INSERT INTO topics (name, weight) VALUES (?, ?)', [t.name, t.weight]);
            const topicId = tRes.insertId;
            for (const ind of t.indicators) {
                const [iRes] = await conn.query(
                    'INSERT INTO indicators (topic_id, name, type, weight, is_evidence_required) VALUES (?, ?, ?, ?, ?)',
                    [topicId, ind.name, ind.type, ind.weight, ind.is_evidence_required]
                );
                indicatorIds.push(iRes.insertId);
            }
        }

        // 4. Create Users (Evaluators)
        console.log('Creating evaluators...');
        const evaluatorIds = [];
        // Include 'Mewie'
        const [mewieRows] = await conn.query('SELECT id FROM users WHERE name = ?', ['Mewie']);
        if (mewieRows.length > 0) evaluatorIds.push(mewieRows[0].id);

        for (const u of evaluators) {
            const [uRes] = await conn.query(
                'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
                [u.email, passwordHash, u.name, 'Evaluator']
            );
            evaluatorIds.push(uRes.insertId);
        }

        // 5. Create Users (Evaluatees)
        console.log('Creating evaluatees...');
        const evaluateeIds = [];
        for (const u of evaluatees) {
            const [uRes] = await conn.query(
                'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
                [u.email, passwordHash, u.name, 'Evaluatee']
            );
            evaluateeIds.push(uRes.insertId);
        }

        // 6. Create Random Assignments
        console.log('Creating assignments and results...');
        for (const eeId of evaluateeIds) {
            // Pick a random evaluator
            const erId = evaluatorIds[Math.floor(Math.random() * evaluatorIds.length)];

            const [aRes] = await conn.query(
                'INSERT INTO assignments (evaluator_id, evaluatee_id, period_id) VALUES (?, ?, ?)',
                [erId, eeId, periodId]
            );
            const assignmentId = aRes.insertId;

            // Create results templates
            for (const indId of indicatorIds) {
                await conn.query(
                    'INSERT INTO results (assignment_id, indicator_id) VALUES (?, ?)',
                    [assignmentId, indId]
                );
            }
        }

        console.log('--- BULK SEEDING COMPLETED SUCCESSFULLY ---');
        console.log(`Evaluators created: ${evaluators.length + 1}`);
        console.log(`Evaluatees created: ${evaluatees.length}`);
        console.log(`Assignments created: ${evaluateeIds.length}`);

        process.exit(0);
    } catch (err) {
        console.error('Error during bulk seeding:', err);
        process.exit(1);
    }
}

seed();
