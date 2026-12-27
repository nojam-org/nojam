import { OAuth2Client } from "google-auth-library";
import { User } from "../models/User.js";
import { AuthError } from "./authService.js";

export interface GoogleProfile {
  sub: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface GoogleTokenVerifier {
  exchangeCode(authorizationCode: string, redirectUri: string): Promise<GoogleProfile>;
}

export function createGoogleTokenVerifier(): GoogleTokenVerifier {
  return {
    async exchangeCode(authorizationCode, redirectUri) {
      const client = new OAuth2Client(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        redirectUri,
      );
      const { tokens } = await client.getToken(authorizationCode);
      if (!tokens.id_token) {
        throw new AuthError("Autenticazione rifiutata dal provider", 401);
      }
      const ticket = await client.verifyIdToken({
        idToken: tokens.id_token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload?.sub || !payload.email) {
        throw new AuthError("Token federato non valido", 401);
      }
      return {
        sub: payload.sub,
        email: payload.email.toLowerCase(),
        firstName: payload.given_name ?? "",
        lastName: payload.family_name ?? "",
      };
    },
  };
}

export class GoogleAuthService {
  constructor(private readonly verifier: GoogleTokenVerifier) {}

  async authenticate(
    provider: string,
    authorizationCode: string,
    redirectUri: string,
  ): Promise<{ id: string; email: string; role: string; isNew: boolean }> {
    if (provider !== "google") {
      throw new AuthError("Provider non supportato in Sprint 1", 400);
    }
    if (!authorizationCode?.trim() || !redirectUri?.trim()) {
      throw new AuthError("Richiesta non conforme", 400);
    }

    let profile: GoogleProfile;
    try {
      profile = await this.verifier.exchangeCode(authorizationCode, redirectUri);
    } catch (err) {
      if (err instanceof AuthError) throw err;
      throw new AuthError("Token federato non valido", 401);
    }

    const linked = await User.findOne({ provider: "google", providerUserId: profile.sub });
    if (linked) {
      return { id: linked.id, email: linked.email, role: linked.role, isNew: false };
    }

    const byEmail = await User.findOne({ email: profile.email });
    if (byEmail) {
      byEmail.provider = "google";
      byEmail.providerUserId = profile.sub;
      byEmail.verified = true;
      await byEmail.save();
      return { id: byEmail.id, email: byEmail.email, role: byEmail.role, isNew: false };
    }

    const user = await User.create({
      firstName: profile.firstName || "Utente",
      lastName: profile.lastName || "Google",
      email: profile.email,
      provider: "google",
      providerUserId: profile.sub,
      verified: true,
    });
    return { id: user.id, email: user.email, role: user.role, isNew: true };
  }
}
