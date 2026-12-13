// email.js — Sends emails through Gmail SMTP using Nodemailer.
// Needs GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env (a 16-character Google
// "app password", NOT your normal Gmail password). Without them it only logs and
// skips, so the app still works offline / in the contest demo.
// Never throws: a failed email must never break a donation, serve, sign-up or login.

const nodemailer = require('nodemailer');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let transporter = null;
function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = String(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, ''); // Google shows it with spaces — remove them
  if (!user || !pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
  }
  return transporter;
}

async function sendEmail(to, subject, html) {
  const tx = getTransporter();
  if (!tx || !to) {
    console.log(`[email] skipped (${tx ? 'no recipient' : 'GMAIL_USER / GMAIL_APP_PASSWORD not set'}): ${subject}`);
    return false;
  }
  try {
    const fromName = process.env.EMAIL_FROM_NAME || 'A Plate of Hope';
    await tx.sendMail({ from: `"${fromName}" <${process.env.GMAIL_USER}>`, to, subject, html });
    console.log(`[email] sent to ${to}: ${subject}`);
    return true;
  } catch (e) {
    console.log('[email] send failed:', e.message);
    return false;
  }
}

const wrap = (body) => `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0A1E4A">${body}<p style="color:#888;font-size:12px">A Plate of Hope — Jeejal Aman Public School, Bhittaibad</p></div>`;

function sendMealServedEmail(user, restaurantName) {
  return sendEmail(user && user.email, 'Your meal was served 🍽️', wrap(
    `<h2>Thank you, ${esc(user && user.name)}!</h2><p>Your Pay It Forward meal at <b>${esc(restaurantName)}</b> has just been served to someone in need.</p><p>One plate filled today — because of you.</p>`));
}

function sendWelcomeEmail(user) {
  return sendEmail(user && user.email, 'You are registered successfully 🎉', wrap(
    `<h2>Welcome, ${esc(user && user.name)}!</h2><p>You are registered successfully on <b>A Plate of Hope</b>. Your account is ready and you can log in now with this email address.</p>${user && user.role === 'donor' ? '<p>Every meal you give is served to someone who needs it, and we will email you each time one of your meals is served.</p>' : ''}<p>One meal forward, one plate filled today.</p>`));
}

module.exports = { sendEmail, sendMealServedEmail, sendWelcomeEmail };