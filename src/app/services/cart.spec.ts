import { TestBed } from '@angular/core/testing';
import { CartService } from './cart';
import { Product } from '../models/product';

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
    TestBed.configureTestingModule({});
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

  it('should save the cart in localStorage', () => {
    service.add(makeProduct('1', 2), 2);
    TestBed.tick();
    const saved = JSON.parse(localStorage.getItem('fresh-market-cart') ?? '[]');
    expect(saved[0].quantity).toBe(2);
  });
});
