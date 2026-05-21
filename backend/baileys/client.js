import { default as makeWASocket, DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers } from '@whiskeysockets/baileys';
import Pino from 'pino';
import qrcode from 'qrcode';
import fs from 'fs';
import path from 'path';

let sock = null;
let currentIo = null;
let currentQr = null;
let connectionStatus = 'disconnected';
let reconnectTimer = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 10;

function scheduleReconnect() {
  if (!currentIo || reconnectTimer) {
    return;
  }

  reconnectAttempts++;
  if (reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
    console.error('Max reconnect attempts reached. Stopping reconnection.');
    return;
  }

  const delay = Math.min(5000 * Math.pow(1.5, reconnectAttempts), 60000);
  console.log(`Scheduling reconnect attempt ${reconnectAttempts} in ${delay / 1000}s...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    initializeWhatsApp(currentIo, true).catch(console.error);
  }, delay);
}

export async function initializeWhatsApp(io, forceRestart = false) {
  currentIo = io;

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (sock && !forceRestart) {
    return sock;
  }

  if (sock && forceRestart) {
    try {
      sock.end(new Error('Manual restart requested'));
    } catch (error) {
      console.error('Failed to close existing WhatsApp socket:', error);
    }
    sock = null;
  }

  connectionStatus = 'connecting';
  currentQr = null;

  const sessionPath = path.join(process.cwd(), 'backend', 'baileys', 'sessions');
  if (!fs.existsSync(sessionPath)) {
    fs.mkdirSync(sessionPath, { recursive: true });
  }

  // Fetch the latest WA version — this prevents 405 rejections
  const { version } = await fetchLatestBaileysVersion();
  console.log(`Using WhatsApp version: ${version.join('.')}`);

  const { state, saveCreds } = await useMultiFileAuthState('backend/baileys/sessions');

  sock = makeWASocket({
    auth: state,
    version,                              // ← critical fix
    logger: Pino({ level: 'silent' }),
    browser: Browsers.macOS('Desktop'),   // ← proper browser identity
    printQRInTerminal: true,
    connectTimeoutMs: 60000,
    defaultQueryTimeoutMs: 60000,
  });

  sock.ev.on('connection.update', async ({ connection, qr, lastDisconnect }) => {
    console.log('WhatsApp connection update:', {
      connection: connection || 'unknown',
      hasQr: Boolean(qr),
      statusCode: lastDisconnect?.error?.output?.statusCode || null,
      errorMessage: lastDisconnect?.error?.message || null
    });

    if (qr) {
      currentQr = await qrcode.toDataURL(qr);
      connectionStatus = 'qr_ready';
      reconnectAttempts = 0;
      currentIo?.emit('whatsapp-qr', currentQr);
      currentIo?.emit('whatsapp-status', { connected: false, qr: currentQr });
    }

    if (connection === 'open') {
      connectionStatus = 'connected';
      currentQr = null;
      reconnectAttempts = 0;
      currentIo?.emit('whatsapp-status', { connected: true, qr: null });
      console.log('WhatsApp connected ✅');
    }

    if (connection === 'close') {
      if (lastDisconnect?.error?.message === 'Manual restart requested') return;
      connectionStatus = 'disconnected';
      console.error('WhatsApp connection closed:', lastDisconnect?.error);
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect && statusCode !== 405) {
        scheduleReconnect();
      } else if (statusCode === 405) {
        console.log('WhatsApp returned 405, waiting 30s before reconnect...');
        setTimeout(() => scheduleReconnect(), 30000);
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg?.key?.fromMe && msg?.message) {
      const from = msg.key.remoteJid;
      const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
      console.log(`Received: ${from}: ${text}`);
    }
  });

  sock.ev.on('creds.update', saveCreds);

  return sock;
}

export function getWhatsAppStatus() {
  return {
    connected: connectionStatus === 'connected',
    qr: currentQr,
    state: connectionStatus
  };
}

export async function restartWhatsAppConnection() {
  if (!currentIo) {
    throw new Error('WhatsApp service has not been initialized yet');
  }

  await initializeWhatsApp(currentIo, true);
  return getWhatsAppStatus();
}

export async function sendWhatsAppMessage(phone, message) {
  if (!sock || connectionStatus !== 'connected') {
    throw new Error('WhatsApp not connected');
  }

  const jid = phone.includes('@s.whatsapp.net') ? phone : `${phone}@s.whatsapp.net`;
  const timeoutMs = 20000;
  const sendPromise = sock.sendMessage(jid, { text: message });
  const timeoutPromise = new Promise((_, reject) => {
    const timer = setTimeout(() => {
      clearTimeout(timer);
      reject(new Error(`WhatsApp send timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([sendPromise, timeoutPromise]);
    console.log(`Message sent to ${jid}, id: ${result?.key?.id}`);
    return { success: true, messageId: result?.key?.id };
  } catch (err) {
    console.error(`Failed to send to ${jid}:`, err.message);
    throw new Error(`Failed to send message to ${phone}: ${err.message}`);
  }
}
