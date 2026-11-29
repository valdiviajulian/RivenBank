const from = process.env.EMAIL_FROM || "Mi App <noreply@example.com>";
export const emailConfig = {
  from: { verification: from, passwordReset: from, default: from },
  tokenExpiration: "1 hora",
} as const;
