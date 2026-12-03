import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuantityInput } from './quantity-input';

/** Composant hôte : simule une page qui lie la quantité avec [(value)] */
@Component({
  imports: [QuantityInput],
  template: `
    <app-quantity-input
      [(value)]="quantity"
      [max]="max()"
      [compact]="compact()"
      [removable]="removable()"
      label="Quantité de Pomme"
      (removed)="removedCount = removedCount + 1"
    />
  `,
})
class Host {
  quantity = signal(1);
  max = signal(5);
  compact = signal(false);
  removable = signal(false);
  removedCount = 0;
}

describe('QuantityInput', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  const query = <T extends Element>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
  const minus = () => query<HTMLButtonElement>('.quantity-btn:first-of-type');
  const plus = () => query<HTMLButtonElement>('[aria-label="Augmenter la quantité"]');
  const field = () => query<HTMLInputElement>('input');

  it('should be an accessible group with the given label', () => {
    const group = query('app-quantity-input');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Quantité de Pomme');
  });

  it('should increase and decrease the value of the parent', async () => {
    plus().click();
    plus().click();
    await fixture.whenStable();
    expect(host.quantity()).toBe(3);
    expect(field().value).toBe('3');

    minus().click();
    await fixture.whenStable();
    expect(host.quantity()).toBe(2);
  });

  it('should stay between 1 and max', async () => {
    expect(minus().disabled).toBe(true);
    host.quantity.set(5);
    await fixture.whenStable();
    expect(plus().disabled).toBe(true);
  });

  it('should correct a typed value that is out of bounds', async () => {
    field().value = '999';
    field().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.quantity()).toBe(5);
    expect(field().value).toBe('5');

    field().value = '';
    field().dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.quantity()).toBe(1);
  });

  it('should show the value without a text field in compact mode', async () => {
    host.compact.set(true);
    host.quantity.set(2);
    await fixture.whenStable();
    expect(query('input')).toBeNull();
    expect(query('.quantity-value').textContent?.trim()).toBe('2');
  });

  it('should turn « − » into a remove button at 1 when removable', async () => {
    host.removable.set(true);
    await fixture.whenStable();

    expect(minus().disabled).toBe(false);
    expect(minus().getAttribute('aria-label')).toBe('Retirer du panier');
    minus().click();
    expect(host.removedCount).toBe(1);
    expect(host.quantity()).toBe(1);
  });
});
