import { describe, it, expect, beforeAll } from "vitest";
import express from "express";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { verifySession, requireRole } from "../../src/middleware/auth.js";
import { signSessionToken } from "../../src/utils/jwt.js";

function protectedApp(role?: string) {
  const app = express();
  const guards = role ? [verifySession, requireRole(role)] : [verifySession];
  app.get("/protected", ...guards, (_req, res) => {
    res.status(200).json({ ok: true });
  });
  return app;
}

beforeAll(() => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.JWT_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  process.env.JWT_PUBLIC_KEY = publicKey.export({ type: "spki", format: "pem" }).toString();
});

describe("verifySession", () => {
  it("risponde 401 senza header Authorization", async () => {
    const res = await request(protectedApp()).get("/protected");
    expect(res.status).toBe(401);
  });

  it("risponde 401 con un token non valido", async () => {
    const res = await request(protectedApp())
      .get("/protected")
      .set("Authorization", "Bearer token-falso");
    expect(res.status).toBe(401);
  });

  it("consente l'accesso con un token valido", async () => {
    const token = signSessionToken({ sub: "user-1", role: "user" });
    const res = await request(protectedApp())
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});

describe("requireRole", () => {
  it("risponde 403 quando il ruolo non è tra quelli ammessi", async () => {
    const token = signSessionToken({ sub: "user-1", role: "user" });
    const res = await request(protectedApp("pa_operator"))
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("consente l'accesso al ruolo previsto", async () => {
    const token = signSessionToken({ sub: "op-1", role: "pa_operator" });
    const res = await request(protectedApp("pa_operator"))
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
