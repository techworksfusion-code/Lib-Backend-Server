import express from 'express';
import { auth } from '../middleware/auth.js';
import { getAll, update } from '../controllers/seatController.js';

const router = express.Router();

router.get('/', auth, getAll);
router.put('/:id', auth, update);

export default router;