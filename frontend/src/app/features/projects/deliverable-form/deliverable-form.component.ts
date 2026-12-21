import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Deliverable } from '../../../core/models/models';

@Component({
  selector: 'app-deliverable-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form class="form compact" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      @if (serverError()) { <div class="alert danger full">{{ serverError() }}</div> }
      <div class="field">
        <label>Título *</label>
        <input formControlName="title" [class.is-invalid]="bad('title')" placeholder="Ej: Prototipo" />
        @if (bad('title')) { <small class="error">Mínimo 3 caracteres.</small> }
      </div>
      <div class="field">
        <label>Fecha comprometida *</label>
        <input type="date" formControlName="due_date" [class.is-invalid]="bad('due_date')" [min]="minDate()" />
        @if (bad('due_date')) { <small class="error">Fecha obligatoria.</small> }
      </div>
      <div class="field full">
        <label>Descripción *</label>
        <textarea rows="2" formControlName="description" [class.is-invalid]="bad('description')"></textarea>
        @if (bad('description')) { <small class="error">Mínimo 5 caracteres.</small> }
      </div>
      <div class="field full">
        <label>Archivo (simulado)</label>
        <input type="file" (change)="onFile($event)" />
        @if (form.controls.file_name.value) { <small class="muted">📎 {{ form.controls.file_name.value }}</small> }
      </div>
      <div class="actions full">
        <button class="btn primary" type="submit">Agregar entregable</button>
      </div>
    </form>`,
})
export class DeliverableFormComponent {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private notif = inject(NotificationService);
  projectId = input.required<number>();
  minDate = input<string>('');
  saved = output<void>();
  serverError = signal('');

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    due_date: ['', Validators.required],
    file_name: [''],
  });

  bad(n: string) { const c = this.form.get(n)!; return c.invalid && c.touched; }

  /** El archivo no se sube: solo se guarda su nombre (archivo simulado). */
  onFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    this.form.controls.file_name.setValue(f ? f.name : '');
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const d: Deliverable = { ...this.form.getRawValue(), project: this.projectId(), delivered: false };
    this.api.createDeliverable(d).subscribe({
      next: () => { this.notif.show('Entregable agregado'); this.form.reset(); this.serverError.set(''); this.saved.emit(); },
      error: e => this.serverError.set(this.notif.errorText(e)),
    });
  }
}
