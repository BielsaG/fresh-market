import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NotFound } from './not-found';

describe('NotFound', () => {
  let harness: RouterTestingHarness;

  const element = (selector: string): HTMLElement | null => harness.routeNativeElement!.querySelector(selector);

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: NotFound }])],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/produits-bio');
  });

  it('should show a 404 with the requested address', () => {
    expect(element('.eyebrow')?.textContent).toBe('Erreur 404');
    expect(element('h1')?.textContent).toContain('pas en rayon');
    expect(element('.error-path code')?.textContent).toBe('/produits-bio');
  });

  it('should offer to go back to the catalogue and to the cart', () => {
    const links = [...harness.routeNativeElement!.querySelectorAll('.error-actions a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/', '/cart']);
    expect(links[0].classList).toContain('btn-primary');
  });
});
