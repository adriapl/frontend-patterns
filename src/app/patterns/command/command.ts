import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { Command, COMMANDS } from './commands';

@Component({
  selector: 'app-command',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="⌨️" name="Command" category="De comportamiento" i18nKey="command">

      <div demo>
        <div class="display">
          <span class="muted">{{ 'command.demo.value' | transloco }}</span>
          <strong class="value">{{ value() }}</strong>
        </div>

        <div class="palette">
          @for (c of commands; track c.label) {
            <button class="btn" (click)="run(c)">{{ c.label }}</button>
          }
        </div>

        <div class="controls">
          <button class="btn" [disabled]="!canUndo()" (click)="undo()">↶ {{ 'command.demo.undo' | transloco }}</button>
          <button class="btn" [disabled]="!canRedo()" (click)="redo()">↷ {{ 'command.demo.redo' | transloco }}</button>
        </div>

        <div class="history">
          <span class="muted">{{ 'command.demo.history' | transloco }}</span>
          @for (h of undoStack(); track $index) {
            <span class="pill done">{{ h.label }}</span>
          }
          @for (h of redoStack().slice().reverse(); track $index) {
            <span class="pill pending">{{ h.label }}</span>
          }
          @if (!undoStack().length && !redoStack().length) {
            <span class="muted">— {{ 'command.demo.empty' | transloco }}</span>
          }
        </div>
      </div>

      <div code>
        <app-code-block title="commands.ts" [code]="commandCode" />
        <app-code-block [title]="'command.demo.invokerTitle' | transloco" [code]="invokerCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .display { display: flex; flex-direction: column; align-items: center; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 12px; padding: 1rem 2rem; width: fit-content; margin-bottom: 1.2rem; }
    .muted { color: var(--text-dim); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; }
    .value { font-size: 2.4rem; font-family: var(--mono); color: var(--accent); }
    .palette, .controls { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .history { display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; }
    .pill { font-family: var(--mono); font-size: 0.75rem; padding: 0.15rem 0.5rem; border-radius: 12px; border: 1px solid var(--border); }
    .pill.done { background: var(--bg-elev); color: var(--text); }
    .pill.pending { color: var(--text-dim); border-style: dashed; opacity: 0.7; }
  `],
})
export default class CommandPattern {
  protected readonly commands = COMMANDS;
  protected readonly value = signal(0);
  protected readonly undoStack = signal<Command[]>([]);
  protected readonly redoStack = signal<Command[]>([]);

  protected readonly canUndo = computed(() => this.undoStack().length > 0);
  protected readonly canRedo = computed(() => this.redoStack().length > 0);

  protected run(cmd: Command): void {
    this.value.update((v) => cmd.execute(v));
    this.undoStack.update((s) => [...s, cmd]);
    this.redoStack.set([]); // una acción nueva invalida el "rehacer"
  }

  protected undo(): void {
    const stack = this.undoStack();
    const cmd = stack.at(-1);
    if (!cmd) return;
    this.value.update((v) => cmd.undo(v));
    this.undoStack.set(stack.slice(0, -1));
    this.redoStack.update((s) => [...s, cmd]);
  }

  protected redo(): void {
    const stack = this.redoStack();
    const cmd = stack.at(-1);
    if (!cmd) return;
    this.value.update((v) => cmd.execute(v));
    this.redoStack.set(stack.slice(0, -1));
    this.undoStack.update((s) => [...s, cmd]);
  }

  protected readonly commandCode = `interface Command {
  label: string;
  execute(value: number): number;
  undo(value: number): number;   // el inverso exacto de execute
}

const addCommand = (n: number): Command => ({
  label: \`+ \${n}\`,
  execute: v => v + n,
  undo:    v => v - n,
});`;

  protected readonly invokerCode = `run(cmd: Command) {
  this.value.update(v => cmd.execute(v));
  this.undoStack.update(s => [...s, cmd]);  // recuerda lo hecho
  this.redoStack.set([]);
}

undo() {                                    // saca el último y lo revierte
  const cmd = this.undoStack().at(-1);
  this.value.update(v => cmd.undo(v));
  // …muévelo a la pila de redo
}`;
}
