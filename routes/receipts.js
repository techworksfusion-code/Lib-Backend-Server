import express from 'express';
import { auth } from '../middleware/auth.js';
import { generate, getById } from '../controllers/receiptController.js';

const router = express.Router();

router.post('/generate', auth, generate);
router.get('/:id', auth, getById);

export default router;