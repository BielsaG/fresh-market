import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Forbidden } from './forbidden';

describe('Forbidden', () => {
  let harness: RouterTestingHarness;

  const element = (selector: string): HTMLElement | null => harness.routeNativeElement!.querySelector(selector);

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'forbidden', component: Forbidden }])],
    });
    harness = await RouterTestingHarness.create();
    // Comme le fait l'adminGuard pour un client connecté
    await harness.navigateByUrl('/forbidden?returnUrl=%2Fadmin');
  });

  it('should show a 403 with the refused address', () => {
    expect(element('.eyebrow')?.textContent).toBe('Erreur 403');
    expect(element('h1')?.textContent).toBe('Accès réservé aux administrateurs');
    expect(element('.error-path code')?.textContent).toBe('/admin');
  });

  it('should only offer to go back to the catalogue (logging in again would not help)', () => {
    const links = [...harness.routeNativeElement!.querySelectorAll('.error-actions a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/']);
  });
});
