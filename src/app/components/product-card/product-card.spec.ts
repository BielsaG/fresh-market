import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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

  const category: Category = { id: '1', name: 'Fruits', slug: 'fruits', description: '' };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [provideRouter([])],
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
    expect(badge.classList).toContain('badge-fruits');
  });

  it('should add the product to the cart and confirm it', async () => {
    const cartService = TestBed.inject(CartService);
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-add');

    button.click();
    await fixture.whenStable();

    expect(cartService.quantityOf('1')).toBe(1);
    expect(button.textContent).toContain('Ajouté');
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
});
