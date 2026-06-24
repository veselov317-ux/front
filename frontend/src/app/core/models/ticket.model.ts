export type TicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_USER'
  | 'RESOLVED'
  | 'CLOSED';

export type Role = 'USER' | 'AGENT' | 'ADMIN';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  enabled: boolean;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export interface Comment {
  id: number;
  message: string;
  author: User;
  createdAt: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  category: Category;
  requester: User;
  assignedAgent: User | null;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface TicketCreateRequest {
  title: string;
  description: string;
  categoryId: number;
}

export interface TicketUpdateRequest {
  status?: TicketStatus;
  assignedAgentId?: number;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
}