import { Component } from '@angular/core';
import { runTypeScriptFundamentalsDemo } from './student-fundamentals';

@Component({
  selector: 'app-ts-fundamentals',
  standalone: true,
  template: `
    <section class="page-card">
      <h2>Module 1: TypeScript Fundamentals</h2>
      <p>
        <strong>{{ report.campusName }}</strong> ({{ report.academicYear }}) — Active: {{ report.isLabActive }} |
        Cohort Average: <strong>{{ report.averageMarks }}%</strong>
      </p>
      <p><strong>Departments:</strong> {{ report.departments.join(', ') }}</p>
      <p><strong>Honors Eligible (>= 85%):</strong> {{ report.honorsStudents.join(', ') }}</p>
      <h3>Student &amp; ScholarshipStudent Class Roster</h3>
      <ul>
        @for (line of report.summaries; track line) {
          <li>{{ line }}</li>
        }
      </ul>
    </section>
  `
})
export class TsFundamentalsComponent {
  readonly report = runTypeScriptFundamentalsDemo();
}
