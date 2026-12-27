import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { StudentRecord, StudentService } from '../07-services-di/student.service';
import { formatAngularApiError } from '../src/app/advisor-auth.service';

@Component({
  selector: 'app-angular-forms',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  template: `
    <section aria-labelledby="ng-forms-heading">
      <div class="page-header">
        <div>
          <h2 id="ng-forms-heading" class="page-title">Register Student</h2>
          <p class="page-subtitle">Enroll new students with validated academic profile details.</p>
        </div>
      </div>

      @if (statusMessage) {
        <div class="status-ok" role="status">{{ statusMessage }}</div>
      }
      @if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      }

      <div class="grid-cards">
        <!-- Standard Student Registration Form -->
        <article class="page-card" style="margin-bottom:0;">
          <h3 style="margin-top:0;">Standard Enrollment Form</h3>
          <form [formGroup]="reactiveForm" (ngSubmit)="submitReactive()" novalidate>
            <div class="form-field">
              <label for="rf-name">Student Name *</label>
              <input id="rf-name" type="text" formControlName="studentName" />
              @if (reactiveForm.controls.studentName.touched && reactiveForm.controls.studentName.invalid) {
                <span class="error-msg">Name is required (min 3 characters, letters &amp; spaces).</span>
              }
            </div>

            <div class="form-field">
              <label for="rf-dept">Department *</label>
              <input id="rf-dept" type="text" formControlName="department" />
              @if (reactiveForm.controls.department.touched && reactiveForm.controls.department.invalid) {
                <span class="error-msg">Department is required (min 2 characters).</span>
              }
            </div>

            <div class="form-field">
              <label for="rf-email">Email *</label>
              <input id="rf-email" type="email" formControlName="email" />
              @if (reactiveForm.controls.email.touched && reactiveForm.controls.email.invalid) {
                <span class="error-msg">Provide a valid university email address.</span>
              }
            </div>

            <div class="form-field">
              <label for="rf-marks">Marks (0–100) *</label>
              <input id="rf-marks" type="number" formControlName="marks" />
              @if (reactiveForm.controls.marks.touched && reactiveForm.controls.marks.invalid) {
                <span class="error-msg">Marks must be between 0 and 100.</span>
              }
            </div>

            <button type="submit" class="btn-primary">Register Student</button>
          </form>
        </article>

        <!-- Quick Intake Form -->
        <article class="page-card" style="margin-bottom:0;">
          <h3 style="margin-top:0;">Quick Intake Form</h3>
          <form #tdForm="ngForm" (ngSubmit)="submitTemplateDriven(tdForm)" novalidate>
            <div class="form-field">
              <label for="td-name">Student Name *</label>
              <input
                id="td-name"
                name="studentName"
                type="text"
                required
                minlength="3"
                pattern="[A-Za-z ]+"
                [(ngModel)]="templateModel.studentName"
                #tdName="ngModel"
              />
              @if (tdName.touched && tdName.invalid) {
                <span class="error-msg">Name is required (min 3 letters).</span>
              }
            </div>

            <div class="form-field">
              <label for="td-dept">Department *</label>
              <input
                id="td-dept"
                name="department"
                type="text"
                required
                minlength="2"
                [(ngModel)]="templateModel.department"
                #tdDept="ngModel"
              />
              @if (tdDept.touched && tdDept.invalid) {
                <span class="error-msg">Department is required.</span>
              }
            </div>

            <div class="form-field">
              <label for="td-email">Email *</label>
              <input
                id="td-email"
                name="email"
                type="email"
                required
                email
                [(ngModel)]="templateModel.email"
                #tdEmail="ngModel"
              />
              @if (tdEmail.touched && tdEmail.invalid) {
                <span class="error-msg">Enter a valid email address.</span>
              }
            </div>

            <div class="form-field">
              <label for="td-marks">Marks (0–100) *</label>
              <input
                id="td-marks"
                name="marks"
                type="number"
                required
                min="0"
                max="100"
                [(ngModel)]="templateModel.marks"
                #tdMarks="ngModel"
              />
              @if (tdMarks.touched && tdMarks.invalid) {
                <span class="error-msg">Marks must be between 0 and 100.</span>
              }
            </div>

            <button type="submit" class="btn-primary">Save Quick Intake</button>
          </form>
        </article>
      </div>
    </section>
  `
})
export class AngularFormsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);

  statusMessage = '';
  errorMessage = '';

  readonly reactiveForm = this.fb.nonNullable.group({
    studentName: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[A-Za-z ]+$/)]],
    department: ['Computer Science', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    marks: [85, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  templateModel: StudentRecord = {
    studentName: '',
    department: 'Information Technology',
    email: '',
    marks: 80
  };

  submitReactive(): void {
    this.statusMessage = '';
    this.errorMessage = '';
    if (this.reactiveForm.invalid) {
      this.reactiveForm.markAllAsTouched();
      return;
    }
    const payload = this.reactiveForm.getRawValue();
    this.studentService.addStudent(payload).subscribe({
      next: (saved) => {
        this.statusMessage = `Registered student #${saved.studentId}: ${saved.studentName}`;
        this.reactiveForm.reset({ studentName: '', department: 'Computer Science', email: '', marks: 85 });
      },
      error: (err) => {
        this.errorMessage = formatAngularApiError(err, 'Unable to register student right now. Please verify details and retry.');
      }
    });
  }

  submitTemplateDriven(form: NgForm): void {
    this.statusMessage = '';
    this.errorMessage = '';
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.studentService.addStudent({ ...this.templateModel }).subscribe({
      next: (saved) => {
        this.statusMessage = `Registered student #${saved.studentId}: ${saved.studentName}`;
        form.resetForm({ studentName: '', department: 'Information Technology', email: '', marks: 80 });
      },
      error: (err) => {
        this.errorMessage = formatAngularApiError(err, 'Unable to submit intake right now. Please verify details and retry.');
      }
    });
  }
}
