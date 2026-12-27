import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdvisorAuthService, formatAngularApiError } from './advisor-auth.service';

@Component({
  selector: 'app-advisor-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section aria-labelledby="ng-auth-title" style="max-width:460px;margin:1.5rem auto;">
      <article class="page-card" style="padding:1.75rem;">
        <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:1.1rem;">
          <img src="assets/studenthub-crest.svg" alt="" width="38" height="38" aria-hidden="true" />
          <div>
            <h2 id="ng-auth-title" style="margin:0;font-size:1.2rem;">StudentHub Advisors Login</h2>
            <p style="margin:0.15rem 0 0;font-size:0.84rem;color:var(--muted);">
              Sign in with your institutional advisor credentials
            </p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;padding:0.25rem;background:var(--surface-muted);border-radius:8px;margin-bottom:1.1rem;">
          <button
            type="button"
            [class]="mode === 'login' ? 'btn-primary' : 'btn-secondary'"
            style="min-height:36px;"
            (click)="switchMode('login')"
          >
            Advisor Sign In
          </button>
          <button
            type="button"
            [class]="mode === 'register' ? 'btn-primary' : 'btn-secondary'"
            style="min-height:36px;"
            (click)="switchMode('register')"
          >
            Create Account
          </button>
        </div>

        @if (returnNotice) {
          <div class="status-err" role="status" style="background:#eff6ff;border-color:#bfdbfe;color:#1e40af;">
            {{ returnNotice }}
          </div>
        }
        @if (errorMessage) {
          <div class="status-err" role="alert">{{ errorMessage }}</div>
        }

        @if (mode === 'login') {
          <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" novalidate>
            <div class="form-field">
              <label for="ng-login-email">Institutional Email *</label>
              <input id="ng-login-email" type="email" formControlName="email" placeholder="advisor@studenthub.edu" />
              @if (loginForm.controls.email.touched && loginForm.controls.email.invalid) {
                <span class="error-msg">Enter a valid institutional email address.</span>
              }
            </div>

            <div class="form-field">
              <label for="ng-login-password">Password *</label>
              <div style="display:flex;gap:0.45rem;">
                <input
                  id="ng-login-password"
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Enter your password"
                  style="flex:1;"
                />
                <button type="button" class="btn-secondary" (click)="showPassword = !showPassword">
                  {{ showPassword ? 'Hide' : 'Show' }}
                </button>
              </div>
              @if (loginForm.controls.password.touched && loginForm.controls.password.invalid) {
                <span class="error-msg">Password is required.</span>
              }
            </div>

            <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.86rem;margin-bottom:1rem;cursor:pointer;">
              <input type="checkbox" formControlName="rememberMe" />
              Keep me signed in for 7 days
            </label>

            <button type="submit" class="btn-primary" style="width:100%;" [disabled]="submitting">
              {{ submitting ? 'Signing in...' : 'Sign In as Advisor' }}
            </button>
          </form>
        } @else {
          <form [formGroup]="registerForm" (ngSubmit)="submitRegister()" novalidate>
            <div class="form-field">
              <label for="ng-reg-name">Full Name *</label>
              <input id="ng-reg-name" type="text" formControlName="fullName" placeholder="Dr. Meera Deshpande" />
              @if (registerForm.controls.fullName.touched && registerForm.controls.fullName.invalid) {
                <span class="error-msg">Full name is required (min 2 characters).</span>
              }
            </div>

            <div class="form-field">
              <label for="ng-reg-dept">Department *</label>
              <input id="ng-reg-dept" type="text" formControlName="department" placeholder="Computer Science" />
              @if (registerForm.controls.department.touched && registerForm.controls.department.invalid) {
                <span class="error-msg">Department is required.</span>
              }
            </div>

            <div class="form-field">
              <label for="ng-reg-email">Institutional Email *</label>
              <input id="ng-reg-email" type="email" formControlName="email" placeholder="advisor@studenthub.edu" />
              @if (registerForm.controls.email.touched && registerForm.controls.email.invalid) {
                <span class="error-msg">Enter a valid institutional email address.</span>
              }
            </div>

            <div class="form-field">
              <label for="ng-reg-password">Password (min 8 characters) *</label>
              <div style="display:flex;gap:0.45rem;">
                <input
                  id="ng-reg-password"
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Create a strong password"
                  style="flex:1;"
                />
                <button type="button" class="btn-secondary" (click)="showPassword = !showPassword">
                  {{ showPassword ? 'Hide' : 'Show' }}
                </button>
              </div>
              @if (registerForm.controls.password.touched && registerForm.controls.password.invalid) {
                <span class="error-msg">Use at least 8 characters.</span>
              }
            </div>

            <button type="submit" class="btn-primary" style="width:100%;" [disabled]="submitting">
              {{ submitting ? 'Creating account...' : 'Create Advisor Account' }}
            </button>
          </form>
        }

        <div style="margin-top:1rem;padding-top:0.85rem;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;">
          <span style="color:var(--muted);">Students can browse openly without login.</span>
          <a routerLink="/home" style="font-weight:600;color:var(--primary);text-decoration:none;">← Return to Portal</a>
        </div>
      </article>
    </section>
  `
})
export class AdvisorLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AdvisorAuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  mode: 'login' | 'register' = 'login';
  showPassword = false;
  submitting = false;
  errorMessage = '';

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    rememberMe: [false]
  });

  readonly registerForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    department: ['Computer Science', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  get returnNotice(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (!returnUrl) return '';
    return 'Sign in with an institutional advisor account to access protected administration tools.';
  }

  switchMode(nextMode: 'login' | 'register'): void {
    this.mode = nextMode;
    this.errorMessage = '';
  }

  submitLogin(): void {
    if (this.submitting) return;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.errorMessage = '';
    this.auth.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.submitting = false;
        const target = this.route.snapshot.queryParamMap.get('returnUrl') || '/advisor-account';
        this.router.navigateByUrl(target);
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = formatAngularApiError(err, 'Unable to sign in. Verify your email and password.');
      }
    });
  }

  submitRegister(): void {
    if (this.submitting) return;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.errorMessage = '';
    this.auth.register(this.registerForm.getRawValue()).subscribe({
      next: () => {
        this.submitting = false;
        const target = this.route.snapshot.queryParamMap.get('returnUrl') || '/advisor-account';
        this.router.navigateByUrl(target);
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = formatAngularApiError(err, 'Unable to create advisor account.');
      }
    });
  }
}
