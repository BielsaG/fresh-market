import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { Login } from './login';
import { CartService } from '../../services/cart';

/** Faux panier : on vérifie seulement que la session le prévient (sans appels HTTP) */
const cartStub = () => ({ provide: CartService, useValue: { switchUser: vi.fn() } });

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let httpMock: HttpTestingController;
  let router: Router;

  const element = <T extends Element = HTMLElement>(selector: string): T =>
    fixture.nativeElement.querySelector(selector) as T;

  const submit = () => {
    element<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), cartStub()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should display the errors of every field when submitting an empty form', () => {
    submit();
    const errors = Array.from(fixture.nativeElement.querySelectorAll('.field-error'));
    expect(errors.length).toBe(2);
    httpMock.expectNone('http://localhost:3000/users?email=');
  });

  it('should validate the email format', () => {
    component.form.controls.email.setValue('pas-un-email');
    component.form.controls.email.markAsTouched();
    fixture.detectChanges();
    expect(element('.field-error').textContent).toContain("n'est pas valide");
  });

  it('should log in and redirect on success', () => {
    component.form.setValue({ email: 'camille@mail.fr', password: 'Client123!' });
    submit();

    httpMock.expectOne('http://localhost:3000/users?email=camille@mail.fr').flush([
      { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'camille@mail.fr', password: 'Client123!', role: 'client' },
    ]);

    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('should display a message when the credentials are wrong', () => {
    component.form.setValue({ email: 'camille@mail.fr', password: 'mauvais' });
    submit();

    httpMock.expectOne('http://localhost:3000/users?email=camille@mail.fr').flush([]);
    fixture.detectChanges();

    expect(element('.form-alert').textContent).toContain('Email ou mot de passe incorrect');
    expect(element<HTMLButtonElement>('button[type="submit"]').disabled).toBe(false);
  });

  it('should link to the sign-up page', () => {
    expect(element('a[href="/register"]')).not.toBeNull();
  });
});
