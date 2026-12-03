import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService, getAuthErrorMessage } from './auth';
import { User } from '../models/user';
import { CartService } from './cart';

const camille: User = {
  id: '2',
  firstName: 'Camille',
  lastName: 'Martin',
  email: 'camille.martin@mail.fr',
  password: 'Client123!',
  role: 'client',
};

const usersUrl = (email: string) => `http://localhost:3000/users?email=${email}`;

/** Faux panier : on vérifie seulement que la session le prévient (sans appels HTTP) */
const cartStub = () => ({ provide: CartService, useValue: { switchUser: vi.fn() } });

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;
  let cart: CartService;

  const setup = () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), cartStub()],
    });
    service = TestBed.inject(AuthService);
    cart = TestBed.inject(CartService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  };

  beforeEach(() => {
    localStorage.clear();
    setup();
  });

  afterEach(() => httpMock.verify());

  it('should start logged out, with the visitor cart', () => {
    expect(service.isLoggedIn()).toBe(false);
    expect(service.currentUser()).toBeNull();
    expect(cart.switchUser).toHaveBeenCalledWith(null);
  });

  it('should load the cart of the user at login and hide it at logout', () => {
    service.login(camille.email, camille.password).subscribe();
    httpMock.expectOne(usersUrl(camille.email)).flush([camille]);
    expect(cart.switchUser).toHaveBeenLastCalledWith('2');

    service.logout();
    expect(cart.switchUser).toHaveBeenLastCalledWith(null);
  });

  describe('login', () => {
    it('should log in with the right credentials, without keeping the password', () => {
      service.login(' Camille.Martin@mail.fr ', 'Client123!').subscribe();
      httpMock.expectOne(usersUrl('camille.martin@mail.fr')).flush([camille]);

      expect(service.isLoggedIn()).toBe(true);
      expect(service.isAdmin()).toBe(false);
      expect(service.currentUser()).not.toHaveProperty('password');
    });

    it('should save the session so it survives a page refresh', () => {
      service.login(camille.email, camille.password).subscribe();
      httpMock.expectOne(usersUrl(camille.email)).flush([camille]);

      const saved = JSON.parse(localStorage.getItem('fresh-market-user') ?? 'null');
      expect(saved.email).toBe(camille.email);
      expect(saved.password).toBeUndefined();

      // « Actualisation » : un nouveau service relit le localStorage
      TestBed.resetTestingModule();
      setup();
      expect(service.currentUser()?.firstName).toBe('Camille');
    });

    it('should reject a wrong password', () => {
      let error: unknown;
      service.login(camille.email, 'mauvais').subscribe({ error: (e) => (error = e) });
      httpMock.expectOne(usersUrl(camille.email)).flush([camille]);

      expect(getAuthErrorMessage(error)).toBe('Email ou mot de passe incorrect.');
      expect(service.isLoggedIn()).toBe(false);
    });

    it('should reject an unknown email', () => {
      let error: unknown;
      service.login('inconnu@mail.fr', 'Client123!').subscribe({ error: (e) => (error = e) });
      httpMock.expectOne(usersUrl('inconnu@mail.fr')).flush([]);

      expect(getAuthErrorMessage(error)).toBe('Email ou mot de passe incorrect.');
    });
  });

  it('should log out, forget the session and go back to the catalogue', () => {
    service.login(camille.email, camille.password).subscribe();
    httpMock.expectOne(usersUrl(camille.email)).flush([camille]);

    service.logout();

    expect(service.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('fresh-market-user')).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  describe('redirectAfterLogin', () => {
    const { password, ...client } = camille;

    it('should go back to the page requested before login', () => {
      service.redirectAfterLogin(client, '/cart');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/cart');
    });

    it('should send an admin to the admin area by default', () => {
      service.redirectAfterLogin({ ...client, role: 'admin' }, null);
      expect(router.navigateByUrl).toHaveBeenCalledWith('/admin');
    });

    it('should ignore an external return URL', () => {
      service.redirectAfterLogin(client, '//site-malveillant.com');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/');
    });
  });

  describe('getAuthErrorMessage', () => {
    it('should translate each error into a message', () => {
      expect(getAuthErrorMessage(new Error('invalid-credentials'))).toContain('incorrect');
      expect(getAuthErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('json-server');
    });
  });
});
