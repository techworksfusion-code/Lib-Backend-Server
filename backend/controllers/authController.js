import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { readData, writeData, getNextId } from '../utils/storage.js';
import { sendOtpEmail } from '../utils/email.js';

const otpStore = new Map();

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  const bufferA = Buffer.from(key, 'hex');
  const bufferB = Buffer.from(derivedKey, 'hex');
  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
};

const issueToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'default_secret', {
    expiresIn: '7d',
  });

const makeOtpKey = (type, identifier) => `${type}:${identifier}`;

const createOtpSession = (type, identifier, otp) => {
  const expirySecs = Number(process.env.OTP_EXPIRY_SECONDS || 300);
  otpStore.set(makeOtpKey(type, identifier), {
    otpCode: otp,
    expiresAt: Date.now() + expirySecs * 1000,
  });
};

const getOtpSession = (type, identifier) => otpStore.get(makeOtpKey(type, identifier));

const clearOtpSession = (type, identifier) => otpStore.delete(makeOtpKey(type, identifier));

const generateOtp = () => String(crypto.randomInt(100000, 1000000)).padStart(6, '0');

const findUserBy = async (field, value) => {
  const users = await readData('users');
  const normalizedValue = typeof value === 'string' ? value.trim().toLowerCase() : value;

  if (field === 'email') {
    return users.find((user) => typeof user.email === 'string' && user.email.trim().toLowerCase() === normalizedValue);
  }

  if (field === 'username') {
    return users.find((user) => typeof user.username === 'string' && user.username.trim() === String(value).trim());
  }

  return users.find((user) => user[field] === value);
};

const saveUser = async (user) => {
  const users = await readData('users');

  if (user.id != null) {
    const index = users.findIndex((item) => item.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
  } else {
    user.id = await getNextId('users');
    users.push(user);
  }

  await writeData('users', users);
  return user;
};

const getLiveAdminCandidate = async (username) => {
  const user = await findUserBy('username', username.trim());
  if (user) return user;

  const adminUsername = process.env.ADMIN_USERNAME || 'shanvi-admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  if (username === adminUsername) {
    return {
      id: 'admin',
      username: adminUsername,
      email: process.env.OTP_RECIPIENT || '',
      rawPassword: adminPassword,
      isVerified: true,
      role: 'admin',
      isFallbackAdmin: true,
    };
  }

  return null;
};

const checkPassword = (password, user) => {
  if (user?.isFallbackAdmin) {
    const provided = Buffer.from(password);
    const expected = Buffer.from(user.rawPassword || '');
    if (provided.length !== expected.length) return false;
    return crypto.timingSafeEqual(provided, expected);
  }
  return verifyPassword(password, user?.passwordHash);
};

const createOrResendRegistration = async ({ username, email, password }) => {
  const normalizedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const existingByUsername = await findUserBy('username', normalizedUsername);
  const existingByEmail = await findUserBy('email', normalizedEmail);

  if (existingByUsername && existingByUsername.isVerified) {
    return { error: 'Username already exists' };
  }

  if (existingByEmail && existingByEmail.isVerified) {
    return { error: 'Email already in use' };
  }

  let user = existingByUsername || existingByEmail;
  if (user) {
    user.username = normalizedUsername;
    user.email = normalizedEmail;
    user.passwordHash = hashPassword(password);
    user.updatedAt = new Date().toISOString();
  } else {
    user = {
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: 'admin',
      isVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  await saveUser(user);
  return { user };
};

const sendActionEmail = async (to, otp, purpose) => {
  try {
    await sendOtpEmail(to, otp, purpose);
  } catch (error) {
    console.error('OTP email send error:', error);
    throw new Error('Failed to send email. Please check SMTP configuration.');
  }
};

const buildUserPayload = (user) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
});

export const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email, and password are required.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }

  const { error, user } = await createOrResendRegistration({ username, email, password });
  if (error) {
    return res.status(400).json({ message: error });
  }

  const otp = generateOtp();
  createOtpSession('register', user.email, otp);
  await sendActionEmail(user.email, otp, 'Admin registration verification');

  return res.json({ message: 'Verification code sent to your email address.' });
};

