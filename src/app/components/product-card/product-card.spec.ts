import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductCard } from './product-card';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartService } from '../../services/cart';

describe('ProductCard', () => {
  let component: ProductCard;
  let fixture: ComponentFixture<ProductCard>;

  const product: Product = {
    id: '1',
    name: 'Pomme Golden',
    description: '',
    price: 2.9,
    unit: 'kg',
    categoryId: '1',
    stock: 120,
    origin: 'France',
    image: '',
  };

  const category: Category = { id: '1', name: 'Fruits', slug: 'fruits', description: '', color: 'orange' };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('product', product);
    fixture.componentRef.setInput('category', category);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the category name in the badge', () => {
    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge.textContent?.trim()).toBe('Fruits');
  });

  it('should apply the category class to the badge', () => {
    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge.classList).toContain('badge-orange');
  });

  describe('cart controls', () => {
    const query = <T extends Element>(selector: string) =>
      fixture.nativeElement.querySelector(selector) as T | null;
    const buttons = () =>
      Array.from(fixture.nativeElement.querySelectorAll('.quantity-btn')) as HTMLButtonElement[];

    it('should show « Ajouter » when the product is not in the cart', () => {
      expect(query('.btn-add')!.textContent).toContain('Ajouter');
      expect(query('.quantity')).toBeNull();
    });

    it('should replace « Ajouter » with a − n + selector after adding', async () => {
      query<HTMLButtonElement>('.btn-add')!.click();
      await fixture.whenStable();

      expect(TestBed.inject(CartService).quantityOf('1')).toBe(1);
      expect(query('.btn-add')).toBeNull();
      expect(query('.quantity-value')!.textContent?.trim()).toBe('1');
    });

    it('should show the selector for a product already in the cart', async () => {
      TestBed.inject(CartService).add(product, 3);
      await fixture.whenStable();
      expect(query('.quantity-value')!.textContent?.trim()).toBe('3');
    });

    it('should increase and decrease the quantity', async () => {
      const cartService = TestBed.inject(CartService);
      cartService.add(product, 2);
      await fixture.whenStable();

      buttons()[1].click(); // +
      await fixture.whenStable();
      expect(cartService.quantityOf('1')).toBe(3);

      buttons()[0].click(); // −
      await fixture.whenStable();
      expect(cartService.quantityOf('1')).toBe(2);
      expect(query('.quantity-value')!.textContent?.trim()).toBe('2');
    });

    it('should remove the product with « − » at 1 and show « Ajouter » again', async () => {
      const cartService = TestBed.inject(CartService);
      cartService.add(product);
      await fixture.whenStable();

      expect(buttons()[0].getAttribute('aria-label')).toBe('Retirer Pomme Golden du panier');
      buttons()[0].click();
      await fixture.whenStable();

      expect(cartService.quantityOf('1')).toBe(0);
      expect(cartService.items().length).toBe(0);
      expect(query('.btn-add')).not.toBeNull();
    });

    it('should disable « + » when the whole stock is in the cart', async () => {
      fixture.componentRef.setInput('product', { ...product, stock: 2 });
      TestBed.inject(CartService).add({ ...product, stock: 2 }, 2);
      await fixture.whenStable();
      expect(buttons()[1].disabled).toBe(true);
    });
  });

  it('should disable the button when the product is out of stock', async () => {
    fixture.componentRef.setInput('product', { ...product, stock: 0 });
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-add');
    expect(button.disabled).toBe(true);
  });

  it('should not display an empty badge while the category is loading', async () => {
    fixture.componentRef.setInput('category', undefined);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.badge')).toBeNull();
  });

  it('should not offer the cart to an admin', async () => {
    localStorage.setItem(
      'fresh-market-user',
      JSON.stringify({ id: '1', firstName: 'Admin', lastName: 'FM', email: 'a@fm.fr', role: 'admin' }),
    );
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', product);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.btn-add')).toBeNull();
  });
});
