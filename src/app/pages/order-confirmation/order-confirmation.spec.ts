import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ORDER_STEP_DELAY, OrderConfirmation } from './order-confirmation';
import { Order } from '../../models/order';
import { Product } from '../../models/product';
import { AuthUser } from '../../models/user';

const camille: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };

const order = (createdAt = new Date().toISOString()): Order => ({
  number: 'FM-123456',
  userId: '2',
  createdAt,
  firstName: 'Camille',
  lastName: 'Martin',
  address: '12 rue du Marché',
  postalCode: '69002',
  city: 'Lyon',
  phone: '06 12 34 56 78',
  deliverySlot: 'evening',
  payment: 'cash',
  items: [{ product: { id: '1', name: 'Pomme', price: 2.5 } as Product, quantity: 2 }],
  subtotal: 5,
  deliveryFee: 4.9,
  total: 9.9,
  status: 'shipping',
});

describe('OrderConfirmation', () => {
  let fixture: ComponentFixture<OrderConfirmation>;

  /** Ouvre la page avec (ou sans) une commande enregistrée, comme après le passage de commande */
  const render = async (saved: Order | null) => {
    localStorage.setItem('fresh-market-user', JSON.stringify(camille));
    if (saved) {
      sessionStorage.setItem('fresh-market-last-order', JSON.stringify(saved));
    }
    await TestBed.configureTestingModule({
      imports: [OrderConfirmation],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(OrderConfirmation);
    fixture.detectChanges();
  };

  const text = () => fixture.nativeElement.textContent as string;
  const currentStep = () => fixture.nativeElement.querySelector('.step.current .step-label')?.textContent?.trim();

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    // Seulement setTimeout : simuler tous les timers bloquerait whenStable() d'Angular
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should show a message when there is no order', async () => {
    await render(null);
    expect(text()).toContain('Aucune commande en cours');
  });

  it('should thank the customer and show the order number, address and products', async () => {
    await render(order());
    expect(text()).toContain('Merci Camille');
    expect(text()).toContain('FM-123456');
    expect(text()).toContain('69002 Lyon');
    expect(text()).toContain('Demain soir');
    expect(text()).toContain('Espèces à la livraison');
    expect(fixture.nativeElement.querySelector('.summary-items').textContent).toContain('Pomme');
  });

  it('should move the tracking forward until « En cours d\'envoi », never « Livrée »', async () => {
    await render(order());
    expect(currentStep()).toBe('Commande validée');

    vi.advanceTimersByTime(ORDER_STEP_DELAY);
    fixture.detectChanges();
    expect(currentStep()).toBe('En préparation');

    vi.advanceTimersByTime(ORDER_STEP_DELAY * 10);
    fixture.detectChanges();
    expect(currentStep()).toBe("En cours d'envoi");
    expect(fixture.nativeElement.querySelectorAll('.step.done').length).toBe(2);
  });

  it('should resume the tracking where it was after a refresh', async () => {
    const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
    await render(order(oneMinuteAgo));
    expect(currentStep()).toBe("En cours d'envoi");
  });
});
