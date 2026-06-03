/**
 * COMMAND — encapsula una acción como un objeto con execute() y undo().
 * Al guardar los comandos ejecutados en una pila obtenemos deshacer/rehacer
 * "gratis": el invocador no sabe qué hace cada comando, solo lo ejecuta y,
 * cuando toca, lo revierte aplicando su inverso en orden LIFO.
 */
export interface Command {
  readonly label: string;
  execute(value: number): number;
  undo(value: number): number;
}

export const addCommand = (n: number): Command => ({
  label: `+ ${n}`,
  execute: (v) => v + n,
  undo: (v) => v - n,
});

export const subCommand = (n: number): Command => ({
  label: `− ${n}`,
  execute: (v) => v - n,
  undo: (v) => v + n,
});

export const doubleCommand: Command = {
  label: '× 2',
  execute: (v) => v * 2,
  undo: (v) => v / 2,
};

/** Paleta de comandos disponibles en la demo. */
export const COMMANDS: readonly Command[] = [
  addCommand(1),
  addCommand(5),
  subCommand(3),
  doubleCommand,
];
