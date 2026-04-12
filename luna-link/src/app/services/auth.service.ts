import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject, switchMap, of } from 'rxjs';
import { AuthenticationDTO, UserRoles, ResponseUserDTO } from '../core/models';
import { TokenStorageService } from '../core/storage/token-storage.service';
import { ApiConfigService } from '../core/api-config.service';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private tokenStorage = inject(TokenStorageService);
  private apiConfig = inject(ApiConfigService);
  private router = inject(Router);

  private baseUrl = this.apiConfig.API_URL;

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.tokenStorage.isAuthenticated());
  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  login(payload: AuthenticationDTO): Observable<ResponseUserDTO | null> {
    return this.http.post(`${this.baseUrl}/auth/login`, payload, {
      responseType: 'text'
    }).pipe(
      tap((token: string) => {
        this.tokenStorage.saveToken(token);
        this.isAuthenticatedSubject.next(true);
      }),
      switchMap(() => this.fetchCurrentUser()),
      catchError(() => of(null))
    );
  }

  private fetchCurrentUser(): Observable<ResponseUserDTO | null> {
    return this.http.get<ResponseUserDTO[]>(`${this.baseUrl}/users`).pipe(
      tap((users: ResponseUserDTO[]) => {
        if (users.length > 0) {
          const user = users[0];
          this.tokenStorage.saveUser({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            apartment: user.apartment
          });
        }
      }),
      switchMap((users: ResponseUserDTO[]) => of(users[0] || null)),
      catchError(() => of(null))
    );
  }

  logout(): void {
    this.tokenStorage.clearToken();
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): { id: string; name: string; email: string; role: string; apartment: string } | null {
    return this.tokenStorage.getUser();
  }

  isAdmin(): boolean {
    const user = this.tokenStorage.getUser();
    return user?.role === UserRoles.ADMIN_ROLE;
  }

  isEmployee(): boolean {
    const user = this.tokenStorage.getUser();
    return user?.role === UserRoles.EMPLOYEE;
  }

  isResident(): boolean {
    const user = this.tokenStorage.getUser();
    return user?.role === UserRoles.RESIDENT_ROLE;
  }
}
