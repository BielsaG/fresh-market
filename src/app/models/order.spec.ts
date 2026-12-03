import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, getDeliveryFee } from './order';

describe('getDeliveryFee', () => {
  it('should charge the delivery under the threshold', () => {
    expect(getDeliveryFee(12)).toBe(DELIVERY_FEE);
  });

  it('should offer the delivery from the threshold', () => {
    expect(getDeliveryFee(FREE_DELIVERY_THRESHOLD)).toBe(0);
    expect(getDeliveryFee(55)).toBe(0);
  });

  it('should not charge anything for an empty cart', () => {
    expect(getDeliveryFee(0)).toBe(0);
  });
});
