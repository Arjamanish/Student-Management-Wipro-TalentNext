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

export interface CourseRecord {
  courseId?: number;
  courseCode: string;
  courseTitle: string;
  credits: number;
  department: string;
}

export interface MarksRecordItem {
  marksId?: number;
  studentId: number;
  courseId: number;
  score: number;
}

/**
 * Injectable Angular service encapsulating StudentHub REST CRUD operations.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = this.resolveApiUrl();
  private readonly apiRoot = this.apiUrl.replace(/\/api\/students\/?$/, '');

  private resolveApiUrl(): string {
    const runtimeOverride = (globalThis as { __STUDENTHUB_API_URL__?: string }).__STUDENTHUB_API_URL__;
    if (runtimeOverride && runtimeOverride.trim()) {
      return runtimeOverride.trim();
    }
    try {
      const storedUrl = globalThis.localStorage?.getItem('studenthub.apiBaseUrl');
      if (storedUrl && storedUrl.trim()) {
        return storedUrl.trim();
      }
    } catch {
      // Ignore storage access errors in non-browser/test contexts
    }
    return environment.apiBaseUrl;
  }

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

  getCourses(): Observable<CourseRecord[]> {
    return this.http.get<CourseRecord[]>(`${this.apiRoot}/api/courses`);
  }

  addCourse(course: CourseRecord): Observable<CourseRecord> {
    return this.http.post<CourseRecord>(`${this.apiRoot}/api/courses`, course);
  }

  getMarks(): Observable<MarksRecordItem[]> {
    return this.http.get<MarksRecordItem[]>(`${this.apiRoot}/api/marks`);
  }
}
