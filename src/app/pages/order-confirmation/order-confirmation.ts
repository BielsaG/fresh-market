import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideCheck, LucideCircleCheck, LucidePackage, LucideTruck, LucideHouse } from '@lucide/angular';
import { OrderSummary } from '../../components/order-summary/order-summary';
import { DELIVERY_SLOTS, ORDER_STEPS, PAYMENT_METHODS } from '../../models/order';
import { OrderService } from '../../services/order';

/** Temps entre deux étapes du suivi simulé */
export const ORDER_STEP_DELAY = 1500;

/** Le suivi simulé s'arrête à « En cours d'envoi » (la livraison n'arrive jamais) */
const LAST_SIMULATED_STEP = ORDER_STEPS.findIndex((step) => step.status === 'shipping');

@Component({
  imports: [
    CurrencyPipe,
    OrderSummary,
    RouterLink,
    LucideCheck,
    LucideCircleCheck,
    LucideHouse,
    LucidePackage,
    LucideTruck,
  ],
  selector: 'app-order-confirmation',
  styleUrls: ['../../shared/styles/buttons.css', './order-confirmation.css'],
  templateUrl: './order-confirmation.html',
})
export class OrderConfirmation {
  order = inject(OrderService).lastOrder;

  readonly steps = ORDER_STEPS;

  /** Étape atteinte dans la frise (0 = commande validée) */
  currentStep = signal(0);

  deliverySlotLabel = computed(
    () => DELIVERY_SLOTS.find((slot) => slot.value === this.order()?.deliverySlot)?.label ?? '',
  );

  /** Nombre d'articles (somme des quantités, comme le compteur du panier) */
  itemCount = computed(() => this.order()?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0);

  paymentLabel = computed(
    () => PAYMENT_METHODS.find((method) => method.value === this.order()?.payment)?.label ?? '',
  );

  constructor() {
    const order = this.order();
    if (!order) {
      return;
    }

    // Après une actualisation, on reprend là où le suivi en était au lieu de recommencer
    const elapsed = Date.now() - new Date(order.createdAt).getTime();
    const reached = Math.min(LAST_SIMULATED_STEP, Math.floor(elapsed / ORDER_STEP_DELAY));
    this.currentStep.set(reached);

    const timers = Array.from({ length: LAST_SIMULATED_STEP - reached }, (_, i) =>
      setTimeout(() => this.currentStep.set(reached + i + 1), ORDER_STEP_DELAY * (i + 1)),
    );
    inject(DestroyRef).onDestroy(() => timers.forEach(clearTimeout));
  }
}
