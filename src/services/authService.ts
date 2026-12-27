import { createHash, randomBytes } from "node:crypto";
import { User } from "../models/User.js";
import { hashPassword, isValidPassword } from "../utils/password.js";
import type { Mailer } from "../utils/mailer.js";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 401 | 403,
  ) {
    super(message);
  }
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  birthDate: string;
  acceptedTerms: boolean;
}

const VERIFICATION_TTL_MS = Number(process.env.EMAIL_VERIFICATION_TTL_HOURS ?? 24) * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export class AuthService {
  constructor(private readonly mailer: Mailer) {}

  async register(input: RegisterInput): Promise<{ id: string; email: string; verified: boolean }> {
    const { firstName, lastName, email, password, birthDate, acceptedTerms } = input;

    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !birthDate) {
      throw new AuthError("Dati di registrazione mancanti o non validi", 400);
    }
    if (!isValidPassword(password)) {
      throw new AuthError("La password non rispetta i requisiti minimi", 400);
    }
    if (!acceptedTerms) {
      throw new AuthError("È necessario accettare Termini di Servizio e Privacy Policy", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.exists({ email: normalizedEmail });
    if (existing) {
      throw new AuthError("Email già registrata", 400);
    }

    const verificationToken = randomBytes(32).toString("hex");
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      birthDate: new Date(birthDate),
      provider: "local",
      verified: false,
      passwordHash: await hashPassword(password),
      emailVerificationTokenHash: hashToken(verificationToken),
      emailVerificationExpiresAt: new Date(Date.now() + VERIFICATION_TTL_MS),
    });

    await this.mailer.sendVerificationEmail(normalizedEmail, verificationToken);

    return { id: user.id, email: user.email, verified: user.verified };
  }
}
