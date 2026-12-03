import { computed, inject, Injectable, signal } from '@angular/core';
import { delay, Observable, of, tap, throwError } from 'rxjs';
import { getDeliveryFee, Order, OrderData } from '../models/order';
import { AuthService } from './auth';
import { CartService } from './cart';

const STORAGE_KEY = 'fresh-market-last-order';

/** Durée simulée de l'envoi de la commande au serveur */
export const ORDER_PROCESSING_DELAY = 1200;

/**
 * Passage de commande SIMULÉ : aucun appel serveur, aucun paiement.
 * placeOrder() renvoie quand même un Observable avec un délai, comme le ferait HttpClient :
 * le jour où une API existe, seul ce service change, pas les pages.
 */
@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private auth = inject(AuthService);

  private cart = inject(CartService);

  private readonly order = signal<Order | null>(this.loadFromStorage());

  /** Dernière commande, seulement si elle appartient à l'utilisateur connecté */
  readonly lastOrder = computed(() => {
    const order = this.order();
    return order && order.userId === this.auth.currentUser()?.id ? order : null;
  });

  placeOrder(data: OrderData): Observable<Order> {
    const user = this.auth.currentUser();
    const items = this.cart.items();
    if (!user || items.length === 0) {
      return throwError(() => new Error('Commande impossible : utilisateur non connecté ou panier vide.'));
    }

    const subtotal = this.cart.total();
    const deliveryFee = getDeliveryFee(subtotal);
    const order: Order = {
      ...data,
      number: this.generateNumber(),
      userId: user.id,
      createdAt: new Date().toISOString(),
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status: 'shipping',
    };

    return of(order).pipe(
      delay(ORDER_PROCESSING_DELAY),
      tap((placed) => {
        this.order.set(placed);
        this.saveToStorage(placed);
        this.cart.clear();
      }),
    );
  }

  /** FM- suivi de 6 chiffres */
  private generateNumber(): string {
    return `FM-${Math.floor(100000 + Math.random() * 900000)}`;
  }

  // sessionStorage : la confirmation survit à une actualisation, mais pas à la fermeture de l'onglet
  private loadFromStorage(): Order | null {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Order) : null;
    } catch {
      return null;
    }
  }

  private saveToStorage(order: Order): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    } catch {
      // Pas de sauvegarde possible : la confirmation reste en mémoire
    }
  }
}
