import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="login">
      <div class="login__card">
        <h1 class="login__title">
          @if (mode() === 'login') {
            Щоб використовувати потрібно<br />зайти в акаунт або зареєструватися
          } @else {
            Реєстрація нового акаунту
          }
        </h1>

        <form [formGroup]="form" (ngSubmit)="submit()">
          @if (mode() === 'register') {
            <input class="login__input" type="text" placeholder="Ім'я" formControlName="fullName" />
          }
          <input class="login__input" type="email" placeholder="Email" formControlName="email" />
          <input class="login__input" type="password" placeholder="Пароль" formControlName="password" />

          @if (error()) {
            <p class="login__error">{{ error() }}</p>
          }

          <button class="login__btn login__btn--primary" type="submit" [disabled]="loading()">
            @if (loading()) { Зачекайте... }
            @else if (mode() === 'login') { Вхід }
            @else { Зареєструватися }
          </button>
          <button class="login__btn login__btn--secondary" type="button" (click)="toggleMode()">
            @if (mode() === 'login') { Реєстрація } @else { Назад до входу }
          </button>
        </form>
      </div>
    </div>
  `,
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  mode = signal<'login' | 'register'>('login');
  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  toggleMode() {
    this.mode.set(this.mode() === 'login' ? 'register' : 'login');
    this.error.set(null);
    const fullName = this.form.controls.fullName;
    if (this.mode() === 'register') {
      fullName.setValidators([Validators.required]);
    } else {
      fullName.clearValidators();
    }
    fullName.updateValueAndValidity();
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    const { fullName, email, password } = this.form.getRawValue();

    if (this.mode() === 'login') {
      this.auth.login({ email, password }).subscribe({
        next: () => this.router.navigate(['/tickets']),
        error: () => {
          this.error.set('Невірний email або пароль');
          this.loading.set(false);
        },
      });
    } else {
      this.auth.register({ fullName, email, password }).subscribe({
        next: () => {
          this.auth.login({ email, password }).subscribe({
            next: () => this.router.navigate(['/tickets']),
            error: () => {
              this.error.set('Зареєстровано, але не вдалось увійти');
              this.loading.set(false);
            },
          });
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Не вдалось зареєструватися');
          this.loading.set(false);
        },
      });
    }
  }
}