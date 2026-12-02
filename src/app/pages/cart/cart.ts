import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideMinus, LucidePlus, LucideShoppingBasket, LucideTrash2 } from '@lucide/angular';
import { CartService } from '../../services/cart';
import { BackLink } from '../../components/back-link/back-link';
import { OrderSummary } from '../../components/order-summary/order-summary';

@Component({
  imports: [
    BackLink,
    OrderSummary,
    CurrencyPipe,
    FormsModule,
    RouterLink,
    LucideArrowRight,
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
