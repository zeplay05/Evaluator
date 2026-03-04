const db = require('../config/db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer
const uploadDir = process.env.UPLOAD_DIR || './uploads';

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter (Reject Exe)
const fileFilter = (req, file, cb) => {
    const forbiddenExts = ['.exe', '.bat', '.sh', '.cmd'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (forbiddenExts.includes(ext) || file.mimetype === 'application/x-msdownload') {
        return cb(new Error('Unsupported Media Type: Executables not allowed'), false);
    }
    cb(null, true);
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB
    },
    fileFilter: fileFilter
});

class EvidenceController {

    middleware() {
        return (req, res, next) => {
            const uploader = upload.single('file');
            uploader(req, res, function (err) {
                if (err instanceof multer.MulterError) {
                    if (err.code === 'LIMIT_FILE_SIZE') {
                        return res.status(413).json({ error: 'Payload Too Large: Max file size is 10MB' });
                    }
                    return res.status(400).json({ error: err.message });
                } else if (err) {
                    if (err.message.includes('Unsupported Media Type')) {
                        return res.status(415).json({ error: err.message });
                    }
                    return res.status(400).json({ error: err.message });
                }
                next();
            });
        };
    }

    async uploadEvidence(req, res, next) {
        try {
            const { result_id } = req.body;
            const file = req.file;

            if (!result_id || !file) {
                return res.status(400).json({ error: 'result_id and file are required' });
            }

            uploadedFilePath = file.path;

            // Ensure exact mime-structure checks using file-type
            const FileType = require('file-type');
            const fileTypeResult = await FileType.fromFile(file.path);

            const isExecutable = fileTypeResult && (
                fileTypeResult.mime === 'application/x-msdownload' ||
                fileTypeResult.mime === 'application/x-executable' ||
                fileTypeResult.mime === 'application/x-ms-dos-executable' ||
                fileTypeResult.ext === 'exe' ||
                fileTypeResult.ext === 'msi'
            );

            if (isExecutable) {
                fs.unlinkSync(file.path);
                return res.status(415).json({ error: 'Unsupported Media Type: Executable signatures found' });
            }

            const user = req.user;

            // Verify that the result belongs to this evaluatee
            const result = await db('results')
                .join('assignments', 'results.assignment_id', 'assignments.id')
                .where({ 'results.id': result_id })
                .select('results.*', 'assignments.evaluatee_id')
                .first();

            if (!result) return res.status(404).json({ error: 'Result not found' });

            // Only evaluatee can upload evidence for their own evaluation
            if (user.role === 'Evaluatee' && result.evaluatee_id !== user.id) {
                // Cleanup uploaded file since it's unauthorized
                fs.unlinkSync(file.path);
                return res.status(403).json({ error: 'forbidden' });
            }

            if (result.status === 'locked') {
                fs.unlinkSync(file.path);
                return res.status(400).json({ error: 'Evaluation is locked, cannot add evidence' });
            }

            const [id] = await db('attachments').insert({
                result_id,
                file_path: file.filename,
                original_name: file.originalname,
                mime_type: file.mimetype,
                file_size: file.size
            });

            const newAttachment = await db('attachments').where({ id }).first();
            res.status(201).json(newAttachment);
        } catch (error) {
            // Cleanup on error
            if (req.file) fs.unlinkSync(req.file.path);
            next(error);
        }
    }

    async listEvidence(req, res, next) {
        try {
            if (!req.query.result_id) {
                return res.status(400).json({ error: 'result_id query parameter is required' });
            }

            // Check IDOR conceptually (evaluatee/evaluator only)
            const user = req.user;

            const result = await db('results')
                .join('assignments', 'results.assignment_id', 'assignments.id')
                .where({ 'results.id': req.query.result_id })
                .select('assignments.evaluatee_id', 'assignments.evaluator_id')
                .first();

            if (!result) return res.status(404).json({ error: 'Result not found' });

            if (user.role === 'Evaluatee' && result.evaluatee_id !== user.id) return res.status(403).json({ error: 'forbidden' });
            if (user.role === 'Evaluator' && result.evaluator_id !== user.id) return res.status(403).json({ error: 'forbidden' });

            const attachments = await db('attachments').where({ result_id: req.query.result_id });
            res.status(200).json(attachments);
        } catch (error) {
            next(error);
        }
    }

    async deleteEvidence(req, res, next) {
        try {
            const user = req.user;
            const attachment = await db('attachments')
                .join('results', 'attachments.result_id', 'results.id')
                .join('assignments', 'results.assignment_id', 'assignments.id')
                .where({ 'attachments.id': req.params.id })
                .select('attachments.*', 'assignments.evaluatee_id', 'results.status')
                .first();

            if (!attachment) return res.status(404).json({ error: 'Attachment not found' });

            if (user.role !== 'Admin' && user.id !== attachment.evaluatee_id) {
                return res.status(403).json({ error: 'forbidden' });
            }

            if (attachment.status === 'locked') {
                return res.status(400).json({ error: 'Result is locked' });
            }

            await db('attachments').where({ id: req.params.id }).del();

            // Attempt to remove physical file
            const filePath = path.join(process.env.UPLOAD_DIR || './uploads', attachment.file_path);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new EvidenceController();
