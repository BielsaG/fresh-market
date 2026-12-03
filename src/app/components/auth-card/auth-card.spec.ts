import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthCard } from './auth-card';

/** Hôte de test : vérifie la projection du formulaire et du lien du bas */
@Component({
  imports: [AuthCard],
  template: `
    <app-auth-card title="Connexion" subtitle="Bienvenue">
      <form class="projected-form"></form>
      <p auth-footer>Pas encore de compte ?</p>
    </app-auth-card>
  `,
})
class Host {}

describe('AuthCard', () => {
  let fixture: ComponentFixture<Host>;

  const element = (selector: string): HTMLElement | null => fixture.nativeElement.querySelector(selector);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
    }).compileComponents();

    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  it('should display the title and the subtitle', () => {
    expect(element('h1')?.textContent).toBe('Connexion');
    expect(element('.auth-subtitle')?.textContent).toBe('Bienvenue');
  });

  it('should project the form in the card and the link in the footer', () => {
    expect(element('.auth-card .projected-form')).not.toBeNull();
    expect(element('.auth-footer')?.textContent).toContain('Pas encore de compte ?');
  });

  it('should hide the subtitle when there is none', async () => {
    const card = TestBed.createComponent(AuthCard);
    card.componentRef.setInput('title', 'Inscription');
    await card.whenStable();
    expect(card.nativeElement.querySelector('.auth-subtitle')).toBeNull();
  });
});
