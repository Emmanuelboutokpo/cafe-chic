import { apiRequest } from "@/lib/api-client";
import type { AuthUser } from "@/types/cafe";
import { ApiError } from "@/lib/api-client";

type AuthResponse = { user: AuthUser };

function isAuthResponse(value: unknown): value is AuthResponse {
  if (!value || typeof value !== "object" || !("user" in value)) return false;
  const user = value.user;
  return Boolean(
    user
    && typeof user === "object"
    && "id" in user
    && typeof user.id === "string"
    && "name" in user
    && typeof user.name === "string"
    && "email" in user
    && typeof user.email === "string"
    && "role" in user
    && (user.role === "admin" || user.role === "server")
  );
}

async function readAuthResponse(request: Promise<unknown>): Promise<AuthUser> {
  const response = await request;
  if (!isAuthResponse(response)) {
    throw new ApiError("Le serveur a retourné une session utilisateur invalide.", 502);
  }
  return response.user;
}

export const authApi = {
  login(email: string, password: string) {
    return readAuthResponse(apiRequest<unknown>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }));
  },
  getSession() {
    return readAuthResponse(apiRequest<unknown>("/api/auth/session"));
  },
  logout() {
    return apiRequest<void>("/api/auth/logout", { method: "POST" });
  },
};
