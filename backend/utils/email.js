import nodemailer from 'nodemailer';

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    dnsLookup: (addr, cb) =>
      require('dns').lookup(addr, { all: false }, cb),
  });
}

export async function sendOtpEmail(to, otp, purpose = 'Admin access verification') {
  const transporter = getTransporter();
  const expirySeconds = Number(process.env.OTP_EXPIRY_SECONDS || 300);
  const expiryMinutes = Math.ceil(expirySeconds / 60);
  const normalizedPurpose = purpose || 'Admin access verification';
  const subject = `Shanvi Study Centre – ${normalizedPurpose}`;

  const info = await transporter.sendMail({
    from: `"Shanvi Study Centre" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text: `Shanvi Study Centre ${normalizedPurpose}\n\nYour code is: ${otp}\n\nThis code expires in ${expiryMinutes} minutes. Do not share it with anyone.\n\nIf you did not request this code, please contact support immediately.`,
    html: `
      <div style="font-family:Arial, sans-serif; padding: 28px; max-width: 520px; margin: auto; background: #f8fafc; border: 1px solid #dde6f0; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="margin: 0; color: #0f172a; font-size: 24px; letter-spacing: 0.04em;">Shanvi Study Centre</h1>
          <p style="margin: 8px 0 0; color: #475569; font-size: 14px;">${normalizedPurpose}</p>
        </div>

        <div style="background: #ffffff; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 16px 40px rgba(15, 23, 42, 0.06);">
          <p style="margin: 0 0 16px; color: #334155; font-size: 15px; line-height: 1.7;">
            A secure request for your admin account was received. Use the code below to complete the action.
          </p>

          <p style="margin: 0 0 20px; padding: 22px 0; font-size: 32px; font-weight: 700; letter-spacing: 0.24em; color: #0f172a; text-align: center; background: #f8fafc; border-radius: 12px; border: 1px dashed #cbd5e1;">
            ${otp}
          </p>

          <p style="margin: 0 0 12px; color: #475569; font-size: 14px; line-height: 1.8;">
            This code expires in <strong>${expiryMinutes} minutes</strong>. Enter it in the admin portal to continue.
          </p>
          <p style="margin: 0 0 12px; color: #64748b; font-size: 13px; line-height: 1.7;">
            Do not share this code with anyone. If you did not request this action, contact your administrator immediately.
          </p>

          <div style="margin-top: 20px; padding: 16px; border-radius: 12px; background: #eef2ff; color: #3730a3; font-size: 13px;">
            Request type: <strong>${normalizedPurpose}</strong><br>
            Sent to: <strong>${to}</strong>
          </div>
        </div>

        <p style="margin: 22px 0 0; color: #94a3b8; font-size: 12px; text-align: center;">
          Shanvi Study Centre • Secure access for authorized administrators only.
        </p>
      </div>
    `,
  });

  return info;
}
