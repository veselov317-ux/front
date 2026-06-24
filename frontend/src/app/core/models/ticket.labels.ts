import { TicketStatus } from './ticket.model';

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: 'Відкрито',
  IN_PROGRESS: 'В роботі',
  WAITING_FOR_USER: 'Очікування користувача',
  RESOLVED: 'Вирішено',
  CLOSED: 'Закрито',
};