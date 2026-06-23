import { Ticket, User } from '../models/ticket.model';

export const MOCK_USERS: Record<'user' | 'agent', User> = {
  user: { id: 'u1', name: 'Andrey Nazarov', role: 'user' },
  agent: { id: 'a1', name: 'Андрій П.', role: 'agent' },
};

export const MOCK_TICKETS: Ticket[] = [
  {
    id: 125,
    subject: 'Не приходить лист підтвердження реєстрації',
    description:
      'Після реєстрації на пошту не приходить лист для підтвердження акаунту. Перевіряв папку "Спам" — порожньо.',
    status: 'in_progress',
    priority: 'high',
    category: 'account',
    author: MOCK_USERS.user,
    assignee: MOCK_USERS.agent,
    createdAt: '2026-06-23T09:12:00Z',
    comments: [
      {
        id: 'c1',
        author: MOCK_USERS.user,
        text: 'Бла бла бла Бла бла бла. Бла бла',
        createdAt: '2026-06-23T09:15:00Z',
      },
      {
        id: 'c2',
        author: MOCK_USERS.agent,
        text: 'Бле бле бле, бле бле бле. Бу бу бу!',
        createdAt: '2026-06-23T09:18:00Z',
      },
    ],
    audit: [
      {
        id: 'a1',
        field: 'status',
        from: 'open',
        to: 'in_progress',
        changedBy: MOCK_USERS.agent,
        changedAt: '2026-06-23T09:14:00Z',
      },
    ],
  },
  {
    id: 124,
    subject: 'Не приходить лист підтвердження реєстрації',
    description: 'Аналогічна проблема з підтвердженням пошти.',
    status: 'waiting',
    priority: 'medium',
    category: 'account',
    author: MOCK_USERS.user,
    assignee: MOCK_USERS.agent,
    createdAt: '2026-06-22T14:30:00Z',
    comments: [],
    audit: [],
  },
  {
    id: 123,
    subject: 'Не встановлюється програмне забезпечення',
    description: 'Інсталятор завершується з помилкою на 80%.',
    status: 'open',
    priority: 'low',
    category: 'software',
    author: MOCK_USERS.user,
    assignee: null,
    createdAt: '2026-06-21T11:00:00Z',
    comments: [],
    audit: [],
  },
];