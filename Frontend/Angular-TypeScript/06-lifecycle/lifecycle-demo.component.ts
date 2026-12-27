import {
  AfterContentChecked,
  AfterContentInit,
  AfterViewChecked,
  AfterViewInit,
  Component,
  DoCheck,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges
} from '@angular/core';

@Component({
  selector: 'app-lifecycle-probe',
  standalone: true,
  template: `
    <div class="page-card" style="margin-bottom:0;">
      <h3 style="margin-top:0;">Lifecycle Probe Child (Track: {{ cohortLabel }})</h3>
      <p>Students loaded in <code>ngOnInit()</code>: <strong>{{ loadedStudents.length }}</strong></p>
      <ul>
        @for (s of loadedStudents; track s) {
          <li>{{ s }}</li>
        }
      </ul>
      <ng-content />
    </div>
  `
})
export class LifecycleProbeComponent
  implements
    OnChanges,
    OnInit,
    DoCheck,
    AfterContentInit,
    AfterContentChecked,
    AfterViewInit,
    AfterViewChecked,
    OnDestroy
{
  @Input() cohortLabel = 'Spring 2026';

  loadedStudents: string[] = [];
  readonly hookLog: string[] = [];

  private recordHook(name: string): void {
    console.log(`[Angular Lifecycle] ${name}`);
    if (this.hookLog.length < 18) {
      this.hookLog.push(name);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.recordHook(`ngOnChanges(cohortLabel=${changes['cohortLabel']?.currentValue})`);
  }

  ngOnInit(): void {
    this.recordHook('ngOnInit() — loading StudentHub records');
    this.loadedStudents = ['Aarav Kulkarni (88.5%)', 'Meera Nair (92.0%)', 'Rohan Deshmukh (76.0%)'];
  }

  ngDoCheck(): void {
    this.recordHook('ngDoCheck()');
  }

  ngAfterContentInit(): void {
    this.recordHook('ngAfterContentInit()');
  }

  ngAfterContentChecked(): void {
    this.recordHook('ngAfterContentChecked()');
  }

  ngAfterViewInit(): void {
    this.recordHook('ngAfterViewInit()');
  }

  ngAfterViewChecked(): void {
    this.recordHook('ngAfterViewChecked()');
  }

  ngOnDestroy(): void {
    console.log('[Angular Lifecycle] ngOnDestroy() — probe destroyed');
  }
}

@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  imports: [LifecycleProbeComponent],
  template: `
    <section class="page-card">
      <h2>Module 6: Angular Component Lifecycle</h2>
      <p>
        Implements all 8 lifecycle hooks (<code>ngOnChanges</code>, <code>ngOnInit</code>, <code>ngDoCheck</code>,
        <code>ngAfterContentInit</code>, <code>ngAfterContentChecked</code>, <code>ngAfterViewInit</code>,
        <code>ngAfterViewChecked</code>, <code>ngOnDestroy</code>) with <code>console.log()</code>.
      </p>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1rem;">
        <button type="button" class="btn-primary" (click)="cycleCohort()">
          Update &#64;Input (ngOnChanges)
        </button>
        <button type="button" class="btn-secondary" (click)="mounted = !mounted">
          {{ mounted ? 'Destroy Probe (ngOnDestroy)' : 'Mount Probe (ngOnInit)' }}
        </button>
      </div>

      @if (mounted) {
        <app-lifecycle-probe #probe [cohortLabel]="cohort">
          <p style="color:#4b5e77;">Projected ng-content initialized during ngAfterContentInit.</p>
        </app-lifecycle-probe>

        <div class="page-card" style="margin-top:1rem;margin-bottom:0;">
          <h4 style="margin-top:0;">Recorded Lifecycle Execution Order</h4>
          <ol>
            @for (entry of probe.hookLog; track $index) {
              <li>{{ entry }}</li>
            }
          </ol>
        </div>
      }
    </section>
  `
})
export class LifecycleDemoComponent {
  mounted = true;
  cohort = 'Wipro TalentNext Batch A';

  cycleCohort(): void {
    this.cohort = this.cohort.endsWith('A') ? 'Wipro TalentNext Batch B' : 'Wipro TalentNext Batch A';
  }
}
