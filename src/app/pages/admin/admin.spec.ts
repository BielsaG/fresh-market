import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { Admin } from './admin';

describe('Admin', () => {
  let fixture: ComponentFixture<Admin>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Admin],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(Admin);
    await fixture.whenStable();
  });

  it('should have a page title', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Gestion du catalogue');
  });

  it('should offer a tab for products and one for categories', () => {
    const tabs: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.admin-tabs a'));
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(['Produits', 'Catégories']);
  });

  it('should offer a way back to the catalogue', () => {
    const backLink: HTMLAnchorElement = fixture.nativeElement.querySelector('.back-link');
    expect(backLink.textContent).toContain('Retour au catalogue');
    expect(backLink.getAttribute('href')).toBe('/');
  });
});
