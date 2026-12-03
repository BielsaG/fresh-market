import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Cart } from './cart';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { Product } from '../../models/product';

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

describe('Cart', () => {
  let component: Cart;
  let fixture: ComponentFixture<Cart>;
  let cartService: CartService;
  /** La page ne lit que isLoggedIn dans AuthService : un faux suffit */
  const isLoggedIn = signal(false);

  const element = <T extends Element = HTMLElement>(selector: string): T =>
    fixture.nativeElement.querySelector(selector) as T;

  const all = <T extends Element = HTMLElement>(selector: string): T[] =>
    Array.from(fixture.nativeElement.querySelectorAll(selector));

  beforeEach(async () => {
    localStorage.clear();
    isLoggedIn.set(false);

    await TestBed.configureTestingModule({
      imports: [Cart],
      providers: [provideRouter([]), { provide: AuthService, useValue: { isLoggedIn } }],
    }).compileComponents();

    cartService = TestBed.inject(CartService);
    fixture = TestBed.createComponent(Cart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show an empty state when the cart is empty', () => {
    expect(element('.cart-empty')).not.toBeNull();
    expect(element('.cart-items')).toBeNull();
  });

  describe('with products', () => {
    beforeEach(async () => {
      cartService.add(makeProduct('1', 2.5), 2);
      cartService.add(makeProduct('2', 4, 3), 1);
      await fixture.whenStable();
    });

    it('should list every product of the cart', () => {
      expect(all('.item-name').map((name) => name.textContent?.trim())).toEqual([
        'Produit 1',
        'Produit 2',
      ]);
    });

    it('should display the number of items and the subtotal', () => {
      const values = all('.summary-row dd').map((value) => value.textContent?.replace(/\s/g, ' ').trim());
      expect(values[0]).toBe('3');
      expect(values[1]).toMatch(/9[.,]00/);
    });

    it('should invite a visitor to log in to find the cart on every device', () => {
      const hint = element('.summary-hint');
      expect(hint.textContent).toContain('retrouver votre panier');
      expect(hint.querySelector('a')!.getAttribute('href')).toBe('/login?returnUrl=%2Fcart');
    });

    it('should not show this hint to a logged-in client', async () => {
      isLoggedIn.set(true);
      await fixture.whenStable();
      expect(element('.summary-hint')).toBeNull();
    });

    it('should increase the quantity of a product', async () => {
      all<HTMLButtonElement>('.quantity-btn[aria-label="Augmenter la quantité"]')[0].click();
      await fixture.whenStable();
      expect(cartService.quantityOf('1')).toBe(3);
    });

    it('should disable "+" when the stock is reached', async () => {
      cartService.updateQuantity('2', 3);
      await fixture.whenStable();
      const plus = all<HTMLButtonElement>('.quantity-btn[aria-label="Augmenter la quantité"]')[1];
      expect(plus.disabled).toBe(true);
    });

    it('should remove a product', async () => {
      all<HTMLButtonElement>('.remove-btn')[0].click();
      await fixture.whenStable();
      expect(all('.cart-item').length).toBe(1);
    });

    it('should empty the cart', async () => {
      element<HTMLButtonElement>('.btn-clear').click();
      await fixture.whenStable();
      expect(element('.cart-empty')).not.toBeNull();
    });
  });
});
