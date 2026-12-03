import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('restores and revokes the browser session', async () => {
    const restored = auth.restoreSession();
    http.expectOne('/auth/session').flush({
      id: 'u-1',
      name: 'Ana',
      email: 'ana@mail.com',
      role: 'advisor',
    });
    await restored;

    expect(auth.user()?.name).toBe('Ana');

    const logout = auth.logout();
    http.expectOne('/auth/logout').flush({ message: 'La sesión se cerró correctamente.' });
    await logout;

    expect(auth.user()).toBeNull();
  });

  it('returns Spanish backend messages for authentication errors', () => {
    const error = new HttpErrorResponse({
      status: 401,
      error: { message: 'Correo o contraseña incorrectos.' },
    });

    expect(auth.errorMessage(error)).toBe('Correo o contraseña incorrectos.');
  });
});
