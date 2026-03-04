const db = require('../config/db');

class ReportsController {

    // Normalized 60 (/reports/normalized)
    // Formula:
    // score_1_4: r=(score-1)/3
    // yes_no: 0 or 1
    async getNormalizedReport(req, res, next) {
        try {
            const { period_id, department_id, evaluatee_id } = req.query;

            if (!period_id) return res.status(400).json({ error: 'period_id is required' });

            // Build base query to get all results in the period
            const query = db('results')
                .join('assignments', 'results.assignment_id', 'assignments.id')
                .join('indicators', 'results.indicator_id', 'indicators.id')
                .join('topics', 'indicators.topic_id', 'topics.id')
                .join('users as evaluatee', 'assignments.evaluatee_id', 'evaluatee.id')
                .leftJoin('departments', 'assignments.department_id', 'departments.id')
                .where({ 'assignments.period_id': period_id, 'results.status': 'submitted' })
                .select(
                    'assignments.evaluatee_id',
                    'evaluatee.name as evaluatee_name',
                    'departments.name as department_name',
                    'topics.id as topic_id',
                    'topics.name as topic_name',
                    'topics.weight as topic_weight',
                    'indicators.id as indicator_id',
                    'indicators.name as indicator_name',
                    'indicators.type as indicator_type',
                    'indicators.weight as indicator_weight',
                    'results.score',
                    'results.yes_no'
                );

            if (department_id) query.where({ 'assignments.department_id': department_id });
            if (evaluatee_id) query.where({ 'assignments.evaluatee_id': evaluatee_id });

            // Role-Based Security
            const user = req.user;
            if (user.role === 'Evaluatee') {
                // Evaluatee can ONLY see their own report
                query.where('assignments.evaluatee_id', user.id);
            } else if (user.role === 'Evaluator') {
                // Evaluator can ONLY see reports for evaluatees they are assigned to
                query.where('assignments.evaluator_id', user.id);
            }
            // Admin can see all (no extra filter)

            const rawResults = await query;

            // Group and Calculate
            const userReports = {};

            rawResults.forEach(row => {
                if (!userReports[row.evaluatee_id]) {
                    userReports[row.evaluatee_id] = {
                        evaluatee_id: row.evaluatee_id,
                        evaluatee_name: row.evaluatee_name,
                        department: row.department_name,
                        topics: {},
                        total_normalized_score: 0
                    };
                }

                const user = userReports[row.evaluatee_id];

                if (!user.topics[row.topic_id]) {
                    user.topics[row.topic_id] = {
                        topic_id: row.topic_id,
                        topic_name: row.topic_name,
                        topic_weight: parseFloat(row.topic_weight),
                        indicators: [],
                        topic_normalized_score: 0
                    };
                }

                const topic = user.topics[row.topic_id];

                let r = 0;
                if (row.indicator_type === 'score_1_4') {
                    const score = row.score || 1; // fallback to 1 to avoid negative r if somehow null
                    r = (score - 1) / 3;
                } else if (row.indicator_type === 'yes_no') {
                    r = row.yes_no ? 1 : 0;
                }

                // Apply indicator weight to r
                const indicator_weight = parseFloat(row.indicator_weight);
                const indicator_score = r * indicator_weight;

                topic.indicators.push({
                    indicator_id: row.indicator_id,
                    indicator_name: row.indicator_name,
                    type: row.indicator_type,
                    weight: indicator_weight,
                    raw_score: row.indicator_type === 'score_1_4' ? row.score : row.yes_no,
                    r_value: r,
                    normalized_score: indicator_score
                });

                topic.topic_normalized_score += indicator_score;
            });

            // Sum up topic scores multiplied by topic weights (if formulation requires it, 
            // usually topic_weight represents the max possible score for that topic in the total 60)
            // Standard formula implies: Total = Sum(Topic_Score * Topic_Weight / Max_Topic_Score) 
            // Assuming Topic_Score is already weighted by indicator_weight, we just sum them if they represent the actual points.
            // Let's assume the indicator_weight already factors into the total topic weight, 
            // so we just sum up `topic_normalized_score`.

            const responseArray = Object.values(userReports).map(user => {
                user.topics = Object.values(user.topics);
                user.total_normalized_score = user.topics.reduce((sum, t) => sum + t.topic_normalized_score, 0);
                user.total_normalized_score = parseFloat(user.total_normalized_score.toFixed(2));
                return user;
            });

            res.status(200).json(responseArray);
        } catch (error) {
            next(error);
        }
    }

    // Progress (/reports/progress)
    // returns { department, submitted, total, percent }
    async getProgressReport(req, res, next) {
        try {
            const { period_id } = req.query;

            if (!period_id) return res.status(400).json({ error: 'period_id is required' });

            // Get total results assigned per department for the period
            const totalQuery = await db('results')
                .join('assignments', 'results.assignment_id', 'assignments.id')
                .leftJoin('departments', 'assignments.department_id', 'departments.id')
                .where({ 'assignments.period_id': period_id })
                .groupBy('departments.id', 'departments.name')
                .select('departments.name as department', db.raw('count(results.id) as total'));

            // Get submitted results per department for the period
            const submittedQuery = await db('results')
                .join('assignments', 'results.assignment_id', 'assignments.id')
                .leftJoin('departments', 'assignments.department_id', 'departments.id')
                .where({ 'assignments.period_id': period_id, 'results.status': 'submitted' })
                .groupBy('departments.id', 'departments.name')
                .select('departments.name as department', db.raw('count(results.id) as submitted'));

            const submittedMap = {};
            submittedQuery.forEach(row => {
                const deptName = row.department || 'Unassigned';
                submittedMap[deptName] = parseInt(row.submitted);
            });

            const progress = totalQuery.map(row => {
                const deptName = row.department || 'Unassigned';
                const total = parseInt(row.total);
                const submitted = submittedMap[deptName] || 0;
                const percent = total === 0 ? 0 : parseFloat(((submitted / total) * 100).toFixed(2));

                return {
                    department: deptName,
                    submitted,
                    total,
                    percent
                };
            });

            res.status(200).json(progress);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ReportsController();