export const verifyRegistration = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and verification code required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const session = getOtpSession('register', normalizedEmail);
  if (!session) {
    return res.status(400).json({ message: 'No registration session found. Please request a new code.' });
  }

  if (Date.now() > session.expiresAt) {
    clearOtpSession('register', normalizedEmail);
    return res.status(400).json({ message: 'Verification code has expired. Please request a new code.' });
  }

  if (session.otpCode !== otp) {
    return res.status(401).json({ message: 'Invalid verification code. Please try again.' });
  }

  const user = await findUserBy('email', normalizedEmail);
  if (!user) {
    return res.status(400).json({ message: 'User not found for verification.' });
  }

  user.isVerified = true;
  user.updatedAt = new Date().toISOString();
  await saveUser(user);
  clearOtpSession('register', normalizedEmail);

  const payload = buildUserPayload(user);
  const token = issueToken(payload);
  return res.json({ token, user: payload });
};

export const requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserBy('email', normalizedEmail);
  const fallbackEmail = process.env.OTP_RECIPIENT?.trim().toLowerCase();
  const isFallbackEmail = !user && fallbackEmail && normalizedEmail === fallbackEmail;

  if (user || isFallbackEmail) {
    const otp = generateOtp();
    createOtpSession('reset', normalizedEmail, otp);
    await sendActionEmail(normalizedEmail, otp, 'Admin password reset');
  }

  return res.json({ message: 'If the email is registered, a password reset code has been sent.' });
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: 'Email, code, and new password are required.' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const session = getOtpSession('reset', normalizedEmail);
  if (!session) {
    return res.status(400).json({ message: 'No reset session found. Please request a new code.' });
  }

  if (Date.now() > session.expiresAt) {
    clearOtpSession('reset', normalizedEmail);
    return res.status(400).json({ message: 'Reset code has expired. Please request a new code.' });
  }

  if (session.otpCode !== otp) {
    return res.status(401).json({ message: 'Invalid reset code. Please try again.' });
  }

  let user = await findUserBy('email', normalizedEmail);
  const fallbackEmail = process.env.OTP_RECIPIENT?.trim().toLowerCase();
  const fallbackAdminUsername = process.env.ADMIN_USERNAME || 'shanvi-admin';

  if (!user && fallbackEmail && normalizedEmail === fallbackEmail) {
    user = {
      username: fallbackAdminUsername,
      email: normalizedEmail,
      role: 'admin',
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  if (!user) {
    return res.status(400).json({ message: 'No registered user found for this email.' });
  }

  user.passwordHash = hashPassword(newPassword);
  user.updatedAt = new Date().toISOString();
  await saveUser(user);
  clearOtpSession('reset', normalizedEmail);

  return res.json({ message: 'Password reset successfully. Please sign in with your new password.' });
};

export const sendOtp = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required.' });
  }

  const user = await getLiveAdminCandidate(username);
  if (!user || !checkPassword(password, user)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!user.isVerified) {
    return res.status(403).json({ message: 'Account not verified. Please complete registration first.' });
  }

  const otp = generateOtp();
  createOtpSession('login', user.username, otp);
  await sendActionEmail(user.email, otp, 'Admin login OTP');
  return res.json({ message: 'OTP sent to registered email address.' });
};

export const verifyOtp = async (req, res) => {
  const { username, otp } = req.body;
  if (!username || !otp) {
    return res.status(400).json({ message: 'Username and OTP required.' });
  }

  const session = getOtpSession('login', username);
  if (!session) {
    return res.status(400).json({ message: 'No OTP session found. Please request a new code.' });
  }

  if (Date.now() > session.expiresAt) {
    clearOtpSession('login', username);
    return res.status(400).json({ message: 'OTP has expired. Please request a new code.' });
  }

  if (session.otpCode !== otp) {
    return res.status(401).json({ message: 'Invalid OTP. Please try again.' });
  }

  clearOtpSession('login', username);
  const user = await findUserBy('username', username);
  const payload = {
    id: user?.id || 'admin',
    username,
    email: user?.email || process.env.OTP_RECIPIENT || '',
    role: user?.role || 'admin',
  };
  const token = issueToken(payload);
  return res.json({ token, user: payload });
};

export const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }

  const user = await getLiveAdminCandidate(username);
  if (!user || !checkPassword(password, user)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!user.isVerified) {
    return res.status(403).json({ message: 'Account not verified. Please complete registration first.' });
  }

  const payload = buildUserPayload(user);
  const token = issueToken(payload);
  return res.json({ token, user: payload });
};

export const logout = (req, res) => {
  res.json({ message: 'Logged out successfully' });
};
