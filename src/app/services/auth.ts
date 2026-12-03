import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { AuthUser, User } from '../models/user';
import { UsersService } from './users';
import { CartService } from './cart';

const STORAGE_KEY = 'fresh-market-user';

/** Message à afficher dans le formulaire : serveur injoignable ou identifiants faux */
export function getAuthErrorMessage(error: unknown): string {
  return error instanceof HttpErrorResponse
    ? 'Le serveur ne répond pas. Vérifiez que json-server est lancé.'
    : 'Email ou mot de passe incorrect.';
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private usersService = inject(UsersService);

  private router = inject(Router);

  private cart = inject(CartService);

  // Relu au démarrage : l'utilisateur reste connecté après une actualisation
  private readonly user = signal<AuthUser | null>(this.loadFromStorage());

  readonly currentUser = this.user.asReadonly();

  readonly isLoggedIn = computed(() => this.user() !== null);

  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  constructor() {
    // Session restaurée après une actualisation : on recharge son panier
    this.cart.switchUser(this.user()?.id ?? null);
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.usersService.getUsersByEmail(this.normalizeEmail(email)).pipe(
      map(([user]) => {
        if (!user || user.password !== password) {
          throw new Error('invalid-credentials');
        }
        return this.startSession(user);
      }),
    );
  }

  /**
   * Après connexion : retour à la page demandée avant la redirection du guard,
   * sinon espace admin pour un administrateur, catalogue pour un client.
   */
  redirectAfterLogin(user: AuthUser, returnUrl: string | null): void {
    // N'accepte que les chemins internes ("/cart"), jamais "//site-externe.com"
    const isSafe = !!returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//');
    const fallback = user.role === 'admin' ? '/admin' : '/';
    this.router.navigateByUrl(isSafe ? returnUrl : fallback);
  }

  /** Ferme la session : le panier du client reste enregistré sur le serveur pour sa prochaine connexion */
  logout(): void {
    this.user.set(null);
    this.saveToStorage(null);
    this.cart.switchUser(null);
    this.router.navigateByUrl('/');
  }

  private startSession({ password, ...user }: User): AuthUser {
    this.user.set(user);
    this.saveToStorage(user);
    this.cart.switchUser(user.id);
    return user;
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  // localStorage peut être indisponible (navigation privée, tests…) : on ne plante pas
  private loadFromStorage(): AuthUser | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  private saveToStorage(user: AuthUser | null): void {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Pas de persistance possible : la session reste en mémoire
    }
  }
}
