import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { TreeNode } from './tree-node';
import { SAMPLE_TREE, formatBytes } from './file-system';

@Component({
  selector: 'app-composite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TreeNode, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🌳" name="Composite" category="Estructural" i18nKey="composite">

      <div demo>
        <p class="hint" [innerHTML]="'composite.demo.hint' | transloco: { size: totalSize }"></p>
        <div class="explorer">
          <app-tree-node [node]="tree" />
        </div>
      </div>

      <div code>
        <app-code-block title="file-system.ts" [code]="modelCode" />
        <app-code-block [title]="'composite.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .hint { color: var(--text-dim); font-size: 0.9rem; }
    code { background: var(--bg-elev-2); padding: 0.1rem 0.35rem; border-radius: 5px; font-family: var(--mono); font-size: 0.85em; }
    .explorer { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 0.8rem; max-width: 460px; }
  `],
})
export default class Composite {
  protected readonly tree = SAMPLE_TREE;
  protected readonly totalSize = formatBytes(SAMPLE_TREE.size());

  protected readonly modelCode = `interface FsNode { name: string; size(): number; }

class FileLeaf implements FsNode {           // hoja
  constructor(public name: string, private bytes: number) {}
  size() { return this.bytes; }
}

class Folder implements FsNode {             // composite
  constructor(public name: string, public children: FsNode[] = []) {}
  size() {                                   // delega en los hijos y suma
    return this.children.reduce((s, c) => s + c.size(), 0);
  }
}`;

  protected readonly usageCode = `// No hace falta saber si es archivo o carpeta:
function totalSize(node: FsNode): number {
  return node.size();   // hoja → bytes; carpeta → suma recursiva
}

// El componente se renderiza recursivamente con su propio selector:
// <app-tree-node [node]="child" />  ← para cada hijo`;
}
