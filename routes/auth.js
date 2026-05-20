import express from 'express';
import {
  login,
  logout,
  sendOtp,
  verifyOtp,
  register,
  verifyRegistration,
  requestPasswordReset,
  resetPassword,
} from '../controllers/authController.js';

const router = express.Router();

router.post('/login',              login);
router.post('/logout',             logout);
router.post('/send-otp',           sendOtp);
router.post('/verify-otp',         verifyOtp);
router.post('/register',           register);
router.post('/verify-registration', verifyRegistration);
router.post('/request-password-reset', requestPasswordReset);
router.post('/reset-password',     resetPassword);

export default router;
