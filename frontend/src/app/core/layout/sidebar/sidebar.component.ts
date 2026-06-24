import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

interface NavItem {
  label: string;
  icon: 'tickets' | 'profile' | 'reports';
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="rail">
      <div class="rail__group">
        @for (item of navItems; track item.route) {
          <a
            class="rail__btn"
            [routerLink]="item.route"
            routerLinkActive="rail__btn--active"
            [title]="item.label"
            [attr.aria-label]="item.label"
          >
            @switch (item.icon) {
              @case ('tickets') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="4" y="3" width="16" height="18" rx="2"></rect>
                  <path d="M8 8h8M8 12h8M8 16h5"></path>
                </svg>
              }
              @case ('profile') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="8" r="4"></circle>
                  <path d="M4 21c0-4 4-6 8-6s8 2 8 6"></path>
                </svg>
              }
              @case ('reports') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 20V10M10 20V4M16 20v-8M22 20H2"></path>
                </svg>
              }
            }
          </a>
        }
      </div>

      <button class="rail__btn rail__btn--logout" type="button" title="Вийти" aria-label="Вийти" (click)="logout()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <path d="M16 17l5-5-5-5M21 12H9"></path>
        </svg>
      </button>
    </nav>
  `,
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
  
  readonly navItems: NavItem[] = [
    { label: 'Звернення', icon: 'tickets', route: '/tickets' },
    { label: 'Профіль', icon: 'profile', route: '/profile' },
    { label: 'Звіти', icon: 'reports', route: '/reports' },
  ];
}