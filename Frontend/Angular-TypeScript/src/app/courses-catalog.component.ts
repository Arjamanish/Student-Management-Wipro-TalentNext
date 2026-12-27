import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, forkJoin, of } from 'rxjs';
import { CourseRecord, MarksRecordItem, StudentService } from '../../07-services-di/student.service';
import { formatAngularApiError } from './advisor-auth.service';

@Component({
  selector: 'app-courses-catalog',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section aria-labelledby="ng-courses-title">
      <div class="page-header">
        <div>
          <h2 id="ng-courses-title" class="page-title">Courses</h2>
          <p class="page-subtitle">Departmental curriculum offerings, credit weights, and enrollment counts.</p>
        </div>
        <button type="button" class="btn-secondary" (click)="loadCatalog()" [disabled]="loading">Refresh</button>
      </div>

      @if (statusMessage) {
        <div class="status-ok" role="status">{{ statusMessage }}</div>
      }
      @if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      }

      <div class="grid-cards" style="align-items:start;">
        <article class="page-card" style="margin-bottom:0;">
          <h3 style="margin-top:0;">Add Course Offering</h3>
          <form [formGroup]="courseForm" (ngSubmit)="createCourse()" novalidate>
            <div class="form-field">
              <label for="ng-course-code">Course Code *</label>
              <input id="ng-course-code" type="text" formControlName="courseCode" placeholder="e.g., CS401" />
            </div>
            <div class="form-field">
              <label for="ng-course-title">Course Title *</label>
              <input id="ng-course-title" type="text" formControlName="courseTitle" />
            </div>
            <div class="form-field">
              <label for="ng-course-dept">Department *</label>
              <input id="ng-course-dept" type="text" formControlName="department" />
            </div>
            <div class="form-field">
              <label for="ng-course-credits">Credits *</label>
              <input id="ng-course-credits" type="number" min="1" max="10" formControlName="credits" />
            </div>
            <button type="submit" class="btn-primary" [disabled]="submitting || courseForm.invalid">
              {{ submitting ? 'Saving...' : 'Create Course' }}
            </button>
          </form>
        </article>

        <article class="page-card" style="margin-bottom:0;">
          <h3 style="margin-top:0;">Course Catalog ({{ courses.length }})</h3>
          @if (loading) {
            <p role="status">Loading course catalog...</p>
          } @else if (courses.length === 0) {
            <p style="color:var(--muted);margin:0;">No course records available.</p>
          } @else {
            <div style="overflow-x:auto;">
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:var(--surface-subtle);text-align:left;border-bottom:1px solid var(--border);">
                    <th style="padding:0.6rem;">Code</th>
                    <th style="padding:0.6rem;">Course Title</th>
                    <th style="padding:0.6rem;">Department</th>
                    <th style="padding:0.6rem;">Credits</th>
                    <th style="padding:0.6rem;">Enrolled</th>
                  </tr>
                </thead>
                <tbody>
                  @for (c of courses; track c.courseId || c.courseCode) {
                    <tr style="border-bottom:1px solid var(--border);">
                      <th scope="row" style="padding:0.6rem;">{{ c.courseCode }}</th>
                      <td style="padding:0.6rem;">{{ c.courseTitle }}</td>
                      <td style="padding:0.6rem;">{{ c.department }}</td>
                      <td style="padding:0.6rem;">{{ c.credits }}</td>
                      <td style="padding:0.6rem;">{{ enrollmentCount(c.courseId) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </article>
      </div>
    </section>
  `
})
export class CoursesCatalogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);

  courses: CourseRecord[] = [];
  marks: MarksRecordItem[] = [];
  loading = true;
  submitting = false;
  statusMessage = '';
  errorMessage = '';

  readonly courseForm = this.fb.nonNullable.group({
    courseCode: ['', [Validators.required]],
    courseTitle: ['', [Validators.required]],
    department: ['Computer Science', [Validators.required]],
    credits: [3, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.loadCatalog();
  }

  loadCatalog(): void {
    this.loading = true;
    this.errorMessage = '';
    let failed = false;

    forkJoin({
      courses: this.studentService.getCourses().pipe(
        catchError(() => {
          failed = true;
          return of([] as CourseRecord[]);
        })
      ),
      marks: this.studentService.getMarks().pipe(catchError(() => of([] as MarksRecordItem[])))
    }).subscribe(({ courses, marks }) => {
      this.courses = courses;
      this.marks = marks;
      if (failed) {
        this.errorMessage = 'Unable to retrieve course catalog right now.';
      }
      this.loading = false;
    });
  }

  enrollmentCount(courseId?: number): number {
    if (!courseId) return 0;
    return this.marks.filter((m) => m.courseId === courseId).length;
  }

  createCourse(): void {
    if (this.courseForm.invalid || this.submitting) return;
    this.submitting = true;
    this.errorMessage = '';
    this.statusMessage = '';
    const val = this.courseForm.getRawValue();
    this.studentService
      .addCourse({ ...val, courseCode: val.courseCode.trim().toUpperCase() })
      .subscribe({
        next: (created) => {
          this.statusMessage = `Added course ${created.courseCode} — ${created.courseTitle}.`;
          this.courseForm.reset({ courseCode: '', courseTitle: '', department: 'Computer Science', credits: 3 });
          this.submitting = false;
          this.loadCatalog();
        },
        error: (err) => {
          this.errorMessage = formatAngularApiError(err, 'Unable to create course. Please verify unique course code.');
          this.submitting = false;
        }
      });
  }
}
