import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService, GUEST_CART_KEY } from './cart';
import { Product } from '../models/product';
import { Cart } from '../models/cart-item';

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
      providers: [provideHttpClient(), provideHttpClientTesting()],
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

  describe('saved cart of a client, on the server (bonus 2)', () => {
    const api = 'http://localhost:3000';
    const pomme = makeProduct('1', 2, 10);
    const kiwi = makeProduct('2', 3, 5);
    let httpMock: HttpTestingController;

    beforeEach(() => (httpMock = TestBed.inject(HttpTestingController)));

    afterEach(() => httpMock.verify());

    /** Connexion : le service demande le panier enregistré et la liste des produits */
    const login = (saved: Cart | null, products: Product[] = [pomme, kiwi]) => {
      service.switchUser('2');
      httpMock.expectOne(`${api}/carts?userId=2`).flush(saved ? [saved] : []);
      httpMock.expectOne(`${api}/products`).flush(products);
    };

    const ids = () => service.items().map((item) => `${item.product.id}×${item.quantity}`);

    it('should load the saved cart of the client, with up-to-date products', () => {
      login({ id: 'c1', userId: '2', items: [{ productId: '1', quantity: 3 }] }, [{ ...pomme, price: 2.5 }]);
      expect(ids()).toEqual(['1×3']);
      expect(service.total()).toBe(7.5); // prix actuel du catalogue
    });

    it('should ignore a product removed from the catalogue', () => {
      login({ id: 'c1', userId: '2', items: [{ productId: '99', quantity: 1 }, { productId: '2', quantity: 1 }] });
      expect(ids()).toEqual(['2×1']);
    });

    it('should create the cart with a POST, then update it with PUT', () => {
      login(null);

      service.add(pomme, 2);
      const post = httpMock.expectOne({ method: 'POST', url: `${api}/carts` });
      expect(post.request.body).toEqual({ id: undefined, userId: '2', items: [{ productId: '1', quantity: 2 }] });
      post.flush({ ...post.request.body, id: 'new-id' });

      service.add(kiwi);
      const put = httpMock.expectOne({ method: 'PUT', url: `${api}/carts/new-id` });
      expect(put.request.body.items).toEqual([
        { productId: '1', quantity: 2 },
        { productId: '2', quantity: 1 },
      ]);
      put.flush(put.request.body);
    });

    it('should send the saves one after the other (no duplicate POST)', () => {
      login(null);
      service.add(pomme);
      service.add(kiwi); // attend la réponse du POST avant de partir

      const post = httpMock.expectOne({ method: 'POST', url: `${api}/carts` });
      httpMock.expectNone({ method: 'PUT' });
      post.flush({ ...post.request.body, id: 'new-id' });

      httpMock.expectOne({ method: 'PUT', url: `${api}/carts/new-id` }).flush({});
    });

    it('should hide the cart after logout, without deleting it on the server', () => {
      login({ id: 'c1', userId: '2', items: [{ productId: '1', quantity: 3 }] });

      service.switchUser(null);
      expect(service.items()).toEqual([]);
      httpMock.expectNone({ method: 'PUT' }); // rien n'est effacé côté serveur
    });

    it('should add the visitor cart to the account at login, then forget it', () => {
      service.add(kiwi, 2); // visiteur
      expect(localStorage.getItem(GUEST_CART_KEY)).not.toBeNull();

      login({ id: 'c1', userId: '2', items: [{ productId: '1', quantity: 1 }] });

      expect(ids()).toEqual(['1×1', '2×2']);
      expect(localStorage.getItem(GUEST_CART_KEY)).toBeNull();
      httpMock.expectOne({ method: 'PUT', url: `${api}/carts/c1` }).flush({});
    });

    it('should keep the visitor cart displayed while the saved cart is loading', () => {
      service.add(kiwi, 2); // visiteur
      service.switchUser('2');

      expect(service.isLoading()).toBe(true);
      expect(ids()).toEqual(['2×2']); // pas de panier vide pendant le chargement

      service.add(pomme); // ajouté pendant le chargement : pas de POST en double
      httpMock.expectNone({ method: 'POST' });

      httpMock.expectOne(`${api}/carts?userId=2`).flush([]);
      httpMock.expectOne(`${api}/products`).flush([pomme, kiwi]);

      expect(service.isLoading()).toBe(false);
      expect(ids()).toEqual(['2×2', '1×1']);
      httpMock.expectOne({ method: 'POST', url: `${api}/carts` }).flush({ id: 'new-id' });
    });

    it('should empty the saved cart once cleared', () => {
      login({ id: 'c1', userId: '2', items: [{ productId: '1', quantity: 1 }] });
      service.clear();
      const put = httpMock.expectOne({ method: 'PUT', url: `${api}/carts/c1` });
      expect(put.request.body.items).toEqual([]);
      put.flush(put.request.body);
    });

    it('should start from an empty cart if the server does not answer', () => {
      service.switchUser('2');
      httpMock.expectOne(`${api}/carts?userId=2`).error(new ProgressEvent('error'));
      // forkJoin a déjà annulé la requête /products : rien d'autre à attendre
      httpMock.match(`${api}/products`);
      expect(service.items()).toEqual([]);
    });
  });
});
