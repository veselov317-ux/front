import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest, RegisterRequest } from '../../model/auth.model';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly authMessage = signal('');
  protected readonly loading = signal(false);

  protected readonly isLogin = computed(() => this.mode() === 'login');
  protected readonly submitLabel = computed(() => this.isLogin() ? 'Увійти' : 'Зареєструватися');
  protected readonly toggleButton = computed(() => this.isLogin() ? 'Реєстрація' : 'Вхід');

  constructor(private readonly authService: AuthService, private readonly router: Router) {}

  protected toggleMode(): void {
    this.mode.update((value) => (value === 'login' ? 'register' : 'login'));
    this.authMessage.set('');
  }

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const fullName = (form.elements.namedItem('fullName') as HTMLInputElement)?.value.trim() ?? '';
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim();
    const password = (form.elements.namedItem('password') as HTMLInputElement).value.trim();
    const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement)?.value.trim() ?? '';

    if (!email || !password || (!this.isLogin() && !fullName)) {
      this.authMessage.set('Заповніть усі обов’язкові поля.');
      return;
    }

    if (!this.isLogin() && password !== confirmPassword) {
      this.authMessage.set('Паролі не співпадають.');
      return;
    }

    this.authMessage.set('');
    this.loading.set(true);

    if (this.isLogin()) {
      const payload: LoginRequest = { email, password };
      this.authService.login(payload).subscribe({
        next: () => this.router.navigate(['/dashboard']),
        error: (error) => {
          this.authMessage.set(error?.error?.message ?? 'Не вдалося увійти.');
          this.loading.set(false);
        }
      });
      return;
    }

    const payload: RegisterRequest = { fullName, email, password };
    this.authService.register(payload).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (error) => {
        this.authMessage.set(error?.error?.message ?? 'Не вдалося зареєструватись.');
        this.loading.set(false);
      }
    });
  }
}
