const db = require('../config/db');
const { applyQueryFilters } = require('../utils/queryHelper');
const bcrypt = require('bcryptjs');

class UsersController {
    async list(req, res, next) {
        try {
            const query = db('users').select('id', 'email', 'name', 'role', 'department_id', 'created_at');
            const searchFields = ['name', 'email'];

            const result = await applyQueryFilters(query, 'users', req.query, searchFields);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async get(req, res, next) {
        try {
            const user = await db('users').where({ id: req.params.id }).select('id', 'email', 'name', 'role', 'department_id', 'created_at').first();
            if (!user) return res.status(404).json({ error: 'User not found' });
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { email, name, password, role, department_id } = req.body;

            if (!email || !name || !password) {
                return res.status(400).json({ error: 'Email, name and password are required' });
            }

            const existingUser = await db('users').where({ email }).first();
            if (existingUser) return res.status(409).json({ error: 'Email already exists' });

            const password_hash = await bcrypt.hash(password, 10);

            const [id] = await db('users').insert({
                email, name, password_hash, role: role || 'Evaluatee', department_id: department_id || null
            });

            const newUser = await db('users').where({ id }).select('id', 'email', 'name', 'role', 'department_id').first();
            res.status(201).json(newUser);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { name, role, department_id, password } = req.body;
            const updates = {};

            if (name) updates.name = name;
            if (role) updates.role = role;
            if (department_id !== undefined) updates.department_id = department_id;
            if (password) updates.password_hash = await bcrypt.hash(password, 10);

            const updatedLines = await db('users').where({ id: req.params.id }).update(updates);
            if (updatedLines === 0) return res.status(404).json({ error: 'User not found' });

            const updatedUser = await db('users').where({ id: req.params.id }).select('id', 'email', 'name', 'role', 'department_id').first();
            res.status(200).json(updatedUser);
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const deletedLines = await db('users').where({ id: req.params.id }).del();
            if (deletedLines === 0) return res.status(404).json({ error: 'User not found' });
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UsersController();
