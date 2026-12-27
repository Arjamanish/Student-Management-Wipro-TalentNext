import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StudentRecord, StudentService } from '../07-services-di/student.service';
import { formatAngularApiError } from '../src/app/advisor-auth.service';

@Component({
  selector: 'app-student-list-page',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <section aria-labelledby="ng-students-heading">
      <div class="page-header">
        <div>
          <h2 id="ng-students-heading" class="page-title">Students Directory</h2>
          <p class="page-subtitle">Search, filter by department, sort, and manage student profiles.</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn-secondary" (click)="loadStudents()" [disabled]="loading">Refresh</button>
          <a routerLink="/add-student" class="btn-primary" style="text-decoration:none;">+ Add Student</a>
        </div>
      </div>

      @if (statusMessage) {
        <div class="status-ok" role="status">{{ statusMessage }}</div>
      }
      @if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      }

      @if (pendingDelete) {
        <div class="page-card" role="alertdialog" aria-label="Confirm deletion" style="border-color:#fca5a5;background:#fef2f2;">
          <p style="margin:0 0 0.75rem;">
            Confirm permanent removal of <strong>{{ pendingDelete.studentName }}</strong> ({{ pendingDelete.email }})?
          </p>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" class="btn-secondary" (click)="pendingDelete = null">Cancel</button>
            <button type="button" class="btn-danger" (click)="confirmDelete()">Confirm Delete</button>
          </div>
        </div>
      }

      <article class="page-card">
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:space-between;margin-bottom:1rem;">
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <label for="ng-student-search" style="position:absolute;width:1px;height:1px;overflow:hidden;">Search students</label>
            <input
              id="ng-student-search"
              type="search"
              class="toolbar-input"
              [(ngModel)]="searchTerm"
              placeholder="Search name, email, or ID..."
              style="min-width:220px;"
            />
            <label for="ng-student-dept" style="position:absolute;width:1px;height:1px;overflow:hidden;">Filter by department</label>
            <select id="ng-student-dept" class="toolbar-input" [(ngModel)]="departmentFilter">
              <option value="ALL">All Departments</option>
              @for (dept of departments; track dept) {
                <option [value]="dept">{{ dept }}</option>
              }
            </select>
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center;">
            <label for="ng-student-sort" style="font-size:0.86rem;color:var(--muted);font-weight:600;">Sort by</label>
            <select id="ng-student-sort" class="toolbar-input" [(ngModel)]="sortBy">
              <option value="id">ID</option>
              <option value="name">Name (A–Z)</option>
              <option value="marksDesc">Marks (High–Low)</option>
            </select>
          </div>
        </div>

        @if (loading) {
          <p role="status">Loading student records...</p>
        } @else if (filteredStudents.length === 0) {
          <p style="color:var(--muted);margin:0;">No student records match the current filters.</p>
        } @else {
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;">
              <thead>
                <tr style="background:var(--surface-subtle);text-align:left;border-bottom:1px solid var(--border);">
                  <th style="padding:0.65rem;">ID</th>
                  <th style="padding:0.65rem;">Name</th>
                  <th style="padding:0.65rem;">Department</th>
                  <th style="padding:0.65rem;">Email</th>
                  <th style="padding:0.65rem;">Marks</th>
                  <th style="padding:0.65rem;">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (s of filteredStudents; track s.studentId) {
                  <tr style="border-bottom:1px solid var(--border);">
                    <td style="padding:0.65rem;">#{{ s.studentId }}</td>
                    <td style="padding:0.65rem;"><strong>{{ s.studentName }}</strong></td>
                    <td style="padding:0.65rem;">{{ s.department }}</td>
                    <td style="padding:0.65rem;">{{ s.email }}</td>
                    <td style="padding:0.65rem;">
                      <span [class]="s.marks >= 40 ? 'badge-pass' : 'badge-fail'">{{ s.marks }}%</span>
                    </td>
                    <td style="padding:0.65rem;display:flex;gap:0.4rem;">
                      <a [routerLink]="['/students', s.studentId]" class="btn-secondary" style="text-decoration:none;min-height:32px;padding:0.25rem 0.65rem;font-size:0.82rem;">View</a>
                      <button type="button" class="btn-danger" (click)="requestDelete(s)">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </article>
    </section>
  `
})
export class StudentListPageComponent implements OnInit {
  private readonly studentService = inject(StudentService);

  students: StudentRecord[] = [];
  searchTerm = '';
  departmentFilter = 'ALL';
  sortBy: 'id' | 'name' | 'marksDesc' = 'id';
  pendingDelete: StudentRecord | null = null;
  loading = false;
  statusMessage = '';
  errorMessage = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  get departments(): string[] {
    return Array.from(new Set(this.students.map((s) => s.department).filter(Boolean))).sort();
  }

  get filteredStudents(): StudentRecord[] {
    const q = this.searchTerm.trim().toLowerCase();
    const list = this.students.filter((s) => {
      const deptOk = this.departmentFilter === 'ALL' || s.department === this.departmentFilter;
      if (!deptOk) return false;
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        String(s.studentId ?? '').includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (this.sortBy === 'name') return a.studentName.localeCompare(b.studentName);
      if (this.sortBy === 'marksDesc') return Number(b.marks) - Number(a.marks);
      return Number(a.studentId ?? 0) - Number(b.studentId ?? 0);
    });
  }

  loadStudents(): void {
    this.loading = true;
    this.errorMessage = '';
    this.studentService.getStudents().subscribe({
      next: (data) => {
        this.students = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load student records right now. Please try again shortly.';
        this.loading = false;
      }
    });
  }

  requestDelete(student: StudentRecord): void {
    this.pendingDelete = student;
  }

  confirmDelete(): void {
    const target = this.pendingDelete;
    if (!target?.studentId) return;
    this.studentService.deleteStudent(target.studentId).subscribe({
      next: () => {
        this.statusMessage = `Removed record for ${target.studentName}.`;
        this.pendingDelete = null;
        this.loadStudents();
      },
      error: (err) => {
        this.errorMessage = formatAngularApiError(err, `Unable to remove student #${target.studentId}.`);
        this.pendingDelete = null;
      }
    });
  }
}
