import nodemailer from "nodemailer";

export interface Mailer {
  sendVerificationEmail(email: string, token: string): Promise<void>;
  sendPasswordRecoveryEmail(email: string, token: string): Promise<void>;
}

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

export function createMailer(): Mailer {
  const from = process.env.SMTP_FROM ?? "no-reply@nojam.it";
  const baseUrl = process.env.APP_BASE_URL ?? "http://localhost:5173";

  // Se SMTP_HOST non è configurato, usa il fallback di logging su console per l'ambiente di sviluppo
  if (!process.env.SMTP_HOST) {
    return {
      async sendVerificationEmail(email, token) {
        const link = `${baseUrl}/verify-email?token=${token}`;
        console.log(`\n========================================`);
        console.log(`[MAILER SIMULATO] Email di verifica per: ${email}`);
        console.log(`Link di verifica: ${link}`);
        console.log(`Token: ${token}`);
        console.log(`========================================\n`);
      },
      async sendPasswordRecoveryEmail(email, token) {
        const link = `${baseUrl}/reset-password?token=${token}`;
        console.log(`\n========================================`);
        console.log(`[MAILER SIMULATO] Email recupero password per: ${email}`);
        console.log(`Link di recupero: ${link}`);
        console.log(`Token: ${token}`);
        console.log(`========================================\n`);
      },
    };
  }

  const transport = createTransport();

  return {
    async sendVerificationEmail(email, token) {
      await transport.sendMail({
        from,
        to: email,
        subject: "NoJam - verifica il tuo indirizzo email",
        text: `Per completare la registrazione apri il link: ${baseUrl}/verify-email?token=${token}`,
      });
    },
    async sendPasswordRecoveryEmail(email, token) {
      await transport.sendMail({
        from,
        to: email,
        subject: "NoJam - recupero password",
        text: `Per reimpostare la password apri il link: ${baseUrl}/reset-password?token=${token}`,
      });
    },
  };
}
