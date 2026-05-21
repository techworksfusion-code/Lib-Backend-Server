import express from 'express';
import { auth } from '../middleware/auth.js';
import { getAll, update } from '../controllers/settingsController.js';

const router = express.Router();

router.get('/', auth, getAll);
router.put('/', auth, update);

export default router;