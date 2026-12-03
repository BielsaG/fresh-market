import { Component, computed, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideChevronRight } from '@lucide/angular';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { QuantityInput } from '../quantity-input/quantity-input';

@Component({
  imports: [QuantityInput, CurrencyPipe, RouterLink, LucideChevronRight],
  selector: 'app-product-card',
  styleUrl: './product-card.css',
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

  setQuantity(quantity: number): void {
    this.cartService.updateQuantity(this.product().id, quantity);
  }

  /** Corbeille à 1 : le produit sort du panier, la carte réaffiche « Ajouter » */
  removeFromCart(): void {
    this.cartService.remove(this.product().id);
  }
}
