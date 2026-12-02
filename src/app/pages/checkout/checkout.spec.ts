import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { Checkout } from './checkout';
import { CartService } from '../../services/cart';
import { OrderService } from '../../services/order';
import { Order } from '../../models/order';
import { Product } from '../../models/product';
import { AuthUser } from '../../models/user';

const camille: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };

describe('Checkout', () => {
  let fixture: ComponentFixture<Checkout>;
  let component: Checkout;
  let orderService: OrderService;
  let router: Router;

  const query = <T extends Element>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
  const submit = async () => {
    query<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const fillValidForm = () =>
    component.form.patchValue({
      address: '12 rue du Marché',
      postalCode: '69002',
      city: 'Lyon',
      phone: '06 12 34 56 78',
    });

  beforeEach(async () => {
    localStorage.clear();
    localStorage.setItem('fresh-market-user', JSON.stringify(camille));
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    TestBed.inject(CartService).add({ id: '1', name: 'Pomme', price: 2.5, stock: 10, image: '' } as Product, 2);
    orderService = TestBed.inject(OrderService);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(Checkout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

  it('should pre-fill the name with the logged in account', () => {
    expect(component.form.controls.firstName.value).toBe('Camille');
    expect(component.form.controls.lastName.value).toBe('Martin');
  });

  it('should list the ordered products in the summary', () => {
    expect(query('.summary-items').textContent).toContain('Pomme');
    expect(query('.summary-items').textContent).toContain('× 2');
  });

  it('should not ask for any bank card data', () => {
    expect(fixture.nativeElement.querySelectorAll('input[autocomplete^="cc-"]').length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('aucune donnée bancaire');
  });

  it('should not place the order while the form is invalid', async () => {
    const placeOrder = vi.spyOn(orderService, 'placeOrder');
    await submit();
    expect(placeOrder).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBeGreaterThan(0);
  });

  it('should check the postal code and the phone number', async () => {
    component.form.patchValue({ postalCode: '6900', phone: '12345' });
    await submit();
    expect(fixture.nativeElement.textContent).toContain('Le code postal doit contenir 5 chiffres.');
    expect(fixture.nativeElement.textContent).toContain('Numéro attendu');

    component.form.patchValue({ postalCode: '69002', phone: '06.12.34.56.78' });
    expect(component.form.controls.postalCode.valid).toBe(true);
    expect(component.form.controls.phone.valid).toBe(true);
  });

  it('should place the order and open the confirmation page', async () => {
    const placeOrder = vi.spyOn(orderService, 'placeOrder').mockReturnValue(of({} as Order));
    fillValidForm();
    await submit();

    expect(placeOrder).toHaveBeenCalledWith(
      expect.objectContaining({ city: 'Lyon', postalCode: '69002', deliverySlot: 'morning', payment: 'card' }),
    );
    expect(router.navigateByUrl).toHaveBeenCalledWith('/order-confirmation');
  });

  it('should show a message if the order fails', async () => {
    vi.spyOn(orderService, 'placeOrder').mockReturnValue(throwError(() => new Error('KO')));
    fillValidForm();
    await submit();

    expect(query('.form-alert').textContent).toContain("n'a pas pu être passée");
    expect(component.submitting()).toBe(false);
  });
});
