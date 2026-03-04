const db = require('../config/db');
const { applyQueryFilters } = require('../utils/queryHelper');

class TopicsController {
    async list(req, res, next) {
        try {
            const query = db('topics').select('*');
            const searchFields = ['name'];

            const result = await applyQueryFilters(query, 'topics', req.query, searchFields);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async get(req, res, next) {
        try {
            const topic = await db('topics').where({ id: req.params.id }).first();
            if (!topic) return res.status(404).json({ error: 'Topic not found' });
            res.status(200).json(topic);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { name, weight, active } = req.body;
            if (!name) return res.status(400).json({ error: 'Name is required' });

            const [id] = await db('topics').insert({
                name,
                weight: weight || 0.00,
                active: active !== undefined ? active : true
            });

            const newTopic = await db('topics').where({ id }).first();
            res.status(201).json(newTopic);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { name, weight, active } = req.body;
            const updates = {};

            if (name !== undefined) updates.name = name;
            if (weight !== undefined) updates.weight = weight;
            if (active !== undefined) updates.active = active;

            const updatedLines = await db('topics').where({ id: req.params.id }).update(updates);
            if (updatedLines === 0) return res.status(404).json({ error: 'Topic not found' });

            const updatedTopic = await db('topics').where({ id: req.params.id }).first();
            res.status(200).json(updatedTopic);
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const deletedLines = await db('topics').where({ id: req.params.id }).del();
            if (deletedLines === 0) return res.status(404).json({ error: 'Topic not found' });
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new TopicsController();
