import { TicketStatus, TicketPriority, TicketCategory } from './ticket.model';

export const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Відкрито',
  in_progress: 'В роботі',
  waiting: 'Очікування користувача',
  resolved: 'Вирішено',
  closed: 'Закрито',
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
  critical: 'Критичний',
};

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  account: 'Доступ до акаунту',
  software: 'Програмне забезпечення',
  hardware: 'Апаратне забезпечення',
  network: 'Мережа',
  other: 'Інше',
};