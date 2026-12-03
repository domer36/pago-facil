import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const user = auth.sessionChecked()
    ? auth.user()
    : await auth.restoreSession();

  return user ? true : router.createUrlTree(['/login']);
};
