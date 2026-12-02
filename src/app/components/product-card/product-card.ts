import { Component, computed, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideChevronRight, LucideMinus, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';

@Component({
  imports: [CurrencyPipe, RouterLink, LucideChevronRight, LucideMinus, LucidePlus, LucideTrash2],
  selector: 'app-product-card',
  styleUrls: [
    './product-card.css',
    '../../shared/styles/badges.css',
    '../../shared/styles/buttons.css',
    '../../shared/styles/quantity.css',
    '../../shared/styles/stock.css',
  ],
  templateUrl: './product-card.html',
})
export class ProductCard {
  private cartService = inject(CartService);

  /** L'admin gère le catalogue : il n'a pas de panier */
  isAdmin = inject(AuthService).isAdmin;

  product = input.required<Product>();
  /** Peut être undefined le temps que les catégories arrivent du serveur */
  category = input<Category>();

  /** Quantité de ce produit déjà dans le panier (0 → bouton « Ajouter », sinon − n +) */
  quantity = computed(() => this.cartService.quantityOf(this.product().id));

  /** Plus rien à ajouter : rupture, ou tout le stock est déjà dans le panier */
  canAdd = computed(() => this.quantity() < this.product().stock);

  addToCart(): void {
    this.cartService.add(this.product());
  }

  /** À 1, le « − » retire le produit : la carte réaffiche alors « Ajouter » */
  decrease(): void {
    const quantity = this.quantity();
    if (quantity <= 1) {
      this.cartService.remove(this.product().id);
    } else {
      this.cartService.updateQuantity(this.product().id, quantity - 1);
    }
  }
}
