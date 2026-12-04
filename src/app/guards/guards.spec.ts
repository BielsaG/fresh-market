import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  CanMatchFn,
  PartialMatchRouteSnapshot,
  provideRouter,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { adminGuard } from './admin.guard';
import { guestGuard } from './guest.guard';
import { AuthUser } from '../models/user';

const client: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };
const admin: AuthUser = { ...client, id: '1', role: 'admin' };

describe('Guards', () => {
  /** Simule une session déjà ouverte (comme après une actualisation) */
  const loginAs = (user: AuthUser | null) => {
    localStorage.clear();
    if (user) {
      localStorage.setItem('fresh-market-user', JSON.stringify(user));
    }
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  };

  const run = (guard: CanActivateFn, url = '/page') =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );

  /** canMatch reçoit l'adresse découpée en segments : '/admin/products' → ['admin', 'products'] */
  const match = (guard: CanMatchFn, url: string) =>
    TestBed.runInInjectionContext(() =>
      guard(
        {} as Route,
        url.split('/').filter(Boolean).map((path) => new UrlSegment(path, {})),
        {} as PartialMatchRouteSnapshot,
      ),
    );

  const serialize = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  afterEach(() => localStorage.clear());

  describe('adminGuard', () => {
    it('should let an admin through', () => {
      loginAs(admin);
      expect(match(adminGuard, '/admin')).toBe(true);
    });

    it('should send a visitor to the 401 page, keeping the requested address', () => {
      loginAs(null);
      expect(serialize(match(adminGuard, '/admin/products'))).toBe('/unauthorized?returnUrl=%2Fadmin%2Fproducts');
    });

    it('should send a logged-in client to the 403 page', () => {
      loginAs(client);
      expect(serialize(match(adminGuard, '/admin'))).toBe('/forbidden?returnUrl=%2Fadmin');
    });

    it('should also refuse an admin address that does not exist', () => {
      loginAs(null);
      expect(serialize(match(adminGuard, '/admin/n-importe-quoi'))).toBe(
        '/unauthorized?returnUrl=%2Fadmin%2Fn-importe-quoi',
      );
    });
  });

  describe('guestGuard', () => {
    it('should let a visitor through', () => {
      loginAs(null);
      expect(run(guestGuard)).toBe(true);
    });

    it('should send a logged-in user back to the catalogue', () => {
      loginAs(client);
      expect(serialize(run(guestGuard))).toBe('/');
    });
  });
});
