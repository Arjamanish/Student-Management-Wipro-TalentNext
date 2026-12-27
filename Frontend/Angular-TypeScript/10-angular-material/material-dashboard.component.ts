import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { StudentRecord, StudentService } from '../07-services-di/student.service';
import { StudentDialogComponent } from './student-dialog.component';

@Component({
  selector: 'app-material-dashboard',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatSidenavModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule
  ],
  template: `
    <section class="page-card" style="padding:0;overflow:hidden;">
      <mat-toolbar color="primary" style="display:flex;justify-content:space-between;">
        <span>Module 10: StudentHub Material Dashboard</span>
        <button mat-raised-button type="button" (click)="openDialog()">+ Add Student</button>
      </mat-toolbar>

      <mat-sidenav-container style="min-height:420px;background:#f8fafc;">
        <mat-sidenav mode="side" opened style="width:210px;padding:1rem;background:#ffffff;border-right:1px solid #d4deea;">
          <h3 style="margin-top:0;">Dashboard Views</h3>
          <p style="font-size:0.88rem;color:#4b5e77;">
            Total Students: <strong>{{ dataSource.data.length }}</strong>
          </p>
          <button mat-stroked-button type="button" style="width:100%;margin-bottom:0.5rem;" (click)="loadStudents()">
            Reload API Data
          </button>
          <button mat-flat-button color="primary" type="button" style="width:100%;" (click)="openDialog()">
            New Student Dialog
          </button>
        </mat-sidenav>

        <mat-sidenav-content style="padding:1rem;">
          @if (statusMessage) {
            <div class="status-ok" role="status">{{ statusMessage }}</div>
          }
          @if (errorMessage) {
            <div class="status-err" role="alert">{{ errorMessage }}</div>
          }

          <mat-form-field appearance="outline" style="width:100%;max-width:360px;">
            <mat-label>Filter students</mat-label>
            <input matInput (keyup)="applyFilter($event)" placeholder="Search by name, department, or email" />
          </mat-form-field>

          <div style="overflow-x:auto;background:#ffffff;border:1px solid #d4deea;border-radius:8px;">
            <table mat-table [dataSource]="dataSource" matSort style="width:100%;">
              <ng-container matColumnDef="studentId">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
                <td mat-cell *matCellDef="let row">{{ row.studentId }}</td>
              </ng-container>

              <ng-container matColumnDef="studentName">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
                <td mat-cell *matCellDef="let row">{{ row.studentName }}</td>
              </ng-container>

              <ng-container matColumnDef="department">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
                <td mat-cell *matCellDef="let row">{{ row.department }}</td>
              </ng-container>

              <ng-container matColumnDef="marks">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Marks</th>
                <td mat-cell *matCellDef="let row">{{ row.marks }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let row">
                  <button mat-button color="primary" type="button" (click)="openDialog(row)">Edit</button>
                  <button mat-button color="warn" type="button" (click)="deleteStudent(row)">Delete</button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
            <mat-paginator [pageSizeOptions]="[5, 10, 20]" showFirstLastButtons />
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </section>
  `
})
export class MaterialDashboardComponent implements OnInit, AfterViewInit {
  private readonly studentService = inject(StudentService);
  private readonly dialog = inject(MatDialog);

  readonly displayedColumns = ['studentId', 'studentName', 'department', 'marks', 'actions'];
  readonly dataSource = new MatTableDataSource<StudentRecord>([]);

  statusMessage = '';
  errorMessage = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.loadStudents();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadStudents(): void {
    this.errorMessage = '';
    this.studentService.getStudents().subscribe({
      next: (rows) => {
        this.dataSource.data = rows;
      },
      error: () => {
        this.errorMessage = 'Backend API unreachable. Start student-service (8081) or api-gateway (8080) for live CRUD.';
      }
    });
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
  }

  openDialog(student?: StudentRecord): void {
    const ref = this.dialog.open(StudentDialogComponent, {
      data: { student }
    });

    ref.afterClosed().subscribe((result: StudentRecord | undefined) => {
      if (!result) return;
      if (student?.studentId) {
        this.studentService.updateStudent(student.studentId, result).subscribe({
          next: (updated) => {
            this.statusMessage = `Updated student #${updated.studentId} (${updated.studentName})`;
            this.loadStudents();
          },
          error: () => {
            this.errorMessage = 'Failed to update student via REST API.';
          }
        });
      } else {
        this.studentService.addStudent(result).subscribe({
          next: (created) => {
            this.statusMessage = `Created student #${created.studentId} (${created.studentName})`;
            this.loadStudents();
          },
          error: () => {
            this.errorMessage = 'Failed to create student via REST API.';
          }
        });
      }
    });
  }

  deleteStudent(student: StudentRecord): void {
    if (!student.studentId) return;
    this.studentService.deleteStudent(student.studentId).subscribe({
      next: () => {
        this.statusMessage = `Deleted student #${student.studentId} (${student.studentName})`;
        this.loadStudents();
      },
      error: () => {
        this.errorMessage = 'Failed to delete student via REST API.';
      }
    });
  }
}
