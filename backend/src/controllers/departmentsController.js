const db = require('../config/db');
const { applyQueryFilters } = require('../utils/queryHelper');

class DepartmentsController {
    async list(req, res, next) {
        try {
            const query = db('departments').select('*');
            const searchFields = ['name'];

            const result = await applyQueryFilters(query, 'departments', req.query, searchFields);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async get(req, res, next) {
        try {
            const department = await db('departments').where({ id: req.params.id }).first();
            if (!department) return res.status(404).json({ error: 'Department not found' });
            res.status(200).json(department);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { name } = req.body;
            if (!name) return res.status(400).json({ error: 'Name is required' });

            const [id] = await db('departments').insert({ name });
            const newDepartment = await db('departments').where({ id }).first();
            res.status(201).json(newDepartment);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { name } = req.body;
            if (!name) return res.status(400).json({ error: 'Name is required' });

            const updatedLines = await db('departments').where({ id: req.params.id }).update({ name });
            if (updatedLines === 0) return res.status(404).json({ error: 'Department not found' });

            const updatedDepartment = await db('departments').where({ id: req.params.id }).first();
            res.status(200).json(updatedDepartment);
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const deletedLines = await db('departments').where({ id: req.params.id }).del();
            if (deletedLines === 0) return res.status(404).json({ error: 'Department not found' });
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DepartmentsController();
