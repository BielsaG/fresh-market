import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { Register } from './register';
import { CartService } from '../../services/cart';

/** Faux panier : on vérifie seulement que la session le prévient (sans appels HTTP) */
const cartStub = () => ({ provide: CartService, useValue: { switchUser: vi.fn() } });

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let component: Register;
  let httpMock: HttpTestingController;
  let router: Router;

  const validForm = {
    firstName: 'Léa',
    lastName: 'Petit',
    email: 'lea@mail.fr',
    password: 'Client123',
    confirmPassword: 'Client123',
  };

  const element = <T extends Element = HTMLElement>(selector: string): T =>
    fixture.nativeElement.querySelector(selector) as T;

  const submit = () => {
    element<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), cartStub()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should display the errors of every field when submitting an empty form', () => {
    submit();
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBe(5);
  });

  it('should require a strong password', () => {
    component.form.controls.password.setValue('motdepasse');
    component.form.controls.password.markAsTouched();
    fixture.detectChanges();
    expect(component.form.controls.password.hasError('strongPassword')).toBe(true);
  });

  it('should flag different passwords under the confirmation field', () => {
    component.form.setValue({ ...validForm, confirmPassword: 'Client124' });
    component.form.controls.confirmPassword.markAsTouched();
    fixture.detectChanges();

    const confirmError = fixture.nativeElement.querySelectorAll('app-field-error')[4];
    expect(confirmError.textContent).toContain('ne correspondent pas');
  });

  it('should create a client account without the confirmation field, then redirect', () => {
    component.form.setValue(validForm);
    submit();

    httpMock.expectOne('http://localhost:3000/users?email=lea@mail.fr').flush([]);
    const request = httpMock.expectOne('http://localhost:3000/users');
    expect(request.request.body).not.toHaveProperty('confirmPassword');
    expect(request.request.body.role).toBe('client');
    request.flush({ id: '4', ...request.request.body });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('should display a message when the email is already used', () => {
    component.form.setValue(validForm);
    submit();

    httpMock.expectOne('http://localhost:3000/users?email=lea@mail.fr').flush([{ id: '2' }]);
    fixture.detectChanges();

    expect(element('.form-alert').textContent).toContain('existe déjà');
    expect(element<HTMLButtonElement>('button[type="submit"]').disabled).toBe(false);
  });

  it('should link to the login page', () => {
    expect(element('a[href="/login"]')).not.toBeNull();
  });
});
