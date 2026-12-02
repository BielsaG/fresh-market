import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService, GUEST_CART_KEY, userCartKey } from './cart';
import { AuthService } from './auth';
import { Product } from '../models/product';
import { User } from '../models/user';

const makeProduct = (id: string, price: number, stock = 10): Product => ({
  id,
  name: `Produit ${id}`,
  description: '',
  price,
  unit: 'kg',
  categoryId: '1',
  stock,
  origin: 'France',
  image: '',
});

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CartService);
  });

  it('should start empty', () => {
    expect(service.items()).toEqual([]);
    expect(service.count()).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('should add a product', () => {
    service.add(makeProduct('1', 2.5), 2);
    expect(service.count()).toBe(2);
    expect(service.total()).toBe(5);
  });

  it('should increase the quantity when adding the same product again', () => {
    const product = makeProduct('1', 2);
    service.add(product);
    service.add(product, 3);
    expect(service.items().length).toBe(1);
    expect(service.quantityOf('1')).toBe(4);
  });

  it('should never go above the stock', () => {
    const product = makeProduct('1', 2, 3);
    service.add(product, 2);
    service.add(product, 5);
    expect(service.quantityOf('1')).toBe(3);
  });

  it('should ignore out of stock products', () => {
    service.add(makeProduct('1', 2, 0));
    expect(service.items()).toEqual([]);
  });

  it('should keep the quantity between 1 and the stock', () => {
    service.add(makeProduct('1', 2, 5));
    service.updateQuantity('1', 0);
    expect(service.quantityOf('1')).toBe(1);
    service.updateQuantity('1', 99);
    expect(service.quantityOf('1')).toBe(5);
  });

  it('should remove a product and clear the cart', () => {
    service.add(makeProduct('1', 2));
    service.add(makeProduct('2', 3));
    service.remove('1');
    expect(service.items().map((item) => item.product.id)).toEqual(['2']);
    service.clear();
    expect(service.items()).toEqual([]);
  });

  it('should save the cart of a visitor under the guest key', () => {
    service.add(makeProduct('1', 2), 2);
    TestBed.tick();
    const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]');
    expect(saved[0].quantity).toBe(2);
  });

  describe('one cart per user (bonus 2)', () => {
    const user = (id: string, firstName: string): User => ({
      id,
      firstName,
      lastName: 'Test',
      email: `${firstName.toLowerCase()}@mail.fr`,
      password: 'Client123!',
      role: 'client',
    });
    const camille = user('2', 'Camille');
    const lucas = user('3', 'Lucas');

    let auth: AuthService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
      auth = TestBed.inject(AuthService);
      httpMock = TestBed.inject(HttpTestingController);
      vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    });

    afterEach(() => httpMock.verify());

    /** Connexion comme dans l'appli : AuthService interroge json-server */
    const loginAs = (account: User) => {
      auth.login(account.email, account.password).subscribe();
      httpMock.expectOne(`http://localhost:3000/users?email=${account.email}`).flush([account]);
      TestBed.tick();
    };

    const ids = () => service.items().map((item) => item.product.id);

    it('should save the cart under the key of the logged in user', () => {
      loginAs(camille);
      service.add(makeProduct('1', 2), 2);
      TestBed.tick();
      expect(JSON.parse(localStorage.getItem(userCartKey('2')) ?? '[]')[0].quantity).toBe(2);
    });

    it('should show an empty cart after logout and give it back at the next login', () => {
      loginAs(camille);
      service.add(makeProduct('1', 2), 3);
      TestBed.tick();

      auth.logout();
      TestBed.tick();
      expect(service.items()).toEqual([]);

      loginAs(camille);
      expect(service.quantityOf('1')).toBe(3);
    });

    it('should keep each user\'s cart separate', () => {
      loginAs(camille);
      service.add(makeProduct('1', 2));
      auth.logout();
      TestBed.tick();

      loginAs(lucas);
      expect(service.items()).toEqual([]);
      service.add(makeProduct('2', 4));
      auth.logout();
      TestBed.tick();

      loginAs(camille);
      expect(ids()).toEqual(['1']);
    });

    it('should restore the cart after a page refresh', () => {
      loginAs(camille);
      service.add(makeProduct('1', 2), 2);
      TestBed.tick();

      // Actualisation : nouveaux services, session et panier relus dans le localStorage
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
      });
      expect(TestBed.inject(CartService).quantityOf('1')).toBe(2);
    });

    it('should add the visitor cart to the account when logging in', () => {
      localStorage.setItem(
        userCartKey('2'),
        JSON.stringify([{ product: makeProduct('1', 2, 5), quantity: 4 }]),
      );
      service.add(makeProduct('1', 2, 5), 3); // visiteur : 3 de plus, mais le stock est de 5
      service.add(makeProduct('2', 4));
      TestBed.tick();

      loginAs(camille);

      expect(ids()).toEqual(['1', '2']);
      expect(service.quantityOf('1')).toBe(5);
      expect(localStorage.getItem(GUEST_CART_KEY)).toBeNull();
      // Déjà enregistré sous la clé du compte (survit à une actualisation)
      expect(JSON.parse(localStorage.getItem(userCartKey('2')) ?? '[]').length).toBe(2);

      // Le panier visiteur a été repris : il ne réapparaît pas après la déconnexion
      auth.logout();
      TestBed.tick();
      expect(service.items()).toEqual([]);
    });
  });
});
