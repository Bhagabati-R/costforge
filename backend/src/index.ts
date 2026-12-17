import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));

// Rate limiting
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use('/api/', apiLimiter);

app.use(express.json({ limit: '10kb' }));

// Routes
import workloadRoutes from './routes/workload.js';
import reportRoutes from './routes/report.js';
import leadRoutes from './routes/lead.js';
import extractRoutes from './routes/extract.js';

app.use('/api/workloads', workloadRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/extract', extractRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
