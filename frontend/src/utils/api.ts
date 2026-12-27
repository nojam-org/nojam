const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, body: unknown): Promise<T | undefined> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = "Si è verificato un errore. Riprova.";
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      // risposta senza corpo JSON: si usa il messaggio generico
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204 || res.status === 202) return undefined;
  return (await res.json()) as T;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  birthDate: string;
  acceptedTerms: boolean;
}

export interface SessionResponse {
  token: string;
  user: { id: string; email: string; role: string };
}

export const authApi = {
  register: (payload: RegisterPayload) => request("/auth/register", payload),
  login: (email: string, password: string) =>
    request<SessionResponse>("/auth/login", { email, password }),
  requestPasswordRecovery: (email: string) => request("/auth/password-recovery", { email }),
  resetPassword: (token: string, password: string) =>
    request("/auth/password-reset", { token, password }),
  verifyEmail: (token: string) => request("/auth/verify-email", { token }),
  resendVerificationEmail: (email: string) => request("/auth/verify-email/resend", { email }),
};
