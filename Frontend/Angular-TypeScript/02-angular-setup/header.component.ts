import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header style="background:#102542;color:#f8fafc;padding:0.9rem 1.25rem;border-bottom:3px solid #2563eb;">
      <div style="max-width:1200px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">
        <div>
          <h1 style="margin:0;font-size:1.2rem;">StudentHub — Angular &amp; TypeScript Lab</h1>
          <small style="color:#cbd5e1;">Wipro TalentNext Full-Stack Assignment</small>
        </div>
        <nav aria-label="Primary navigation" style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <a routerLink="/home" routerLinkActive="active-nav" class="nav-pill">Home</a>
          <a routerLink="/ts-fundamentals" routerLinkActive="active-nav" class="nav-pill">M1: TS</a>
          <a routerLink="/data-binding" routerLinkActive="active-nav" class="nav-pill">M3: Binding</a>
          <a routerLink="/directives-pipes" routerLinkActive="active-nav" class="nav-pill">M4: Pipes</a>
          <a routerLink="/communication" routerLinkActive="active-nav" class="nav-pill">M5: &#64;Input/&#64;Output</a>
          <a routerLink="/lifecycle" routerLinkActive="active-nav" class="nav-pill">M6: Lifecycle</a>
          <a routerLink="/students" routerLinkActive="active-nav" class="nav-pill">M7–M8: Students</a>
          <a routerLink="/add-student" routerLinkActive="active-nav" class="nav-pill">M9: Forms</a>
          <a routerLink="/material-dashboard" routerLinkActive="active-nav" class="nav-pill">M10: Material</a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .nav-pill { color:#e2e8f0; text-decoration:none; padding:0.35rem 0.65rem; border-radius:6px; font-size:0.86rem; font-weight:500; }
    .nav-pill:hover, .active-nav { background:#2563eb; color:#ffffff; }
  `]
})
export class HeaderComponent {}
