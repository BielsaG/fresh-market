import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BackLink } from './back-link';

describe('BackLink', () => {
  let fixture: ComponentFixture<BackLink>;

  const link = (): HTMLAnchorElement => fixture.nativeElement.querySelector('a');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackLink],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(BackLink);
    fixture.componentRef.setInput('label', 'Retour au catalogue');
    await fixture.whenStable();
  });

  it('should display the label', () => {
    expect(link().textContent?.trim()).toBe('Retour au catalogue');
  });

  it('should go back to the catalogue by default', () => {
    expect(link().getAttribute('href')).toBe('/');
  });

  it('should accept another destination', async () => {
    fixture.componentRef.setInput('link', '/admin');
    await fixture.whenStable();
    expect(link().getAttribute('href')).toBe('/admin');
  });
});
