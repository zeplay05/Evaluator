const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

const topics = [
    {
        name: "สมรรถนะที่ 1: การปฏิบัติงานในหน้าที่ให้ถูกต้อง",
        weight: 20.0,
        indicators: [
            { name: "ทำงานตรงตามเวลาที่กำหนด", type: "yes_no", weight: 5.0, is_evidence_required: 0 },
            { name: "ความถูกต้องของงานตามระเบียบ", type: "score_1_4", weight: 15.0, is_evidence_required: 1 }
        ]
    },
    {
        name: "สมรรถนะที่ 2: การพัฒนาการทำงานให้ดีขึ้น",
        weight: 20.0,
        indicators: [
            { name: "เสนอแนวทางการลดขั้นตอนการทำงาน", type: "score_1_4", weight: 10.0, is_evidence_required: 1 },
            { name: "เรียนรู้เทคโนโลยีใหม่มาใช้ในงาน", type: "yes_no", weight: 10.0, is_evidence_required: 0 }
        ]
    },
    {
        name: "สมรรถนะที่ 3: การกำหนดมาตรฐานการทำงาน",
        weight: 20.0,
        indicators: [
            { name: "จัดทำคู่มือการปฏิบัติงาน", type: "score_1_4", weight: 20.0, is_evidence_required: 1 }
        ]
    },
    {
        name: "สมรรถนะที่ 4: การริเริ่มท้าทายเป้าหมายใหม่",
        weight: 20.0,
        indicators: [
            { name: "ตั้งเป้าหมายโครงการที่เกินกว่าค่ามาตรฐาน", type: "score_1_4", weight: 10.0, is_evidence_required: 1 },
            { name: "แก้ปัญหาวิกฤตของหน่วยงานได้สำเร็จ", type: "score_1_4", weight: 10.0, is_evidence_required: 0 }
        ]
    },
    {
        name: "สมรรถนะที่ 5: การเป็นต้นแบบของความสำเร็จ",
        weight: 20.0,
        indicators: [
            { name: "ได้รับรางวัลเชิดชูเกียรติ", type: "yes_no", weight: 10.0, is_evidence_required: 1 },
            { name: "เป็นวิทยากรแบ่งปันความรู้ภายใน", type: "yes_no", weight: 10.0, is_evidence_required: 0 }
        ]
    }
];

async function seed() {
    const conn = await mysql.createConnection(process.env.DATABASE_URL);

    try {
        console.log('Clearing existing evaluation data (topics/indicators)...');
        // We use TRUNCATE or DELETE depending on constraints. DELETE CASCADE should handle it.
        await conn.query('SET FOREIGN_KEY_CHECKS = 0');
        await conn.query('DELETE FROM topics');
        await conn.query('DELETE FROM indicators');
        await conn.query('DELETE FROM results');
        await conn.query('SET FOREIGN_KEY_CHECKS = 1');

        for (const t of topics) {
            console.log(`Inserting topic: ${t.name}...`);
            const [tRes] = await conn.query('INSERT INTO topics (name, weight) VALUES (?, ?)', [t.name, t.weight]);
            const topicId = tRes.insertId;

            for (const ind of t.indicators) {
                await conn.query(
                    'INSERT INTO indicators (topic_id, name, type, weight, is_evidence_required) VALUES (?, ?, ?, ?, ?)',
                    [topicId, ind.name, ind.type, ind.weight, ind.is_evidence_required]
                );
            }
        }

        console.log('Regenerating result placeholders for existing assignments...');
        const [assignments] = await conn.query('SELECT id FROM assignments');
        const [indicators] = await conn.query('SELECT id FROM indicators');

        for (const ass of assignments) {
            for (const ind of indicators) {
                await conn.query('INSERT IGNORE INTO results (assignment_id, indicator_id) VALUES (?, ?)', [ass.id, ind.id]);
            }
        }

        console.log('Evaluation data seeded successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
}

seed();
