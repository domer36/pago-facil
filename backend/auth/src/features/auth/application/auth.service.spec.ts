import type { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";
import type { AuthUser } from "../domain/auth-user.js";
import bcrypt from "bcryptjs";

describe("AuthService", () => {
  const user: AuthUser = {
    id: "00000000-0000-4000-8000-000000000001",
    fullName: "Ana Pérez",
    email: "ana@example.com",
    role: "asesor",
  };

  it("stores a password hash and creates an opaque session on login", async () => {
    let passwordHash = "";
    const createSession = vi.fn(async () => undefined);
    const repository: AuthRepository = {
      createUser: vi.fn(async (_input, hash) => {
        passwordHash = hash;
        return user;
      }),
      findCredentials: vi.fn(async () => ({
        user,
        passwordHash,
      })),
      createSession,
      findSession: vi.fn(async () => user),
      deleteSession: vi.fn(async () => undefined),
      deleteExpiredSessions: vi.fn(async () => undefined),
    };
    const service = new AuthService(repository);

    await service.register({
      fullName: user.fullName,
      email: user.email,
      password: "password-segura",
    });
    expect(passwordHash).toMatch(/^scrypt\$/);
    expect(passwordHash).not.toContain("password-segura");

    const session = await service.login({
      email: user.email,
      password: "password-segura",
    });
    expect(session.user).toEqual(user);
    expect(session.token).not.toBe(passwordHash);
    expect(createSession).toHaveBeenCalledWith(
      user.id,
      expect.any(String),
      expect.any(Date),
    );
  });

  it("rejects invalid credentials without disclosing which field failed", async () => {
    const repository: AuthRepository = {
      createUser: vi.fn(async () => user),
      findCredentials: vi.fn(async () => null),
      createSession: vi.fn(async () => undefined),
      findSession: vi.fn(async () => null),
      deleteSession: vi.fn(async () => undefined),
      deleteExpiredSessions: vi.fn(async () => undefined),
    };
    const service = new AuthService(repository);

    await expect(
      service.login({ email: user.email, password: "wrong-password" }),
    ).rejects.toThrow("El correo electrónico o la contraseña no son válidos.");
  });

  it("accepts bcrypt hashes used by the provisioned administrator", async () => {
    const createSession = vi.fn(async () => undefined);
    const repository: AuthRepository = {
      createUser: vi.fn(async () => user),
      findCredentials: vi.fn(async () => ({
        user: { ...user, role: "administrador" },
        passwordHash: await bcrypt.hash("admin-password", 4),
      })),
      createSession,
      findSession: vi.fn(async () => user),
      deleteSession: vi.fn(async () => undefined),
      deleteExpiredSessions: vi.fn(async () => undefined),
    };
    const service = new AuthService(repository);

    await expect(
      service.login({ email: user.email, password: "admin-password" }),
    ).resolves.toMatchObject({ user: { role: "administrador" } });
    expect(createSession).toHaveBeenCalledOnce();
  });
});
