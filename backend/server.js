import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { initStorage } from './utils/storage.js';

dotenv.config();

import authRoutes from './routes/auth.js';
import { authMiddleware } from './utils/authMiddleware.js';
import memberRoutes from './routes/members.js';
import expenseRoutes from './routes/expenses.js';
import paymentRoutes from './routes/payments.js';
import seatRoutes from './routes/seats.js';
import attendanceRoutes from './routes/attendance.js';
import receiptRoutes from './routes/receipts.js';
import whatsappRoutes from './routes/whatsapp.js';
import reportRoutes from './routes/reports.js';
import settingsRoutes from './routes/settings.js';
import { initializeWhatsApp } from './baileys/client.js';
import { sendMonthEndReminders } from './controllers/whatsappController.js';

const app = express();
const server = createServer(app);

const allowedOrigins = [
  /^https?:\/\/localhost(?::\d+)?$/,
  /^https?:\/\/127\.0\.0\.1(?::\d+)?$/,
  /^https?:\/\/192\.168\./,
  'https://app.fusiontechworks.in',
];

const corsOptions = {
  origin: (origin, callback) => {
    // allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);

    const allowed = allowedOrigins.some((o) => {
      if (typeof o === 'string') return origin === o;
      return o.test(origin);
    });

    if (allowed) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

const io = new Server(server, {
  cors: corsOptions,
});

const PORT = process.env.PORT || 4000;

app.use(cors(corsOptions));
app.use(express.json());

// Initialize JSON file storage
initStorage().then(() => {
  console.log('JSON storage initialized');
}).catch(err => {
  console.error('Failed to initialize storage:', err);
});

app.use('/api/auth', authRoutes);
app.use('/api/members', authMiddleware, memberRoutes);
app.use('/api/expenses', authMiddleware, expenseRoutes);
app.use('/api/payments', authMiddleware, paymentRoutes);
app.use('/api/seats', authMiddleware, seatRoutes);
app.use('/api/attendance', authMiddleware, attendanceRoutes);
app.use('/api/receipts', authMiddleware, receiptRoutes);
app.use('/api/whatsapp', authMiddleware, whatsappRoutes);
app.use('/api/reports', authMiddleware, reportRoutes);
app.use('/api/settings', authMiddleware, settingsRoutes);

global.io = io;

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

initializeWhatsApp(io).catch(console.error);

// Month-end automation: Run at 9 AM on the 1st of each month (to catch members whose expiry was last day of previous month)
cron.schedule('0 9 1 * *', async () => {
  console.log('Running month-end WhatsApp reminders...');
  try {
    const result = await sendMonthEndReminders();
    console.log(`Month-end reminders sent: ${result.sent || 0} messages`);
    if (result.results) {
      result.results.forEach(r => {
        if (!r.success) console.error(`Failed to send to ${r.member}: ${r.error}`);
      });
    }
  } catch (error) {
    console.error('Month-end reminder error:', error);
  }
}, {
  scheduled: true,
  timezone: 'Asia/Kolkata'
});

// Alternative: Run at the end of each day to catch members expiring that day
cron.schedule('0 18 * * *', async () => {
  console.log('Checking for daily expiry WhatsApp reminders...');
  try {
    const now = new Date();
    const today = now.getDate();
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    
    // If today is the last day of month, send reminders
    if (today === lastDayOfMonth) {
      const result = await sendMonthEndReminders();
      console.log(`Daily expiry reminders sent: ${result.sent || 0} messages`);
    }
  } catch (error) {
    console.error('Daily expiry reminder error:', error);
  }
}, {
  scheduled: true,
  timezone: 'Asia/Kolkata'
});

console.log('WhatsApp month-end automation scheduled');

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));