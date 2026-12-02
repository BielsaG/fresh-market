import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Home } from './home';
import { Product } from '../../models/product';

const makeProducts = (count: number): Product[] =>
  Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `Produit ${index + 1}`,
    description: '',
    price: 1,
    unit: 'kg',
    categoryId: index % 2 === 0 ? 'fruits' : 'legumes',
    stock: 10,
    origin: 'France',
    image: '',
  }));

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('pagination', () => {
    beforeEach(() => {
      component.products.set(makeProducts(30));
    });

    it('should split products into pages of 12', () => {
      expect(component.totalPages()).toBe(3);
      expect(component.paginatedProducts().map((product) => product.id)).toEqual(
        makeProducts(12).map((product) => product.id),
      );
    });

    it('should show the remaining products on the last page', () => {
      component.currentPage.set(3);
      expect(component.paginatedProducts().map((product) => product.id)).toEqual(
        ['25', '26', '27', '28', '29', '30'],
      );
    });

    it('should go back to page 1 when filters change', () => {
      component.currentPage.set(2);
      component.selectedCategoryIds.set(['fruits']);
      expect(component.currentPage()).toBe(1);
      expect(component.totalPages()).toBe(2);
    });

    it('should change page and scroll to the top', () => {
      const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
      component.changePage(2);
      expect(component.currentPage()).toBe(2);
      expect(scrollSpy).toHaveBeenCalled();
      scrollSpy.mockRestore();
    });

    it('should hide the pagination when everything fits on one page', async () => {
      component.products.set(makeProducts(5));
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('app-pagination')).toBeNull();
    });

    it('should display the pagination when there are several pages', async () => {
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('app-pagination')).not.toBeNull();
    });
  });

  describe('price filter and sort', () => {
    beforeEach(() => {
      component.products.set(
        makeProducts(4).map((product, index) => ({ ...product, price: [3, 1, 4, 2][index] })),
      );
    });

    it('should keep only the products within the price range', () => {
      component.priceRange.set({ min: 2, max: 3 });
      expect(component.filteredProducts().map((product) => product.price)).toEqual([3, 2]);
    });

    it('should sort by ascending price', () => {
      component.sortOption.set('price-asc');
      expect(component.sortedProducts().map((product) => product.price)).toEqual([1, 2, 3, 4]);
    });

    it('should sort by descending price', () => {
      component.sortOption.set('price-desc');
      expect(component.sortedProducts().map((product) => product.price)).toEqual([4, 3, 2, 1]);
    });

    it('should keep the original order by default', () => {
      expect(component.sortedProducts().map((product) => product.price)).toEqual([3, 1, 4, 2]);
    });
  });
});
