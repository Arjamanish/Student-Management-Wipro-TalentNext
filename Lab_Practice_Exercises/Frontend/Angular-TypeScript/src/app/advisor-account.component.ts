import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdvisorAuthService, formatAdvisorRoleLabel, formatAngularApiError } from './advisor-auth.service';

@Component({
  selector: 'app-advisor-account',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section aria-labelledby="ng-account-heading">
      <div class="page-header">
        <div>
          <h2 id="ng-account-heading" class="page-title">Advisor Account Settings</h2>
          <p class="page-subtitle">Manage your institutional advisor profile and active session security.</p>
        </div>
        <button type="button" class="btn-danger" (click)="signOut()">Sign Out</button>
      </div>

      @if (statusMessage) {
        <div class="status-ok" role="status">{{ statusMessage }}</div>
      }
      @if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      }

      @if (auth.advisor(); as profile) {
        <div class="grid-cards" style="align-items:start;">
          <article class="page-card" style="margin-bottom:0;">
            <h3 style="margin-top:0;">Advisor Identity</h3>
            <p style="margin:0 0 0.35rem;"><strong>{{ profile.fullName }}</strong></p>
            <p style="margin:0 0 0.35rem;color:var(--muted);">{{ profile.email }}</p>
            <p style="margin:0 0 1rem;">
              <span class="badge-pass">{{ roleLabel(profile.role) }}</span>
              <span style="margin-left:0.5rem;font-size:0.86rem;color:var(--muted);">{{ profile.department }}</span>
            </p>

            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" novalidate>
              <div class="form-field">
                <label for="ng-acc-name">Full Name *</label>
                <input id="ng-acc-name" type="text" formControlName="fullName" />
              </div>
              <div class="form-field">
                <label for="ng-acc-dept">Department *</label>
                <input id="ng-acc-dept" type="text" formControlName="department" />
              </div>
              <button type="submit" class="btn-primary" [disabled]="savingProfile || profileForm.invalid">
                {{ savingProfile ? 'Saving...' : 'Save Profile' }}
              </button>
            </form>
          </article>

          <article class="page-card" style="margin-bottom:0;">
            <h3 style="margin-top:0;">Update Password</h3>
            <form [formGroup]="passwordForm" (ngSubmit)="updatePassword()" novalidate>
              <div class="form-field">
                <label for="ng-cur-pwd">Current Password *</label>
                <input id="ng-cur-pwd" type="password" formControlName="currentPassword" />
              </div>
              <div class="form-field">
                <label for="ng-new-pwd">New Password (min 8 chars) *</label>
                <input id="ng-new-pwd" type="password" formControlName="newPassword" />
              </div>
              <button type="submit" class="btn-primary" [disabled]="savingPassword || passwordForm.invalid">
                {{ savingPassword ? 'Updating...' : 'Update Password' }}
              </button>
            </form>
            <p style="margin:0.85rem 0 0;font-size:0.82rem;color:var(--muted);">
              Changing your password revokes all prior active advisor sessions.
              <a routerLink="/add-student" style="color:var(--primary);font-weight:600;text-decoration:none;">Go to Register Student →</a>
            </p>
          </article>
        </div>
      }
    </section>
  `
})
export class AdvisorAccountComponent implements OnInit {
  readonly auth = inject(AdvisorAuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  savingProfile = false;
  savingPassword = false;
  statusMessage = '';
  errorMessage = '';

  readonly profileForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    department: ['', [Validators.required, Validators.minLength(2)]]
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  ngOnInit(): void {
    const profile = this.auth.advisor();
    if (profile) {
      this.profileForm.patchValue({ fullName: profile.fullName, department: profile.department });
    }
  }

  roleLabel(role?: string): string {
    return formatAdvisorRoleLabel(role);
  }

  saveProfile(): void {
    if (this.profileForm.invalid || this.savingProfile) return;
    this.savingProfile = true;
    this.statusMessage = '';
    this.errorMessage = '';
    this.auth.updateProfile(this.profileForm.getRawValue()).subscribe({
      next: () => {
        this.savingProfile = false;
        this.statusMessage = 'Advisor profile updated successfully.';
      },
      error: (err) => {
        this.savingProfile = false;
        this.errorMessage = formatAngularApiError(err, 'Unable to update advisor profile.');
      }
    });
  }

  updatePassword(): void {
    if (this.passwordForm.invalid || this.savingPassword) return;
    this.savingPassword = true;
    this.statusMessage = '';
    this.errorMessage = '';
    this.auth.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: (res) => {
        this.savingPassword = false;
        this.passwordForm.reset({ currentPassword: '', newPassword: '' });
        this.statusMessage = res.message || 'Password updated successfully.';
      },
      error: (err) => {
        this.savingPassword = false;
        this.errorMessage = formatAngularApiError(err, 'Unable to update password.');
      }
    });
  }

  signOut(): void {
    this.auth.logout().subscribe(() => {
      this.router.navigateByUrl('/home');
    });
  }
}
