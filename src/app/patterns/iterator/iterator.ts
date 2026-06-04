import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { UserCollection, PageIterator, User, USERS, IteratorMode } from './iterator-list';

@Component({
  selector: 'app-iterator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🗂️" name="Iterator" category="De comportamiento" i18nKey="iterator">

      <div demo>
        <div class="toolbar">
          <span class="lbl">{{ 'iterator.demo.traversal' | transloco }}</span>
          <div class="btn-row">
            @for (m of modeOpts; track m.key) {
              <button [class.active]="mode() === m.key" (click)="setMode(m.key)">
                {{ m.labelKey | transloco }}
              </button>
            }
          </div>
        </div>

        <div class="page-info">
          {{ 'iterator.demo.page' | transloco }} {{ currentPage() }} / {{ totalPages() }}
          <span class="dim">({{ 'iterator.demo.total' | transloco }} {{ totalItems }} {{ 'iterator.demo.items' | transloco }})</span>
        </div>

        <div class="user-grid">
          @for (u of currentItems(); track u.id) {
            <div class="user-card">
              <span class="avatar">{{ u.avatar }}</span>
              <div>
                <strong>{{ u.name }}</strong>
                <span class="role">{{ u.roleKey | transloco }}</span>
              </div>
            </div>
          }
        </div>

        <div class="nav">
          <button [disabled]="!canPrev()" (click)="prev()">← {{ 'iterator.demo.prev' | transloco }}</button>
          <button [disabled]="!canNext()" (click)="next()">{{ 'iterator.demo.next' | transloco }} →</button>
          <button (click)="reset()">↺ {{ 'iterator.demo.reset' | transloco }}</button>
        </div>

        <p class="hint" [innerHTML]="'iterator.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="iterator-list.ts" [code]="iterCode" />
        <app-code-block [title]="'iterator.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .toolbar { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .lbl { font-size: 0.85rem; color: var(--text-dim); }
    .btn-row { display: flex; gap: 0.5rem; }
    .btn-row button { padding: 0.3rem 0.85rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .btn-row button.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .page-info { font-size: 0.85rem; color: var(--text-dim); margin-bottom: 0.75rem; }
    .dim { color: var(--text-dim); opacity: 0.6; margin-left: 0.5rem; }
    .user-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.75rem; margin-bottom: 1rem; min-height: 130px; }
    .user-card { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.8rem 1rem; display: flex; align-items: center; gap: 0.75rem; }
    .avatar { font-size: 1.8rem; }
    strong { display: block; font-size: 0.9rem; }
    .role { font-size: 0.78rem; color: var(--text-dim); }
    .nav { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .nav button { padding: 0.35rem 1rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .nav button:disabled { opacity: 0.4; cursor: default; }
    .hint { font-size: 0.84rem; color: var(--text-dim); }
  `],
})
export default class IteratorPage {
  private readonly collection = new UserCollection(USERS);
  private iter: PageIterator = this.collection.createIterator(4);

  protected readonly mode = signal<IteratorMode>('forward');
  protected readonly modeOpts = [
    { key: 'forward' as const, labelKey: 'iterator.demo.forward' },
    { key: 'reverse' as const, labelKey: 'iterator.demo.reverse' },
  ];

  protected readonly currentItems = signal<readonly User[]>([]);
  protected readonly currentPage  = signal(0);
  protected readonly totalPages   = signal(this.iter.totalPages);
  protected readonly canNext      = signal(false);
  protected readonly canPrev      = signal(false);

  protected readonly totalItems = this.collection.length;

  constructor() { this.next(); }

  protected setMode(mode: IteratorMode): void {
    this.mode.set(mode);
    this.iter = this.collection.createIterator(4, mode);
    this.totalPages.set(this.iter.totalPages);
    this.reset();
  }

  protected next(): void {
    const page = this.iter.next();
    if (page) {
      this.currentItems.set(page);
      this.sync();
    }
  }

  protected prev(): void {
    const page = this.iter.prev();
    if (page) {
      this.currentItems.set(page);
      this.sync();
    }
  }

  protected reset(): void {
    this.iter.reset();
    this.currentItems.set([]);
    this.sync();
    this.next();
  }

  private sync(): void {
    this.currentPage.set(this.iter.currentPage);
    this.canNext.set(this.iter.hasNext());
    this.canPrev.set(this.iter.hasPrev);
  }

  protected readonly iterCode = `interface Iterator<T> {
  hasNext(): boolean;
  next(): T | undefined;
  reset(): void;
}

class PageIterator implements Iterator<readonly User[]> {
  private page = 0;

  constructor(private items: readonly User[], private pageSize: number) {}

  hasNext(): boolean { return this.page * this.pageSize < this.items.length; }

  next(): readonly User[] | undefined {
    if (!this.hasNext()) return undefined;
    const start = this.page * this.pageSize;
    this.page++;
    return this.items.slice(start, start + this.pageSize);
  }

  reset(): void { this.page = 0; }
}

class UserCollection {
  constructor(private users: readonly User[]) {}
  createIterator(pageSize = 4, mode = 'forward'): PageIterator {
    return mode === 'reverse'
      ? new ReversePageIterator(this.users, pageSize)
      : new PageIterator(this.users, pageSize);
  }
}

class ReversePageIterator extends PageIterator {
  constructor(items: readonly User[], pageSize: number) {
    super([...items].reverse(), pageSize);
  }
}`;

  protected readonly useCode = `const collection = new UserCollection(USERS);
const iter = collection.createIterator(4);

// Client uses the iterator — doesn't know the internal structure.
while (iter.hasNext()) {
  const page = iter.next();
  renderPage(page);
}

iter.reset();  // start over
// Different traversal: create a new iterator with different pageSize.
const reverse = collection.createIterator(4, 'reverse');
const bigPages = collection.createIterator(10);`;
}
