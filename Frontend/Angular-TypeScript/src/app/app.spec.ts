import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { runTypeScriptFundamentalsDemo } from '../../01-typescript-fundamentals/student-fundamentals';
import { StudentProfileBindingComponent } from '../../03-components-data-binding/student-profile-binding.component';
import { DirectivesPipesComponent } from '../../04-directives-pipes/directives-pipes.component';
import { ParentComponent } from '../../05-component-communication/parent.component';
import { LifecycleDemoComponent } from '../../06-lifecycle/lifecycle-demo.component';
import { StudentService } from '../../07-services-di/student.service';
import { AngularFormsComponent } from '../../09-angular-forms/angular-forms.component';
import { MaterialDashboardComponent } from '../../10-angular-material/material-dashboard.component';
import { App } from './app';
import { routes } from './app.routes';

describe('StudentHub Angular & TypeScript Lab', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        StudentProfileBindingComponent,
        DirectivesPipesComponent,
        ParentComponent,
        LifecycleDemoComponent,
        AngularFormsComponent,
        MaterialDashboardComponent
      ],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  it('creates the root App shell with StudentHub header', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('StudentHub');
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

  it('renders Module 10 Angular Material Dashboard', () => {
    const matFixture = TestBed.createComponent(MaterialDashboardComponent);
    matFixture.detectChanges();
    expect(matFixture.nativeElement.textContent).toContain('Module 10: StudentHub Material Dashboard');
  });
});
