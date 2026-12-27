import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentRecord, StudentService } from '../07-services-di/student.service';

@Component({
  selector: 'app-student-detail-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-card">
      <h2 style="margin-top:0;">Module 8: Dynamic Route Detail (/students/:id)</h2>

      @if (loading) {
        <p role="status">Loading student record...</p>
      } @else if (errorMessage) {
        <div class="status-err" role="alert">{{ errorMessage }}</div>
      } @else if (student) {
        <ul>
          <li><strong>Student ID:</strong> {{ student.studentId }}</li>
          <li><strong>Name:</strong> {{ student.studentName }}</li>
          <li><strong>Department:</strong> {{ student.department }}</li>
          <li><strong>Email:</strong> {{ student.email }}</li>
          <li><strong>Marks:</strong> {{ student.marks }} / 100</li>
        </ul>
      }
      <a routerLink="/students" class="btn-secondary" style="text-decoration:none;">Back to Students</a>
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
      this.errorMessage = 'Invalid student ID.';
      return;
    }
    this.loading = true;
    this.studentService.getStudentById(id).subscribe({
      next: (record) => {
        this.student = record;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = `Student #${id} could not be retrieved from the backend.`;
        this.loading = false;
      }
    });
  }
}
