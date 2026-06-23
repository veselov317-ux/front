import { Injectable } from '@angular/core';
import { Observable, of, delay, map } from 'rxjs';
import { Ticket, TicketStatus, TicketComment } from '../models/ticket.model';
import { MOCK_TICKETS, MOCK_USERS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private tickets: Ticket[] = structuredClone(MOCK_TICKETS);

  getTickets(): Observable<Ticket[]> {
    return of(this.tickets).pipe(delay(300));
  }

  getTicketById(id: number): Observable<Ticket | undefined> {
    return of(this.tickets.find((t) => t.id === id)).pipe(delay(300));
  }

  getStatusCounts(): Observable<Record<TicketStatus | 'all', number>> {
    return this.getTickets().pipe(
      map((tickets) => ({
        all: tickets.length,
        open: tickets.filter((t) => t.status === 'open').length,
        in_progress: tickets.filter((t) => t.status === 'in_progress').length,
        waiting: tickets.filter((t) => t.status === 'waiting').length,
        resolved: tickets.filter((t) => t.status === 'resolved').length,
        closed: tickets.filter((t) => t.status === 'closed').length,
      })),
    );
  }

  updateStatus(id: number, status: TicketStatus): Observable<Ticket | undefined> {
    const ticket = this.tickets.find((t) => t.id === id);
    if (ticket) {
      ticket.status = status;
    }
    return of(ticket).pipe(delay(200));
  }

  addComment(id: number, text: string): Observable<TicketComment | undefined> {
    const ticket = this.tickets.find((t) => t.id === id);
    if (!ticket) return of(undefined);

    const comment: TicketComment = {
      id: crypto.randomUUID(),
      author: MOCK_USERS.agent, 
      text,
      createdAt: new Date().toISOString(),
    };
    ticket.comments.push(comment);
    return of(comment).pipe(delay(200));
  }
}