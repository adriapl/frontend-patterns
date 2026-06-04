import { describe, expect, it } from 'vitest';
import { noDiscount, percentageDiscount, fixedDiscount, bulkDiscount } from './discount-strategies';

describe('discount strategies (Strategy)', () => {
  it('noDiscount returns the subtotal untouched', () => {
    expect(noDiscount.apply(120)).toBe(120);
  });

  it('percentageDiscount applies the percentage', () => {
    expect(percentageDiscount(10).apply(100)).toBe(90);
    expect(percentageDiscount(25).apply(200)).toBe(150);
  });

  it('fixedDiscount subtracts and clamps at 0', () => {
    expect(fixedDiscount(15).apply(100)).toBe(85);
    expect(fixedDiscount(15).apply(10)).toBe(0);
  });

  it('bulkDiscount applies tiered rates', () => {
    expect(bulkDiscount.apply(200)).toBe(160); // 20%
    expect(bulkDiscount.apply(100)).toBe(90); // 10%
    expect(bulkDiscount.apply(50)).toBe(47.5); // 5%
    expect(bulkDiscount.apply(30)).toBe(30); // none
  });
});
