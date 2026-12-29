# StudentHub — TypeScript & Angular Hands-on Lab (Modules 1–10)

Independently runnable Angular 22 + TypeScript + Angular Material application implementing all 10 Wipro TalentNext syllabus modules.

## Modules
1. [01-typescript-fundamentals](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/01-typescript-fundamentals/README.md) — Variables, types, arrays, functions, loops, `Student` class, inheritance, interfaces
2. [02-angular-setup](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/02-angular-setup/README.md) — Angular CLI structure, Header, Footer, Home
3. [03-components-data-binding](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/03-components-data-binding/README.md) — Interpolation, Property, Event, `[(ngModel)]`
4. [04-directives-pipes](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/04-directives-pipes/README.md) — `@if`, `@for`, `@switch`, `*ngIf`, `*ngFor`, `*ngSwitch`, `ngClass`, `ngStyle`, Pipes
5. [05-component-communication](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/05-component-communication/README.md) — `@Input`, `@Output`, `EventEmitter`, `StudentCardComponent`
6. [06-lifecycle](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/06-lifecycle/README.md) — All 8 Angular lifecycle hooks + `ngOnInit` data load
7. [07-services-di](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/07-services-di/README.md) — `StudentService` & Dependency Injection
8. [08-routing-api-integration](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/08-routing-api-integration/README.md) — Routing (`/home`, `/students`, `/students/:id`, `/add-student`) + `HttpClient`
9. [09-angular-forms](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/09-angular-forms/README.md) — Template-Driven & Reactive Forms with validations
10. [10-angular-material](file:///D:/WTN-FullStack-Practice/Frontend/Angular-TypeScript/10-angular-material/README.md) — Material Toolbar, Sidenav, Table, Paginator, Sort, Dialog CRUD Dashboard

## Run & Test
```powershell
cd D:\WTN-FullStack-Practice\Frontend\Angular-TypeScript
npm install
npm test
npm run build
npm start
```

## Verified Results
- `npm test` (`ng test --watch=false`): **6 tests passed (6)** (`src/app/app.spec.ts` covering TypeScript fundamentals, data binding, directives/pipes, `@Input`/`@Output`, all 8 lifecycle hooks, `StudentService` + `HttpTestingController`, Reactive/Template forms, and Angular Material dashboard).
- `npm run build` (`ng build`): **Production bundle generated cleanly** in `dist/studenthub-angular` (emits a non-fatal initial bundle size warning: `829.07 kB` vs `500.00 kB` warning budget due to eagerly importing Angular Material modules; well under the `1 MB` error limit and safe to keep as-is or lazy-load via `loadComponent` later).
