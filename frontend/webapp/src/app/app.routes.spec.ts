import { describe, expect, it } from 'vitest';
import { routes } from './app.routes';
import { DashboardPageComponent } from './features/dashboard/presentation/dashboard-page.component';
import { QuotePageComponent } from './features/quote/presentation/quote-page.component';
import { LoginPageComponent } from './features/auth/presentation/login-page.component';
import { RegisterPageComponent } from './features/auth/presentation/register-page.component';

describe('App routes', () => {
  it('protects the dashboard and quote routes while keeping authentication public', () => {
    expect(routes.find((route) => route.path === '')).toMatchObject({
      path: '',
      component: DashboardPageComponent,
      canActivate: expect.any(Array),
    });
    expect(routes).toContainEqual(
      expect.objectContaining({
        path: 'cotizador',
        component: QuotePageComponent,
        canActivate: expect.any(Array),
      }),
    );
    expect(routes).toContainEqual(
      expect.objectContaining({
        path: 'dashboard',
        component: DashboardPageComponent,
        canActivate: expect.any(Array),
      }),
    );
    expect(routes).toContainEqual(
      expect.objectContaining({ path: 'login', component: LoginPageComponent }),
    );
    expect(routes).toContainEqual(
      expect.objectContaining({ path: 'register', component: RegisterPageComponent }),
    );
  });
});
