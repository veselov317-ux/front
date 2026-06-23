import { Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { ApiService } from './api.service';
import { AuthResponse, AuthUser, LoginRequest, RegisterRequest } from '../model/auth.model';

const AUTH_STORAGE_KEY = 'service-desk-auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly token = signal<string | null>(null);
  readonly user = signal<AuthUser | null>(null);

  constructor(private api: ApiService) {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(AUTH_STORAGE_KEY) : null;
    if (saved) {
      try {
        const payload = JSON.parse(saved) as { token: string; user: AuthUser };
        this.setAuth(payload.token, payload.user);
      } catch {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      }
    }
  }

  private saveStorage(): void {
    if (typeof window === 'undefined') {
      return;
    }

    if (this.token() && this.user()) {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ token: this.token(), user: this.user() })
      );
      return;
    }

    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  private setAuth(token: string, user: AuthUser): void {
    this.token.set(token);
    this.user.set(user);
    this.api.setToken(token);
    this.saveStorage();
  }

  login(payload: LoginRequest) {
    return this.api.login(payload).pipe(
      tap((response: AuthResponse) => {
        this.setAuth(response.token, response.user);
      })
    );
  }

  register(payload: RegisterRequest) {
    return this.api.register(payload).pipe(
      tap((response: AuthResponse) => {
        this.setAuth(response.token, response.user);
      })
    );
  }

  logout(): void {
    this.token.set(null);
    this.user.set(null);
    this.api.setToken(null);
    this.saveStorage();
  }

  isAuthenticated(): boolean {
    return !!this.token();
  }
}
