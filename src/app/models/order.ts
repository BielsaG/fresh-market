import { CartItem } from './cart-item';

/** Livraison offerte à partir de ce montant (en €) */
export const FREE_DELIVERY_THRESHOLD = 40;

export const DELIVERY_FEE = 4.9;

/** Frais de livraison d'un panier : une seule règle, utilisée par le panier, la commande et la confirmation */
export function getDeliveryFee(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}

export const DELIVERY_SLOTS = [
  { value: 'morning', label: 'Demain matin (8h – 12h)' },
  { value: 'afternoon', label: 'Demain après-midi (14h – 18h)' },
  { value: 'evening', label: 'Demain soir (18h – 21h)' },
] as const;

export type DeliverySlot = (typeof DELIVERY_SLOTS)[number]['value'];

/** Paiement à la livraison : la commande est simulée, on ne demande aucune donnée bancaire */
export const PAYMENT_METHODS = [
  { value: 'card', label: 'Carte bancaire à la livraison' },
  { value: 'cash', label: 'Espèces à la livraison' },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['value'];

/** Étapes de suivi affichées sur la page de confirmation */
export const ORDER_STEPS = [
  { status: 'confirmed', label: 'Commande validée' },
  { status: 'preparing', label: 'En préparation' },
  { status: 'shipping', label: "En cours d'envoi" },
  { status: 'delivered', label: 'Livrée' },
] as const;

export type OrderStatus = (typeof ORDER_STEPS)[number]['status'];

/** Ce que le client saisit dans le formulaire de commande */
export interface OrderData {
  firstName: string;
  lastName: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  deliverySlot: DeliverySlot;
  payment: PaymentMethod;
}

export interface Order extends OrderData {
  /** Numéro affiché au client, ex : FM-482913 */
  number: string;
  userId: string;
  /** Date ISO : se sauvegarde telle quelle en JSON */
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
}
