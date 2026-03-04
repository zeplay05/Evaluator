const knex = require('knex');
const dotenv = require('dotenv');

dotenv.config();

// Parse DATABASE_URL if provided, else use default local config
const dbUrl = process.env.DATABASE_URL || 'mysql://root:rootpassword@localhost:3306/competency_db';

const db = knex({
  client: 'mysql2',
  connection: dbUrl,
  pool: { min: 2, max: 10 }
});

module.exports = db;
