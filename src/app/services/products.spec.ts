import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductsService } from './products';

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
});
