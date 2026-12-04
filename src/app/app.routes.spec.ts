import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AuthUser } from './models/user';

const client: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };
const admin: AuthUser = { ...client, id: '1', role: 'admin' };

/** Parcours complets avec les vraies routes de l'application : 404, 401, 403 et accès admin */
describe('App routes', () => {
  let harness: RouterTestingHarness;

  const heading = () => harness.routeNativeElement?.querySelector('h1')?.textContent ?? '';

  const setup = async (user: AuthUser | null) => {
    localStorage.clear();
    if (user) {
      localStorage.setItem('fresh-market-user', JSON.stringify(user));
    }
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    harness = await RouterTestingHarness.create();
  };

  afterEach(() => {
    // Les pages admin chargent produits / catégories : on ignore ces requêtes
    TestBed.inject(HttpTestingController).match(() => true);
    localStorage.clear();
  });

  it('should show the 404 page for an unknown address, without changing it', async () => {
    await setup(null);
    await harness.navigateByUrl('/n-importe-quoi');
    expect(heading()).toContain('pas en rayon');
    expect(TestBed.inject(Router).url).toBe('/n-importe-quoi');
  });

  it('should send a visitor on an admin address to the 401 page', async () => {
    await setup(null);
    await harness.navigateByUrl('/admin/products');
    expect(heading()).toBe('Connexion requise');
    expect(TestBed.inject(Router).url).toBe('/unauthorized?returnUrl=%2Fadmin%2Fproducts');
  });

  it('should send a visitor on an unknown admin address to the 401 page, not the 404', async () => {
    await setup(null);
    await harness.navigateByUrl('/admin/n-importe-quoi');
    expect(heading()).toBe('Connexion requise');
  });

  it('should send a logged-in client on an admin address to the 403 page', async () => {
    await setup(client);
    await harness.navigateByUrl('/admin');
    expect(heading()).toBe('Accès réservé aux administrateurs');
    expect(TestBed.inject(Router).url).toBe('/forbidden?returnUrl=%2Fadmin');
  });

  it('should send a logged-in client on an unknown admin address to the 403 page, not the 404', async () => {
    await setup(client);
    await harness.navigateByUrl('/admin/n-importe-quoi');
    expect(heading()).toBe('Accès réservé aux administrateurs');
  });

  it('should let an admin open the admin area', async () => {
    await setup(admin);
    await harness.navigateByUrl('/admin');
    expect(TestBed.inject(Router).url).toBe('/admin/products');
    expect(heading()).toBe('Gestion du catalogue');
  });

  it('should show the 404 page to an admin on an unknown admin address', async () => {
    await setup(admin);
    await harness.navigateByUrl('/admin/n-importe-quoi');
    expect(heading()).toContain('pas en rayon');
  });
});
