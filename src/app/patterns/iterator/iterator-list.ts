export interface IteratorI<T> {
  hasNext(): boolean;
  next(): T | undefined;
  reset(): void;
}

export type IteratorMode = 'forward' | 'reverse';

// A concrete collection that creates its own iterator.
export class UserCollection {
  constructor(private readonly users: readonly User[]) {}

  createIterator(pageSize = 4, mode: IteratorMode = 'forward'): PageIterator {
    return mode === 'reverse'
      ? new ReversePageIterator(this.users, pageSize)
      : new PageIterator(this.users, pageSize);
  }

  get length(): number { return this.users.length; }
}

// Concrete iterator — encapsulates traversal state.
export class PageIterator implements IteratorI<readonly User[]> {
  private page = 0;

  constructor(
    private readonly items: readonly User[],
    private readonly pageSize: number,
  ) {}

  hasNext(): boolean { return this.page * this.pageSize < this.items.length; }

  next(): readonly User[] | undefined {
    if (!this.hasNext()) return undefined;
    const start = this.page * this.pageSize;
    const slice = this.items.slice(start, start + this.pageSize);
    this.page++;
    return slice;
  }

  reset(): void { this.page = 0; }

  get currentPage(): number { return this.page; }
  get totalPages(): number { return Math.ceil(this.items.length / this.pageSize); }
  get hasPrev(): boolean { return this.page > 1; }

  prev(): readonly User[] | undefined {
    if (!this.hasPrev) return undefined;
    this.page -= 2;
    return this.next();
  }
}

// Same collection, different traversal algorithm.
export class ReversePageIterator extends PageIterator {
  constructor(items: readonly User[], pageSize: number) {
    super([...items].reverse(), pageSize);
  }
}

export interface User {
  id: number;
  name: string;
  roleKey: string;
  avatar: string;
}

export const USERS: User[] = [
  { id: 1, name: 'Alice Martin',   roleKey: 'iterator.demo.roles.frontend', avatar: '👩‍💻' },
  { id: 2, name: 'Bob Chen',       roleKey: 'iterator.demo.roles.backend',  avatar: '👨‍💻' },
  { id: 3, name: 'Carol López',    roleKey: 'iterator.demo.roles.designer', avatar: '👩‍🎨' },
  { id: 4, name: 'David Kim',      roleKey: 'iterator.demo.roles.devops',   avatar: '👨‍🔧' },
  { id: 5, name: 'Eve Torres',     roleKey: 'iterator.demo.roles.qa',       avatar: '👩‍🔬' },
  { id: 6, name: 'Frank Müller',   roleKey: 'iterator.demo.roles.lead',     avatar: '👨‍💼' },
  { id: 7, name: 'Grace Liu',      roleKey: 'iterator.demo.roles.pm',       avatar: '👩‍💼' },
  { id: 8, name: 'Hiro Tanaka',    roleKey: 'iterator.demo.roles.data',     avatar: '👨‍📊' },
  { id: 9, name: 'Iris Santos',    roleKey: 'iterator.demo.roles.fullstack', avatar: '👩‍💻' },
  { id: 10, name: 'Jack Nguyen',   roleKey: 'iterator.demo.roles.mobile',   avatar: '👨‍📱' },
];
