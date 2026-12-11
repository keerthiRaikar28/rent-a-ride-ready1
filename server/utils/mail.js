import nodemailer from "nodemailer";

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

export async function sendMail(to, subject, text) {
  if (!transporter) return console.log(`[mail skipped: SMTP not set] To: ${to} | ${subject}\n${text}`);
  try { await transporter.sendMail({ from: process.env.SMTP_USER, to, subject, text }); }
  catch (e) { console.error("Mail failed:", e.message); }
}
