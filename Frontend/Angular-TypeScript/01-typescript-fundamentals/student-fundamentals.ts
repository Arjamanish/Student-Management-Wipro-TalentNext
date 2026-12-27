// Module 1 — TypeScript Fundamentals for StudentHub

export interface IStudentRecord {
  studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
  isHonorsEligible(): boolean;
}

export class Student implements IStudentRecord {
  public studentId: number;
  public studentName: string;
  public department: string;
  public email: string;
  public marks: number;

  constructor(studentId: number, studentName: string, department: string, email: string, marks: number) {
    this.studentId = studentId;
    this.studentName = studentName;
    this.department = department;
    this.email = email;
    this.marks = marks;
  }

  public isHonorsEligible(): boolean {
    return this.marks >= 85;
  }

  public getGrade(): string {
    if (this.marks >= 90) return 'A+';
    if (this.marks >= 80) return 'A';
    if (this.marks >= 70) return 'B';
    if (this.marks >= 40) return 'C';
    return 'F';
  }

  public formatSummary(): string {
    return `#${this.studentId} ${this.studentName} (${this.department}) - ${this.marks}% [${this.getGrade()}]`;
  }
}

export class ScholarshipStudent extends Student {
  public scholarshipName: string;
  public stipendAmount: number;

  constructor(
    studentId: number,
    studentName: string,
    department: string,
    email: string,
    marks: number,
    scholarshipName: string,
    stipendAmount: number
  ) {
    super(studentId, studentName, department, email, marks);
    this.scholarshipName = scholarshipName;
    this.stipendAmount = stipendAmount;
  }

  public override formatSummary(): string {
    return `${super.formatSummary()} | Scholarship: ${this.scholarshipName} (Rs.${this.stipendAmount})`;
  }
}

export function runTypeScriptFundamentalsDemo(): {
  campusName: string;
  academicYear: number;
  isLabActive: boolean;
  departments: string[];
  averageMarks: number;
  summaries: string[];
  honorsStudents: string[];
} {
  // Variables & primitive data types
  const campusName: string = 'StudentHub Academic Portal';
  const academicYear: number = 2026;
  const isLabActive: boolean = true;

  // Arrays
  const departments: string[] = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical'];

  // Array of Student & ScholarshipStudent objects (inheritance + interfaces)
  const roster: Student[] = [
    new Student(101, 'Aarav Kulkarni', 'Computer Science', 'aarav.kulkarni@studenthub.edu', 88.5),
    new ScholarshipStudent(102, 'Meera Nair', 'Information Technology', 'meera.nair@studenthub.edu', 93.0, 'Merit Tech Grant', 12000),
    new Student(103, 'Rohan Deshmukh', 'Electronics', 'rohan.deshmukh@studenthub.edu', 76.0),
    new Student(104, 'Sneha Chatterjee', 'Computer Science', 'sneha.chatterjee@studenthub.edu', 85.0),
    new Student(105, 'Vikram Iyer', 'Mechanical', 'vikram.iyer@studenthub.edu', 71.5)
  ];

  // Loops & conditions
  let total = 0;
  const summaries: string[] = [];
  const honorsStudents: string[] = [];

  for (const student of roster) {
    total += student.marks;
    summaries.push(student.formatSummary());
    if (student.isHonorsEligible()) {
      honorsStudents.push(student.studentName);
    }
  }

  const averageMarks = Number((total / roster.length).toFixed(2));
  return { campusName, academicYear, isLabActive, departments, averageMarks, summaries, honorsStudents };
}
