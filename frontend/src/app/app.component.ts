import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NotificationPanelComponent } from './shared/components/notification-panel.component';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NotificationPanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  notif = inject(NotificationService);
  menuOpen = signal(false);
  ngOnInit() { this.notif.refresh(); setInterval(() => this.notif.refresh(), 60000); }
}
