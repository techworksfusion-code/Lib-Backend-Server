import express from 'express';
import { auth } from '../middleware/auth.js';
import { getStatus, reconnect, remind, send, sendMonthEndReminders } from '../controllers/whatsappController.js';

const router = express.Router();

router.get('/status', auth, getStatus);
router.post('/reconnect', auth, reconnect);
router.post('/send', auth, send);
router.post('/remind', auth, remind);
router.post('/month-end', auth, async (req, res) => {
  try {
    const result = await sendMonthEndReminders();
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ message: 'Error sending month-end reminders', error: error.message });
  }
});

export default router;
