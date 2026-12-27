import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentRecord, StudentService } from '../07-services-di/student.service';

@Component({
  selector: 'app-student-list-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
        <h2 style="margin:0;">Modules 7–8: Student Directory (Service DI &amp; HttpClient)</h2>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="btn-secondary" (click)="loadStudents()">Refresh</button>
          <a routerLink="/add-student" class="btn-primary" style="text-decoration:none;">+ Add Student</a>
        </div>
      </div>

      @if (loading) {
        <p role="status">Loading student records from Spring Boot backend...</p>
      } @else if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      } @else if (students.length === 0) {
        <p>No students found in the database.</p>
      } @else {
        <div style="overflow-x:auto;margin-top:1rem;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f1f5f9;text-align:left;">
                <th style="padding:0.6rem;">ID</th>
                <th style="padding:0.6rem;">Name</th>
                <th style="padding:0.6rem;">Department</th>
                <th style="padding:0.6rem;">Email</th>
                <th style="padding:0.6rem;">Marks</th>
                <th style="padding:0.6rem;">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of students; track s.studentId) {
                <tr style="border-bottom:1px solid #d4deea;">
                  <td style="padding:0.6rem;">{{ s.studentId }}</td>
                  <td style="padding:0.6rem;"><strong>{{ s.studentName }}</strong></td>
                  <td style="padding:0.6rem;">{{ s.department }}</td>
                  <td style="padding:0.6rem;">{{ s.email }}</td>
                  <td style="padding:0.6rem;">{{ s.marks }}</td>
                  <td style="padding:0.6rem;display:flex;gap:0.4rem;">
                    <a [routerLink]="['/students', s.studentId]" class="btn-secondary" style="text-decoration:none;">View</a>
                    <button type="button" class="btn-secondary" (click)="deleteStudent(s.studentId!)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `
})
export class StudentListPageComponent implements OnInit {
  private readonly studentService = inject(StudentService);

  students: StudentRecord[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadStudents();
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
        this.errorMessage = 'Could not reach StudentHub Spring Boot REST API. Start student-service or api-gateway.';
        this.loading = false;
      }
    });
  }

  deleteStudent(id: number): void {
    this.studentService.deleteStudent(id).subscribe({
      next: () => this.loadStudents(),
      error: () => {
        this.errorMessage = `Failed to delete student #${id}.`;
      }
    });
  }
}
