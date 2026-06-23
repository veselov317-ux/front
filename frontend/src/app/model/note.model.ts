export interface TicketCreateRequest {
  title: string;
  description: string;
  categoryId: number;
}

export interface CommentCreateRequest {
  message: string;
}

export interface TicketResponse {
  id: number;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_USER' | 'RESOLVED' | 'CLOSED';
  category: {
    id: number;
    name: string;
    description?: string;
    active?: boolean;
  };
  requester: {
    id: number;
    fullName: string;
    email: string;
    role: 'USER' | 'AGENT' | 'ADMIN';
    enabled: boolean;
    createdAt: string;
  };
  assignedAgent?: {
    id: number;
    fullName: string;
    email: string;
    role: 'USER' | 'AGENT' | 'ADMIN';
    enabled: boolean;
    createdAt: string;
  };
  comments?: {
    id: number;
    message: string;
    author: {
      id: number;
      fullName: string;
      email: string;
      role: 'USER' | 'AGENT' | 'ADMIN';
      enabled: boolean;
      createdAt: string;
    };
    createdAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: number;
  title: string;
  description: string;
  status: string;
  category_id: number;
  requester_id: number;
  assigned_agent_id: number;
  created_at: Date;
  updated_at: Date;
}