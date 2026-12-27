import { Component } from '@angular/core';
import { ChildComponent } from './child.component';
import { CardStudent } from './student-card.component';

@Component({
  selector: 'app-parent-comm',
  standalone: true,
  imports: [ChildComponent],
  template: `
    <section class="page-card">
      <h2>Module 5: Component Communication (&#64;Input, &#64;Output, EventEmitter)</h2>
      <p>
        Parent passes student list via <code>&#64;Input</code> to <code>ChildComponent</code> &amp; reusable
        <code>StudentCardComponent</code>, and receives selections via <code>&#64;Output() EventEmitter</code>.
      </p>
      @if (selectedStudent) {
        <div class="status-ok">
          Parent received selection: <strong>{{ selectedStudent.studentName }}</strong> ({{ selectedStudent.department }}, {{ selectedStudent.marks }}%)
        </div>
      }
      <app-child-comm
        [students]="students"
        [activeId]="selectedStudent?.studentId ?? null"
        (forwardedSelection)="onStudentSelected($event)"
      />
    </section>
  `
})
export class ParentComponent {
  readonly students: CardStudent[] = [
    { studentId: 101, studentName: 'Aarav Kulkarni', department: 'Computer Science', email: 'aarav.kulkarni@studenthub.edu', marks: 88.5 },
    { studentId: 102, studentName: 'Meera Nair', department: 'Information Technology', email: 'meera.nair@studenthub.edu', marks: 92.0 },
    { studentId: 103, studentName: 'Rohan Deshmukh', department: 'Electronics', email: 'rohan.deshmukh@studenthub.edu', marks: 76.0 }
  ];

  selectedStudent: CardStudent | null = null;

  onStudentSelected(student: CardStudent): void {
    this.selectedStudent = student;
  }
}
