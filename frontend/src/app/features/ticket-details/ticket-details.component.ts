import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { TicketService } from '../../core/services/ticket.service';
import { AuthService } from '../../core/auth/auth.service';
import { Ticket, TicketStatus } from '../../core/models/ticket.model';
import { STATUS_LABELS } from '../../core/models/ticket.labels';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    @if (ticket(); as t) {
      <div class="page">
        <!-- Ліва колонка: контент -->
        <div class="main">
          <a routerLink="/tickets" class="back">← До списку</a>

          <div class="card">
            <div class="head">
              <h1 class="head__title">{{ t.title }}</h1>
              <div class="head__badges">
                <span class="badge" [attr.data-status]="t.status">{{ statusLabel(t.status) }}</span>
              </div>
            </div>

            <div class="desc">{{ t.description }}</div>

            <div class="chat">
              @for (c of t.comments; track c.id) {
                <div class="msg" [class.msg--out]="c.author.role !== 'USER'">
                  <div class="msg__author">{{ c.author.fullName }} · {{ c.createdAt | date: 'short' }}</div>
                  <div class="msg__text">{{ c.message }}</div>
                </div>
              } @empty {
                <p class="muted">Повідомлень ще немає</p>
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
                <button class="composer__send" type="button" [disabled]="!draft().trim()" (click)="send(t)">
                  ➤ Надіслати
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Права колонка: сайдбар -->
        <aside class="side">
          @if (isAgent()) {
            <div class="card side__block">
              <h3 class="side__title">Керування</h3>

              <label class="side__label">Статус</label>
              <select class="side__select" [value]="t.status" (change)="changeStatus(t, $event)">
                @for (s of statuses; track s) {
                  <option [value]="s">{{ statusLabel(s) }}</option>
                }
              </select>

              <label class="side__label" style="margin-top: 0.75rem">Виконавець</label>
              @if (isAssignedToMe(t)) {
                <p class="side__assigned">Призначено на вас</p>
              } @else {
                <button class="side__assign" type="button" (click)="assignToMe(t)">
                  Взяти в роботу
                </button>
              }
            </div>
          }

          <div class="card side__block">
            <h3 class="side__title">Інформація</h3>
            <div class="meta"><span>Створив</span><b>{{ t.requester.fullName }}</b></div>
            <div class="meta"><span>Категорія</span><b>{{ t.category.name }}</b></div>
            <div class="meta"><span>Виконавець</span><b>{{ t.assignedAgent?.fullName ?? '—' }}</b></div>
            <div class="meta"><span>Створено</span><b>{{ t.createdAt | date: 'short' }}</b></div>
            <div class="meta"><span>Оновлено</span><b>{{ t.updatedAt | date: 'short' }}</b></div>
          </div>
        </aside>
      </div>
    } @else {
      <p class="muted">Завантаження...</p>
    }
  `,
  styleUrl: './ticket-details.component.scss',
})
export class TicketDetailsComponent {
  private route = inject(ActivatedRoute);
  private ticketService = inject(TicketService);
  private auth = inject(AuthService);

  ticket = signal<Ticket | null>(null);
  draft = signal('');
  isAgent = this.auth.isAgent;

  readonly statuses: TicketStatus[] = [
    'OPEN', 'IN_PROGRESS', 'WAITING_FOR_USER', 'RESOLVED', 'CLOSED',
  ];

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.ticketService.getTicketById(id).subscribe((t) => this.ticket.set(t));
  }

  setDraft(e: Event) {
    this.draft.set((e.target as HTMLTextAreaElement).value);
  }

  send(t: Ticket) {
    const message = this.draft().trim();
    if (!message) return;
    this.ticketService.addComment(t.id, message).subscribe((comment) => {
      this.ticket.set({ ...t, comments: [...t.comments, comment] });
      this.draft.set('');
    });
  }

  isAssignedToMe(t: Ticket): boolean {
    return t.assignedAgent?.id === this.auth.currentUser()?.id;
  }

  assignToMe(t: Ticket) {
    const me = this.auth.currentUser();
    if (!me) return;
    this.ticketService.updateWorkflow(t.id, { assignedAgentId: me.id }).subscribe((updated) => {
      this.ticket.set(updated);
    });
  }

  changeStatus(t: Ticket, e: Event) {
    const status = (e.target as HTMLSelectElement).value as TicketStatus;
    this.ticketService.updateWorkflow(t.id, { status }).subscribe((updated) => {
      this.ticket.set(updated);
    });
  }

  statusLabel(s: TicketStatus) {
    return STATUS_LABELS[s];
  }
}