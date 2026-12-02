import { Component, computed, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FREE_DELIVERY_THRESHOLD, getDeliveryFee } from '../../models/order';

/**
 * Récapitulatif de prix commun au panier, à la commande et à la confirmation.
 * Contenu projeté :
 *  - un élément avec l'attribut summaryDetails s'affiche sous le titre (ex : liste des articles) ;
 *  - le reste (boutons propres à chaque page) s'affiche en bas.
 */
@Component({
  imports: [CurrencyPipe],
  selector: 'app-order-summary',
  styleUrl: './order-summary.css',
  templateUrl: './order-summary.html',
})
export class OrderSummary {
  title = input('Récapitulatif');

  count = input.required<number>();

  subtotal = input.required<number>();

  /** Désactivé sur la confirmation : la commande est passée, l'incitation n'a plus de sens */
  showFreeDeliveryHint = input(true);

  deliveryFee = computed(() => getDeliveryFee(this.subtotal()));

  total = computed(() => this.subtotal() + this.deliveryFee());

  /** Montant manquant pour la livraison offerte (0 si elle l'est déjà) */
  remainingForFreeDelivery = computed(() => Math.max(0, FREE_DELIVERY_THRESHOLD - this.subtotal()));

  readonly freeDeliveryThreshold = FREE_DELIVERY_THRESHOLD;
}
