import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../environments/environment';
import { resetMemoryCsrfToken } from './advisor-security.interceptor';

export interface AdvisorProfile {
  advisorId: number;
  fullName: string;
  email: string;
  role: string;
  department: string;
  expiresAt?: string;
}

export function formatAdvisorRoleLabel(role?: string): string {
  if (!role) return 'Academic Advisor';
  return role
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function formatAngularApiError(err: unknown, fallback: string): string {
  const httpErr = err as { status?: number; error?: { message?: string } };
  if (httpErr?.status === 401) {
    return httpErr.error?.message || 'Advisor sign-in is required before making changes. Please use Advisors Login.';
  }
  if (httpErr?.status === 403) {
    return httpErr.error?.message || 'Action blocked by advisor role or security validation.';
  }
  return httpErr?.error?.message || fallback;
}

@Injectable({ providedIn: 'root' })
export class AdvisorAuthService {
  private readonly http = inject(HttpClient);
  private readonly authUrl = this.resolveAuthUrl();

  readonly advisor = signal<AdvisorProfile | null>(null);
  readonly authChecked = signal<boolean>(false);

  private resolveAuthUrl(): string {
    const runtimeOverride = (globalThis as { __STUDENTHUB_AUTH_URL__?: string }).__STUDENTHUB_AUTH_URL__;
    if (runtimeOverride && runtimeOverride.trim()) {
      return runtimeOverride.trim();
    }
    try {
      const storedUrl = globalThis.localStorage?.getItem('studenthub.authBaseUrl');
      if (storedUrl && storedUrl.trim()) {
        return storedUrl.trim();
      }
    } catch {
      // Ignore storage access restrictions
    }
    return (environment as { authBaseUrl?: string }).authBaseUrl || 'http://localhost:8085/api/auth';
  }

  restoreSession(): Observable<AdvisorProfile | null> {
    return this.http.get<AdvisorProfile>(`${this.authUrl}/session`).pipe(
      tap((profile) => {
        this.advisor.set(profile);
        this.authChecked.set(true);
      }),
      catchError(() => {
        this.advisor.set(null);
        this.authChecked.set(true);
        return of(null);
      })
    );
  }

  login(payload: { email: string; password: string; rememberMe: boolean }): Observable<AdvisorProfile> {
    return this.http.post<AdvisorProfile>(`${this.authUrl}/login`, payload).pipe(
      tap((profile) => {
        this.advisor.set(profile);
        this.authChecked.set(true);
      })
    );
  }

  register(payload: { fullName: string; email: string; department: string; password: string }): Observable<AdvisorProfile> {
    return this.http.post<AdvisorProfile>(`${this.authUrl}/register`, payload).pipe(
      tap((profile) => {
        this.advisor.set(profile);
        this.authChecked.set(true);
      })
    );
  }

  logout(): Observable<void> {
    return this.http.post<unknown>(`${this.authUrl}/logout`, {}).pipe(
      catchError(() => of(null)),
      tap(() => {
        this.advisor.set(null);
        this.authChecked.set(true);
        resetMemoryCsrfToken();
      }),
      map(() => void 0)
    );
  }

  updateProfile(payload: { fullName: string; department: string }): Observable<AdvisorProfile> {
    return this.http.put<AdvisorProfile>(`${this.authUrl}/profile`, payload).pipe(
      tap((profile) => this.advisor.set(profile))
    );
  }

  changePassword(payload: { currentPassword: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.authUrl}/change-password`, payload);
  }
}
