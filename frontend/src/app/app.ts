import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './core/layout/sidebar/sidebar.component';
import { HeaderComponent } from './core/layout/header/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
    <div class="layout">
      <app-sidebar class="layout__rail" />

      <div class="layout__main">
        <app-header />
        <main class="layout__content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styleUrl: './app.scss',
})
export class App {}