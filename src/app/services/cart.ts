import { computed, effect, Injectable, signal } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

const STORAGE_KEY = 'fresh-market-cart';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly cartItems = signal<CartItem[]>(this.loadFromStorage());

  /** Lecture seule : on passe par les méthodes pour modifier le panier */
  readonly items = this.cartItems.asReadonly();

  /** Nombre total d'articles (somme des quantités) */
  readonly count = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly total = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  constructor() {
    // Sauvegarde automatique à chaque modification du panier
    effect(() => this.saveToStorage(this.cartItems()));
  }

  /** Ajoute un produit (ou augmente sa quantité), sans dépasser le stock */
  add(product: Product, quantity = 1): void {
    if (product.stock <= 0 || quantity <= 0) {
      return;
    }

    this.cartItems.update((items) => {
      const existing = items.find((item) => item.product.id === product.id);

      if (!existing) {
        return [...items, { product, quantity: Math.min(quantity, product.stock) }];
      }

      return items.map((item) =>
        item === existing
          ? { product, quantity: Math.min(item.quantity + quantity, product.stock) }
          : item,
      );
    });
  }

  /** Change la quantité d'un produit (entre 1 et le stock) */
  updateQuantity(productId: string, quantity: number): void {
    this.cartItems.update((items) =>
      items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(Math.max(quantity, 1), item.product.stock) }
          : item,
      ),
    );
  }

  remove(productId: string): void {
    this.cartItems.update((items) => items.filter((item) => item.product.id !== productId));
  }

  clear(): void {
    this.cartItems.set([]);
  }

  /** Quantité déjà dans le panier pour un produit */
  quantityOf(productId: string): number {
    return this.cartItems().find((item) => item.product.id === productId)?.quantity ?? 0;
  }

  // localStorage peut être indisponible (navigation privée, tests…) : on ne plante pas
  private loadFromStorage(): CartItem[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(items: CartItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Pas de sauvegarde possible : le panier reste en mémoire
    }
  }
}
