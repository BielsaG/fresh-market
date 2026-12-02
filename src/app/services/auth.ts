import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { map, Observable, switchMap } from 'rxjs';
import { AuthUser, User } from '../models/user';
import { UsersService } from './users';
import { CartService } from './cart';

const STORAGE_KEY = 'fresh-market-user';

export type AuthErrorCode = 'invalid-credentials' | 'email-taken';

/** Erreur « métier » : permet au formulaire de distinguer un mauvais mot de passe d'un serveur éteint */
export class AuthError extends Error {
  constructor(public readonly code: AuthErrorCode) {
    super(code);
  }
}

/** Message à afficher dans le formulaire selon l'erreur reçue */
export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof AuthError) {
    return error.code === 'invalid-credentials'
      ? 'Email ou mot de passe incorrect.'
      : 'Un compte existe déjà avec cette adresse email.';
  }
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'Le serveur ne répond pas. Vérifiez que json-server est lancé.';
  }
  return 'Une erreur est survenue, veuillez réessayer.';
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private usersService = inject(UsersService);

  private router = inject(Router);

  private cartService = inject(CartService);

  // Relu au démarrage : l'utilisateur reste connecté après une actualisation
  private readonly user = signal<AuthUser | null>(this.loadFromStorage());

  readonly currentUser = this.user.asReadonly();

  readonly isLoggedIn = computed(() => this.user() !== null);

  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  login(email: string, password: string): Observable<AuthUser> {
    return this.usersService.getUsersByEmail(this.normalizeEmail(email)).pipe(
      map(([user]) => {
        if (!user || user.password !== password) {
          throw new AuthError('invalid-credentials');
        }
        return this.startSession(user);
      }),
    );
  }

  /** Crée un compte client puis connecte directement l'utilisateur */
  register(data: RegisterData): Observable<AuthUser> {
    const email = this.normalizeEmail(data.email);

    return this.usersService.getUsersByEmail(email).pipe(
      switchMap((users) => {
        if (users.length > 0) {
          throw new AuthError('email-taken');
        }
        return this.usersService.createUser({ ...data, email, role: 'client' });
      }),
      map((user) => this.startSession(user)),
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

  /** Ferme la session et vide le panier : le prochain utilisateur sur ce navigateur ne récupère pas celui-ci */
  logout(): void {
    this.user.set(null);
    this.saveToStorage(null);
    this.cartService.clear();
    this.router.navigateByUrl('/');
  }

  private startSession({ password, ...user }: User): AuthUser {
    this.user.set(user);
    this.saveToStorage(user);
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
