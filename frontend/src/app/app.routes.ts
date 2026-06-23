import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'tickets', pathMatch: 'full' },

  {
    path: 'tickets',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'tickets/:id',
    loadComponent: () =>
      import('./features/ticket-details/ticket-details.component').then(
        (m) => m.TicketDetailsComponent,
      ),
  },

  // временные заглушки под иконки rail — заменим позже
  {
    path: 'profile',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },

  { path: '**', redirectTo: 'tickets' },
];