/**
 * COMPOSITE — compone objetos en estructuras de árbol y permite tratar
 * de forma UNIFORME a un elemento individual (hoja) y a un grupo (composite).
 * Aquí archivos y carpetas comparten la interfaz FsNode: a ambos se les
 * puede pedir size(), aunque la carpeta lo calcule sumando a sus hijos.
 */
export interface FsNode {
  readonly name: string;
  readonly isFolder: boolean;
  /** Tamaño en bytes; las carpetas suman el de sus hijos recursivamente. */
  size(): number;
  readonly children?: readonly FsNode[];
}

/** Hoja: un archivo con un tamaño fijo. */
export class FileLeaf implements FsNode {
  readonly isFolder = false;
  constructor(
    readonly name: string,
    private readonly bytes: number,
  ) {}
  size(): number {
    return this.bytes;
  }
}

/** Composite: una carpeta que contiene otros FsNode (archivos u otras carpetas). */
export class Folder implements FsNode {
  readonly isFolder = true;
  constructor(
    readonly name: string,
    readonly children: FsNode[] = [],
  ) {}
  // No distingue hoja de composite: a cada hijo le pide su size() y suma.
  size(): number {
    return this.children.reduce((sum, child) => sum + child.size(), 0);
  }
}

export const SAMPLE_TREE: FsNode = new Folder('frontend-patterns', [
  new Folder('src', [
    new FileLeaf('main.ts', 180),
    new FileLeaf('styles.scss', 2400),
    new Folder('app', [
      new FileLeaf('app.ts', 1100),
      new FileLeaf('app.html', 3200),
      new Folder('patterns', [
        new FileLeaf('singleton.ts', 4100),
        new FileLeaf('observer.ts', 5300),
        new FileLeaf('composite.ts', 3900),
      ]),
    ]),
  ]),
  new Folder('public', [new FileLeaf('favicon.ico', 15086)]),
  new FileLeaf('package.json', 792),
  new FileLeaf('angular.json', 2100),
]);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
