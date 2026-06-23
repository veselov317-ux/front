export type TicketStatus =
  | 'open'
  | 'in_progress'
  | 'waiting'
  | 'resolved'
  | 'closed';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export type TicketCategory =
  | 'account'
  | 'software'
  | 'hardware'
  | 'network'
  | 'other';

export type UserRole = 'user' | 'agent';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface TicketComment {
  id: string;
  author: User;
  text: string;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  field: 'status' | 'priority' | 'assignee';
  from: string;
  to: string;
  changedBy: User;
  changedAt: string;
}

export interface Ticket {
  id: number;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  author: User;
  assignee: User | null;
  createdAt: string;
  comments: TicketComment[];
  audit: AuditEntry[];
}