import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronRight } from '@lucide/angular';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartService } from '../../services/cart';

@Component({
  imports: [CurrencyPipe, RouterLink, LucideCheck, LucideChevronRight],
  selector: 'app-product-card',
  styleUrls: [
    './product-card.css',
    '../../shared/styles/badges.css',
    '../../shared/styles/buttons.css',
    '../../shared/styles/stock.css',
  ],
  templateUrl: './product-card.html',
})
export class ProductCard {
  private cartService = inject(CartService);

  private feedbackTimer?: ReturnType<typeof setTimeout>;

  product = input.required<Product>();
  /** Peut être undefined le temps que les catégories arrivent du serveur */
  category = input<Category>();

  /** Passe à true quelques instants après un ajout, pour afficher « Ajouté » */
  justAdded = signal(false);

  /** Plus rien à ajouter : rupture, ou tout le stock est déjà dans le panier */
  canAdd = computed(
    () => this.cartService.quantityOf(this.product().id) < this.product().stock,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.feedbackTimer));
  }

  addToCart(): void {
    this.cartService.add(this.product());
    this.justAdded.set(true);
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.justAdded.set(false), 1500);
  }
}
