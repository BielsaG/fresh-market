import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ORDER_PROCESSING_DELAY, OrderService } from './order';
import { CartService } from './cart';
import { DELIVERY_FEE, Order, OrderData } from '../models/order';
import { Product } from '../models/product';
import { AuthUser } from '../models/user';

const camille: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };

const data: OrderData = {
  firstName: 'Camille',
  lastName: 'Martin',
  address: '12 rue du Marché',
  postalCode: '69002',
  city: 'Lyon',
  phone: '06 12 34 56 78',
  deliverySlot: 'morning',
  payment: 'card',
};

describe('OrderService', () => {
  /** Session ouverte (ou non) comme après une actualisation, puis services neufs */
  const setup = (user: AuthUser | null) => {
    localStorage.clear();
    sessionStorage.clear();
    if (user) {
      localStorage.setItem('fresh-market-user', JSON.stringify(user));
    }
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    return { service: TestBed.inject(OrderService), cart: TestBed.inject(CartService) };
  };

  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should have no order at first', () => {
    const { service } = setup(camille);
    expect(service.lastOrder()).toBeNull();
  });

  it('should place the order after a simulated delay, then empty the cart', () => {
    const { service, cart } = setup(camille);
    cart.add({ id: '1', name: 'Pomme', price: 2.5, stock: 10 } as Product, 4);

    let placed: Order | undefined;
    service.placeOrder(data).subscribe((order) => (placed = order));

    expect(placed).toBeUndefined(); // pas encore : la « requête » est en cours
    vi.advanceTimersByTime(ORDER_PROCESSING_DELAY);

    expect(placed?.number).toMatch(/^FM-\d{6}$/);
    expect(placed?.status).toBe('shipping');
    expect(placed?.subtotal).toBe(10);
    expect(placed?.deliveryFee).toBe(DELIVERY_FEE);
    expect(placed?.total).toBeCloseTo(10 + DELIVERY_FEE);
    expect(placed?.items[0].quantity).toBe(4);
    expect(service.lastOrder()).toEqual(placed);
    expect(cart.count()).toBe(0);
  });

  it('should keep the confirmation after a page refresh', () => {
    const { service, cart } = setup(camille);
    cart.add({ id: '1', price: 2, stock: 10 } as Product);
    service.placeOrder(data).subscribe();
    vi.advanceTimersByTime(ORDER_PROCESSING_DELAY);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    expect(TestBed.inject(OrderService).lastOrder()?.city).toBe('Lyon');
  });

  it('should not show the order to another user', () => {
    const { service, cart } = setup(camille);
    cart.add({ id: '1', price: 2, stock: 10 } as Product);
    service.placeOrder(data).subscribe();
    vi.advanceTimersByTime(ORDER_PROCESSING_DELAY);

    // Même onglet, autre compte
    localStorage.setItem('fresh-market-user', JSON.stringify({ ...camille, id: '3' }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    expect(TestBed.inject(OrderService).lastOrder()).toBeNull();
  });

  it('should refuse an order with an empty cart', () => {
    const { service } = setup(camille);
    let error: unknown;
    service.placeOrder(data).subscribe({ error: (e) => (error = e) });
    expect(error).toBeInstanceOf(Error);
  });
});
