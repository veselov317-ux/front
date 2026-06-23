export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: 'USER' | 'AGENT' | 'ADMIN';
  enabled: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: AuthUser;
}

export interface DashboardStatsResponse {
  totalTickets: number;
  myTickets: number;
  users: number;
  agents: number;
  ticketsByStatus: Record<string, number>;
}
