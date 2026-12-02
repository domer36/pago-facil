import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import bcrypt from "bcryptjs";
import { AUTH_REPOSITORY } from "./auth.repository.js";
import type { AuthRepository } from "./auth.repository.js";
import {
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
  parseLogin,
  parseRegistration,
} from "../domain/auth-user.js";
import type { AuthUser } from "../domain/auth-user.js";

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

export interface CreatedSession {
  user: AuthUser;
  token: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY) private readonly repository: AuthRepository,
  ) {}

  async register(input: unknown): Promise<AuthUser> {
    const userInput = parseRegistration(input);
    const passwordHash = await hashPassword(userInput.password);
    try {
      return await this.repository.createUser(userInput, passwordHash);
    } catch (error) {
      if (isUniqueEmailViolation(error)) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }

  async login(input: unknown): Promise<CreatedSession> {
    const credentials = parseLogin(input);
    const found = await this.repository.findCredentials(credentials.email);
    if (
      !found ||
      !(await verifyPassword(credentials.password, found.passwordHash))
    ) {
      throw new InvalidCredentialsError();
    }

    const token = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(token);
    await this.repository.deleteExpiredSessions();
    await this.repository.createSession(
      found.user.id,
      tokenHash,
      new Date(Date.now() + SESSION_TTL_MS),
    );
    return { user: found.user, token };
  }

  async verifySession(token: string | undefined): Promise<AuthUser | null> {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return null;
    }
    return this.repository.findSession(hashToken(token));
  }

  async logout(token: string | undefined): Promise<void> {
    if (token && /^[A-Za-z0-9_-]{43}$/.test(token)) {
      await this.repository.deleteSession(hashToken(token));
    }
  }
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = await deriveKey(password, salt, 64);
  return `scrypt$${salt.toString("base64url")}$${derivedKey.toString("base64url")}`;
}

async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  if (passwordHash.startsWith("$2")) {
    return bcrypt.compare(password, passwordHash);
  }
  const [algorithm, saltValue, expectedValue] = passwordHash.split("$");
  if (algorithm !== "scrypt" || !saltValue || !expectedValue) {
    return false;
  }
  const salt = Buffer.from(saltValue, "base64url");
  const expected = Buffer.from(expectedValue, "base64url");
  const actual = await deriveKey(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function deriveKey(
  password: string,
  salt: Buffer,
  keyLength: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, keyLength, (error, derivedKey) => {
      if (error) {
        reject(error);
      } else {
        resolve(derivedKey);
      }
    });
  });
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isUniqueEmailViolation(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === "users_email_key"
  );
}
