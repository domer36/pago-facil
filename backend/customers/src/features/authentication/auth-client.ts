import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { AuthUser, UserRole } from './auth-user.js';

@Injectable()
export class AuthClient {
  async verify(cookieHeader: string | undefined): Promise<AuthUser | null> {
    if (!cookieHeader) {
      return null;
    }
    const serviceUrl = process.env.AUTH_SERVICE_URL;
    if (!serviceUrl) {
      throw new ServiceUnavailableException(
        'El servicio de autenticación no está configurado.',
      );
    }

    let response: Response;
    try {
      response = await fetch(new URL('/auth/verify', serviceUrl), {
        method: 'POST',
        headers: { cookie: cookieHeader },
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      throw new ServiceUnavailableException(
        'No fue posible validar la sesión.',
      );
    }
    if (response.status === 401) {
      return null;
    }
    if (!response.ok) {
      throw new ServiceUnavailableException(
        'No fue posible validar la sesión.',
      );
    }
    let user: unknown;
    try {
      user = await response.json();
    } catch {
      throw new ServiceUnavailableException(
        'El servicio de autenticación devolvió una respuesta no válida.',
      );
    }
    if (!isAuthUser(user)) {
      throw new ServiceUnavailableException(
        'El servicio de autenticación devolvió una respuesta no válida.',
      );
    }
    return user;
  }
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === 'string' &&
    typeof user.fullName === 'string' &&
    typeof user.email === 'string' &&
    isUserRole(user.role)
  );
}

function isUserRole(value: unknown): value is UserRole {
  return value === 'asesor' || value === 'administrador';
}
