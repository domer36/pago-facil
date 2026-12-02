import { Inject, Injectable, OnModuleDestroy } from "@nestjs/common";
import { Pool } from "pg";
import type { AuthRepository } from "../application/auth.repository.js";
import type {
  AuthUser,
  RegisterUserInput,
  UserRole,
} from "../domain/auth-user.js";

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  password_hash?: string;
}

const USER_SELECT = `users.id, users.full_name, users.email, roles.name AS role`;

@Injectable()
export class PostgresAuthRepository implements AuthRepository, OnModuleDestroy {
  constructor(@Inject(Pool) private readonly pool: Pool) {}

  async createUser(
    input: RegisterUserInput,
    passwordHash: string,
  ): Promise<AuthUser> {
    const result = await this.pool.query<UserRow>(
      `INSERT INTO users (role_id, full_name, email, password_hash)
       SELECT roles.id, $1, $2, $3
       FROM roles
       WHERE roles.name = 'asesor'
       RETURNING id, full_name, email, 'asesor' AS role`,
      [input.fullName, input.email, passwordHash],
    );
    if (!result.rows[0]) {
      throw new Error("No se pudo asignar el rol de asesor al usuario.");
    }
    return toAuthUser(result.rows[0]);
  }

  async findCredentials(
    email: string,
  ): Promise<{ user: AuthUser; passwordHash: string } | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT ${USER_SELECT}, users.password_hash
       FROM users
       JOIN roles ON roles.id = users.role_id
       WHERE users.email = $1 AND users.active = TRUE`,
      [email],
    );
    const row = result.rows[0];
    return row?.password_hash
      ? { user: toAuthUser(row), passwordHash: row.password_hash }
      : null;
  }

  async createSession(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.pool.query(
      `INSERT INTO auth_sessions (token_hash, user_id, expires_at)
       VALUES ($1, $2, $3)`,
      [tokenHash, userId, expiresAt],
    );
  }

  async findSession(tokenHash: string): Promise<AuthUser | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT ${USER_SELECT}
       FROM auth_sessions
       JOIN users ON users.id = auth_sessions.user_id
       JOIN roles ON roles.id = users.role_id
       WHERE auth_sessions.token_hash = $1
         AND auth_sessions.expires_at > NOW()
         AND users.active = TRUE`,
      [tokenHash],
    );
    return result.rows[0] ? toAuthUser(result.rows[0]) : null;
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.pool.query("DELETE FROM auth_sessions WHERE token_hash = $1", [
      tokenHash,
    ]);
  }

  async deleteExpiredSessions(): Promise<void> {
    await this.pool.query(
      "DELETE FROM auth_sessions WHERE expires_at <= NOW()",
    );
  }

  onModuleDestroy(): Promise<void> {
    return this.pool.end();
  }
}

function toAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
  };
}
