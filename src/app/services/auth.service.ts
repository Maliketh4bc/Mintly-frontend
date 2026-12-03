import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { MINTLY_API_URL } from '../api.config';
import { LoginResponse, UserRole } from '../models/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${MINTLY_API_URL}/auth`;

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(response => {
        localStorage.setItem('mintly_token', response.token);
        localStorage.setItem('mintly_role', response.user.role);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('mintly_token');
    localStorage.removeItem('mintly_role');
  }

  getToken(): string | null {
    return localStorage.getItem('mintly_token');
  }

  getRole(): UserRole | null {
    return localStorage.getItem('mintly_role') as UserRole | null;
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  isShop(): boolean {
    return this.getRole() === 'SHOP';
  }
}
