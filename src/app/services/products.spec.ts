import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductsService } from './products';
import { Product, ProductFilters } from '../models/product';

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch one product by its id', () => {
    const httpMock = TestBed.inject(HttpTestingController);
    service.getProductById('9').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/products/9');
    expect(req.request.method).toBe('GET');
    req.flush({});
    httpMock.verify();
  });

  describe('filterProducts', () => {
    const product = (id: string, name: string, price: number, stock: number, categoryId = '1') =>
      ({ id, name, price, stock, categoryId }) as Product;
    const products = [
      product('1', 'Pomme', 2, 50),
      product('2', 'Ananas', 4, 0),
      product('3', 'Carotte', 1, 20, '2'),
      product('4', 'Safran', 15, 3, '3'),
    ];
    const none: ProductFilters = { search: '', categoryIds: [], availability: null, price: { min: null, max: null } };
    const ids = (filters: Partial<ProductFilters>) =>
      service.filterProducts(products, { ...none, ...filters }).map((p) => p.id);

    it('should keep everything without filters', () => {
      expect(ids({})).toEqual(['1', '2', '3', '4']);
    });

    it('should search in the name, ignoring case and spaces', () => {
      expect(ids({ search: '  POM ' })).toEqual(['1']);
    });

    it('should keep the selected categories', () => {
      expect(ids({ categoryIds: ['2', '3'] })).toEqual(['3', '4']);
    });

    it('should filter by availability', () => {
      expect(ids({ availability: true })).toEqual(['1', '3', '4']);
      expect(ids({ availability: false })).toEqual(['2']);
    });

    it('should filter by price, bounds included', () => {
      expect(ids({ price: { min: 2, max: 4 } })).toEqual(['1', '2']);
      expect(ids({ price: { min: 10, max: null } })).toEqual(['4']);
    });
  });

  describe('sortProducts', () => {
    const products = [
      { id: 'a', price: 3 },
      { id: 'b', price: 1 },
      { id: 'c', price: 3 },
      { id: 'd', price: 2 },
    ] as Product[];
    const ids = (list: Product[]) => list.map((product) => product.id);

    it('should keep the original order by default', () => {
      expect(ids(service.sortProducts(products, ''))).toEqual(['a', 'b', 'c', 'd']);
    });

    it('should sort by ascending and descending price', () => {
      expect(ids(service.sortProducts(products, 'price-asc'))).toEqual(['b', 'd', 'a', 'c']);
      expect(ids(service.sortProducts(products, 'price-desc'))).toEqual(['a', 'c', 'd', 'b']);
    });

    it('should not modify the given list', () => {
      service.sortProducts(products, 'price-asc');
      expect(ids(products)).toEqual(['a', 'b', 'c', 'd']);
    });
  });
});
