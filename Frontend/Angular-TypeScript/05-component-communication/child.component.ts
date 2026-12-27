import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CardStudent, StudentCardComponent } from './student-card.component';

@Component({
  selector: 'app-child-comm',
  standalone: true,
  imports: [StudentCardComponent],
  template: `
    <div class="grid-cards">
      @for (item of students; track item.studentId) {
        <app-student-card
          [student]="item"
          [selected]="item.studentId === activeId"
          (selectStudent)="forwardedSelection.emit($event)"
        />
      }
    </div>
  `
})
export class ChildComponent {
  @Input({ required: true }) students: CardStudent[] = [];
  @Input() activeId: number | null = null;
  @Output() forwardedSelection = new EventEmitter<CardStudent>();
}
