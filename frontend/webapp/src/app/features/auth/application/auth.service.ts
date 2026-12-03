import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { AuthUser } from '../domain/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly user = signal<AuthUser | null>(null);
  readonly sessionChecked = signal(false);

  async restoreSession(): Promise<AuthUser | null> {
    try {
      const user = await firstValueFrom(
        this.http.get<AuthUser>('/auth/session'),
      );
      this.user.set(user);
      return user;
    } catch {
      this.user.set(null);
      return null;
    } finally {
      this.sessionChecked.set(true);
    }
  }

  async register(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<void> {
    await firstValueFrom(
      this.http.post<AuthUser>('/auth/register', {
        fullName: input.name,
        email: input.email,
        password: input.password,
      }),
    );
  }

  async login(input: { email: string; password: string }): Promise<AuthUser> {
    const user = await firstValueFrom(
      this.http.post<AuthUser>('/auth/login', input),
    );
    this.user.set(user);
    this.sessionChecked.set(true);
    return user;
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.http.delete<{ message: string }>('/auth/logout'));
    this.user.set(null);
  }

  errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      if (Array.isArray(message)) {
        return message.join(' ');
      }
      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }
    return 'No fue posible completar la operación. Intenta nuevamente.';
  }
}
