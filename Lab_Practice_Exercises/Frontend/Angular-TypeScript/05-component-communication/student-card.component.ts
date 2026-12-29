import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface CardStudent {
  studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

@Component({
  selector: 'app-student-card',
  standalone: true,
  template: `
    <article class="page-card" style="margin-bottom:0;" [style.borderColor]="selected ? '#2563eb' : '#d4deea'">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h4 style="margin:0;">{{ student.studentName }}</h4>
        <span [class]="student.marks >= 40 ? 'badge-pass' : 'badge-fail'">{{ student.marks }}%</span>
      </div>
      <p style="margin:0.35rem 0;color:#4b5e77;">{{ student.department }}</p>
      <p style="margin:0 0 0.75rem;font-size:0.86rem;">{{ student.email }}</p>
      <button type="button" class="btn-secondary" (click)="selectStudent.emit(student)">
        {{ selected ? 'Selected' : 'Endorse Student (@Output)' }}
      </button>
    </article>
  `
})
export class StudentCardComponent {
  @Input({ required: true }) student!: CardStudent;
  @Input() selected = false;
  @Output() selectStudent = new EventEmitter<CardStudent>();
}
