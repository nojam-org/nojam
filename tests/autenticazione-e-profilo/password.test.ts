import { describe, it, expect } from "vitest";
import { isValidPassword, hashPassword, verifyPassword } from "../../src/utils/password.js";

describe("isValidPassword", () => {
  it("accetta una password con almeno 8 caratteri, una maiuscola e un numero", () => {
    expect(isValidPassword("Abcdefg1")).toBe(true);
  });

  it("rifiuta una password troppo corta", () => {
    expect(isValidPassword("Abcdef1")).toBe(false);
  });

  it("rifiuta una password senza maiuscole", () => {
    expect(isValidPassword("abcdefg1")).toBe(false);
  });

  it("rifiuta una password senza numeri", () => {
    expect(isValidPassword("Abcdefgh")).toBe(false);
  });
});

describe("hashPassword / verifyPassword", () => {
  it("produce un hash che verifica la password originale e non altre", async () => {
    const hash = await hashPassword("Abcdefg1");

    expect(hash).not.toBe("Abcdefg1");
    expect(await verifyPassword(hash, "Abcdefg1")).toBe(true);
    expect(await verifyPassword(hash, "Altra1password")).toBe(false);
  });
});
