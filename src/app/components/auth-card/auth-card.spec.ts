import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthCard } from './auth-card';

describe('AuthCard', () => {
  let fixture: ComponentFixture<AuthCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthCard],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthCard);
    fixture.componentRef.setInput('title', 'Connexion');
    await fixture.whenStable();
  });

  it('should display the title as the page h1', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Connexion');
  });

  it('should only display the subtitle when provided', async () => {
    expect(fixture.nativeElement.querySelector('.auth-subtitle')).toBeNull();

    fixture.componentRef.setInput('subtitle', 'Bon retour !');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.auth-subtitle').textContent.trim()).toBe('Bon retour !');
  });
});
