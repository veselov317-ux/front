import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../model/auth.model';
import { CategoryRequest, CategoryResponse } from '../model/categori.model';
import { TicketCreateRequest, TicketResponse, CommentCreateRequest } from '../model/note.model';

const API_BASE = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly authToken = signal<string | null>(null);

  public setToken(token: string | null): void {
    this.authToken.set(token);
  }

  private getHeaders(): { headers: HttpHeaders } {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.authToken() ? { headers: headers.set('Authorization', `Bearer ${this.authToken()}`) } : { headers };
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE}/auth/login`, payload, this.getHeaders());
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE}/auth/register`, payload, this.getHeaders());
  }

  getCategories(): Observable<CategoryResponse[]> {
    return this.http.get<CategoryResponse[]>(`${API_BASE}/categories`, this.getHeaders());
  }

  createCategory(payload: CategoryRequest): Observable<CategoryResponse> {
    return this.http.post<CategoryResponse>(`${API_BASE}/categories`, payload, this.getHeaders());
  }

  getTickets(): Observable<TicketResponse[]> {
    return this.http.get<TicketResponse[]>(`${API_BASE}/tickets`, this.getHeaders());
  }

  createTicket(payload: TicketCreateRequest): Observable<TicketResponse> {
    return this.http.post<TicketResponse>(`${API_BASE}/tickets`, payload, this.getHeaders());
  }

  updateTicketStatus(ticketId: number, status: TicketResponse['status']): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(`${API_BASE}/tickets/${ticketId}`, { "status": status }, this.getHeaders());
  }

  addComment(ticketId: number, payload: CommentCreateRequest): Observable<void> {
    return this.http.post<void>(`${API_BASE}/tickets/${ticketId}/comments`, payload, this.getHeaders());
  }

  getDashboardStats(): Observable<import('../model/auth.model').DashboardStatsResponse> {
    return this.http.get<import('../model/auth.model').DashboardStatsResponse>(`${API_BASE}/dashboard/stats`, this.getHeaders());
  }
}
