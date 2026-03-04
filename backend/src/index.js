const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}


// Swagger UI configuration
const swaggerUi = require('swagger-ui-express');
let swaggerDocument = {};
try {
    swaggerDocument = JSON.parse(fs.readFileSync(path.join(__dirname, 'openapi.json'), 'utf8'));
} catch (err) {
    console.log('No openapi.json found or failed to parse, swagger unavailable');
}
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Serve static documentation (OpenAPI)
app.get('/openapi.json', (req, res) => {
    res.sendFile(path.join(__dirname, 'openapi.json'));
});

// Import Routes
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const departmentsRoutes = require('./routes/departments');
const topicsRoutes = require('./routes/topics');
const indicatorsRoutes = require('./routes/indicators');
const periodsRoutes = require('./routes/periods');
const assignmentsRoutes = require('./routes/assignments');
const resultsRoutes = require('./routes/results');
const evidenceRoutes = require('./routes/evidence');
const reportsRoutes = require('./routes/reports');

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

app.use('/api/auth', authRoutes);

app.use('/api/users', usersRoutes);
app.use('/api/departments', departmentsRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/indicators', indicatorsRoutes);
app.use('/api/periods', periodsRoutes);
app.use('/api/assignments', assignmentsRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/reports', reportsRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
