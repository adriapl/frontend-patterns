import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import {
  DocNode, WordCountVisitor, PlainTextVisitor, StatsVisitor,
  TextNode, ImageNode, LinkNode,
} from './visitor-nodes';

interface VisitorOption {
  key: string;
  labelKey: string;
  icon: string;
  run(doc: readonly DocNode[]): string;
}

@Component({
  selector: 'app-visitor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🚶" name="Visitor" category="De comportamiento" i18nKey="visitor">

      <div demo>
        <h4 class="section-title">{{ 'visitor.demo.docTitle' | transloco }}</h4>
        <div class="doc">
          @for (node of doc; track $index) {
            @if (isText(node)) {
              <p class="node text-node">📝 {{ asText(node).content }}</p>
            } @else if (isImage(node)) {
              <div class="node image-node">🖼️ <em>{{ asImage(node).alt }}</em> ({{ asImage(node).widthPx }}px)</div>
            } @else {
              <div class="node link-node">🔗 <a>{{ asLink(node).text }}</a> → {{ asLink(node).href }}</div>
            }
          }
        </div>

        <h4 class="section-title">{{ 'visitor.demo.visitorTitle' | transloco }}</h4>
        <div class="visitor-btns">
          @for (v of visitors; track v.key) {
            <button [class.active]="selectedKey() === v.key" (click)="apply(v)">
              {{ v.icon }} {{ v.labelKey | transloco }}
            </button>
          }
        </div>

        <div class="result">
          <span class="result-label">{{ 'visitor.demo.result' | transloco }}</span>
          <p>{{ result() }}</p>
        </div>

        <p class="hint" [innerHTML]="'visitor.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="visitor-nodes.ts" [code]="visCode" />
        <app-code-block [title]="'visitor.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .section-title { margin: 0 0 0.6rem; font-size: 0.88rem; }
    .doc { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.9rem 1rem; margin-bottom: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .node { margin: 0; font-size: 0.85rem; padding: 0.3rem 0.6rem; border-radius: 5px; }
    .text-node  { background: rgba(108,168,255,0.07); }
    .image-node { background: rgba(39,174,96,0.07); }
    .link-node  { background: rgba(155,89,182,0.07); }
    a { color: var(--accent); }
    .visitor-btns { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .visitor-btns button { padding: 0.35rem 1rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .visitor-btns button.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .result { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.9rem 1rem; margin-bottom: 1rem; }
    .result-label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent); font-weight: 700; }
    .result p { margin: 0.35rem 0 0; font-size: 0.9rem; word-break: break-all; }
    .hint { font-size: 0.84rem; color: var(--text-dim); }
  `],
})
export default class VisitorPage {
  private readonly t = inject(TranslocoService);

  protected readonly doc = this.createDoc();

  protected isText  = (n: DocNode): boolean => n.kind === 'text';
  protected isImage = (n: DocNode): boolean => n.kind === 'image';
  protected asText  = (n: DocNode): TextNode  => n as TextNode;
  protected asImage = (n: DocNode): ImageNode => n as ImageNode;
  protected asLink  = (n: DocNode): LinkNode  => n as LinkNode;

  protected readonly visitors: VisitorOption[] = [
    {
      key: 'wordcount', labelKey: 'visitor.demo.wordCount', icon: '🔢',
      run: (doc) => {
        const v = new WordCountVisitor();
        doc.forEach(n => n.accept(v));
        return this.t.translate('visitor.demo.words', { count: v.count });
      },
    },
    {
      key: 'plaintext', labelKey: 'visitor.demo.plainText', icon: '📄',
      run: (doc) => { const v = new PlainTextVisitor(); doc.forEach(n => n.accept(v)); return v.result; },
    },
    {
      key: 'stats', labelKey: 'visitor.demo.stats', icon: '📊',
      run: (doc) => {
        const v = new StatsVisitor();
        doc.forEach(n => n.accept(v));
        return this.t.translate('visitor.demo.statsResult', {
          texts: v.texts,
          images: v.images,
          pixels: v.totalPx,
          links: v.links,
        });
      },
    },
  ];

  protected readonly selectedKey = signal('wordcount');
  protected readonly result = signal(this.visitors[0].run(this.doc));

  protected apply(v: VisitorOption): void {
    this.selectedKey.set(v.key);
    this.result.set(v.run(this.doc));
  }

  private createDoc(): readonly DocNode[] {
    return [
      new TextNode(this.t.translate('visitor.demo.sample.text1')),
      new ImageNode('/hero.png', this.t.translate('visitor.demo.sample.heroAlt'), 800),
      new TextNode(this.t.translate('visitor.demo.sample.text2')),
      new LinkNode('https://refactoring.guru', this.t.translate('visitor.demo.sample.refactoring')),
      new ImageNode('/diagram.svg', this.t.translate('visitor.demo.sample.diagramAlt'), 400),
      new TextNode(this.t.translate('visitor.demo.sample.text3')),
      new LinkNode('https://en.wikipedia.org/wiki/Visitor_pattern', this.t.translate('visitor.demo.sample.wikipedia')),
    ];
  }

  protected readonly visCode = `interface DocVisitor {
  visitText(node: TextNode): void;
  visitImage(node: ImageNode): void;
  visitLink(node: LinkNode): void;
}

interface DocNode { accept(v: DocVisitor): void; }

class TextNode implements DocNode {
  constructor(readonly content: string) {}
  accept(v: DocVisitor) { v.visitText(this); }  // double dispatch
}
class ImageNode implements DocNode {
  constructor(readonly src: string, readonly alt: string, readonly widthPx: number) {}
  accept(v: DocVisitor) { v.visitImage(this); }
}

// Adding a new operation = new Visitor class. Nodes stay unchanged.
class WordCountVisitor implements DocVisitor {
  count = 0;
  visitText(n: TextNode)  { this.count += n.content.split(/\\s+/).length; }
  visitImage(_: ImageNode) { /* no words in images */ }
  visitLink(n: LinkNode)  { this.count += n.text.split(/\\s+/).length; }
}`;

  protected readonly useCode = `const doc: DocNode[] = [
  new TextNode('Design patterns are reusable solutions...'),
  new ImageNode('/hero.png', 'Hero banner', 800),
  new LinkNode('https://refactoring.guru', 'Refactoring Guru'),
];

// Apply Word Count visitor — nodes don't change, behavior changes.
const wc = new WordCountVisitor();
doc.forEach(node => node.accept(wc));
console.log(wc.result);   // "7 words"

// Apply Stats visitor — same doc, different operation.
const stats = new StatsVisitor();
doc.forEach(node => node.accept(stats));
console.log(stats.result); // "Texts: 1 · Images: 1 · Links: 1"`;
}
