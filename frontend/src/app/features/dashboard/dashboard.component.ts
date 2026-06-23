import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TicketService } from '../../core/services/ticket.service';
import { Ticket, TicketStatus, TicketCategory } from '../../core/models/ticket.model';
import { STATUS_LABELS, CATEGORY_LABELS } from '../../core/models/ticket.labels';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="board">
      <!-- Колонка 1: фільтри -->
      <div class="board__col board__col--filters">
        <div class="card">
          @for (s of statusFilters; track s.value) {
            <button
              class="stat"
              [class.stat--active]="activeStatus() === s.value"
              (click)="setStatus(s.value)"
            >
              <span class="stat__label">{{ s.label }}</span>
              <span class="stat__count">{{ countByStatus(s.value) }}</span>
            </button>
          }
        </div>

        <div class="card">
          <button
            class="cat"
            [class.cat--active]="activeCategory() === null"
            (click)="setCategory(null)"
          >
            Усі
          </button>
          @for (c of categoryFilters; track c.value) {
            <button
              class="cat"
              [class.cat--active]="activeCategory() === c.value"
              (click)="setCategory(c.value)"
            >
              {{ c.label }}
            </button>
          }
        </div>
      </div>

      <!-- Колонка 2: список тікетів -->
      <div class="board__col board__col--list">
        <input class="search" type="text" placeholder="Find..." [value]="query()" (input)="setQuery($event)" />

        @for (t of filteredTickets(); track t.id) {
          <button
            class="ticket"
            [class.ticket--active]="selected()?.id === t.id"
            (click)="select(t)"
          >
            <div class="ticket__top">
              <span class="ticket__id">#{{ t.id }}</span>
              <span class="ticket__time">2 хв</span>
            </div>
            <div class="ticket__subject">{{ t.subject }}</div>
            <div class="ticket__author">{{ t.author.name }}</div>
            <div class="ticket__bottom">
              <span class="tag">{{ categoryLabel(t.category) }}</span>
              <span class="badge" [attr.data-status]="t.status">{{ statusLabel(t.status) }}</span>
            </div>
          </button>
        } @empty {
          <p class="empty">Нічого не знайдено</p>
        }
      </div>

      <!-- Колонка 3: деталі -->
      <div class="board__col board__col--details">
        @if (selected(); as t) {
          <div class="card details">
            <div class="details__head">
              <span class="ticket__id">#{{ t.id }}</span>
              <span class="tag">{{ categoryLabel(t.category) }}</span>
            </div>
            <h2 class="details__subject">{{ t.subject }}</h2>
            <p class="details__meta">{{ t.author.name }}</p>
            <p class="details__meta">Виконавець: {{ t.assignee?.name ?? '—' }}</p>

            <div class="chat">
              @for (c of t.comments; track c.id) {
                <div class="msg" [class.msg--out]="c.author.role === 'agent'">
                  <div class="msg__author">{{ c.author.name }}</div>
                  <div class="msg__text">{{ c.text }}</div>
                </div>
              } @empty {
                <p class="empty">Повідомлень ще немає</p>
              }
            </div>

            <div class="composer">
              <textarea
                class="composer__input"
                placeholder="Повідомлення..."
                [value]="draft()"
                (input)="setDraft($event)"
                (keydown.enter.prevent)="send(t)"
              ></textarea>
              <div class="composer__actions">
                <button class="composer__attach" type="button">📎 Прикріпити</button>
                <button
                  class="composer__send"
                  type="button"
                  [disabled]="!draft().trim()"
                  (click)="send(t)"
                >
                  ➤ Надіслати
                </button>
              </div>
            </div>
          </div>
        } @else {
          <div class="card empty-details">
            <p>Оберіть звернення зі списку</p>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private ticketService = inject(TicketService);

  private tickets = toSignal(this.ticketService.getTickets(), { initialValue: [] as Ticket[] });

  activeStatus = signal<TicketStatus | 'all'>('all');
  activeCategory = signal<TicketCategory | null>(null);
  query = signal('');
  selected = signal<Ticket | null>(null);

  draft = signal('');

  setDraft(e: Event) {
    this.draft.set((e.target as HTMLTextAreaElement).value);
  }

  send(ticket: Ticket) {
    const text = this.draft().trim();
    if (!text) return;

    this.ticketService.addComment(ticket.id, text).subscribe((updated) => {
      if (updated) {
        this.selected.set({ ...updated, comments: [...updated.comments] });
      }
      this.draft.set('');
    });
  }
  
  readonly statusFilters: { value: TicketStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'Усі' },
    { value: 'in_progress', label: 'В роботі' },
    { value: 'waiting', label: 'Очікуються' },
    { value: 'closed', label: 'Закриті' },
  ];

  readonly categoryFilters = (Object.keys(CATEGORY_LABELS) as TicketCategory[]).map((value) => ({
    value,
    label: CATEGORY_LABELS[value],
  }));

  filteredTickets = computed(() => {
    const status = this.activeStatus();
    const category = this.activeCategory();
    const q = this.query().toLowerCase().trim();

    return this.tickets().filter((t) => {
      if (status !== 'all' && t.status !== status) return false;
      if (category !== null && t.category !== category) return false;
      if (q && !t.subject.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  countByStatus(value: TicketStatus | 'all'): number {
    const all = this.tickets();
    return value === 'all' ? all.length : all.filter((t) => t.status === value).length;
  }

  setStatus(v: TicketStatus | 'all') { this.activeStatus.set(v); }
  setCategory(v: TicketCategory | null) { this.activeCategory.set(v); }
  setQuery(e: Event) { this.query.set((e.target as HTMLInputElement).value); }
  select(t: Ticket) { this.selected.set(t); }

  statusLabel(s: TicketStatus) { return STATUS_LABELS[s]; }
  categoryLabel(c: TicketCategory) { return CATEGORY_LABELS[c]; }
}