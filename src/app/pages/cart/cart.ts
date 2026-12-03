import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideShoppingBasket, LucideTrash2 } from '@lucide/angular';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { BackLink } from '../../components/back-link/back-link';
import { QuantityInput } from '../../components/quantity-input/quantity-input';

@Component({
  imports: [
    BackLink,
    QuantityInput,
    CurrencyPipe,
    RouterLink,
    LucideShoppingBasket,
    LucideTrash2,
  ],
  selector: 'app-cart',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cart {
  private cartService = inject(CartService);

  items = this.cartService.items;

  count = this.cartService.count;

  total = this.cartService.total;

  /** Panier serveur en cours de chargement (juste après la connexion ou une actualisation) */
  isLoading = this.cartService.isLoading;

  /** Un visiteur peut remplir son panier : on l'invite à se connecter pour le retrouver partout */
  isLoggedIn = inject(AuthService).isLoggedIn;

  updateQuantity(productId: string, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  remove(productId: string): void {
    this.cartService.remove(productId);
  }

  clear(): void {
    this.cartService.clear();
  }
}
