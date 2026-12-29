import { Routes } from '@angular/router';
import { TsFundamentalsComponent } from '../../01-typescript-fundamentals/ts-fundamentals.component';
import { HomeComponent } from '../../02-angular-setup/home.component';
import { StudentProfileBindingComponent } from '../../03-components-data-binding/student-profile-binding.component';
import { DirectivesPipesComponent } from '../../04-directives-pipes/directives-pipes.component';
import { ParentComponent } from '../../05-component-communication/parent.component';
import { LifecycleDemoComponent } from '../../06-lifecycle/lifecycle-demo.component';
import { StudentDetailPageComponent } from '../../08-routing-api-integration/student-detail-page.component';
import { StudentListPageComponent } from '../../08-routing-api-integration/student-list-page.component';
import { AngularFormsComponent } from '../../09-angular-forms/angular-forms.component';
import { MaterialDashboardComponent } from '../../10-angular-material/material-dashboard.component';
import { CoursesCatalogComponent } from './courses-catalog.component';
import { AdvisorAccountComponent } from './advisor-account.component';
import { advisorAuthGuard } from './advisor-auth.guard';
import { AdvisorLoginComponent } from './advisor-login.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: AdvisorLoginComponent },
  { path: 'students', component: StudentListPageComponent },
  { path: 'students/:id', component: StudentDetailPageComponent },
  { path: 'add-student', component: AngularFormsComponent, canActivate: [advisorAuthGuard] },
  { path: 'courses', component: CoursesCatalogComponent },
  { path: 'material-dashboard', component: MaterialDashboardComponent },
  { path: 'advisor-account', component: AdvisorAccountComponent, canActivate: [advisorAuthGuard] },

  // Preserved syllabus routes
  { path: 'ts-fundamentals', component: TsFundamentalsComponent },
  { path: 'data-binding', component: StudentProfileBindingComponent },
  { path: 'directives-pipes', component: DirectivesPipesComponent },
  { path: 'communication', component: ParentComponent },
  { path: 'lifecycle', component: LifecycleDemoComponent },
  { path: '**', redirectTo: 'home' }
];
