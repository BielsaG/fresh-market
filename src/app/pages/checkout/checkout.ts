import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideLock, LucideTruck } from '@lucide/angular';
import { BackLink } from '../../components/back-link/back-link';
import { FieldError } from '../../components/field-error/field-error';
import { OrderSummary } from '../../components/order-summary/order-summary';
import { DELIVERY_SLOTS, DeliverySlot, PAYMENT_METHODS, PaymentMethod } from '../../models/order';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { OrderService } from '../../services/order';

/** Code postal français : 5 chiffres */
const POSTAL_CODE_PATTERN = /^\d{5}$/;

/** Téléphone français : 0X XX XX XX XX, espaces, points ou tirets facultatifs */
const PHONE_PATTERN = /^0[1-9](?:[\s.-]?\d{2}){4}$/;

@Component({
  imports: [BackLink, CurrencyPipe, FieldError, OrderSummary, ReactiveFormsModule, LucideLock, LucideTruck],
  selector: 'app-checkout',
  // checkout.css en dernier : il ajuste la mise en page de forms.css
  styleUrls: ['../../shared/styles/forms.css', '../../shared/styles/buttons.css', './checkout.css'],
  templateUrl: './checkout.html',
})
export class Checkout {
  private orderService = inject(OrderService);

  private router = inject(Router);

  private cart = inject(CartService);

  items = this.cart.items;

  count = this.cart.count;

  subtotal = this.cart.total;

  readonly deliverySlots = DELIVERY_SLOTS;

  readonly paymentMethods = PAYMENT_METHODS;

  /** Messages propres à ce formulaire (les autres viennent de FieldError) */
  readonly errorMessages = {
    postalCode: { pattern: 'Le code postal doit contenir 5 chiffres.' },
    phone: { pattern: 'Numéro attendu : 06 12 34 56 78.' },
  };

  submitting = signal(false);

  errorMessage = signal<string | null>(null);

  // Prénom et nom pré-remplis avec le compte connecté
  private user = inject(AuthService).currentUser();

  form = new FormGroup({
    firstName: new FormControl(this.user?.firstName ?? '', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl(this.user?.lastName ?? '', { nonNullable: true, validators: [Validators.required] }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    postalCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(POSTAL_CODE_PATTERN)],
    }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(PHONE_PATTERN)] }),
    deliverySlot: new FormControl<DeliverySlot>('morning', { nonNullable: true }),
    payment: new FormControl<PaymentMethod>('card', { nonNullable: true }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const { address, city, ...data } = this.form.getRawValue();

    this.orderService.placeOrder({ ...data, address: address.trim(), city: city.trim() }).subscribe({
      next: () => this.router.navigateByUrl('/order-confirmation'),
      error: () => {
        this.submitting.set(false);
        this.errorMessage.set("La commande n'a pas pu être passée, veuillez réessayer.");
      },
    });
  }
}
