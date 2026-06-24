import { Component, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    <header class="header">
      <div class="header__left">
        <span class="header__logo">▷</span>
        <span class="header__path">{{ currentPath$ | async }}</span>
      </div>

      <div class="header__right">
        <button class="header__user" type="button" (click)="toggleMenu()">
          <span class="header__avatar">👤</span>
          <span class="header__name">{{ user()?.fullName }}</span>
          <span class="header__caret">▾</span>
        </button>

        @if (menuOpen) {
          <div class="header__menu">
            <button class="header__menu-item" type="button">Профіль</button>
            <button class="header__menu-item" type="button">Налаштування</button>
            <button class="header__menu-item" type="button" (click)="logout()">Вийти</button>
          </div>
        }
      </div>
    </header>
  `,
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private router = inject(Router);
  private auth = inject(AuthService);
  user = this.auth.currentUser;

  menuOpen = false;

  currentPath$ = this.router.events.pipe(
    filter((e): e is NavigationEnd => e instanceof NavigationEnd),
    map((e) => e.urlAfterRedirects),
    startWith(this.router.url),
  );

  logout(): void {
    this.auth.logout();
    this.menuOpen = false;
    this.router.navigate(['/login']);
  }
  
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }
}