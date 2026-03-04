const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

async function init() {
    const connectionString = process.env.DATABASE_URL || 'mysql://root:@localhost:3306/competency_db';
    const url = new URL(connectionString);
    const dbName = url.pathname.substring(1);

    const connectionConfig = {
        host: url.hostname,
        port: url.port || 3306,
        user: url.username,
        password: url.password,
        multipleStatements: true
    };

    console.log(`Connecting to MySQL at ${connectionConfig.host}:${connectionConfig.port}...`);

    try {
        const connection = await mysql.createConnection(connectionConfig);

        console.log(`Creating database "${dbName}" if it doesn't exist...`);
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
        await connection.query(`USE \`${dbName}\`;`);

        const schemaPath = path.join(__dirname, 'src', 'schema.sql');
        console.log(`Reading schema from ${schemaPath}...`);
        let schema = fs.readFileSync(schemaPath, 'utf8');

        // Remove the CREATE DATABASE and USE statements from schema if they exist to avoid conflicts
        schema = schema.replace(/CREATE DATABASE IF NOT EXISTS.*?;/i, '');
        schema = schema.replace(/USE `.*?`;/i, '');

        console.log(`Executing schema...`);
        await connection.query(schema);

        console.log('Database initialization complete!');
        await connection.end();
        process.exit(0);
    } catch (err) {
        console.error('Error during database initialization:', err.message);
        process.exit(1);
    }
}

init();
