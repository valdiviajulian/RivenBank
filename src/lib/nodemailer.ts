import nodemailer from "nodemailer";

const port = Number(process.env.EMAIL_PORT || 1025);
export const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "localhost",
  port,
  secure: process.env.EMAIL_SECURE === "true" || port === 465,
  ...(process.env.EMAIL_USER ? {
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS || "" },
  } : {}),
});
