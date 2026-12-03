import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header';
import { CartService } from '../../services/cart';
import { Product } from '../../models/product';
import { AuthUser } from '../../models/user';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link the logo to the catalogue', () => {
    const logo: HTMLAnchorElement = fixture.nativeElement.querySelector('.logo');
    expect(logo.getAttribute('href')).toBe('/');
    expect(logo.textContent).toContain('FreshMarket');
  });

  it('should link the cart icon to the cart page', () => {
    const cart: HTMLAnchorElement = fixture.nativeElement.querySelector('.cart-btn');
    expect(cart.getAttribute('href')).toBe('/cart');
  });

  it('should not use a h1 (reserved for the page title)', () => {
    expect(fixture.nativeElement.querySelector('h1')).toBeNull();
  });

  it('should hide the cart counter when the cart is empty', () => {
    expect(fixture.nativeElement.querySelector('.cart-count')).toBeNull();
  });

  it('should show the number of items in the cart', async () => {
    const product = { id: '1', price: 2, stock: 10 } as Product;
    TestBed.inject(CartService).add(product, 3);
    await fixture.whenStable();

    const counter: HTMLElement = fixture.nativeElement.querySelector('.cart-count');
    expect(counter.textContent?.trim()).toBe('3');
    expect(fixture.nativeElement.querySelector('.cart-btn').getAttribute('aria-label')).toBe(
      'Mon panier, 3 articles',
    );
  });

  describe('navigation according to the session', () => {
    const client: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };

    /** Recrée le header avec une session déjà ouverte (comme après une actualisation) */
    const renderAs = async (user: AuthUser) => {
      localStorage.setItem('fresh-market-user', JSON.stringify(user));
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [Header],
        providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
      }).compileComponents();
      fixture = TestBed.createComponent(Header);
      await fixture.whenStable();
    };

    const text = () => fixture.nativeElement.textContent as string;

    it('should offer the login and the sign-up to a visitor', () => {
      expect(fixture.nativeElement.querySelector('a[href="/login"]')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('a[href="/register"]')).not.toBeNull();
      expect(text()).not.toContain('Déconnexion');
    });

    it('should greet a client and offer to log out', async () => {
      await renderAs(client);
      expect(fixture.nativeElement.querySelector('.user-name').textContent).toContain('Camille');
      expect(text()).toContain('Déconnexion');
      expect(fixture.nativeElement.querySelector('a[href="/login"]')).toBeNull();
      expect(fixture.nativeElement.querySelector('a[href="/register"]')).toBeNull();
      expect(fixture.nativeElement.querySelector('a[href="/admin"]')).toBeNull();
      expect(fixture.nativeElement.querySelector('.cart-btn')).not.toBeNull();
    });

    it('should show the admin link and the cart to an admin', async () => {
      await renderAs({ ...client, role: 'admin' });
      expect(fixture.nativeElement.querySelector('a[href="/admin"]')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.role-badge')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.cart-btn')).not.toBeNull();
    });

    it('should log out and go back to the catalogue', async () => {
      await renderAs(client);
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      (Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[])
        .find((button) => button.textContent?.includes('Déconnexion'))!
        .click();
      await fixture.whenStable();

      expect(localStorage.getItem('fresh-market-user')).toBeNull();
      expect(navigate).toHaveBeenCalledWith('/');
      expect(fixture.nativeElement.querySelector('a[href="/login"]')).not.toBeNull();
    });
  });
});
