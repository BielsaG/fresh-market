import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';
import { AuthService } from './auth';

const STORAGE_PREFIX = 'fresh-market-cart';

/** Panier d'un visiteur non connecté : il est repris par le compte au moment de la connexion */
export const GUEST_CART_KEY = `${STORAGE_PREFIX}-guest`;

/** Un panier par utilisateur : fresh-market-cart-<id> */
export function userCartKey(userId: string): string {
  return `${STORAGE_PREFIX}-${userId}`;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private auth = inject(AuthService);

  /** Clé du panier à afficher : celle de l'utilisateur connecté, sinon celle du visiteur */
  private readonly storageKey = computed(() => {
    const user = this.auth.currentUser();
    return user ? userCartKey(user.id) : GUEST_CART_KEY;
  });

  /**
   * linkedSignal : un signal modifiable (add, remove…) qui se RECALCULE quand sa source change.
   * Connexion, déconnexion ou changement de compte → on charge le panier de la nouvelle clé.
   * Ni AuthService ni les composants n'ont à prévenir le panier : il suit la session tout seul.
   */
  private readonly cartItems = linkedSignal<string, CartItem[]>({
    source: this.storageKey,
    computation: (key, previous) => {
      const saved = this.loadFromStorage(key);
      // Visiteur → connecté : on ajoute ce qu'il avait mis dans le panier avant de se connecter
      const isLogin = previous?.source === GUEST_CART_KEY && key !== GUEST_CART_KEY;
      return isLogin ? this.mergeGuestCart(key, saved) : saved;
    },
  });

  /** Lecture seule : on passe par les méthodes pour modifier le panier */
  readonly items = this.cartItems.asReadonly();

  /** Nombre total d'articles (somme des quantités) */
  readonly count = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly total = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  /** Ajoute un produit (ou augmente sa quantité), sans dépasser le stock */
  add(product: Product, quantity = 1): void {
    this.update((items) => this.addTo(items, product, quantity));
  }

  /** Change la quantité d'un produit (entre 1 et le stock) */
  updateQuantity(productId: string, quantity: number): void {
    this.update((items) =>
      items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(Math.max(quantity, 1), item.product.stock) }
          : item,
      ),
    );
  }

  remove(productId: string): void {
    this.update((items) => items.filter((item) => item.product.id !== productId));
  }

  clear(): void {
    this.update(() => []);
  }

  /** Quantité déjà dans le panier pour un produit */
  quantityOf(productId: string): number {
    return this.cartItems().find((item) => item.product.id === productId)?.quantity ?? 0;
  }

  /**
   * Seul point de modification du panier : met à jour le signal ET enregistre tout de suite.
   * (Un effect() enregistrerait plus tard : si l'utilisateur se déconnecte entre-temps,
   * la clé aurait déjà changé et le dernier ajout serait perdu.)
   */
  private update(change: (items: CartItem[]) => CartItem[]): void {
    const items = change(this.cartItems());
    this.cartItems.set(items);
    this.saveToStorage(this.storageKey(), items);
  }

  /** Logique d'ajout partagée par add() et la fusion du panier visiteur */
  private addTo(items: CartItem[], product: Product, quantity: number): CartItem[] {
    if (product.stock <= 0 || quantity <= 0) {
      return items;
    }

    const existing = items.find((item) => item.product.id === product.id);

    if (!existing) {
      return [...items, { product, quantity: Math.min(quantity, product.stock) }];
    }

    return items.map((item) =>
      item === existing
        ? { product, quantity: Math.min(item.quantity + quantity, product.stock) }
        : item,
    );
  }

  /**
   * Ajoute le panier visiteur au panier du compte et enregistre le résultat,
   * puis efface le panier visiteur (il n'appartient plus à personne).
   */
  private mergeGuestCart(userKey: string, userItems: CartItem[]): CartItem[] {
    const guestItems = this.loadFromStorage(GUEST_CART_KEY);
    if (guestItems.length === 0) {
      return userItems;
    }
    const merged = guestItems.reduce((items, item) => this.addTo(items, item.product, item.quantity), userItems);
    this.saveToStorage(userKey, merged);
    this.removeFromStorage(GUEST_CART_KEY);
    return merged;
  }

  // localStorage peut être indisponible (navigation privée, tests…) : on ne plante pas
  private loadFromStorage(key: string): CartItem[] {
    try {
      const saved = localStorage.getItem(key);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(key: string, items: CartItem[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      // Pas de sauvegarde possible : le panier reste en mémoire
    }
  }

  private removeFromStorage(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Rien à faire
    }
  }
}
