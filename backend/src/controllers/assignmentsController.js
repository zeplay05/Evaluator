const db = require('../config/db');
const { applyQueryFilters } = require('../utils/queryHelper');

class AssignmentsController {
    async list(req, res, next) {
        try {
            const query = db('assignments')
                .join('users as evaluator', 'assignments.evaluator_id', 'evaluator.id')
                .join('users as evaluatee', 'assignments.evaluatee_id', 'evaluatee.id')
                .join('periods', 'assignments.period_id', 'periods.id')
                .leftJoin('departments', 'assignments.department_id', 'departments.id')
                .select(
                    'assignments.*',
                    'evaluator.name as evaluator_name',
                    'evaluatee.name as evaluatee_name',
                    'periods.name as period_name',
                    'departments.name as department_name'
                );

            const searchFields = ['evaluator.name', 'evaluatee.name', 'periods.name'];

            // Role-Based Filtering (IDOR Protection)
            const user = req.user;
            if (user.role === 'Evaluator') {
                query.where('assignments.evaluator_id', user.id);
            } else if (user.role === 'Evaluatee') {
                query.where('assignments.evaluatee_id', user.id);
            }
            // Admin can see all

            // Additional Filters from query
            if (req.query.period_id) query.where({ 'assignments.period_id': req.query.period_id });
            if (req.query.evaluator_id && user.role === 'Admin') query.where({ 'assignments.evaluator_id': req.query.evaluator_id });
            if (req.query.evaluatee_id && user.role === 'Admin') query.where({ 'assignments.evaluatee_id': req.query.evaluatee_id });
            if (req.query.department_id) query.where({ 'assignments.department_id': req.query.department_id });
            if (req.query.status) query.where({ 'assignments.status': req.query.status });

            const result = await applyQueryFilters(query, 'assignments', req.query, searchFields);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async get(req, res, next) {
        try {
            const assignment = await db('assignments')
                .where({ 'assignments.id': req.params.id })
                .join('users as evaluator', 'assignments.evaluator_id', 'evaluator.id')
                .join('users as evaluatee', 'assignments.evaluatee_id', 'evaluatee.id')
                .join('periods', 'assignments.period_id', 'periods.id')
                .leftJoin('departments', 'assignments.department_id', 'departments.id')
                .select(
                    'assignments.*',
                    'evaluator.name as evaluator_name',
                    'evaluatee.name as evaluatee_name',
                    'periods.name as period_name',
                    'departments.name as department_name'
                )
                .first();

            if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

            // IDOR Guard
            const user = req.user;
            if (user.role === 'Evaluator' && assignment.evaluator_id !== user.id) {
                return res.status(403).json({ error: 'forbidden' });
            }
            if (user.role === 'Evaluatee' && assignment.evaluatee_id !== user.id) {
                return res.status(403).json({ error: 'forbidden' });
            }

            res.status(200).json(assignment);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { evaluator_id, evaluatee_id, period_id, department_id, status } = req.body;
            if (!evaluator_id || !evaluatee_id || !period_id) {
                return res.status(400).json({ error: 'Evaluator, evaluatee, and period are required' });
            }

            // Check unique constraint manually to return specific 409 error
            const existing = await db('assignments').where({ evaluator_id, evaluatee_id, period_id }).first();
            if (existing) {
                return res.status(409).json({ error: 'DUPLICATE_ASSIGNMENT' });
            }

            const [id] = await db('assignments').insert({
                evaluator_id,
                evaluatee_id,
                period_id,
                department_id: department_id || null,
                status: status || 'active'
            });

            // Generate initial blank evaluation results based on active indicators for this period
            // 1. Get all active indicators (you might want to scope by department if topics are department specific, 
            // but schema says indicators belong to topics, and topics are global)
            const activeIndicators = await db('indicators')
                .join('topics', 'indicators.topic_id', 'topics.id')
                .where('indicators.active', true)
                .andWhere('topics.active', true)
                .select('indicators.id');

            const resultsToInsert = activeIndicators.map(ind => ({
                assignment_id: id,
                indicator_id: ind.id,
                status: 'draft'
            }));

            if (resultsToInsert.length > 0) {
                await db('results').insert(resultsToInsert);
            }

            const newAssignment = await db('assignments').where({ id }).first();
            res.status(201).json(newAssignment);
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'DUPLICATE_ASSIGNMENT' });
            }
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { status } = req.body; // Usually only status (cancelled, active) is updated
            const updates = {};

            if (status !== undefined) updates.status = status;

            const updatedLines = await db('assignments').where({ id: req.params.id }).update(updates);
            if (updatedLines === 0) return res.status(404).json({ error: 'Assignment not found' });

            const updatedAssignment = await db('assignments').where({ id: req.params.id }).first();
            res.status(200).json(updatedAssignment);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AssignmentsController();
