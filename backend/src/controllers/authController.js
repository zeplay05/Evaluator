const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthController {
    async register(req, res, next) {
        try {
            const { email, name, password, role, department_id } = req.body;

            if (!email || !name || !password) {
                return res.status(400).json({ error: 'Email, name, and password are required' });
            }

            // Requirement: Register only Evaluator or Evaluatee
            if (role === 'Admin') {
                return res.status(403).json({ error: 'Cannot register as Admin' });
            }

            const targetRole = (role === 'Evaluator' || role === 'Evaluatee') ? role : 'Evaluatee';

            // Check if user exists
            const existingUser = await db('users').where({ email }).first();
            if (existingUser) {
                return res.status(409).json({ error: 'Email already exists' });
            }

            const password_hash = await bcrypt.hash(password, 10);

            const [userId] = await db('users').insert({
                email,
                name,
                password_hash,
                department_id: department_id || null,
                role: targetRole
            });


            res.status(201).json({ message: 'User registered successfully', userId });
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required' });
            }

            const user = await db('users').where({ email }).first();

            if (!user) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const isValidPassword = await bcrypt.compare(password, user.password_hash);

            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role, department_id: user.department_id },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );

            res.status(200).json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    department_id: user.department_id
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
