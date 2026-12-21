import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Client, Freelancer, PRIORITY_LABELS, Project } from '../../../core/models/models';

/** Valida que la fecha de entrega sea igual o posterior a la de inicio. */
export function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const s = group.get('start_date')?.value, d = group.get('due_date')?.value;
  return s && d && d < s ? { dateRange: true } : null;
}

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './project-form.component.html',
})
export class ProjectFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private notif = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  clients = signal<Client[]>([]);
  freelancers = signal<Freelancer[]>([]);
  priorities = Object.entries(PRIORITY_LABELS);
  saving = signal(false);
  serverError = signal('');

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    client: [null as number | null, Validators.required],
    freelancer: [null as number | null],
    priority: ['MEDIA', Validators.required],
    start_date: ['', Validators.required],
    due_date: ['', Validators.required],
    budget: [0, [Validators.required, Validators.min(0)]],
  }, { validators: dateRangeValidator });

  ngOnInit() {
    this.api.getClients().subscribe(c => this.clients.set(c));
    this.api.getFreelancers().subscribe(f => this.freelancers.set(f));
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.api.getProject(this.id).subscribe(p => this.form.patchValue(p as any));
    }
  }

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }
  err(name: string, key: string) { return this.form.get(name)?.hasError(key); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.serverError.set('');
    const body = this.form.getRawValue() as unknown as Project;
    const req = this.id ? this.api.updateProject(this.id, body) : this.api.createProject(body);
    req.subscribe({
      next: p => { this.notif.show(this.id ? 'Proyecto actualizado' : 'Proyecto creado'); this.router.navigate(['/proyectos', p.id]); },
      error: e => { this.serverError.set(this.notif.errorText(e)); this.saving.set(false); },
    });
  }
}
