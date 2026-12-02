import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderSummary } from './order-summary';

/** Hôte de test : vérifie aussi la projection des deux emplacements */
@Component({
  imports: [OrderSummary],
  template: `
    <app-order-summary [count]="3" [subtotal]="subtotal()" [showFreeDeliveryHint]="hint()">
      <button class="action">Payer</button>
      <ul summaryDetails class="details"><li>Pomme</li></ul>
    </app-order-summary>
  `,
})
class Host {
  subtotal = signal(12);
  hint = signal(true);
}

describe('OrderSummary', () => {
  let fixture: ComponentFixture<Host>;

  const text = (selector: string) =>
    (fixture.nativeElement.querySelector(selector) as HTMLElement | null)?.textContent?.replace(/\s/g, ' ').trim();
  const values = () =>
    Array.from(fixture.nativeElement.querySelectorAll('.summary-row dd') as NodeListOf<HTMLElement>).map((dd) =>
      dd.textContent?.replace(/\s/g, ' ').trim(),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  it('should show count, subtotal, delivery fee and total', () => {
    const [count, subtotal, delivery, total] = values();
    expect(count).toBe('3');
    expect(subtotal).toMatch(/12[,.]00/);
    expect(delivery).toMatch(/4[,.]90/);
    expect(total).toMatch(/16[,.]90/);
  });

  it('should say how much is missing for free delivery', () => {
    expect(text('.free-delivery-hint')).toMatch(/28[,.]00/);
  });

  it('should offer the delivery from 40 €', async () => {
    fixture.componentInstance.subtotal.set(45);
    await fixture.whenStable();
    expect(values()[2]).toBe('Offerte');
    expect(fixture.nativeElement.querySelector('.free-delivery-hint')).toBeNull();
  });

  it('should hide the free delivery hint when asked', async () => {
    fixture.componentInstance.hint.set(false);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.free-delivery-hint')).toBeNull();
  });

  it('should project the details under the title and the actions at the bottom', () => {
    const children = Array.from(fixture.nativeElement.querySelector('aside').children as HTMLCollection);
    const index = (selector: string) => children.findIndex((child) => child.matches(selector));
    expect(index('.details')).toBeLessThan(index('dl'));
    expect(index('.action')).toBeGreaterThan(index('dl'));
  });
});
