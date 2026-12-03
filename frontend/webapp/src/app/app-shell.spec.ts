import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { AuthService } from './features/auth/application/auth.service';
import type { AuthUser } from './features/auth/domain/auth.models';

@Component({ standalone: true, template: '' })
class EmptyPage {}

describe('App shell', () => {
  it('shows the cotizador navigation and logout in a single header', async () => {
    const auth = {
      user: signal<AuthUser | null>({
        id: 'user-1',
        name: 'Asesor',
        email: 'asesor@example.com',
        role: 'advisor',
      }),
      restoreSession: vi.fn().mockResolvedValue(null),
      logout: vi.fn().mockResolvedValue(undefined),
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: 'cotizador', component: EmptyPage },
          { path: 'dashboard', component: EmptyPage },
        ]),
        { provide: AuthService, useValue: auth },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/cotizador');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('.session-bar')).toHaveLength(1);
    expect(host.querySelector('.topbar')).toBeNull();
    expect(host.querySelector('.session-product')?.textContent).toContain(
      'Cotizador financiero',
    );
    expect(host.querySelector('.session-product a')?.textContent).toContain('Ver dashboard');
    expect(host.querySelector('.session-bar button')?.textContent?.trim()).toBe('Cerrar sesión');

    await router.navigateByUrl('/dashboard');
    fixture.detectChanges();
    expect(host.querySelector('.session-product')).toBeNull();
  });
});
