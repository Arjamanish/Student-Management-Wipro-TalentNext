import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AdvisorAuthService } from './advisor-auth.service';

export const advisorAuthGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AdvisorAuthService);
  const router = inject(Router);

  if (auth.advisor()) {
    return true;
  }

  return auth.restoreSession().pipe(
    map((profile) => {
      if (profile) {
        return true;
      }
      return router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url }
      });
    })
  );
};
