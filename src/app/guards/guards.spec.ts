import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, CanActivateFn, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';
import { guestGuard } from './guest.guard';
import { cartNotEmptyGuard } from './cart-not-empty.guard';
import { CartService } from '../services/cart';
import { Product } from '../models/product';
import { AuthUser } from '../models/user';

const client: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };
const admin: AuthUser = { ...client, id: '1', role: 'admin' };

describe('Guards', () => {
  /** Simule une session déjà ouverte (comme après une actualisation) */
  const loginAs = (user: AuthUser | null) => {
    localStorage.clear();
    if (user) {
      localStorage.setItem('fresh-market-user', JSON.stringify(user));
    }
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  };

  const run = (guard: CanActivateFn, url = '/page') =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );

  const serialize = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  afterEach(() => localStorage.clear());

  describe('authGuard', () => {
    it('should let a logged-in user through', () => {
      loginAs(client);
      expect(run(authGuard)).toBe(true);
    });

    it('should send a visitor to the login page, remembering the requested page', () => {
      loginAs(null);
      expect(serialize(run(authGuard, '/cart'))).toBe('/login?returnUrl=%2Fcart');
    });
  });

  describe('adminGuard', () => {
    it('should let an admin through', () => {
      loginAs(admin);
      expect(run(adminGuard)).toBe(true);
    });

    it('should send a client back to the catalogue', () => {
      loginAs(client);
      expect(serialize(run(adminGuard))).toBe('/');
    });

    it('should send a visitor to the login page', () => {
      loginAs(null);
      expect(serialize(run(adminGuard, '/admin'))).toBe('/login?returnUrl=%2Fadmin');
    });
  });

  describe('guestGuard', () => {
    it('should let a visitor through', () => {
      loginAs(null);
      expect(run(guestGuard)).toBe(true);
    });

    it('should send a logged-in user back to the catalogue', () => {
      loginAs(client);
      expect(serialize(run(guestGuard))).toBe('/');
    });
  });

  describe('cartNotEmptyGuard', () => {
    it('should send the user back to the cart when it is empty', () => {
      loginAs(client);
      expect(serialize(run(cartNotEmptyGuard, '/checkout'))).toBe('/cart');
    });

    it('should open the checkout when the cart has products', () => {
      loginAs(client);
      TestBed.inject(CartService).add({ id: '1', price: 2, stock: 5 } as Product);
      expect(run(cartNotEmptyGuard, '/checkout')).toBe(true);
    });
  });
});
