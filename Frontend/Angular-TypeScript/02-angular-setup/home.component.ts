import { DecimalPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CourseRecord, MarksRecordItem, StudentRecord, StudentService } from '../07-services-di/student.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <section aria-labelledby="ng-dashboard-title">
      <div class="page-header">
        <div>
          <p style="margin:0 0 0.2rem;font-size:0.82rem;font-weight:600;color:var(--primary);">
            <time [attr.datetime]="now.toISOString()">{{ liveDateTime }}</time> · StudentHub Academic Portal
          </p>
          <h2 id="ng-dashboard-title" class="page-title">Academic Overview</h2>
          <p class="page-subtitle">Live summary of student registrations, courses, departments, and cohort marks.</p>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <button type="button" class="btn-secondary" (click)="loadOverview()" [disabled]="loading">
            {{ loading ? 'Refreshing...' : 'Refresh Data' }}
          </button>
          <a routerLink="/students" class="btn-primary" style="text-decoration:none;">Manage Students</a>
        </div>
      </div>

      @if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      }

      <div class="kpi-grid">
        <article class="kpi-card">
          <span class="kpi-label">Total Students</span>
          <span class="kpi-value">{{ loading ? '—' : students.length }}</span>
          <span class="kpi-meta">Active cohort enrollments</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Active Courses</span>
          <span class="kpi-value">{{ loading ? '—' : courses.length }}</span>
          <span class="kpi-meta">Departmental catalog courses</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Departments</span>
          <span class="kpi-value">{{ loading ? '—' : departmentStats.length }}</span>
          <span class="kpi-meta">{{ marks.length }} recorded assessment(s)</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Average Marks</span>
          <span class="kpi-value">{{ averageMarks !== null ? (averageMarks | number:'1.1-1') + '%' : '—' }}</span>
          <span class="kpi-meta">Across registered students</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Students Requiring Attention</span>
          <span class="kpi-value" [style.color]="attentionCount > 0 ? 'var(--danger)' : null">
            {{ loading ? '—' : attentionCount }}
          </span>
          <span class="kpi-meta">Below 40% pass threshold</span>
        </article>
      </div>

      <div class="grid-cards">
        <article class="page-card" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
            <h3 style="margin:0;font-size:1.02rem;">Recent Student Registrations</h3>
            <a routerLink="/students" class="btn-secondary" style="text-decoration:none;min-height:32px;padding:0.25rem 0.65rem;font-size:0.8rem;">View All</a>
          </div>

          @if (loading) {
            <p role="status">Loading student records...</p>
          } @else if (recentStudents.length === 0) {
            <p style="color:var(--muted);margin:0;">No student registrations are currently available.</p>
          } @else {
            <div style="overflow-x:auto;">
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:var(--surface-subtle);text-align:left;border-bottom:1px solid var(--border);">
                    <th style="padding:0.6rem;">Name</th>
                    <th style="padding:0.6rem;">Department</th>
                    <th style="padding:0.6rem;">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of recentStudents; track s.studentId) {
                    <tr style="border-bottom:1px solid var(--border);">
                      <td style="padding:0.6rem;"><strong>{{ s.studentName }}</strong></td>
                      <td style="padding:0.6rem;">{{ s.department }}</td>
                      <td style="padding:0.6rem;">
                        <span [class]="s.marks >= 40 ? 'badge-pass' : 'badge-fail'">{{ s.marks }}%</span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </article>

        <article class="page-card" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
            <h3 style="margin:0;font-size:1.02rem;">Department Distribution</h3>
            <a routerLink="/courses" class="btn-secondary" style="text-decoration:none;min-height:32px;padding:0.25rem 0.65rem;font-size:0.8rem;">Courses</a>
          </div>

          @if (loading) {
            <p>Computing department breakdown...</p>
          } @else if (departmentStats.length === 0) {
            <p style="color:var(--muted);margin:0;">No department breakdown data available.</p>
          } @else {
            <div style="display:flex;flex-direction:column;gap:0.8rem;">
              @for (dept of departmentStats; track dept.name) {
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:0.25rem;">
                    <strong>{{ dept.name }}</strong>
                    <span>{{ dept.count }} student(s) · Avg {{ dept.avg | number:'1.1-1' }}%</span>
                  </div>
                  <div style="height:8px;border-radius:999px;background:var(--surface-muted);overflow:hidden;">
                    <div style="height:100%;border-radius:999px;background:var(--primary);" [style.width.%]="dept.share"></div>
                  </div>
                </div>
              }
            </div>
          }
        </article>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly studentService = inject(StudentService);
  private clockTimer: ReturnType<typeof setInterval> | null = null;

  now = new Date();
  students: StudentRecord[] = [];
  courses: CourseRecord[] = [];
  marks: MarksRecordItem[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.clockTimer = setInterval(() => {
      this.now = new Date();
    }, 1000);
    this.loadOverview();
  }

  ngOnDestroy(): void {
    if (this.clockTimer !== null) {
      clearInterval(this.clockTimer);
      this.clockTimer = null;
    }
  }

  get liveDateTime(): string {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit'
    }).format(this.now);
  }

  loadOverview(): void {
    this.loading = true;
    this.errorMessage = '';
    let studentsFailed = false;

    forkJoin({
      students: this.studentService.getStudents().pipe(
        catchError(() => {
          studentsFailed = true;
          return of([] as StudentRecord[]);
        })
      ),
      courses: this.studentService.getCourses().pipe(catchError(() => of([] as CourseRecord[]))),
      marks: this.studentService.getMarks().pipe(catchError(() => of([] as MarksRecordItem[])))
    }).subscribe(({ students, courses, marks }) => {
      this.students = students;
      this.courses = courses;
      this.marks = marks;
      if (studentsFailed) {
        this.errorMessage = 'Unable to retrieve live academic metrics right now. Please retry shortly.';
      }
      this.loading = false;
    });
  }

  get recentStudents(): StudentRecord[] {
    return [...this.students].sort((a, b) => Number(b.studentId ?? 0) - Number(a.studentId ?? 0)).slice(0, 5);
  }

  get averageMarks(): number | null {
    if (!this.students.length) return null;
    return this.students.reduce((sum, s) => sum + Number(s.marks || 0), 0) / this.students.length;
  }

  get attentionCount(): number {
    return this.students.filter((s) => Number(s.marks || 0) < 40).length;
  }

  get departmentStats(): { name: string; count: number; avg: number; share: number }[] {
    const map = new Map<string, { count: number; total: number }>();
    for (const s of this.students) {
      const key = s.department || 'Unassigned';
      const cur = map.get(key) ?? { count: 0, total: 0 };
      cur.count += 1;
      cur.total += Number(s.marks || 0);
      map.set(key, cur);
    }
    const totalStudents = this.students.length || 1;
    return Array.from(map.entries())
      .map(([name, val]) => ({
        name,
        count: val.count,
        avg: val.total / val.count,
        share: Math.max(8, Math.round((val.count / totalStudents) * 100))
      }))
      .sort((a, b) => b.count - a.count);
  }
}
