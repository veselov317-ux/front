import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { CategoryResponse } from '../../model/categori.model';
import { TicketResponse } from '../../model/note.model';
import { DashboardStatsResponse } from '../../model/auth.model';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  protected readonly categories = signal<CategoryResponse[]>([]);
  protected readonly tickets = signal<TicketResponse[]>([]);
  protected readonly filteredTickets = signal<TicketResponse[]>([]);
  protected readonly stats = signal<DashboardStatsResponse | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly loading = signal(false);
  protected readonly selectedTicket = signal<TicketResponse | null>(null);
  protected readonly selectedStatus = signal('ALL');
  protected readonly selectedCategoryId = signal<number | null>(null);
  protected readonly searchQuery = signal('');
  protected readonly newCommentText = signal('');
  protected readonly createTicketMode = signal(false);
  protected readonly newTicketTitle = signal('');
  protected readonly newTicketDescription = signal('');
  protected readonly newTicketCategoryId = signal<number | null>(null);
  protected readonly ticketCreating = signal(false);
  protected readonly commentSending = signal(false);

  protected readonly statuses = [
    { id: 'ALL', name: 'Усі' },
    { id: 'OPEN', name: 'Відкриті' },
    { id: 'IN_PROGRESS', name: 'В роботі' },
    { id: 'WAITING_FOR_USER', name: 'Очікуються' },
    { id: 'RESOLVED', name: 'Вирішені' },
    { id: 'CLOSED', name: 'Закриті' }
  ];

  protected readonly ticketStatuses: TicketResponse['status'][] = [
    'OPEN',
    'IN_PROGRESS',
    'WAITING_FOR_USER',
    'RESOLVED',
    'CLOSED'
  ];

  constructor(
    private readonly api: ApiService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  protected filterByStatus(status: string): void {
    this.selectedStatus.set(status);
    this.applyFilters();
  }

  protected filterByCategory(categoryId: number | null): void {
    this.selectedCategoryId.set(categoryId);
    this.applyFilters();
  }

  protected onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.applyFilters();
  }

  protected onCommentInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.newCommentText.set(value);
  }

  private applyFilters(): void {
    let filtered = this.tickets();

    if (this.selectedStatus() !== 'ALL') {
      filtered = filtered.filter(t => t.status === this.selectedStatus());
    }

    if (this.selectedCategoryId() !== null) {
      filtered = filtered.filter(t => t.category.id === this.selectedCategoryId());
    }

    const query = this.searchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query)
      );
    }

    this.filteredTickets.set(filtered);
  }

  protected selectTicket(ticket: TicketResponse): void {
    this.selectedTicket.set(ticket);
    if (!this.newTicketCategoryId() && this.categories().length) {
      this.newTicketCategoryId.set(this.categories()[0].id);
    }
  }

  protected deselectTicket(): void {
    this.selectedTicket.set(null);
  }

  protected toggleCreateTicket(): void {
    this.createTicketMode.set(!this.createTicketMode());
    if (!this.newTicketCategoryId() && this.categories().length) {
      this.newTicketCategoryId.set(this.categories()[0].id);
    }
  }

  protected updateNewTicketCategory(value: string): void {
    this.newTicketCategoryId.set(Number(value));
  }

  protected changeTicketStatus(status: TicketResponse['status']): void {
    const ticket = this.selectedTicket();
    if (!ticket || ticket.status === status) return;

    const updatedTicket: TicketResponse = { ...ticket, status };
    this.selectedTicket.set(updatedTicket);

    const updatedTickets = this.tickets().map(item =>
      item.id === updatedTicket.id ? updatedTicket : item
    );
    this.tickets.set(updatedTickets);

    const updatedFiltered = this.filteredTickets().map(item =>
      item.id === updatedTicket.id ? updatedTicket : item
    );
    this.filteredTickets.set(updatedFiltered);

    this.api.updateTicketStatus(ticket.id, status); 

    if (this.selectedStatus() !== 'ALL' && this.selectedStatus() !== status) {
      this.applyFilters();
    }
  }

  protected createTicket(): void {
    const title = this.newTicketTitle().trim();
    const description = this.newTicketDescription().trim();
    const categoryId = this.newTicketCategoryId();

    if (!title || !description || !categoryId) {
      this.errorMessage.set('Заповніть усі поля для створення звернення.');
      return;
    }

    this.ticketCreating.set(true);
    this.api.createTicket({ title, description, categoryId }).subscribe({
      next: (ticket) => {
        this.tickets.set([ticket, ...this.tickets()]);
        this.applyFilters();
        this.selectedTicket.set(ticket);
        this.resetTicketForm();
        this.createTicketMode.set(false);
        this.ticketCreating.set(false);
      },
      error: () => {
        this.errorMessage.set('Не вдалося створити звернення.');
        this.ticketCreating.set(false);
      }
    });
  }

  private resetTicketForm(): void {
    this.newTicketTitle.set('');
    this.newTicketDescription.set('');
    this.newTicketCategoryId.set(this.categories().length ? this.categories()[0].id : null);
  }

  protected addComment(): void {
    const message = this.newCommentText().trim();
    const ticket = this.selectedTicket();
    if (!message || !ticket) return;

    this.commentSending.set(true);
    this.api.addComment(ticket.id, { message }).subscribe({
      next: () => {
        const authUser = this.authService.user();
        const newComment = {
          id: Date.now(),
          message,
          author: authUser ?? {
            id: 0,
            fullName: 'Ви',
            email: '',
            role: 'USER',
            enabled: true,
            createdAt: new Date().toISOString()
          },
          createdAt: new Date().toISOString()
        };
        const updatedTicket: TicketResponse = {
          ...ticket,
          comments: [...(ticket.comments || []), newComment]
        };
        this.selectedTicket.set(updatedTicket);
        this.tickets.set(this.tickets().map(item => item.id === updatedTicket.id ? updatedTicket : item));
        this.filteredTickets.set(this.filteredTickets().map(item => item.id === updatedTicket.id ? updatedTicket : item));
        this.newCommentText.set('');
        this.commentSending.set(false);
      },
      error: () => {
        this.errorMessage.set('Не вдалося додати коментар.');
        this.commentSending.set(false);
      }
    });
  }

  protected logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }

  protected get userName(): string {
    return this.authService.user()?.fullName ?? '';
  }

  protected get userRole(): string {
    return this.authService.user()?.role ?? '';
  }

  protected getStatusClass(status: string): string {
    const statusMap: Record<string, string> = {
      'OPEN': 'open',
      'IN_PROGRESS': 'in-progress',
      'WAITING_FOR_USER': 'in-progress',
      'RESOLVED': 'resolved',
      'CLOSED': 'closed'
    };
    return statusMap[status] || 'open';
  }

  protected getStatusLabel(status: string): string {
    const statusMap: Record<string, string> = {
      'OPEN': 'Відкритий',
      'IN_PROGRESS': 'В роботі',
      'WAITING_FOR_USER': 'Очікування користувача',
      'RESOLVED': 'Вирішено',
      'CLOSED': 'Закрито'
    };
    return statusMap[status] || status;
  }

  private loadData(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.api.getCategories().subscribe({
      next: (items) => this.categories.set(items),
      error: () => this.errorMessage.set('Не вдалося завантажити категорії.')
    });

    this.api.getTickets()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (items) => {
          this.tickets.set(items);
          this.filteredTickets.set(items);
        },
        error: (err) => {
          this.errorMessage.set('Не вдалося завантажити тикети.');
          this.tickets.set([]);
          this.filteredTickets.set([]);
        }
      });

    this.api.getDashboardStats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => {
        /* ignore dashboard stat failure if tickets or categories succeed */
      }
    });
  }
}
