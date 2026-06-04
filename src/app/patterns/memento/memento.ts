import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { TextEditor, EditorHistory, EditorSnapshotMeta } from './memento-editor';

@Component({
  selector: 'app-memento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="📸" name="Memento" category="De comportamiento" i18nKey="memento">

      <div demo>
        <div class="editor-area">
          <textarea rows="5" [value]="content()"
            (input)="onInput($event)"
            [placeholder]="'memento.demo.placeholder' | transloco">
          </textarea>

          <div class="actions">
            <button (click)="saveCheckpoint()">📸 {{ 'memento.demo.save' | transloco }}</button>
            <button [disabled]="!canUndo()" (click)="undo()">↩ {{ 'memento.demo.undo' | transloco }}</button>
            <button [disabled]="!canRedo()" (click)="redo()">↪ {{ 'memento.demo.redo' | transloco }}</button>
          </div>
        </div>

        <div class="history">
          <h4>{{ 'memento.demo.history' | transloco }}</h4>
          @if (snapshots().length === 0) {
            <p class="empty">{{ 'memento.demo.empty' | transloco }}</p>
          }
          @for (s of snapshots(); track s.timestamp) {
            <div class="snap" [class.active]="s.active">
              <span class="time">{{ s.timestamp }}</span>
              <span class="label">{{ s.label }}</span>
            </div>
          }
        </div>

        <p class="hint" [innerHTML]="'memento.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="memento-editor.ts" [code]="memoCode" />
        <app-code-block [title]="'memento.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .editor-area { margin-bottom: 1.25rem; }
    textarea { width: 100%; box-sizing: border-box; padding: 0.75rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-elev); color: inherit; font-family: inherit; resize: vertical; }
    .actions { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-top: 0.6rem; }
    .actions button { padding: 0.35rem 1rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .actions button:first-child { border-color: var(--accent); color: var(--accent); }
    .actions button:disabled { opacity: 0.4; cursor: default; }
    .history { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.9rem 1rem; min-height: 100px; margin-bottom: 1rem; }
    h4 { margin: 0 0 0.6rem; font-size: 0.9rem; }
    .empty { color: var(--text-dim); font-size: 0.85rem; margin: 0; }
    .snap { display: grid; grid-template-columns: 80px 1fr; gap: 0.5rem; font-size: 0.82rem; padding: 0.3rem 0.45rem; border-bottom: 1px solid var(--border); border-left: 3px solid transparent; }
    .snap.active { border-left-color: var(--accent); background: rgba(108,168,255,0.06); }
    .snap:last-child { border-bottom: none; }
    .time { color: var(--text-dim); }
    .label { color: var(--accent); font-weight: 600; }
    .hint { font-size: 0.84rem; color: var(--text-dim); }
  `],
})
export default class MementoPage {
  private readonly editor  = new TextEditor();
  private readonly history = new EditorHistory();

  protected readonly content   = signal('');
  protected readonly canUndo   = signal(false);
  protected readonly canRedo   = signal(false);
  protected readonly snapshots = signal<readonly EditorSnapshotMeta[]>([]);

  private checkpointNum = 0;

  protected onInput(e: Event): void {
    this.editor.content = (e.target as HTMLTextAreaElement).value;
    this.content.set(this.editor.content);
  }

  protected saveCheckpoint(): void {
    this.checkpointNum++;
    this.history.push(this.editor.save(`v${this.checkpointNum}`));
    this.syncControls();
  }

  protected undo(): void {
    const prev = this.history.undo();
    if (prev) {
      this.editor.restore(prev);
      this.content.set(this.editor.content);
      this.syncControls();
    }
  }

  protected redo(): void {
    const next = this.history.redo();
    if (next) {
      this.editor.restore(next);
      this.content.set(this.editor.content);
      this.syncControls();
    }
  }

  private syncControls(): void {
    this.canUndo.set(this.history.canUndo);
    this.canRedo.set(this.history.canRedo);
    this.snapshots.set(this.history.snapshots);
  }

  protected readonly memoCode = `interface EditorSnapshotMeta {
  readonly label: string;
  readonly timestamp: string;
}

// Memento — immutable snapshot created by the originator itself.
class EditorMemento {
  constructor(
    private readonly owner: TextEditor,
    private readonly content: string,
    readonly label: string,
    readonly timestamp = new Date().toLocaleTimeString(),
  ) {}

  restoreTextFor(originator: TextEditor): string {
    if (originator !== this.owner) throw new Error('Wrong originator');
    return this.content;
  }
}

// Originator — only it knows how to produce/consume its own memento.
class TextEditor {
  private _content = '';

  save(label: string): EditorMemento {
    return new EditorMemento(this, this._content, label);
  }
  restore(m: EditorMemento): void {
    this._content = m.restoreTextFor(this);
  }
}

// Caretaker — moves opaque mementos, exposes only metadata.
class EditorHistory {
  private entries: EditorMemento[] = [];
  private cursor = -1;

  push(m: EditorMemento): void { /* truncate future, append, move cursor */ }
  undo(): EditorMemento | null { /* move cursor back */ }
  redo(): EditorMemento | null { /* move cursor forward */ }
  get snapshots(): readonly EditorSnapshotMeta[] { /* label + timestamp only */ }
}`;

  protected readonly useCode = `const editor  = new TextEditor();
const history = new EditorHistory();

editor.content = 'Hello';
history.push(editor.save('v1'));  // save snapshot

editor.content = 'Hello world';
history.push(editor.save('v2'));

// Undo: restore previous snapshot without knowing its internals.
const prev = history.undo();
editor.restore(prev);
console.log(editor.content);  // 'Hello'

// Redo: go forward again.
const next = history.redo();
editor.restore(next);
console.log(editor.content);  // 'Hello world'`;
}
