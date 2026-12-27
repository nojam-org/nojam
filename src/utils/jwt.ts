import jwt from "jsonwebtoken";

export interface SessionPayload {
  sub: string;
  role: string;
}

const ALGORITHM = "RS256" as const;

function privateKey(): string {
  const key = process.env.JWT_PRIVATE_KEY;
  if (!key) throw new Error("JWT_PRIVATE_KEY non configurata");
  return key.replace(/\\n/g, "\n");
}

function publicKey(): string {
  const key = process.env.JWT_PUBLIC_KEY;
  if (!key) throw new Error("JWT_PUBLIC_KEY non configurata");
  return key.replace(/\\n/g, "\n");
}

export function signSessionToken(payload: SessionPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, privateKey(), { algorithm: ALGORITHM, expiresIn });
}

export function verifySessionToken(token: string): SessionPayload {
  const decoded = jwt.verify(token, publicKey(), { algorithms: [ALGORITHM] });
  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    throw new Error("Token di sessione non valido");
  }
  return { sub: decoded.sub, role: String(decoded.role) };
}
