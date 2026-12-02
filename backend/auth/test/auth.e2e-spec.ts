import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types.js";
import { Pool } from "pg";
import { AppModule } from "../src/app.module.js";
import { AUTH_REPOSITORY } from "../src/features/auth/application/auth.repository.js";
import type { AuthRepository } from "../src/features/auth/application/auth.repository.js";
import type {
  AuthUser,
  RegisterUserInput,
} from "../src/features/auth/domain/auth-user.js";

describe("Auth API (e2e)", () => {
  let app: INestApplication<App>;
  let repository: InMemoryAuthRepository;

  beforeEach(async () => {
    repository = new InMemoryAuthRepository();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(Pool)
      .useValue({ query: vi.fn(), end: async () => undefined })
      .overrideProvider(AUTH_REPOSITORY)
      .useValue(repository)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it("registers only advisors and rejects invalid or duplicate accounts", async () => {
    await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        fullName: "Ana Pérez",
        email: "ana@example.com",
        password: "1234567",
      })
      .expect(400)
      .expect(({ body }) =>
        expect(body.message).toBe(
          "La contraseña debe tener al menos 8 caracteres.",
        ),
      );

    await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        fullName: "Ana Pérez",
        email: "ana@example.com",
        password: "password-segura",
        role: "administrador",
      })
      .expect(400);

    const response = await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        fullName: "Ana Pérez",
        email: "ANA@example.com",
        password: "password-segura",
      })
      .expect(201);
    expect(response.body).toMatchObject({
      fullName: "Ana Pérez",
      email: "ana@example.com",
      role: "asesor",
    });
    expect(response.body).not.toHaveProperty("passwordHash");
    expect(repository.passwordHashFor("ana@example.com")).not.toBe(
      "password-segura",
    );

    await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        fullName: "Ana Pérez",
        email: "ana@example.com",
        password: "password-segura",
      })
      .expect(409)
      .expect(({ body }) =>
        expect(body.message).toBe(
          "Ya existe una cuenta registrada con ese correo electrónico.",
        ),
      );
  });

  it("creates a session for valid credentials and revokes it on logout", async () => {
    await request(app.getHttpServer())
      .post("/auth/register")
      .send({
        fullName: "Ana Pérez",
        email: "ana@example.com",
        password: "password-segura",
      })
      .expect(201);

    await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "ana@example.com", password: "incorrecta" })
      .expect(401)
      .expect(({ body }) =>
        expect(body.message).toBe(
          "El correo electrónico o la contraseña no son válidos.",
        ),
      );

    const login = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "ana@example.com", password: "password-segura" })
      .expect(201);
    expect(login.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(login.headers["set-cookie"][0]).toContain("SameSite=Lax");
    expect(login.headers["set-cookie"][0]).not.toMatch(/Expires=|Max-Age=/i);
    const cookie = login.headers["set-cookie"][0].split(";")[0];

    await request(app.getHttpServer())
      .get("/auth/session")
      .set("Cookie", cookie)
      .expect(200)
      .expect(({ body }) => expect(body.email).toBe("ana@example.com"));

    await request(app.getHttpServer())
      .delete("/auth/logout")
      .set("Cookie", cookie)
      .expect(200);
    await request(app.getHttpServer())
      .get("/auth/session")
      .set("Cookie", cookie)
      .expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});

class InMemoryAuthRepository implements AuthRepository {
  private readonly users = new Map<
    string,
    { user: AuthUser; passwordHash: string }
  >();
  private readonly sessions = new Map<string, string>();

  async createUser(
    input: RegisterUserInput,
    passwordHash: string,
  ): Promise<AuthUser> {
    if (this.users.has(input.email)) {
      throw Object.assign(new Error(), {
        code: "23505",
        constraint: "users_email_key",
      });
    }
    const user: AuthUser = {
      id: `00000000-0000-4000-8000-${String(this.users.size + 1).padStart(12, "0")}`,
      fullName: input.fullName,
      email: input.email,
      role: "asesor",
    };
    this.users.set(input.email, { user, passwordHash });
    return user;
  }

  async findCredentials(email: string) {
    return this.users.get(email) ?? null;
  }

  async createSession(
    userId: string,
    tokenHash: string,
    _expiresAt: Date,
  ): Promise<void> {
    this.sessions.set(tokenHash, userId);
  }

  async findSession(tokenHash: string): Promise<AuthUser | null> {
    const userId = this.sessions.get(tokenHash);
    return (
      [...this.users.values()].find(({ user }) => user.id === userId)?.user ??
      null
    );
  }

  async deleteSession(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
  }

  async deleteExpiredSessions(): Promise<void> {}

  passwordHashFor(email: string): string | undefined {
    return this.users.get(email)?.passwordHash;
  }
}
