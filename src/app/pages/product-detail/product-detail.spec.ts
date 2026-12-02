import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProductDetail } from './product-detail';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartService } from '../../services/cart';

describe('ProductDetail', () => {
  let harness: RouterTestingHarness;
  let httpMock: HttpTestingController;

  const product: Product = {
    id: '9',
    name: 'Pomme Golden',
    description: 'Pomme sucrée et croquante.',
    price: 2.9,
    unit: 'kg',
    categoryId: '1',
    stock: 120,
    origin: 'France',
    image: 'pomme.png',
  };

  const category: Category = {
    id: '1',
    name: 'Fruits',
    slug: 'fruits',
    description: '',
    color: 'orange',
  };

  /** Ouvre /products/:id comme le ferait le navigateur */
  async function openProduct(id: string) {
    await harness.navigateByUrl(`/products/${id}`, ProductDetail);
  }

  function element<T extends Element = HTMLElement>(selector: string): T {
    return harness.routeNativeElement!.querySelector(selector) as T;
  }

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'products/:id', component: ProductDetail }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    httpMock.verify(); // aucune requête HTTP inattendue
  });

  it('should load the product whose id is in the URL', async () => {
    await openProduct('9');
    httpMock.expectOne('http://localhost:3000/products/9').flush(product);
    httpMock.expectOne('http://localhost:3000/categories/1').flush(category);
    harness.detectChanges();

    expect(element('h1').textContent).toContain('Pomme Golden');
    expect(element('.description').textContent).toContain('Pomme sucrée et croquante.');
    expect(element<HTMLImageElement>('.product-media img').getAttribute('src')).toBe('pomme.png');
  });

  it('should colour the badge with the category', async () => {
    await openProduct('9');
    httpMock.expectOne('http://localhost:3000/products/9').flush(product);
    httpMock.expectOne('http://localhost:3000/categories/1').flush(category);
    harness.detectChanges();

    const badge = element('.badge');
    expect(badge.textContent?.trim()).toBe('Fruits');
    expect(badge.classList).toContain('badge-orange');
  });

  it('should disable the purchase when the product is out of stock', async () => {
    await openProduct('9');
    httpMock.expectOne('http://localhost:3000/products/9').flush({ ...product, stock: 0 });
    httpMock.expectOne('http://localhost:3000/categories/1').flush(category);
    harness.detectChanges();

    expect(element('.stock-out')).not.toBeNull();
    expect(element<HTMLButtonElement>('.btn-add').disabled).toBe(true);
  });

  it('should show a message when the product does not exist', async () => {
    await openProduct('999');
    httpMock
      .expectOne('http://localhost:3000/products/999')
      .flush('Not found', { status: 404, statusText: 'Not Found' });
    harness.detectChanges();

    expect(element('.status').textContent).toContain("n'existe pas");
    expect(element('h1')).toBeNull();
  });

  it('should have a link back to the catalogue', async () => {
    await openProduct('9');
    httpMock.expectOne('http://localhost:3000/products/9').flush(product);
    httpMock.expectOne('http://localhost:3000/categories/1').flush(category);

    expect(element('.back-link').getAttribute('href')).toBe('/');
  });

  describe('add to cart', () => {
    async function openLoadedProduct(stock = 120) {
      await openProduct('9');
      httpMock.expectOne('http://localhost:3000/products/9').flush({ ...product, stock });
      httpMock.expectOne('http://localhost:3000/categories/1').flush(category);
      harness.detectChanges();
    }

    const plus = () => element<HTMLButtonElement>('[aria-label="Augmenter la quantité"]');
    const minus = () => element<HTMLButtonElement>('[aria-label="Diminuer la quantité"]');

    it('should add the chosen quantity to the cart', async () => {
      await openLoadedProduct();
      plus().click();
      plus().click();
      harness.detectChanges();
      element<HTMLButtonElement>('.btn-add').click();
      harness.detectChanges();

      expect(TestBed.inject(CartService).quantityOf('9')).toBe(3);
      expect(element('.added-message').textContent).toContain('Ajouté au panier');
    });

    it('should not go below 1', async () => {
      await openLoadedProduct();
      expect(minus().disabled).toBe(true);
    });

    it('should not go above the stock', async () => {
      await openLoadedProduct(2);
      plus().click();
      harness.detectChanges();
      expect(plus().disabled).toBe(true);
    });

    it('should warn when the whole stock is already in the cart', async () => {
      TestBed.inject(CartService).add({ ...product, stock: 2 }, 2);
      await openLoadedProduct(2);

      expect(element<HTMLButtonElement>('.btn-add').disabled).toBe(true);
      expect(element('.stock-limit')).not.toBeNull();
    });
  });
});
