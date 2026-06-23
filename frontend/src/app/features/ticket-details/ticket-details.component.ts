import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  template: `
    <section class="placeholder">
      <h1>Деталі тікета #{{ ticketId }}</h1>
      <p>Тут буде шапка, чат-стрічка та сайдбар з мета-інформацією.</p>
    </section>
  `,
  styles: `
    .placeholder {
      padding: 2rem;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
    }
    h1 { font-size: 1.25rem; margin: 0 0 0.5rem; color: #0f172a; }
    p  { margin: 0; color: #64748b; }
  `,
})
export class TicketDetailsComponent {
  private route = inject(ActivatedRoute);
  ticketId = this.route.snapshot.paramMap.get('id');
}