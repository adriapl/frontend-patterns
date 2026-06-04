export interface EditorSnapshotMeta {
  readonly label: string;
  readonly timestamp: string;
  readonly active: boolean;
}

// Memento — immutable snapshot of the editor state.
export class EditorMemento {
  constructor(
    private readonly owner: TextEditor,
    private readonly content: string,
    readonly label: string,
    readonly timestamp = new Date().toLocaleTimeString(),
  ) {}

  restoreTextFor(originator: TextEditor): string {
    if (originator !== this.owner) {
      throw new Error('This memento belongs to a different originator.');
    }
    return this.content;
  }
}

// Originator — knows how to save and restore its own state.
export class TextEditor {
  private _content = '';

  get content(): string { return this._content; }
  set content(v: string) { this._content = v; }

  save(label: string): EditorMemento {
    return new EditorMemento(this, this._content, label);
  }

  restore(m: EditorMemento): void {
    this._content = m.restoreTextFor(this);
  }
}

// Caretaker — manages the history stack, never reads the memento contents.
export class EditorHistory {
  private readonly entries: EditorMemento[] = [];
  private cursor = -1;

  push(m: EditorMemento): void {
    this.entries.splice(this.cursor + 1);
    this.entries.push(m);
    this.cursor = this.entries.length - 1;
  }

  undo(): EditorMemento | null {
    if (!this.canUndo) return null;
    this.cursor--;
    return this.entries[this.cursor];
  }

  redo(): EditorMemento | null {
    if (!this.canRedo) return null;
    this.cursor++;
    return this.entries[this.cursor];
  }

  get canUndo(): boolean { return this.cursor > 0; }
  get canRedo(): boolean { return this.cursor >= 0 && this.cursor < this.entries.length - 1; }
  get snapshots(): readonly EditorSnapshotMeta[] {
    return this.entries
      .map((m, index) => ({ label: m.label, timestamp: m.timestamp, active: index === this.cursor }))
      .reverse();
  }
}
