import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the brand name', () => {
    const logo: HTMLElement = fixture.nativeElement.querySelector('.logo');
    expect(logo.textContent).toContain('FreshMarket');
  });

  it('should link to the catalogue and the cart', () => {
    const links: HTMLAnchorElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.footer-col a[href^="/"]'),
    );
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/', '/cart']);
  });
});
