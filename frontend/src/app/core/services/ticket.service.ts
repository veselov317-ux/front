import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../api.config';
import {
  Ticket,
  TicketStatus,
  Comment,
  TicketCreateRequest,
  TicketUpdateRequest,
} from '../models/ticket.model';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);
  private base = `${API_BASE_URL}/tickets`;

  getTickets(filters?: {
    status?: TicketStatus | null;
    categoryId?: number | null;
    search?: string;
  }): Observable<Ticket[]> {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.categoryId) params = params.set('categoryId', filters.categoryId);
    if (filters?.search) params = params.set('search', filters.search);

    return this.http.get<Ticket[] | { items: Ticket[] }>(this.base, { params }).pipe(
      map((res) => (Array.isArray(res) ? res : res.items)),
    );
  }

  getTicketById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.base}/${id}`);
  }

  createTicket(request: TicketCreateRequest): Observable<Ticket> {
    return this.http.post<Ticket>(this.base, request);
  }

  updateTicket(
    id: number,
    request: { title?: string; description?: string; categoryId?: number },
  ): Observable<Ticket> {
    return this.http.patch<Ticket>(`${this.base}/${id}`, request);
  }

  updateWorkflow(
    id: number,
    request: { status?: TicketStatus; assignedAgentId?: number },
  ): Observable<Ticket> {
    return this.http.patch<Ticket>(`${this.base}/${id}/workflow`, request);
  }

  addComment(id: number, message: string): Observable<Comment> {
    return this.http.post<Comment>(`${this.base}/${id}/comments`, { message });
  }
}