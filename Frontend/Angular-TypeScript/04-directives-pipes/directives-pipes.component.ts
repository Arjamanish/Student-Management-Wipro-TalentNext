import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe, LowerCasePipe, UpperCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface DirectiveStudent {
  id: number;
  name: string;
  department: string;
  marks: number;
  tuitionFee: number;
  enrolledDate: Date;
}

@Component({
  selector: 'app-directives-pipes',
  standalone: true,
  imports: [CommonModule, FormsModule, UpperCasePipe, LowerCasePipe, DatePipe, CurrencyPipe, DecimalPipe],
  template: `
    <section class="page-card">
      <h2>Module 4: Directives &amp; Pipes</h2>
      <p>
        Demonstrates modern control flow (<code>&#64;if</code>, <code>&#64;for</code>, <code>&#64;switch</code>),
        classic directives (<code>*ngIf</code>, <code>*ngFor</code>, <code>*ngSwitch</code>, <code>ngClass</code>, <code>ngStyle</code>),
        and built-in Pipes (<code>UpperCasePipe</code>, <code>LowerCasePipe</code>, <code>DatePipe</code>, <code>CurrencyPipe</code>, <code>DecimalPipe</code>).
      </p>

      <div class="form-field" style="max-width:320px;">
        <label for="dept-filter">Filter by Department</label>
        <select id="dept-filter" [(ngModel)]="selectedDepartment">
          <option value="ALL">All Departments</option>
          <option value="Computer Science">Computer Science</option>
          <option value="Information Technology">Information Technology</option>
          <option value="Electronics">Electronics</option>
        </select>
      </div>

      <!-- Modern @if and @for -->
      @if (filteredStudents.length > 0) {
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f1f5f9;text-align:left;">
                <th style="padding:0.6rem;">Name (UpperCasePipe)</th>
                <th style="padding:0.6rem;">Department (LowerCasePipe)</th>
                <th style="padding:0.6rem;">Marks (DecimalPipe)</th>
                <th style="padding:0.6rem;">Grade (&#64;switch)</th>
                <th style="padding:0.6rem;">Tuition (CurrencyPipe)</th>
                <th style="padding:0.6rem;">Enrolled (DatePipe)</th>
              </tr>
            </thead>
            <tbody>
              @for (s of filteredStudents; track s.id) {
                <tr [ngClass]="s.marks >= 85 ? 'row-honors' : 'row-standard'">
                  <td style="padding:0.6rem;">{{ s.name | uppercase }}</td>
                  <td style="padding:0.6rem;">{{ s.department | lowercase }}</td>
                  <td style="padding:0.6rem;" [ngStyle]="{ 'font-weight': '700', color: s.marks >= 80 ? '#15803d' : '#1d4ed8' }">
                    {{ s.marks | number:'1.2-2' }}%
                  </td>
                  <td style="padding:0.6rem;">
                    @switch (true) {
                      @case (s.marks >= 90) { <span>Distinction</span> }
                      @case (s.marks >= 80) { <span>First Class</span> }
                      @default { <span>Pass</span> }
                    }
                  </td>
                  <td style="padding:0.6rem;">{{ s.tuitionFee | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td style="padding:0.6rem;">{{ s.enrolledDate | date:'mediumDate' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <p>No students match the selected department.</p>
      }

      <!-- Classic *ngIf, *ngFor, *ngSwitch summary block -->
      <div *ngIf="filteredStudents.length > 0" style="margin-top:1rem;">
        <h4>Classic Directive Summary (*ngFor &amp; *ngSwitch)</h4>
        <ul>
          <li *ngFor="let item of filteredStudents">
            {{ item.name }} —
            <span [ngSwitch]="item.department">
              <span *ngSwitchCase="'Computer Science'">CSE Track</span>
              <span *ngSwitchCase="'Information Technology'">IT Track</span>
              <span *ngSwitchDefault>Core Engineering Track</span>
            </span>
          </li>
        </ul>
      </div>
    </section>
  `,
  styles: [`
    .row-honors { background: #f0fdf4; }
    .row-standard { background: #ffffff; }
    td, th { border-bottom: 1px solid #d4deea; }
  `]
})
export class DirectivesPipesComponent {
  selectedDepartment = 'ALL';

  readonly students: DirectiveStudent[] = [
    { id: 101, name: 'Aarav Kulkarni', department: 'Computer Science', marks: 88.5, tuitionFee: 75000, enrolledDate: new Date(2024, 7, 1) },
    { id: 102, name: 'Meera Nair', department: 'Information Technology', marks: 92.0, tuitionFee: 75000, enrolledDate: new Date(2024, 7, 2) },
    { id: 103, name: 'Rohan Deshmukh', department: 'Electronics', marks: 76.25, tuitionFee: 72000, enrolledDate: new Date(2024, 7, 4) },
    { id: 104, name: 'Sneha Chatterjee', department: 'Computer Science', marks: 84.5, tuitionFee: 75000, enrolledDate: new Date(2024, 7, 5) }
  ];

  get filteredStudents(): DirectiveStudent[] {
    if (this.selectedDepartment === 'ALL') return this.students;
    return this.students.filter((s) => s.department === this.selectedDepartment);
  }
}
