import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorState } from './error-state';

/** Hôte de test : vérifie la projection de l'illustration et des boutons */
@Component({
  imports: [ErrorState],
  template: `
    <app-error-state code="404" title="Page introuvable" message="Mauvaise adresse" path="/oups">
      <img error-illustration class="projected-illustration" alt="" />
      <a class="projected-action">Retour</a>
    </app-error-state>
  `,
})
class Host {}

describe('ErrorState', () => {
  let fixture: ComponentFixture<Host>;

  const element = (selector: string): HTMLElement | null => fixture.nativeElement.querySelector(selector);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
    }).compileComponents();

    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  it('should display the code, the title, the message and the requested address', () => {
    expect(element('.eyebrow')?.textContent).toBe('Erreur 404');
    expect(element('h1')?.textContent).toBe('Page introuvable');
    expect(element('.error-message')?.textContent).toBe('Mauvaise adresse');
    expect(element('.error-path code')?.textContent).toBe('/oups');
  });

  it('should put the illustration in place of the middle digit', () => {
    const code = element('.error-code')!;
    expect(code.textContent?.replace(/\s/g, '')).toBe('44');
    expect(code.querySelector('.error-illustration .projected-illustration')).not.toBeNull();
    expect(code.getAttribute('aria-hidden')).toBe('true');
  });

  it('should project the actions below the text', () => {
    expect(element('.error-actions .projected-action')).not.toBeNull();
  });

  it('should hide the message and the address when there are none', async () => {
    const state = TestBed.createComponent(ErrorState);
    state.componentRef.setInput('code', '401');
    state.componentRef.setInput('title', 'Connexion requise');
    await state.whenStable();

    const root: HTMLElement = state.nativeElement;
    expect(root.querySelector('.error-message')).toBeNull();
    expect(root.querySelector('.error-path')).toBeNull();
    expect(root.querySelector('.error-code')?.textContent?.replace(/\s/g, '')).toBe('41');
  });
});
