import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TicketCreateRequest } from '../../core/models/ticket.model';
import { Component, inject, signal, computed, effect } from '@angular/core';
import { TicketService } from '../../core/services/ticket.service';
import { CategoryService } from '../../core/services/category.service';
import { AuthService } from '../../core/auth/auth.service';
import { Ticket, TicketStatus, Category } from '../../core/models/ticket.model';
import { STATUS_LABELS } from '../../core/models/ticket.labels';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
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
          @for (c of categories(); track c.id) {
            <button
              class="cat"
              [class.cat--active]="activeCategory() === c.id"
              (click)="setCategory(c.id)"
            >
              {{ c.name }}
            </button>
          }
        </div>
      </div>

      <div class="board__col board__col--list">
        <input
          class="search"
          type="text"
          placeholder="Find..."
          [value]="search()"
          (input)="setSearch($event)"
        />

        <button class="create-btn" type="button" (click)="startCreating()">
          Створити нове звернення <span>+</span>
        </button>

        @if (loading()) {
          <p class="empty">Завантаження...</p>
        } @else {
          @for (t of tickets(); track t.id) {
            <button
              class="ticket"
              [class.ticket--active]="selected()?.id === t.id"
              (click)="select(t)"
            >
              <div class="ticket__top">
                <span class="ticket__id">#{{ t.id }}</span>
                <span class="ticket__time">{{ t.createdAt | date: 'short' }}</span>
              </div>
              <div class="ticket__subject">{{ t.title }}</div>
              <div class="ticket__author">{{ t.requester.fullName }}</div>
              <div class="ticket__bottom">
                <span class="tag">{{ t.category.name }}</span>
                <span class="badge" [attr.data-status]="t.status">{{ statusLabel(t.status) }}</span>
              </div>
            </button>
          } @empty {
            <p class="empty">Нічого не знайдено</p>
          }
        }
      </div>

      <!-- Колонка 3: деталі -->
      <div class="board__col board__col--details">
        @if (creating()) {
          <div class="card create-form">
            <form [formGroup]="form" (ngSubmit)="submitNew()">
              <label class="create-form__label">Заголовок</label>
              <input class="create-form__input" type="text" formControlName="title" />

              <label class="create-form__label">Опис</label>
              <textarea class="create-form__textarea" formControlName="description"></textarea>

              <label class="create-form__label">Категорія</label>
              <select class="create-form__input" formControlName="categoryId">
                <option [ngValue]="null" disabled>Оберіть категорію</option>
                @for (c of categories(); track c.id) {
                  <option [ngValue]="c.id">{{ c.name }}</option>
                }
              </select>

              <button class="create-form__submit" type="submit" [disabled]="form.invalid">
                Відправити
              </button>
            </form>
          </div>
        } @else if (selected(); as t) {
          <div class="card details">
            <div class="details__head">
              <span class="ticket__id">#{{ t.id }}</span>
              <span class="tag">{{ t.category.name }}</span>
              <a [routerLink]="['/tickets', t.id]" class="open-full">Відкрити →</a>
            </div>
            <h2 class="details__subject">{{ t.title }}</h2>
            <p class="details__meta">{{ t.requester.fullName }}</p>
            <p class="details__meta">Виконавець: {{ t.assignedAgent?.fullName ?? '—' }}</p>

            <div class="chat">
              @for (c of t.comments; track c.id) {
                <div class="msg" [class.msg--out]="c.author.role !== 'USER'">
                  <div class="msg__author">{{ c.author.fullName }}</div>
                  <div class="msg__text">{{ c.message }}</div>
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
  private categoryService = inject(CategoryService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  creating = signal(false);

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    categoryId: [null as number | null, Validators.required],
  });

  startCreating() {
    this.selected.set(null);
    this.form.reset({ title: '', description: '', categoryId: null });
    this.creating.set(true);
  }

  submitNew() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const request = this.form.getRawValue() as TicketCreateRequest;

    this.ticketService.createTicket(request).subscribe((created) => {
      this.creating.set(false);
      this.ticketService.getTickets().subscribe((list) => {
        this.tickets.set(list);
        this.selected.set(created);
      });
    });
  }

  tickets = signal<Ticket[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(false);

  activeStatus = signal<TicketStatus | 'all'>('all');
  activeCategory = signal<number | null>(null);
  search = signal('');
  selected = signal<Ticket | null>(null);
  draft = signal('');

  readonly statusFilters: { value: TicketStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'Усі' },
    { value: 'IN_PROGRESS', label: 'В роботі' },
    { value: 'WAITING_FOR_USER', label: 'Очікуються' },
    { value: 'CLOSED', label: 'Закриті' },
  ];

  constructor() {
    this.categoryService.getCategories().subscribe((cats) => this.categories.set(cats));

    effect(() => {
      const status = this.activeStatus();
      const categoryId = this.activeCategory();
      const search = this.search();

      this.loading.set(true);
      this.ticketService
        .getTickets({
          status: status === 'all' ? null : status,
          categoryId,
          search,
        })
        .subscribe({
          next: (list) => {
            this.tickets.set(list);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
    });
  }

  countByStatus(value: TicketStatus | 'all'): number {
    const all = this.tickets();
    return value === 'all' ? all.length : all.filter((t) => t.status === value).length;
  }

  setStatus(v: TicketStatus | 'all') { this.activeStatus.set(v); }
  setCategory(v: number | null) { this.activeCategory.set(v); }
  setSearch(e: Event) { this.search.set((e.target as HTMLInputElement).value); }
  select(t: Ticket) {
    this.creating.set(false);
    this.selected.set(t);
  }
  setDraft(e: Event) { this.draft.set((e.target as HTMLTextAreaElement).value); }

  send(ticket: Ticket) {
    const message = this.draft().trim();
    if (!message) return;

    this.ticketService.addComment(ticket.id, message).subscribe((comment) => {
      const updated = { ...ticket, comments: [...ticket.comments, comment] };
      this.selected.set(updated);
    
      this.tickets.update((list) => list.map((t) => (t.id === ticket.id ? updated : t)));
      this.draft.set('');
    });
  }

  statusLabel(s: TicketStatus) { return STATUS_LABELS[s]; }
}