import { Component, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Comment } from '../../../core/models/models';

@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <form class="comment-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <textarea rows="2" formControlName="text" placeholder="Comentario del cliente..."
                [class.is-invalid]="form.controls.text.invalid && form.controls.text.touched"></textarea>
      @if (form.controls.text.invalid && form.controls.text.touched) {
        <small class="error">El comentario debe tener al menos 3 caracteres.</small>
      }
      @if (serverError()) { <small class="error">{{ serverError() }}</small> }
      <div class="row">
        <div class="stars">
          @for (s of [1,2,3,4,5]; track s) {
            <button type="button" [class.on]="s <= (form.controls.rating.value ?? 0)" (click)="form.controls.rating.setValue(s)">★</button>
          }
        </div>
        <button class="btn primary sm" type="submit">Registrar</button>
      </div>
    </form>
    @for (c of comments(); track c.id) {
      <div class="comment">
        <div class="head">
          <strong>{{ c.client_name }}</strong>
          <span class="stars-ro">{{ '★'.repeat(c.rating ?? 0) }}</span>
          <small class="muted">{{ c.created_at | date:'dd-MM-yyyy HH:mm' }}</small>
        </div>
        <p>{{ c.text }}</p>
      </div>
    } @empty { <p class="muted">Aún no hay comentarios del cliente.</p> }`,
  styles: [`
    .comment-form { display: grid; gap: 6px; margin-bottom: 16px; }
    .row { display: flex; justify-content: space-between; align-items: center; }
    .stars button { background: none; border: 0; font-size: 1.3rem; color: var(--line); cursor: pointer; padding: 0 2px; }
    .stars button.on, .stars-ro { color: #f59e0b; }
    .comment { border-top: 1px solid var(--line); padding: 10px 0; }
    .comment .head { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .comment p { margin: 6px 0 0; }
  `],
})
export class CommentListComponent {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private notif = inject(NotificationService);
  projectId = input.required<number>();
  clientId = input.required<number>();
  comments = input<Comment[]>([]);
  saved = output<void>();
  serverError = signal('');

  form = this.fb.group({
    text: ['', [Validators.required, Validators.minLength(3)]],
    rating: [5 as number | null],
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const c: Comment = { project: this.projectId(), client: this.clientId(), text: this.form.value.text!, rating: this.form.value.rating ?? null };
    this.api.createComment(c).subscribe({
      next: () => { this.notif.show('Comentario registrado'); this.form.reset({ text: '', rating: 5 }); this.saved.emit(); },
      error: e => this.serverError.set(this.notif.errorText(e)),
    });
  }
}
