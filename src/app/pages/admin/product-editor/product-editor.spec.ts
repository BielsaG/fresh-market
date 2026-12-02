import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProductEditor } from './product-editor';
import { ProductForm } from '../../../components/product-form/product-form';
import { Product } from '../../../models/product';
import { Category } from '../../../models/category';

describe('ProductEditor', () => {
  let harness: RouterTestingHarness;
  let httpMock: HttpTestingController;
  let router: Router;

  const categories: Category[] = [{ id: '1', name: 'Fruits', slug: 'fruits', description: '', color: 'orange' }];
  const product: Product = {
    id: '9',
    name: 'Pomme Golden',
    description: 'Pomme sucrée et croquante.',
    image: 'https://exemple.fr/pomme.png',
    categoryId: '1',
    origin: 'France',
    price: 2.9,
    unit: 'kg',
    stock: 120,
  };
  const { id, ...data } = product;

  const title = () => harness.routeNativeElement!.querySelector('h2')!.textContent!.replace(/\s+/g, ' ').trim();
  const form = () => harness.routeDebugElement!.query((el) => el.componentInstance instanceof ProductForm).componentInstance as ProductForm;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/products/new', component: ProductEditor },
          { path: 'admin/products/:id/edit', component: ProductEditor },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => httpMock.verify());

  describe('creation (/admin/products/new)', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/admin/products/new');
      httpMock.expectOne('http://localhost:3000/categories').flush(categories);
      harness.detectChanges();
    });

    it('should show an empty form', () => {
      expect(title()).toBe('Ajouter un produit');
      expect(form().product()).toBeNull();
    });

    it('should POST the new product and go back to the list', () => {
      const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      form().save.emit(data);

      const request = httpMock.expectOne({ method: 'POST', url: 'http://localhost:3000/products' });
      expect(request.request.body).toEqual(data);
      request.flush(product);

      expect(navigate).toHaveBeenCalledWith(['/admin/products']);
    });
  });

  describe('edition (/admin/products/9/edit)', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/admin/products/9/edit');
      httpMock.expectOne('http://localhost:3000/categories').flush(categories);
      httpMock.expectOne('http://localhost:3000/products/9').flush(product);
      harness.detectChanges();
    });

    it('should give the product to the SAME form component', () => {
      expect(title()).toBe('Modifier « Pomme Golden »');
      expect(form().product()).toEqual(product);
    });

    it('should PUT the modified product with its id', () => {
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
      form().save.emit({ ...data, price: 3.5 });

      const request = httpMock.expectOne({ method: 'PUT', url: 'http://localhost:3000/products/9' });
      expect(request.request.body).toEqual({ ...product, price: 3.5 });
      request.flush({ ...product, price: 3.5 });
    });
  });

  it('should show a message when the product does not exist', async () => {
    await harness.navigateByUrl('/admin/products/999/edit');
    httpMock.expectOne('http://localhost:3000/categories').flush(categories);
    httpMock.expectOne('http://localhost:3000/products/999').flush('', { status: 404, statusText: 'Not Found' });
    harness.detectChanges();

    expect(harness.routeNativeElement!.querySelector('.status-error')).not.toBeNull();
  });
});
