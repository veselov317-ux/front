import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <section class="placeholder">
      <h1>Дашборд / Список звернень</h1>
      <p>Тут буде три колонки: фільтри, список тікетів, деталі.</p>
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
export class DashboardComponent {}