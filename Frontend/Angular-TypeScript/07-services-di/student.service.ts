import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../src/environments/environment';

export interface StudentRecord {
  studentId?: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

/**
 * Injectable Angular service encapsulating StudentHub REST CRUD operations.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl;

  getStudents(): Observable<StudentRecord[]> {
    return this.http.get<StudentRecord[]>(this.apiUrl);
  }

  getStudentById(id: number): Observable<StudentRecord> {
    return this.http.get<StudentRecord>(`${this.apiUrl}/${id}`);
  }

  addStudent(student: StudentRecord): Observable<StudentRecord> {
    return this.http.post<StudentRecord>(this.apiUrl, student);
  }

  updateStudent(id: number, student: StudentRecord): Observable<StudentRecord> {
    return this.http.put<StudentRecord>(`${this.apiUrl}/${id}`, student);
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
