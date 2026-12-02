import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Pool } from 'pg';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { AuthClient } from '../src/features/authentication/auth-client.js';
import type { AuthUser } from '../src/features/authentication/auth-user.js';
import { PROSPECT_REPOSITORY } from './../src/features/customers/application/prospect.repository.js';
import type { ProspectRepository } from './../src/features/customers/application/prospect.repository.js';
import type {
  CreateProspectInput,
  Prospect,
  UpdateProspectInput,
} from './../src/features/customers/domain/prospect.js';

describe('Customers API (e2e)', () => {
  let app: INestApplication<App>;
  let repository: InMemoryProspectRepository;
  const advisor: AuthUser = {
    id: '00000000-0000-4000-8000-000000000001',
    fullName: 'Ana Asesora',
    email: 'ana@example.com',
    role: 'asesor',
  };
  const administrator: AuthUser = {
    id: '00000000-0000-4000-8000-000000000002',
    fullName: 'Admin',
    email: 'admin@example.com',
    role: 'administrador',
  };

  beforeEach(async () => {
    repository = new InMemoryProspectRepository();
    const authClient = {
      verify: async (cookieHeader?: string) => {
        if (cookieHeader?.includes('administrator-session')) {
          return administrator;
        }
        return cookieHeader?.includes('advisor-session') ? advisor : null;
      },
    };
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(Pool)
      .useValue({ query: vi.fn(), end: async () => undefined })
      .overrideProvider(PROSPECT_REPOSITORY)
      .useValue(repository)
      .overrideProvider(AuthClient)
      .useValue(authClient)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('creates prospects and rejects missing required fields', async () => {
    await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', 'paga_facil_session=advisor-session')
      .send({ fullName: 'Ana Pérez', phone: '5551234567' })
      .expect(400)
      .expect(({ body }) =>
        expect(body.message).toBe('El correo electrónico es obligatorio.'),
      );

    const response = await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', 'paga_facil_session=advisor-session')
      .send({
        fullName: ' Ana Pérez ',
        phone: ' 5551234567 ',
        email: 'ANA@EXAMPLE.COM',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      fullName: 'Ana Pérez',
      phone: '5551234567',
      email: 'ana@example.com',
      active: true,
    });
  });

  it('rejects duplicate email addresses with a Spanish error', async () => {
    await createProspect('ana@example.com');

    await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', 'paga_facil_session=advisor-session')
      .send({
        fullName: 'Otra persona',
        phone: '5551234568',
        email: 'ANA@example.com',
      })
      .expect(409)
      .expect(({ body }) =>
        expect(body.message).toBe(
          'Ya existe un prospecto registrado con ese correo electrónico.',
        ),
      );

    expect(repository.records).toHaveLength(1);
  });

  it('searches and updates active prospects, then deactivates them logically', async () => {
    const created = await createProspect('ana@example.com');

    await request(app.getHttpServer())
      .get(`/customers/${created.id}`)
      .set('Cookie', 'paga_facil_session=advisor-session')
      .expect(200)
      .expect(({ body }) => expect(body.id).toBe(created.id));

    await createProspect('luis@example.com', {
      fullName: 'Luis Gómez',
      phone: '5551000000',
    });
    const search = await request(app.getHttpServer())
      .get('/customers')
      .set('Cookie', 'paga_facil_session=advisor-session')
      .query({ search: 'ana' })
      .expect(200);
    expect(search.body).toHaveLength(1);
    expect(search.body[0].id).toBe(created.id);

    const updated = await request(app.getHttpServer())
      .patch(`/customers/${created.id}`)
      .set('Cookie', 'paga_facil_session=advisor-session')
      .send({ phone: '5552222222' })
      .expect(200);
    expect(updated.body.phone).toBe('5552222222');

    await request(app.getHttpServer())
      .delete(`/customers/${created.id}`)
      .set('Cookie', 'paga_facil_session=advisor-session')
      .expect(200)
      .expect(({ body }) =>
        expect(body.message).toBe('El prospecto se dio de baja correctamente.'),
      );

    const remaining = await request(app.getHttpServer())
      .get('/customers')
      .set('Cookie', 'paga_facil_session=advisor-session')
      .query({ search: 'ana' })
      .expect(200);
    expect(remaining.body).toEqual([]);
    await request(app.getHttpServer())
      .get(`/customers/${created.id}`)
      .set('Cookie', 'paga_facil_session=advisor-session')
      .expect(404);
    expect(repository.records).toHaveLength(2);
    expect(repository.records[0].active).toBe(false);
  });

  it('requires a session and restricts advisors and administrator writes by owner', async () => {
    await request(app.getHttpServer()).get('/customers').expect(401);
    const administratorProspect = await createProspect(
      'admin-owned@example.com',
      { fullName: 'Prospecto del administrador' },
      'administrator-session',
    );
    const advisorProspect = await createProspect('advisor-owned@example.com', {
      fullName: 'Prospecto de la asesora',
    });

    const advisorResults = await request(app.getHttpServer())
      .get('/customers')
      .set('Cookie', 'paga_facil_session=advisor-session')
      .expect(200);
    expect(
      advisorResults.body.map((prospect: Prospect) => prospect.id),
    ).toEqual([advisorProspect.id]);

    const adminResults = await request(app.getHttpServer())
      .get('/customers')
      .set('Cookie', 'paga_facil_session=administrator-session')
      .expect(200);
    expect(adminResults.body).toHaveLength(2);
    expect(
      (
        await request(app.getHttpServer())
          .get(`/customers/${advisorProspect.id}`)
          .set('Cookie', 'paga_facil_session=administrator-session')
          .expect(200)
      ).body.id,
    ).toBe(advisorProspect.id);

    await request(app.getHttpServer())
      .patch(`/customers/${administratorProspect.id}`)
      .set('Cookie', 'paga_facil_session=advisor-session')
      .send({ fullName: 'No autorizado' })
      .expect(404);
    await request(app.getHttpServer())
      .delete(`/customers/${advisorProspect.id}`)
      .set('Cookie', 'paga_facil_session=administrator-session')
      .expect(404);
    expect(administratorProspect.fullName).toBe('Prospecto del administrador');
    expect(advisorProspect.active).toBe(true);
  });

  afterEach(async () => {
    await app.close();
  });

  async function createProspect(
    email: string,
    overrides: Partial<CreateProspectInput> = {},
    session = 'advisor-session',
  ): Promise<Prospect> {
    const response = await request(app.getHttpServer())
      .post('/customers')
      .set('Cookie', `paga_facil_session=${session}`)
      .send({
        fullName: 'Ana Pérez',
        phone: '5551234567',
        email,
        ...overrides,
      })
      .expect(201);
    return response.body;
  }
});

class InMemoryProspectRepository implements ProspectRepository {
  readonly records: Prospect[] = [];
  readonly ownerIds = new Map<string, string>();

  async findActive(
    search: string | undefined,
    ownerId: string,
    includeAllOwners: boolean,
  ): Promise<Prospect[]> {
    const value = search?.toLowerCase();
    return this.records.filter(
      (prospect) =>
        prospect.active &&
        (includeAllOwners || this.ownerIds.get(prospect.id) === ownerId) &&
        (!value ||
          [prospect.fullName, prospect.phone, prospect.email].some((field) =>
            field.toLowerCase().includes(value),
          )),
    );
  }

  async findActiveById(
    id: string,
    ownerId: string,
    includeAllOwners: boolean,
  ): Promise<Prospect | null> {
    return (
      this.records.find(
        (prospect) =>
          prospect.id === id &&
          prospect.active &&
          (includeAllOwners || this.ownerIds.get(prospect.id) === ownerId),
      ) ?? null
    );
  }

  async create(input: CreateProspectInput, ownerId: string): Promise<Prospect> {
    if (this.records.some((prospect) => prospect.email === input.email)) {
      throw Object.assign(new Error(), {
        code: '23505',
        constraint: 'prospects_email_key',
      });
    }
    const now = new Date().toISOString();
    const prospect: Prospect = {
      id: `00000000-0000-4000-8000-${String(this.records.length + 1).padStart(12, '0')}`,
      ...input,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    this.records.push(prospect);
    this.ownerIds.set(prospect.id, ownerId);
    return prospect;
  }

  async update(
    id: string,
    input: UpdateProspectInput,
    ownerId: string,
  ): Promise<Prospect | null> {
    const prospect = await this.findActiveById(id, ownerId, false);
    if (!prospect) {
      return null;
    }
    if (
      input.email &&
      this.records.some(
        (candidate) => candidate.id !== id && candidate.email === input.email,
      )
    ) {
      throw Object.assign(new Error(), {
        code: '23505',
        constraint: 'prospects_email_key',
      });
    }
    Object.assign(prospect, input, { updatedAt: new Date().toISOString() });
    return prospect;
  }

  async deactivate(id: string, ownerId: string): Promise<boolean> {
    const prospect = await this.findActiveById(id, ownerId, false);
    if (!prospect) {
      return false;
    }
    prospect.active = false;
    return true;
  }
}
