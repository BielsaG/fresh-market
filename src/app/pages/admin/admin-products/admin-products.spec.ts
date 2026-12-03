import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AdminProducts } from './admin-products';
import { Product } from '../../../models/product';
import { Category } from '../../../models/category';
import { ToastService } from '../../../services/toast';
import { polyfillDialog } from '../../../../testing/dialog-polyfill';

const makeProduct = (id: string, name: string, stock: number, categoryId = '1'): Product => ({
  id,
  name,
  description: '',
  image: '',
  categoryId,
  origin: 'France',
  price: 2,
  unit: 'kg',
  stock,
});

describe('AdminProducts', () => {
  let fixture: ComponentFixture<AdminProducts>;
  let component: AdminProducts;
  let httpMock: HttpTestingController;

  const categories: Category[] = [
    { id: '1', name: 'Fruits', slug: 'fruits', description: '', color: 'orange' },
    { id: '2', name: 'Légumes', slug: 'legumes', description: '', color: 'green' },
  ];
  const products = [
    makeProduct('1', 'Pomme', 50),
    makeProduct('2', 'Ananas', 5),
    makeProduct('3', 'Kiwi', 0),
    makeProduct('4', 'Carotte', 0, '2'),
  ];
  const names = () => rows().map((row) => row.querySelector('.product-name')?.textContent);

  const rows = (): HTMLTableRowElement[] => Array.from(fixture.nativeElement.querySelectorAll('tbody tr'));

  beforeEach(async () => {
    polyfillDialog();
    await TestBed.configureTestingModule({
      imports: [AdminProducts],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminProducts);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/products').flush(products);
    httpMock.expectOne('http://localhost:3000/categories').flush(categories);
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should list the products sorted by name', () => {
    expect(names()).toEqual(['Ananas', 'Carotte', 'Kiwi', 'Pomme']);
  });


  it('should flag low stock and out of stock products', () => {
    const [ananas, , kiwi] = rows();
    expect(ananas.querySelector('.stock-low')).not.toBeNull();
    expect(kiwi.querySelector('.stock-out')?.textContent).toContain('Rupture');
  });

  it('should filter the list with the search', async () => {
    component.searchTerm.set('pom');
    await fixture.whenStable();
    expect(rows().length).toBe(1);
  });

  it('should link each product to its edit page', () => {
    const editLink = rows()[0].querySelector('a.icon-btn');
    expect(editLink?.getAttribute('href')).toBe('/2/edit');
  });

  it('should ask for a confirmation before deleting', async () => {
    rows()[0].querySelector<HTMLButtonElement>('.icon-btn-danger')!.click();
    await fixture.whenStable();

    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('Supprimer « Ananas » ?');
    httpMock.expectNone('http://localhost:3000/products/2');
  });

  it('should delete the product once confirmed', async () => {
    const toast = TestBed.inject(ToastService);
    component.productToDelete.set(products[1]);
    component.deleteProduct();

    httpMock.expectOne({ method: 'DELETE', url: 'http://localhost:3000/products/2' }).flush(null);
    await fixture.whenStable();

    expect(rows().length).toBe(3);
    expect(component.productToDelete()).toBeNull();
    expect(toast.toasts()[0].message).toContain('Ananas');
  });

  it('should keep the product when cancelling', async () => {
    component.productToDelete.set(products[1]);
    component.closeDeleteDialog();
    await fixture.whenStable();
    expect(rows().length).toBe(4);
  });

  describe('filters (same sidebar as the catalogue)', () => {
    it('should display the catalogue filter sidebar with the categories', () => {
      const sidebar: HTMLElement = fixture.nativeElement.querySelector('app-filter-sidebar');
      expect(sidebar.querySelectorAll('input[type="checkbox"]').length).toBe(2);
      expect(sidebar.textContent).toContain('Prix');
      expect(sidebar.textContent).toContain('Disponibilité');
    });

    it('should filter by category once the filters are applied', async () => {
      const sidebar: HTMLElement = fixture.nativeElement.querySelector('app-filter-sidebar');
      sidebar.querySelector<HTMLInputElement>('#category-2')!.click();
      sidebar.querySelector<HTMLButtonElement>('.btn-primary')!.click();
      await fixture.whenStable();

      expect(component.selectedCategoryIds()).toEqual(['2']);
      expect(names()).toEqual(['Carotte']);
    });

    it('should filter by availability', async () => {
      component.selectedAvailability.set(false);
      await fixture.whenStable();
      expect(names()).toEqual(['Carotte', 'Kiwi']);
    });

    it('should filter by price (every test product costs 2 €)', async () => {
      component.priceRange.set({ min: 2, max: 2 });
      await fixture.whenStable();
      expect(names().length).toBe(4);

      component.priceRange.set({ min: 3, max: null });
      await fixture.whenStable();
      expect(component.visibleProducts()).toEqual([]);
    });

    it('should combine the filters and update the number of results', async () => {
      component.selectedCategoryIds.set(['1']);
      component.selectedAvailability.set(false);
      await fixture.whenStable();
      expect(names()).toEqual(['Kiwi']);
      expect(fixture.nativeElement.querySelector('.results-count').textContent).toContain('1 produit');
    });

    it('should display a message when nothing matches', async () => {
      component.selectedCategoryIds.set(['2']);
      component.selectedAvailability.set(true);
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('.empty-row').textContent).toContain('ces filtres');
    });
  });

  describe('sort by price', () => {
    const prices = [
      makeProduct('1', 'Pomme', 50),
      makeProduct('2', 'Ananas', 5),
      makeProduct('3', 'Kiwi', 0),
      makeProduct('4', 'Carotte', 0, '2'),
    ].map((product, i) => ({ ...product, price: [3, 1, 3, 2][i] }));

    beforeEach(async () => {
      component.products.set(prices);
      await fixture.whenStable();
    });

    it('should display the sort list', () => {
      expect(fixture.nativeElement.querySelector('app-sort-select')).not.toBeNull();
    });

    it('should sort by ascending price, by name for equal prices', async () => {
      component.sortOption.set('price-asc');
      await fixture.whenStable();
      expect(names()).toEqual(['Ananas', 'Carotte', 'Kiwi', 'Pomme']);
    });

    it('should sort by descending price when choosing it in the list', async () => {
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('app-sort-select select');
      select.value = 'price-desc';
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      expect(component.sortOption()).toBe('price-desc');
      expect(names()).toEqual(['Kiwi', 'Pomme', 'Carotte', 'Ananas']);
    });
  });

  describe('pagination (10 products per page)', () => {
    // 23 produits : 3 pages (10 + 10 + 3)
    const many = Array.from({ length: 23 }, (_, i) =>
      makeProduct(String(100 + i), `Produit ${String(i + 1).padStart(2, '0')}`, 20, i % 2 ? '2' : '1'),
    );

    beforeEach(async () => {
      component.products.set(many);
      await fixture.whenStable();
    });

    const pagination = () => fixture.nativeElement.querySelector('app-pagination');

    it('should show only one page of products', () => {
      expect(rows().length).toBe(10);
      expect(names()[0]).toBe('Produit 01');
      expect(fixture.nativeElement.querySelector('.results-count').textContent).toContain('23 produits');
    });

    it('should hide the pagination when everything fits on one page', async () => {
      component.products.set(products);
      await fixture.whenStable();
      expect(pagination()).toBeNull();
    });

    it('should go to another page', async () => {
      component.changePage(3);
      await fixture.whenStable();
      expect(names()).toEqual(['Produit 21', 'Produit 22', 'Produit 23']);
    });

    it('should go back to page 1 when a filter changes', async () => {
      component.changePage(2);
      component.searchTerm.set('Produit 1');
      await fixture.whenStable();
      expect(component.page()).toBe(1);
    });

    it('should go back to page 1 when the sort changes', async () => {
      component.changePage(3);
      component.sortOption.set('price-desc');
      await fixture.whenStable();
      expect(component.page()).toBe(1);
    });

    it('should stay on the current page after a deletion', async () => {
      component.changePage(2);
      component.productToDelete.set(many[12]);
      component.deleteProduct();
      httpMock.expectOne({ method: 'DELETE', url: `http://localhost:3000/products/${many[12].id}` }).flush(null);
      await fixture.whenStable();
      expect(component.page()).toBe(2);
    });

    it('should step back a page when the last page becomes empty', async () => {
      component.changePage(3);
      component.products.set(many.slice(0, 20));
      await fixture.whenStable();
      expect(component.page()).toBe(2);
      expect(rows().length).toBe(10);
    });
  });
});
