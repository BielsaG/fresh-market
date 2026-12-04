import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Unauthorized } from './unauthorized';

describe('Unauthorized', () => {
  let harness: RouterTestingHarness;

  const element = (selector: string): HTMLElement | null => harness.routeNativeElement!.querySelector(selector);

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'unauthorized', component: Unauthorized }])],
    });
    harness = await RouterTestingHarness.create();
    // Comme le fait l'adminGuard pour un visiteur
    await harness.navigateByUrl('/unauthorized?returnUrl=%2Fadmin%2Fproducts');
  });

  it('should show a 401 with the refused address', () => {
    expect(element('.eyebrow')?.textContent).toBe('Erreur 401');
    expect(element('h1')?.textContent).toBe('Connexion requise');
    expect(element('.error-path code')?.textContent).toBe('/admin/products');
  });

  it('should offer to log in, then come back to the refused address', () => {
    const links = [...harness.routeNativeElement!.querySelectorAll('.error-actions a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/login?returnUrl=%2Fadmin%2Fproducts', '/']);
    expect(links[0].classList).toContain('btn-primary');
  });
});
