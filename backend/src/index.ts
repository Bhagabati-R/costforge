import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));

// Rate limiting
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use('/api/', apiLimiter);

// Stricter per-IP limits on the abuse-prone endpoints
const leadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { success: false, error: 'Too many submissions. Please try again later.' } });
const extractLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 20, message: { success: false, error: 'Too many AI requests. Please use the manual form or try later.', fallback: 'manual' } });
app.use('/api/leads', leadLimiter);
app.use('/api/extract', extractLimiter);

app.use(express.json({ limit: '200kb' }));

// Routes
import workloadRoutes from './routes/workload.js';
import reportRoutes from './routes/report.js';
import leadRoutes from './routes/lead.js';
import extractRoutes from './routes/extract.js';
import shareRoutes from './routes/share.js';

app.use('/api/workloads', workloadRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/extract', extractRoutes);
app.use('/', shareRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


