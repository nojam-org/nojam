const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export interface ApiRequestOptions {
  token?: string;
}

export async function apiRequest<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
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

  if (res.status === 204 || res.status === 202) return undefined as T;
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
  register: (payload: RegisterPayload) => apiRequest("POST", "/auth/register", payload),
  login: (email: string, password: string) =>
    apiRequest<SessionResponse>("POST", "/auth/login", { email, password }),
  requestPasswordRecovery: (email: string) => apiRequest("POST", "/auth/password-recovery", { email }),
  resetPassword: (token: string, password: string) =>
    apiRequest("POST", "/auth/password-reset", { token, password }),
  verifyEmail: (token: string) => apiRequest("POST", "/auth/verify-email", { token }),
  resendVerificationEmail: (email: string) => apiRequest("POST", "/auth/verify-email/resend", { email }),
};
