import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponseDto, LoginDto, RegisterDto } from '../models/auth.models';
import { jwtDecode } from 'jwt-decode';


@Injectable({
  providedIn: 'root',
})
export class Auth {

  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = '/api/Auth';

  private readonly TOKEN_KEY = 'sispat_token';
  private readonly USER_KEY = 'sispat_user';
  private readonly ROLE_KEY = "sispat_role"; 

  private userRole: string | null = null;

  login(dto: LoginDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/login`, dto).pipe(
      tap(response => {
        if (response.isSuccess && response.token) {
          this.saveTokenAndRole(response);
        }
      })
    );
  }

  // O registro agora é um serviço (como o createAsset)
  // Ele NÃO loga mais o usuário, apenas cria.
  register(dto: RegisterDto): Observable<AuthResponseDto> {
    // A rota está protegida, o Interceptor vai adicionar o token do Admin
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/register`, dto);
  }


  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.ROLE_KEY);
    this.userRole = null;
    this.router.navigate(['/login']); // Redireciona para a tela de login
  }

  // --- Métodos Auxiliares ---

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Se a página recarregar, carrega o role do cache
    if (!this.userRole) {
      this.userRole = localStorage.getItem(this.ROLE_KEY);
    }
    return true;
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Salva o token e dados do usuário no Local Storage
  private saveToken(response: AuthResponseDto): void {
    if (!response.token || !response.fullName || !response.email) {
      console.error('Resposta de autenticação inválida');
      return;
    }

    localStorage.setItem(this.TOKEN_KEY, response.token);

    const userData = {
      fullName: response.fullName,
      email: response.email
    };
    localStorage.setItem(this.USER_KEY, JSON.stringify(userData));
  }

  getUserFullName(): string | null {
    const userString = localStorage.getItem(this.USER_KEY);
    if (userString) {
      try {
        const userData = JSON.parse(userString);
        return userData.fullName; // Retorna apenas o nome completo
      } catch (e) {
        console.error('Erro ao parsear dados do usuário:', e);
        return null;
      }
    }
    return null;
  }

  getUserRole(): string | null {
    if (!this.userRole) {
      this.userRole = localStorage.getItem(this.ROLE_KEY);
    }
    return this.userRole;
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'Admin';
  }

  // Método que decodifica e salva o token
  private saveTokenAndRole(response: AuthResponseDto): void {
    if (!response.token || !response.fullName || !response.email) {
      console.error('Resposta de autenticação inválida');
      return;
    }

    // Salva o Token
    localStorage.setItem(this.TOKEN_KEY, response.token);

    // Salva os dados do Usuário (Nome/Email)
    const userData = {
      fullName: response.fullName,
      email: response.email
    };
    localStorage.setItem(this.USER_KEY, JSON.stringify(userData));

    // --- 6. Decodifica e Salva o Nível (Role) ---
    try {
      // O nome do claim de Role do .NET
      const roleClaimName = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

      const decodedToken: any = jwtDecode(response.token);

      // O role pode ser uma string única ou um array se o usuário tiver múltiplos
      const role = decodedToken[roleClaimName];

      if (role) {
        // Se for um array, pegamos o primeiro (Ex: Admin). Se for string, usamos ela.
        const roleToStore = Array.isArray(role) ? role[0] : role;
        localStorage.setItem(this.ROLE_KEY, roleToStore);
        this.userRole = roleToStore;
      }
    } catch (e) {
      console.error('Erro ao decodificar token:', e);
    }
  }

}
 
