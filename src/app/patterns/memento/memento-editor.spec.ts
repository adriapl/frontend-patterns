import { describe, expect, it } from 'vitest';
import { EditorHistory, TextEditor } from './memento-editor';

describe('EditorHistory (Memento)', () => {
  it('undo restores the previous checkpoint, not the current one', () => {
    const editor = new TextEditor();
    const history = new EditorHistory();

    editor.content = 'Hello';
    history.push(editor.save('v1'));

    editor.content = 'Hello world';
    history.push(editor.save('v2'));

    const previous = history.undo();
    expect(previous).not.toBeNull();
    editor.restore(previous!);

    expect(editor.content).toBe('Hello');
  });

  it('redo restores the checkpoint that was undone', () => {
    const editor = new TextEditor();
    const history = new EditorHistory();

    editor.content = 'Hello';
    history.push(editor.save('v1'));
    editor.content = 'Hello world';
    history.push(editor.save('v2'));

    editor.restore(history.undo()!);
    editor.restore(history.redo()!);

    expect(editor.content).toBe('Hello world');
  });

  it('exposes only metadata to caretakers and views', () => {
    const editor = new TextEditor();
    const history = new EditorHistory();

    editor.content = 'private text';
    history.push(editor.save('v1'));

    expect(history.snapshots).toEqual([
      expect.objectContaining({ label: 'v1', active: true }),
    ]);
    expect('content' in history.snapshots[0]).toBe(false);
  });

  it('drops redo history after a new checkpoint', () => {
    const editor = new TextEditor();
    const history = new EditorHistory();

    editor.content = 'one';
    history.push(editor.save('v1'));
    editor.content = 'two';
    history.push(editor.save('v2'));

    editor.restore(history.undo()!);
    editor.content = 'three';
    history.push(editor.save('v3'));

    expect(history.canRedo).toBe(false);
    expect(history.snapshots.map((s) => s.label)).toEqual(['v3', 'v1']);
  });
});
