// Visitor interface — one method per element type.
export interface DocVisitor {
  visitText(node: TextNode): void;
  visitImage(node: ImageNode): void;
  visitLink(node: LinkNode): void;
}

// Element interface — each node accepts any visitor.
export interface DocNode {
  readonly kind: string;
  accept(v: DocVisitor): void;
}

// Concrete elements — they only know how to accept visitors.
export class TextNode implements DocNode {
  readonly kind = 'text';
  constructor(readonly content: string) {}
  accept(v: DocVisitor): void { v.visitText(this); }
}

export class ImageNode implements DocNode {
  readonly kind = 'image';
  constructor(readonly src: string, readonly alt: string, readonly widthPx: number) {}
  accept(v: DocVisitor): void { v.visitImage(this); }
}

export class LinkNode implements DocNode {
  readonly kind = 'link';
  constructor(readonly href: string, readonly text: string) {}
  accept(v: DocVisitor): void { v.visitLink(this); }
}

// Visitor 1 — Word count (visits text + link anchors)
export class WordCountVisitor implements DocVisitor {
  count = 0;
  visitText(n: TextNode): void  { this.count += n.content.trim().split(/\s+/).filter(Boolean).length; }
  visitImage(_: ImageNode): void { /* images have no words */ }
  visitLink(n: LinkNode): void  { this.count += n.text.trim().split(/\s+/).filter(Boolean).length; }
  get result(): string { return `${this.count} words`; }
}

// Visitor 2 — Plain-text export
export class PlainTextVisitor implements DocVisitor {
  private parts: string[] = [];
  visitText(n: TextNode): void  { this.parts.push(n.content); }
  visitImage(n: ImageNode): void { this.parts.push(`[Image: ${n.alt}]`); }
  visitLink(n: LinkNode): void  { this.parts.push(`${n.text} → ${n.href}`); }
  get result(): string { return this.parts.join(' '); }
}

// Visitor 3 — Statistics
export class StatsVisitor implements DocVisitor {
  texts = 0; images = 0; links = 0; totalPx = 0;
  visitText(_: TextNode): void   { this.texts++; }
  visitImage(n: ImageNode): void { this.images++; this.totalPx += n.widthPx; }
  visitLink(_: LinkNode): void   { this.links++; }
  get result(): string {
    return `Texts: ${this.texts} · Images: ${this.images} (${this.totalPx}px total) · Links: ${this.links}`;
  }
}

// Sample document
export const SAMPLE_DOC: DocNode[] = [
  new TextNode('Design patterns are reusable solutions to common software problems.'),
  new ImageNode('/hero.png', 'Hero banner', 800),
  new TextNode('The Visitor pattern lets you add operations without changing the classes.'),
  new LinkNode('https://refactoring.guru', 'Refactoring Guru'),
  new ImageNode('/diagram.svg', 'UML diagram', 400),
  new TextNode('Double dispatch is the key mechanism behind Visitor.'),
  new LinkNode('https://en.wikipedia.org/wiki/Visitor_pattern', 'Wikipedia: Visitor'),
];
