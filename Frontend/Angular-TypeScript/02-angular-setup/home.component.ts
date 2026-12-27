import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-card">
      <h2 style="margin-top:0;">Welcome to StudentHub (Angular + TypeScript)</h2>
      <p>
        This standalone Angular application implements Modules 1–10 of the Wipro TalentNext TypeScript and Angular
        syllabus, backed by the StudentHub Spring Boot REST API.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        <a routerLink="/ts-fundamentals" class="btn-primary" style="text-decoration:none;">M1: TypeScript</a>
        <a routerLink="/data-binding" class="btn-secondary" style="text-decoration:none;">M3: Data Binding</a>
        <a routerLink="/directives-pipes" class="btn-secondary" style="text-decoration:none;">M4: Directives &amp; Pipes</a>
        <a routerLink="/communication" class="btn-secondary" style="text-decoration:none;">M5: Communication</a>
        <a routerLink="/lifecycle" class="btn-secondary" style="text-decoration:none;">M6: Lifecycle</a>
        <a routerLink="/students" class="btn-secondary" style="text-decoration:none;">M7–M8: Service &amp; Routing</a>
        <a routerLink="/add-student" class="btn-secondary" style="text-decoration:none;">M9: Forms</a>
        <a routerLink="/material-dashboard" class="btn-primary" style="text-decoration:none;">M10: Material Dashboard</a>
      </div>
    </section>
  `
})
export class HomeComponent {}
