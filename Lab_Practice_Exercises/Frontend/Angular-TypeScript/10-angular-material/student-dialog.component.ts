import { Component, Inject, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StudentRecord } from '../07-services-di/student.service';

@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.student ? 'Edit Student #' + data.student.studentId : 'Register Student' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:0.65rem;padding-top:0.35rem;min-width:300px;">
        <mat-form-field appearance="outline">
          <mat-label>Student Name</mat-label>
          <input matInput formControlName="studentName" required />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Department</mat-label>
          <input matInput formControlName="department" required />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" required />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Marks (0–100)</mat-label>
          <input matInput type="number" formControlName="marks" required />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="dialogRef.close()">Cancel</button>
      <button mat-flat-button color="primary" type="button" [disabled]="form.invalid" (click)="save()">
        {{ data.student ? 'Update' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `
})
export class StudentDialogComponent {
  private readonly fb = inject(FormBuilder);

  readonly form;

  constructor(
    public dialogRef: MatDialogRef<StudentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { student?: StudentRecord }
  ) {
    this.form = this.fb.nonNullable.group({
      studentName: [data.student?.studentName ?? '', [Validators.required, Validators.minLength(2)]],
      department: [data.student?.department ?? 'Computer Science', [Validators.required]],
      email: [data.student?.email ?? '', [Validators.required, Validators.email]],
      marks: [data.student?.marks ?? 85, [Validators.required, Validators.min(0), Validators.max(100)]]
    });
  }

  save(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.getRawValue());
    }
  }
}
