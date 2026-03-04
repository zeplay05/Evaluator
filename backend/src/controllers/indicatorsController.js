const db = require('../config/db');
const { applyQueryFilters } = require('../utils/queryHelper');

class IndicatorsController {
    async list(req, res, next) {
        try {
            const query = db('indicators').select('*');
            const searchFields = ['name'];

            if (req.query.topic_id) {
                query.where({ topic_id: req.query.topic_id });
            }

            const result = await applyQueryFilters(query, 'indicators', req.query, searchFields);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async get(req, res, next) {
        try {
            const indicator = await db('indicators').where({ id: req.params.id }).first();
            if (!indicator) return res.status(404).json({ error: 'Indicator not found' });
            res.status(200).json(indicator);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { topic_id, name, type, weight, is_evidence_required, criteria_yes_no, active } = req.body;
            if (!topic_id || !name) return res.status(400).json({ error: 'Topic ID and name are required' });

            // Check if topic exists
            const topic = await db('topics').where({ id: topic_id }).first();
            if (!topic) return res.status(400).json({ error: 'Topic not found' });

            const [id] = await db('indicators').insert({
                topic_id,
                name,
                type: type || 'score_1_4',
                weight: weight || 0.00,
                is_evidence_required: is_evidence_required || false,
                criteria_yes_no: criteria_yes_no !== undefined ? criteria_yes_no : null,
                active: active !== undefined ? active : true
            });


            const newIndicator = await db('indicators').where({ id }).first();
            res.status(201).json(newIndicator);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { topic_id, name, type, weight, is_evidence_required, criteria_yes_no, active } = req.body;
            const updates = {};

            if (topic_id !== undefined) {
                const topic = await db('topics').where({ id: topic_id }).first();
                if (!topic) return res.status(400).json({ error: 'Topic not found' });
                updates.topic_id = topic_id;
            }
            if (name !== undefined) updates.name = name;
            if (type !== undefined) updates.type = type;
            if (weight !== undefined) updates.weight = weight;
            if (is_evidence_required !== undefined) updates.is_evidence_required = is_evidence_required;
            if (criteria_yes_no !== undefined) updates.criteria_yes_no = criteria_yes_no;
            if (active !== undefined) updates.active = active;


            const updatedLines = await db('indicators').where({ id: req.params.id }).update(updates);
            if (updatedLines === 0) return res.status(404).json({ error: 'Indicator not found' });

            const updatedIndicator = await db('indicators').where({ id: req.params.id }).first();
            res.status(200).json(updatedIndicator);
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const deletedLines = await db('indicators').where({ id: req.params.id }).del();
            if (deletedLines === 0) return res.status(404).json({ error: 'Indicator not found' });
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new IndicatorsController();
