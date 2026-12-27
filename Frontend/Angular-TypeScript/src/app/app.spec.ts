import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { runTypeScriptFundamentalsDemo } from '../../01-typescript-fundamentals/student-fundamentals';
import { StudentProfileBindingComponent } from '../../03-components-data-binding/student-profile-binding.component';
import { HomeComponent } from '../../02-angular-setup/home.component';
import { DirectivesPipesComponent } from '../../04-directives-pipes/directives-pipes.component';
import { ParentComponent } from '../../05-component-communication/parent.component';
import { LifecycleDemoComponent } from '../../06-lifecycle/lifecycle-demo.component';
import { StudentService } from '../../07-services-di/student.service';
import { AngularFormsComponent } from '../../09-angular-forms/angular-forms.component';
import { MaterialDashboardComponent } from '../../10-angular-material/material-dashboard.component';
import { AdvisorAuthService } from './advisor-auth.service';
import { advisorSecurityInterceptor } from './advisor-security.interceptor';
import { AdvisorLoginComponent } from './advisor-login.component';
import { CoursesCatalogComponent } from './courses-catalog.component';
import { App } from './app';
import { routes } from './app.routes';

describe('StudentHub Angular Academic Portal', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        HomeComponent,
        CoursesCatalogComponent,
        StudentProfileBindingComponent,
        DirectivesPipesComponent,
        ParentComponent,
        LifecycleDemoComponent,
        AngularFormsComponent,
        MaterialDashboardComponent,
        AdvisorLoginComponent
      ],
      providers: [provideRouter(routes), provideHttpClient(withInterceptors([advisorSecurityInterceptor])), provideHttpClientTesting()]
    }).compileComponents();
  });

  it('creates the root App shell with StudentHub product navigation and zero syllabus jargon', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('StudentHub');
    const navText = compiled.querySelector('aside')?.textContent ?? '';
    expect(navText).toContain('Dashboard');
    expect(navText).toContain('Students');
    expect(navText).toContain('Courses');
    expect(navText).not.toMatch(/M1:|M3:|M10:|Wipro TalentNext/i);
  });

  it('executes Module 1 TypeScript fundamentals classes and inheritance', () => {
    const report = runTypeScriptFundamentalsDemo();
    expect(report.summaries.length).toBe(5);
    expect(report.honorsStudents).toContain('Meera Nair');
    expect(report.summaries[1]).toContain('Scholarship: Merit Tech Grant');
  });

  it('supports Module 3 data binding and Module 4 department filter', () => {
    const bindingFixture = TestBed.createComponent(StudentProfileBindingComponent);
    bindingFixture.componentInstance.boostMarks();
    expect(bindingFixture.componentInstance.marks).toBe(89);

    const dirFixture = TestBed.createComponent(DirectivesPipesComponent);
    dirFixture.componentInstance.selectedDepartment = 'Electronics';
    expect(dirFixture.componentInstance.filteredStudents.length).toBe(1);
    expect(dirFixture.componentInstance.filteredStudents[0].name).toBe('Rohan Deshmukh');
  });

  it('handles Module 5 @Output selection and Module 6 ngOnInit student load', () => {
    const parentFixture = TestBed.createComponent(ParentComponent);
    parentFixture.detectChanges();
    const buttons = parentFixture.nativeElement.querySelectorAll('button');
    buttons[0].click();
    parentFixture.detectChanges();
    expect(parentFixture.componentInstance.selectedStudent?.studentName).toBe('Aarav Kulkarni');

    const lifecycleFixture = TestBed.createComponent(LifecycleDemoComponent);
    lifecycleFixture.detectChanges();
    expect(lifecycleFixture.nativeElement.textContent).toContain('ngOnInit()');
  });

  it('executes Module 7 StudentService HttpClient CRUD and Module 9 form validation', () => {
    const service = TestBed.inject(StudentService);
    const httpMock = TestBed.inject(HttpTestingController);

    service.getStudents().subscribe((students) => {
      expect(students.length).toBe(1);
      expect(students[0].studentName).toBe('Aarav Kulkarni');
    });

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/students') && r.method === 'GET');
    req.flush([{ studentId: 1, studentName: 'Aarav Kulkarni', department: 'CS', email: 'aarav@studenthub.edu', marks: 88.5 }]);
    httpMock.verify();

    const formsFixture = TestBed.createComponent(AngularFormsComponent);
    formsFixture.detectChanges();
    expect(formsFixture.componentInstance.reactiveForm.invalid).toBe(true);
    formsFixture.componentInstance.reactiveForm.setValue({
      studentName: 'Ananya Verma',
      department: 'Computer Science',
      email: 'ananya@studenthub.edu',
      marks: 91
    });
    expect(formsFixture.componentInstance.reactiveForm.valid).toBe(true);
  });

  it('renders Angular Material Academic Records and live Dashboard metrics', () => {
    const homeFixture = TestBed.createComponent(HomeComponent);
    homeFixture.detectChanges();
    expect(homeFixture.nativeElement.textContent).toContain('Academic Overview');

    const coursesFixture = TestBed.createComponent(CoursesCatalogComponent);
    coursesFixture.detectChanges();
    expect(coursesFixture.nativeElement.textContent).toContain('Course Catalog');

    const matFixture = TestBed.createComponent(MaterialDashboardComponent);
    matFixture.detectChanges();
    expect(matFixture.nativeElement.textContent).toContain('Academic Records Directory');
  });

  it('supports advisor login, CSRF header propagation, logout, and live date/time on dashboard', () => {
    const authService = TestBed.inject(AdvisorAuthService);
    const httpMock = TestBed.inject(HttpTestingController);

    let loggedInEmail = '';
    authService.login({ email: 'advisor@studenthub.edu', password: 'Password123', rememberMe: false }).subscribe((p) => {
      loggedInEmail = p.email;
    });
    const loginReq = httpMock.expectOne((r) => r.url.endsWith('/api/auth/login') && r.method === 'POST');
    expect(loginReq.request.withCredentials).toBe(true);
    loginReq.flush(
      { advisorId: 1, fullName: 'Dr. Ananya Kulkarni', email: 'advisor@studenthub.edu', role: 'ACADEMIC_ADVISOR', department: 'CS' },
      { headers: { 'X-CSRF-TOKEN': 'csrf-test-token-123' } }
    );
    expect(loggedInEmail).toBe('advisor@studenthub.edu');
    expect(authService.advisor()?.fullName).toBe('Dr. Ananya Kulkarni');

    const studentService = TestBed.inject(StudentService);
    studentService.addStudent({ studentName: 'Kiran Nair', department: 'CS', email: 'kiran@studenthub.edu', marks: 88 }).subscribe();
    const mutReq = httpMock.expectOne((r) => r.url.endsWith('/api/students') && r.method === 'POST');
    expect(mutReq.request.withCredentials).toBe(true);
    expect(mutReq.request.headers.get('X-CSRF-TOKEN')).toBe('csrf-test-token-123');
    mutReq.flush({ studentId: 10, studentName: 'Kiran Nair', department: 'CS', email: 'kiran@studenthub.edu', marks: 88 });

    authService.logout().subscribe();
    const logoutReq = httpMock.expectOne((r) => r.url.endsWith('/api/auth/logout') && r.method === 'POST');
    logoutReq.flush({ message: 'Signed out' });
    expect(authService.advisor()).toBeNull();
    httpMock.verify();

    const homeFixture = TestBed.createComponent(HomeComponent);
    homeFixture.detectChanges();
    expect(homeFixture.nativeElement.querySelector('time')?.textContent?.trim().length).toBeGreaterThan(5);
  });
});
