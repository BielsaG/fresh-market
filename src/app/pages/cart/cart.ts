import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideMinus, LucidePlus, LucideShoppingBasket, LucideTrash2 } from '@lucide/angular';
import { CartService } from '../../services/cart';
import { BackLink } from '../../components/back-link/back-link';

@Component({
  imports: [
    BackLink,
    CurrencyPipe,
    FormsModule,
    RouterLink,
    LucideMinus,
    LucidePlus,
    LucideShoppingBasket,
    LucideTrash2,
  ],
  selector: 'app-cart',
  styleUrls: [
    './cart.css',
    '../../shared/styles/buttons.css',
    '../../shared/styles/quantity.css',
  ],
  templateUrl: './cart.html',
})
export class Cart {
  private cartService = inject(CartService);

  items = this.cartService.items;

  count = this.cartService.count;

  total = this.cartService.total;

  updateQuantity(productId: string, quantity: number | null): void {
    this.cartService.updateQuantity(productId, quantity ?? 1);
  }

  remove(productId: string): void {
    this.cartService.remove(productId);
  }

  clear(): void {
    this.cartService.clear();
  }
}
