import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Cart } from '../models/cart-item';
import { environment } from '../../environments/environment';

/**
 * Accès HTTP aux paniers enregistrés (même rôle que ProductsService ou UsersService).
 * L'état du panier affiché, lui, est géré par CartService.
 */
@Injectable({
  providedIn: 'root',
})
export class CartsService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/carts`;

  /** Panier enregistré d'un client, ou null s'il n'en a pas encore */
  getCartByUser(userId: string): Observable<Cart | null> {
    return this.http
      .get<Cart[]>(this.apiUrl, { params: { userId } })
      .pipe(map(([cart]) => cart ?? null));
  }

  /** Premier enregistrement : POST (json-server génère l'id) ; ensuite : PUT sur cet id */
  saveCart(cart: Cart): Observable<Cart> {
    return cart.id
      ? this.http.put<Cart>(`${this.apiUrl}/${cart.id}`, cart)
      : this.http.post<Cart>(this.apiUrl, cart);
  }
}
