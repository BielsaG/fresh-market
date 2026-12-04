import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideHouse, LucideShoppingBasket } from '@lucide/angular';
import { ErrorState } from '../../components/error-state/error-state';

/**
 * Page 404 : affichée par la route « ** » pour toute adresse inconnue.
 * L'URL reste celle tapée par le visiteur (pas de redirection) : il voit son erreur.
 */
@Component({
  imports: [ErrorState, RouterLink, LucideHouse, LucideShoppingBasket],
  selector: 'app-not-found',
  styleUrl: './not-found.css',
  templateUrl: './not-found.html',
})
export class NotFound {
  /** Adresse demandée, ex. « /produits-bio » */
  readonly path = inject(Router).url;
}
