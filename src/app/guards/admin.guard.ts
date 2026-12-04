import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

/**
 * Réservé aux administrateurs. Même distinction que les codes HTTP :
 *  - visiteur (pas connecté)       → 401 Unauthorized : il doit d'abord se connecter
 *  - client (connecté, pas admin)  → 403 Forbidden : son rôle n'y donne pas accès
 *
 * canMatch (et pas canActivate) : le guard est vérifié dès que l'adresse commence
 * par /admin, avant même de savoir si la page existe.
 *  - /admin/n-importe-quoi sans être admin → 401 / 403 (on ne révèle pas ce qui existe)
 *  - admin sur une adresse admin inconnue → la route est acceptée, aucune page enfant
 *    ne correspond, le router passe à la route « ** » → 404
 *  - bonus : le code de l'espace admin (lazy loading) n'est jamais téléchargé par un non-admin
 */
export const adminGuard: CanMatchFn = (_route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAdmin()) {
    return true;
  }

  // segments = l'adresse demandée découpée : ['admin', 'products'] → « /admin/products »
  const returnUrl = '/' + segments.map((segment) => segment.path).join('/');
  const errorPage = auth.isLoggedIn() ? '/forbidden' : '/unauthorized';
  return router.createUrlTree([errorPage], { queryParams: { returnUrl } });
};
