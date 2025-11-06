import { Router } from 'express';
import { analyzeHandler } from '../controllers/analyze.controller.js';
const router = Router();
router.post('/', analyzeHandler);
export default router;