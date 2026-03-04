const db = require('../config/db');
const { applyQueryFilters } = require('../utils/queryHelper');

class PeriodsController {
    async list(req, res, next) {
        try {
            const query = db('periods').select('*');
            const searchFields = ['name'];

            const result = await applyQueryFilters(query, 'periods', req.query, searchFields);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async get(req, res, next) {
        try {
            const period = await db('periods').where({ id: req.params.id }).first();
            if (!period) return res.status(404).json({ error: 'Period not found' });
            res.status(200).json(period);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { name, start_date, end_date, active } = req.body;
            if (!name || !start_date || !end_date) {
                return res.status(400).json({ error: 'Name, start_date, and end_date are required' });
            }

            const [id] = await db('periods').insert({
                name,
                start_date,
                end_date,
                active: active !== undefined ? active : true
            });

            const newPeriod = await db('periods').where({ id }).first();
            res.status(201).json(newPeriod);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { name, start_date, end_date, active } = req.body;
            const updates = {};

            if (name !== undefined) updates.name = name;
            if (start_date !== undefined) updates.start_date = start_date;
            if (end_date !== undefined) updates.end_date = end_date;
            if (active !== undefined) updates.active = active;

            const updatedLines = await db('periods').where({ id: req.params.id }).update(updates);
            if (updatedLines === 0) return res.status(404).json({ error: 'Period not found' });

            const updatedPeriod = await db('periods').where({ id: req.params.id }).first();
            res.status(200).json(updatedPeriod);
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const deletedLines = await db('periods').where({ id: req.params.id }).del();
            if (deletedLines === 0) return res.status(404).json({ error: 'Period not found' });
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new PeriodsController();
