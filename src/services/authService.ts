import { createHash, randomBytes } from "node:crypto";
import { User } from "../models/User.js";
import { hashPassword, isValidPassword } from "../utils/password.js";
import type { Mailer } from "../utils/mailer.js";
import { verifyPassword } from "../utils/password.js";
import { signSessionToken } from "../utils/jwt.js";
import type { ConsentService } from "./consentService.js";
import { currentDocumentVersions } from "../config/documents.js";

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
  constructor(
    private readonly mailer: Mailer,
    private readonly consents?: ConsentService,
  ) {}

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

    if (this.consents) {
      await this.consents.recordTermsAcceptance(user.id, currentDocumentVersions());
    }

    await this.mailer.sendVerificationEmail(normalizedEmail, verificationToken);

    return { id: user.id, email: user.email, verified: user.verified };
  }

  async verifyEmail(token: string): Promise<void> {
    if (!token?.trim()) {
      throw new AuthError("Token non valido", 400);
    }

    const user = await User.findOne({
      emailVerificationTokenHash: hashToken(token),
    }).select("+emailVerificationTokenHash +emailVerificationExpiresAt");

    if (!user || !user.emailVerificationExpiresAt || user.emailVerificationExpiresAt.getTime() < Date.now()) {
      throw new AuthError("Token non valido o scaduto", 400);
    }

    user.verified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpiresAt = undefined;
    await user.save();
  }

  async login(email: string, password: string): Promise<{ token: string; user: { id: string; email: string; role: string } }> {
    if (!email?.trim() || !password) {
      throw new AuthError("Richiesta non conforme", 400);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");

    if (!user || !user.passwordHash || !(await verifyPassword(user.passwordHash, password))) {
      throw new AuthError("Credenziali non valide", 401);
    }
    if (!user.verified) {
      throw new AuthError("Account non verificato", 401);
    }

    return {
      token: signSessionToken({ sub: user.id, role: user.role }),
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  async requestPasswordRecovery(email: string): Promise<void> {
    if (!email?.trim()) {
      throw new AuthError("Richiesta non conforme", 400);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+passwordResetTokenHash +passwordResetExpiresAt",
    );

    if (!user || user.provider !== "local") {
      return;
    }

    const resetToken = randomBytes(32).toString("hex");
    user.passwordResetTokenHash = hashToken(resetToken);
    user.passwordResetExpiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
    await user.save();

    await this.mailer.sendPasswordRecoveryEmail(user.email, resetToken);
  }

  async resetPassword(token: string, password: string): Promise<void> {
    if (!token?.trim() || !password) {
      throw new AuthError("Richiesta non conforme", 400);
    }
    if (!isValidPassword(password)) {
      throw new AuthError("La password non rispetta i requisiti minimi", 400);
    }

    const user = await User.findOne({ passwordResetTokenHash: hashToken(token) }).select(
      "+passwordResetTokenHash +passwordResetExpiresAt",
    );

    if (!user || !user.passwordResetExpiresAt || user.passwordResetExpiresAt.getTime() < Date.now()) {
      throw new AuthError("Token non valido o scaduto", 400);
    }

    user.passwordHash = await hashPassword(password);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();
  }

  async resendVerificationEmail(email: string): Promise<void> {
    if (!email?.trim()) {
      throw new AuthError("Richiesta non conforme", 400);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+emailVerificationTokenHash +emailVerificationExpiresAt",
    );

    if (!user || user.verified) {
      return;
    }

    const verificationToken = randomBytes(32).toString("hex");
    user.emailVerificationTokenHash = hashToken(verificationToken);
    user.emailVerificationExpiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
    await user.save();

    await this.mailer.sendVerificationEmail(user.email, verificationToken);
  }
}
