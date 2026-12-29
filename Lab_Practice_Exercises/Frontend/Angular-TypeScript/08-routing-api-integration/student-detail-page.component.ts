import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentRecord, StudentService } from '../07-services-di/student.service';

@Component({
  selector: 'app-student-detail-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
        <h2 style="margin:0;">Student Academic Profile</h2>
        <a routerLink="/students" class="btn-secondary" style="text-decoration:none;">Back to Students</a>
      </div>

      @if (loading) {
        <p role="status">Loading student profile...</p>
      } @else if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      } @else if (student) {
        <dl style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem;margin:0;">
          <div>
            <dt style="font-size:0.78rem;color:var(--subtle);font-weight:600;">Student ID</dt>
            <dd style="margin:0;font-weight:700;">#{{ student.studentId }}</dd>
          </div>
          <div>
            <dt style="font-size:0.78rem;color:var(--subtle);font-weight:600;">Full Name</dt>
            <dd style="margin:0;font-weight:700;">{{ student.studentName }}</dd>
          </div>
          <div>
            <dt style="font-size:0.78rem;color:var(--subtle);font-weight:600;">Department</dt>
            <dd style="margin:0;font-weight:600;">{{ student.department }}</dd>
          </div>
          <div>
            <dt style="font-size:0.78rem;color:var(--subtle);font-weight:600;">Email</dt>
            <dd style="margin:0;">{{ student.email }}</dd>
          </div>
          <div>
            <dt style="font-size:0.78rem;color:var(--subtle);font-weight:600;">Overall Marks</dt>
            <dd style="margin:0;">
              <span [class]="student.marks >= 40 ? 'badge-pass' : 'badge-fail'">{{ student.marks }} / 100</span>
            </dd>
          </div>
        </dl>
      }
    </section>
  `
})
export class StudentDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly studentService = inject(StudentService);

  student: StudentRecord | null = null;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.errorMessage = 'Invalid student identifier.';
      return;
    }
    this.loading = true;
    this.studentService.getStudentById(id).subscribe({
      next: (record) => {
        this.student = record;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = `Student record #${id} could not be loaded.`;
        this.loading = false;
      }
    });
  }
}
