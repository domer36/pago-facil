import type { AuthUser, RegisterUserInput } from "../domain/auth-user.js";

export const AUTH_REPOSITORY = Symbol("AUTH_REPOSITORY");

export interface AuthRepository {
  createUser(input: RegisterUserInput, passwordHash: string): Promise<AuthUser>;
  findCredentials(email: string): Promise<{
    user: AuthUser;
    passwordHash: string;
  } | null>;
  createSession(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void>;
  findSession(tokenHash: string): Promise<AuthUser | null>;
  deleteSession(tokenHash: string): Promise<void>;
  deleteExpiredSessions(): Promise<void>;
}
