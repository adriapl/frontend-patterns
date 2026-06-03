import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';
import { FsNode, formatBytes } from './file-system';

/**
 * Renderiza un nodo del árbol y, si es carpeta, se renderiza a SÍ MISMO
 * por cada hijo (recursión de componente). Trata hoja y composite igual:
 * a ambos les pinta name + size(), sin saber cuál es cuál.
 */
@Component({
  selector: 'app-tree-node',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="node">
      <button class="row" type="button" (click)="toggle()" [class.leaf]="!node().isFolder">
        @if (node().isFolder) {
          <span class="caret">{{ open() ? '▾' : '▸' }}</span>
          <span class="ic">{{ open() ? '📂' : '📁' }}</span>
        } @else {
          <span class="caret"></span>
          <span class="ic">📄</span>
        }
        <span class="name">{{ node().name }}</span>
        <span class="size">{{ fmt(node().size()) }}</span>
      </button>

      @if (node().isFolder && open()) {
        <div class="children">
          @for (child of node().children; track child.name) {
            <app-tree-node [node]="child" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .row { display: flex; align-items: center; gap: 0.45rem; width: 100%; background: transparent; border: none; color: var(--text); padding: 0.25rem 0.4rem; border-radius: 6px; cursor: pointer; font-size: 0.88rem; text-align: left; font-family: inherit; }
    .row:hover { background: var(--bg-elev); }
    .row.leaf { cursor: default; }
    .row.leaf:hover { background: transparent; }
    .caret { width: 0.9rem; color: var(--text-dim); font-size: 0.75rem; }
    .ic { width: 1.1rem; }
    .name { flex: 1; }
    .size { color: var(--text-dim); font-family: var(--mono); font-size: 0.75rem; }
    .children { margin-left: 1.1rem; border-left: 1px solid var(--border); padding-left: 0.3rem; }
  `],
})
export class TreeNode {
  readonly node = input.required<FsNode>();
  protected readonly open = signal(true);
  protected readonly fmt = formatBytes;

  protected toggle(): void {
    if (this.node().isFolder) this.open.update((o) => !o);
  }
}
