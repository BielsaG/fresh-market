import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { catchError, concatMap, EMPTY, forkJoin, map, Observable, of, Subject, Subscription, tap } from 'rxjs';
import { Cart, CartItem } from '../models/cart-item';
import { Product } from '../models/product';
import { CartsService } from './carts';
import { ProductsService } from './products';

/** Panier d'un visiteur non connecté : gardé dans ce navigateur, repris par le compte à la connexion */
export const GUEST_CART_KEY = 'fresh-market-cart';

/** Panier du client connecté : son id dans db.json est connu après le premier enregistrement */
interface Session {
  userId: string;
  cartId?: string;
}

/**
 * État du panier affiché.
 * - Visiteur : panier enregistré dans le localStorage (ce navigateur seulement).
 * - Client connecté : panier enregistré sur le serveur → retrouvé sur tous ses appareils
 *   (après une déconnexion, une nouvelle connexion ou une actualisation).
 * C'est AuthService qui appelle switchUser() à la connexion, à la déconnexion et au démarrage.
 */
@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartsService = inject(CartsService);

  private productsService = inject(ProductsService);

  private readonly cartItems = signal<CartItem[]>([]);

  /** Lecture seule : on passe par les méthodes pour modifier le panier */
  readonly items = this.cartItems.asReadonly();

  /** Nombre total d'articles (somme des quantités) */
  readonly count = computed(() => this.cartItems().reduce((sum, item) => sum + item.quantity, 0));

  readonly total = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  /** true pendant le chargement du panier serveur, juste après la connexion */
  private readonly loading = signal(false);

  readonly isLoading = this.loading.asReadonly();

  /** null = visiteur */
  private session: Session | null = null;

  /** Chargement en cours (annulé si l'utilisateur change entre-temps) */
  private loadingSubscription?: Subscription;

  /** Sauvegardes serveur envoyées une par une, dans l'ordre des modifications */
  private readonly saves = new Subject<{ session: Session; items: CartItem[] }>();

  constructor() {
    const subscription = this.saves
      .pipe(
        // concatMap : une sauvegarde attend la fin de la précédente. Ainsi, quand la 2e part,
        // session.cartId est déjà connu grâce au POST de la 1re → PUT au lieu d'un 2e POST.
        concatMap(({ session, items }) =>
          this.cartsService.saveCart(this.toCart(session, items)).pipe(
            tap((saved) => (session.cartId = saved.id)),
            catchError(() => EMPTY), // serveur injoignable : le panier reste affiché, tant pis pour cette sauvegarde
          ),
        ),
      )
      .subscribe();

    inject(DestroyRef).onDestroy(() => {
      subscription.unsubscribe();
      this.loadingSubscription?.unsubscribe();
    });
  }

  /**
   * Change le panier affiché quand la session change.
   * - null (déconnexion) : panier visiteur, vide puisqu'il a été repris à la connexion.
   * - client : on charge son panier serveur et on y ajoute le panier visiteur.
   */
  switchUser(userId: string | null): void {
    this.loadingSubscription?.unsubscribe();

    if (!userId) {
      this.session = null;
      this.loading.set(false);
      this.cartItems.set(this.loadGuestCart());
      return;
    }

    const session: Session = { userId };
    this.session = session;
    this.loading.set(true);
    // En attendant le serveur, on garde le panier du visiteur affiché
    this.cartItems.set(this.loadGuestCart());

    this.loadingSubscription = this.loadServerCart(session).subscribe((savedItems) => {
      // Panier serveur + panier visiteur (avec ce qui a pu être ajouté pendant le chargement)
      const toAdd = this.cartItems();
      const items = toAdd.reduce((all, item) => this.addTo(all, item.product, item.quantity), savedItems);
      this.removeGuestCart();
      this.loading.set(false);
      this.cartItems.set(items);
      if (toAdd.length > 0) {
        this.save(items);
      }
    });
  }

  /** Ajoute un produit (ou augmente sa quantité), sans dépasser le stock */
  add(product: Product, quantity = 1): void {
    this.update(this.addTo(this.cartItems(), product, quantity));
  }

  /** Change la quantité d'un produit (entre 1 et le stock) */
  updateQuantity(productId: string, quantity: number): void {
    this.update(
      this.cartItems().map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(Math.max(quantity, 1), item.product.stock) }
          : item,
      ),
    );
  }

  remove(productId: string): void {
    this.update(this.cartItems().filter((item) => item.product.id !== productId));
  }

  clear(): void {
    this.update([]);
  }

  /** Quantité déjà dans le panier pour un produit */
  quantityOf(productId: string): number {
    return this.cartItems().find((item) => item.product.id === productId)?.quantity ?? 0;
  }

  /** Seul point de modification : met à jour l'affichage puis enregistre */
  private update(items: CartItem[]): void {
    this.cartItems.set(items);
    this.save(items);
  }

  private save(items: CartItem[]): void {
    if (this.loading()) {
      return; // la fusion à la fin du chargement enregistrera tout d'un coup
    }
    if (this.session) {
      this.saves.next({ session: this.session, items });
    } else {
      this.saveGuestCart(items);
    }
  }

  /**
   * Panier enregistré du client, reconstruit avec les produits actuels (prix et stock à jour).
   * Un produit supprimé du catalogue entre-temps est ignoré.
   */
  private loadServerCart(session: Session): Observable<CartItem[]> {
    return forkJoin({
      cart: this.cartsService.getCartByUser(session.userId),
      products: this.productsService.getProducts(),
    }).pipe(
      map(({ cart, products }) => {
        session.cartId = cart?.id;
        const byId = new Map(products.map((product) => [product.id, product]));
        return (cart?.items ?? []).reduce((items, { productId, quantity }) => {
          const product = byId.get(productId);
          return product ? this.addTo(items, product, quantity) : items;
        }, [] as CartItem[]);
      }),
      catchError(() => of([])), // serveur injoignable : on part d'un panier vide
    );
  }

  /** Forme enregistrée dans db.json : seulement l'id de chaque produit */
  private toCart(session: Session, items: CartItem[]): Cart {
    return {
      id: session.cartId,
      userId: session.userId,
      items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
    };
  }

  /** Logique d'ajout partagée par add() et la fusion des paniers */
  private addTo(items: CartItem[], product: Product, quantity: number): CartItem[] {
    if (product.stock <= 0 || quantity <= 0) {
      return items;
    }

    const existing = items.find((item) => item.product.id === product.id);

    if (!existing) {
      return [...items, { product, quantity: Math.min(quantity, product.stock) }];
    }

    return items.map((item) =>
      item === existing ? { product, quantity: Math.min(item.quantity + quantity, product.stock) } : item,
    );
  }

  // ---------- Panier visiteur (localStorage) ----------
  // localStorage peut être indisponible (navigation privée, tests…) : on ne plante pas

  private loadGuestCart(): CartItem[] {
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private saveGuestCart(items: CartItem[]): void {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    } catch {
      // Pas de sauvegarde possible : le panier reste en mémoire
    }
  }

  private removeGuestCart(): void {
    try {
      localStorage.removeItem(GUEST_CART_KEY);
    } catch {
      // Rien à faire
    }
  }
}
