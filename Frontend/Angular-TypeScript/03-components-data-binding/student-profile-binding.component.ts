import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-profile-binding',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="page-card">
      <h2>Module 3: Components &amp; Data Binding</h2>
      <p>Demonstrating Interpolation, Property Binding, Event Binding, and Two-Way Binding (<code>[(ngModel)]</code>).</p>

      <div class="grid-cards">
        <article class="page-card" style="margin-bottom:0;">
          <h3>Edit Student Profile (Two-Way Binding)</h3>
          <div class="form-field">
            <label for="bind-name">Student Name</label>
            <input id="bind-name" type="text" [(ngModel)]="studentName" />
          </div>
          <div class="form-field">
            <label for="bind-dept">Department</label>
            <input id="bind-dept" type="text" [(ngModel)]="department" />
          </div>
          <div class="form-field">
            <label for="bind-marks">Marks</label>
            <input id="bind-marks" type="number" min="0" max="100" [(ngModel)]="marks" />
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <button type="button" class="btn-primary" (click)="boostMarks()">Boost +5 Marks (Event Binding)</button>
            <button type="button" class="btn-secondary" [disabled]="marks <= 0" (click)="resetProfile()">Reset</button>
          </div>
        </article>

        <article class="page-card" style="margin-bottom:0;">
          <h3>Live Student Profile (Interpolation &amp; Property Binding)</h3>
          <p><strong>Name:</strong> {{ studentName }}</p>
          <p><strong>Department:</strong> {{ department }}</p>
          <p><strong>Email:</strong> {{ email }}</p>
          <p><strong>Marks:</strong> {{ marks }} / 100</p>
          <p><strong>Standing:</strong> {{ marks >= 40 ? 'Pass' : 'Needs Improvement' }}</p>
          <p><strong>Last Action:</strong> {{ lastAction }}</p>
        </article>
      </div>
    </section>
  `
})
export class StudentProfileBindingComponent {
  studentName = 'Aarav Kulkarni';
  department = 'Computer Science';
  email = 'aarav.kulkarni@studenthub.edu';
  marks = 84;
  lastAction = 'Profile initialized';

  boostMarks(): void {
    this.marks = Math.min(100, Number(this.marks) + 5);
    this.lastAction = `Boosted marks to ${this.marks}`;
  }

  resetProfile(): void {
    this.studentName = 'Aarav Kulkarni';
    this.department = 'Computer Science';
    this.marks = 84;
    this.lastAction = 'Profile reset';
  }
}
