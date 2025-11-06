import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import connectDB from './src/config/db.js';
import analyzeRoutes from './src/routes/analyze.routes.js';


dotenv.config();


const app = express();


// --- Security & JSON ---
app.use(helmet());
app.use(express.json({ limit: '5mb' }));


// --- CORS ---
// const allowed = process.env.CORS_ORIGIN?.split(',').map(s => s.trim());
app.use(cors());  //it allows requests from any origin


// --- Logger (optional) ---
app.use(morgan('dev'));
app.get('/', (_req, res) => res.send('AutoTrender Backend is running'));

// --- Healthcheck ---
app.get('/health', (_req, res) => res.json({ ok: true, service: 'autotrendr-backend' }));


// --- Routes ---
app.use('/api/analyze', analyzeRoutes);


// --- Start ---
const PORT = process.env.PORT || 5000;
await connectDB();
app.listen(PORT, () => console.log(`⚡ AutoTrender API running on http://localhost:${PORT}`));