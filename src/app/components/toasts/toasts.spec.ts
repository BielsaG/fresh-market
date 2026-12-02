import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Toasts } from './toasts';
import { ToastService } from '../../services/toast';

describe('Toasts', () => {
  let fixture: ComponentFixture<Toasts>;
  let service: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Toasts],
    }).compileComponents();

    service = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(Toasts);
    await fixture.whenStable();
  });

  it('should display each message with its type', async () => {
    service.success('Produit enregistré');
    service.error('Serveur injoignable');
    await fixture.whenStable();

    const toasts: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.toast'));
    expect(toasts.map((toast) => toast.textContent?.trim())).toEqual(['Produit enregistré', 'Serveur injoignable']);
    expect(toasts[1].classList).toContain('toast-error');
    expect(toasts[1].getAttribute('role')).toBe('alert');
  });

  it('should close a message', async () => {
    service.success('Produit enregistré');
    await fixture.whenStable();

    fixture.nativeElement.querySelector('.toast-close').click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.toast')).toBeNull();
  });
});
