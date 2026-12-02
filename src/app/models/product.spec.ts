import { getStockStatus, LOW_STOCK_THRESHOLD } from './product';

describe('getStockStatus', () => {
  it('should be "out" at 0 or below', () => {
    expect(getStockStatus(0)).toBe('out');
    expect(getStockStatus(-2)).toBe('out');
  });

  it('should be "low" under the threshold', () => {
    expect(getStockStatus(1)).toBe('low');
    expect(getStockStatus(LOW_STOCK_THRESHOLD - 1)).toBe('low');
  });

  it('should be "ok" from the threshold', () => {
    expect(getStockStatus(LOW_STOCK_THRESHOLD)).toBe('ok');
  });
});
