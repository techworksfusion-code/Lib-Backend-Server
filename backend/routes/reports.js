import express from 'express';
import { auth } from '../middleware/auth.js';
import { exportPdf, getDashboard, getFinancial } from '../controllers/reportController.js';

const router = express.Router();

router.get('/dashboard', auth, getDashboard);
router.get('/financial', auth, getFinancial);
router.get('/export/pdf', auth, exportPdf);

export default router;
