import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './config';
import { Usuario } from './models';

const TOKEN_KEY = 'funjcmv.token';
const USER_KEY = 'funjcmv.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly user = signal<Usuario | null>(this.readUser());
  readonly isLoggedIn = computed(() => !!this.user() && !!this.token);

  get token(): string | null { return localStorage.getItem(TOKEN_KEY); }

  async login(usuario: string, password: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{ token: string; user: Usuario }>(`${API_URL}/auth/login`, { usuario, password }),
    );
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.user.set(res.user);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  private readUser(): Usuario | null {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  }
}
