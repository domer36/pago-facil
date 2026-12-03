import { Routes } from '@angular/router';
import { QuotePageComponent } from './features/quote/presentation/quote-page.component';
import { DashboardPageComponent } from './features/dashboard/presentation/dashboard-page.component';
import { LoginPageComponent } from './features/auth/presentation/login-page.component';
import { RegisterPageComponent } from './features/auth/presentation/register-page.component';
import { authGuard } from './features/auth/application/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginPageComponent, title: 'Pago Fácil | Iniciar sesión' },
  { path: 'register', component: RegisterPageComponent, title: 'Pago Fácil | Registro' },
  { path: '', component: DashboardPageComponent, canActivate: [authGuard], title: 'Pago Fácil | Dashboard' },
  { path: 'cotizador', component: QuotePageComponent, canActivate: [authGuard], title: 'Pago Fácil | Cotizador' },
  { path: 'dashboard', component: DashboardPageComponent, canActivate: [authGuard], title: 'Pago Fácil | Dashboard' },
  { path: '**', redirectTo: 'login' },
];
