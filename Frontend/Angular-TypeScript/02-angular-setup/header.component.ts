import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdvisorAuthService, formatAdvisorRoleLabel } from '../src/app/advisor-auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="ng-topbar">
      <div style="display:flex;align-items:center;gap:0.85rem;">
        <button
          type="button"
          class="ng-mobile-btn"
          aria-label="Open navigation menu"
          [attr.aria-expanded]="menuOpen"
          (click)="toggleMenu.emit()"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
        </button>
        <div>
          <h1 style="margin:0;font-size:1.05rem;font-weight:700;">StudentHub Academic Portal</h1>
          <p style="margin:0;font-size:0.8rem;color:var(--muted);">
            Student Records, Course Catalog &amp; Assessment Management
          </p>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
        @if (auth.advisor(); as user) {
          <a
            routerLink="/advisor-account"
            style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.32rem 0.72rem;border:1px solid var(--border);border-radius:999px;background:var(--surface-subtle);font-size:0.82rem;font-weight:600;color:var(--ink);text-decoration:none;"
          >
            <span
              style="width:22px;height:22px;border-radius:999px;background:var(--primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:700;"
              aria-hidden="true"
            >
              {{ initials(user.fullName) }}
            </span>
            <span>{{ user.fullName }}</span>
            <span style="color:var(--muted);font-weight:500;">· {{ roleLabel(user.role) }}</span>
          </a>
          <button
            type="button"
            class="btn-secondary"
            style="min-height:34px;padding:0.25rem 0.7rem;font-size:0.82rem;"
            (click)="signOut()"
          >
            Sign Out
          </button>
        } @else {
          <a
            routerLink="/login"
            class="btn-primary"
            style="min-height:34px;padding:0.32rem 0.85rem;font-size:0.84rem;text-decoration:none;"
          >
            Advisors Login
          </a>
        }
      </div>
    </header>
  `
})
export class HeaderComponent {
  readonly auth = inject(AdvisorAuthService);
  private readonly router = inject(Router);

  @Input() menuOpen = false;
  @Output() toggleMenu = new EventEmitter<void>();

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  roleLabel(role: string): string {
    return formatAdvisorRoleLabel(role);
  }

  signOut(): void {
    this.auth.logout().subscribe(() => {
      this.router.navigateByUrl('/home');
    });
  }
}
