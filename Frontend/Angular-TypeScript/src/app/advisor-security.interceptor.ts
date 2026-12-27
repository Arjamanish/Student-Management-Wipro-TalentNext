import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';

let memoryCsrfToken = '';

function readCookie(name: string): string {
  if (typeof document === 'undefined' || !document.cookie) {
    return '';
  }
  const match = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

export function getActiveCsrfToken(): string {
  return readCookie('SH_CSRF_TOKEN') || memoryCsrfToken;
}

export function resetMemoryCsrfToken(): void {
  memoryCsrfToken = '';
}

export const advisorSecurityInterceptor: HttpInterceptorFn = (req, next) => {
  const method = req.method.toUpperCase();
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const csrf = isMutating ? getActiveCsrfToken() : '';

  const secureReq = req.clone({
    withCredentials: true,
    ...(csrf ? { setHeaders: { 'X-CSRF-TOKEN': csrf } } : {})
  });

  return next(secureReq).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        const headerToken = event.headers.get('X-CSRF-TOKEN');
        if (headerToken) {
          memoryCsrfToken = headerToken;
        }
      }
    })
  );
};
