import { describe, expect, it } from 'vitest';
import { UserCollection, USERS } from './iterator-list';

describe('UserCollection (Iterator)', () => {
  it('creates an iterator that traverses users by pages', () => {
    const iter = new UserCollection(USERS).createIterator(4);

    expect(iter.next()?.map((u) => u.id)).toEqual([1, 2, 3, 4]);
    expect(iter.next()?.map((u) => u.id)).toEqual([5, 6, 7, 8]);
    expect(iter.currentPage).toBe(2);
  });

  it('can swap traversal algorithm without changing client calls', () => {
    const iter = new UserCollection(USERS).createIterator(4, 'reverse');

    expect(iter.next()?.map((u) => u.id)).toEqual([10, 9, 8, 7]);
    expect(iter.next()?.map((u) => u.id)).toEqual([6, 5, 4, 3]);
  });

  it('keeps traversal state inside the iterator', () => {
    const collection = new UserCollection(USERS);
    const first = collection.createIterator(4);
    const second = collection.createIterator(4);

    first.next();

    expect(first.currentPage).toBe(1);
    expect(second.currentPage).toBe(0);
  });
});
