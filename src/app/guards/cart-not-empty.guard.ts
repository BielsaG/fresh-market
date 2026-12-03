import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartService } from '../services/cart';

/** Page de commande : inutile avec un panier vide → retour au panier */
export const cartNotEmptyGuard: CanActivateFn = () => {
  const cart = inject(CartService);
  const router = inject(Router);

  return cart.count() > 0 ? true : router.createUrlTree(['/cart']);
};
