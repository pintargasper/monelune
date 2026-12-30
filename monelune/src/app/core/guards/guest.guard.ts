import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { map, Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = (): Observable<true | UrlTree> => {

  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  return authService.ensureValidSession().pipe(
    map((authenticated: boolean): true | UrlTree => {
      if (authenticated) return router.createUrlTree(['/discover']);
      return true;
    }),
  );
};
