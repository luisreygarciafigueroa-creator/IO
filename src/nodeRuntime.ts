import type * as NodeFs from 'node:fs';
import type * as NodePath from 'node:path';

interface NodeProcessLike {
  cwd?: () => string;
  getBuiltinModule?: (id: string) => unknown;
  versions?: { node?: string };
}

function getNodeProcess(): NodeProcessLike | null {
  const g = globalThis as { process?: NodeProcessLike };
  const proc = g.process;
  if (!proc || typeof proc.cwd !== 'function' || typeof proc.versions?.node !== 'string') {
    return null;
  }
  return proc;
}

function getBuiltin<T>(id: string): T | null {
  const proc = getNodeProcess();
  if (!proc || typeof proc.getBuiltinModule !== 'function') {
    return null;
  }
  return (proc.getBuiltinModule(id) as T | undefined) ?? null;
}

export function isNodeRuntime(): boolean {
  return getNodeProcess() !== null;
}

export function getProjectRoot(): string {
  const proc = getNodeProcess();
  if (!proc?.cwd) {
    throw new Error(
      'No se puede resolver la raíz del proyecto desde el navegador; proporciona los datos precargados.'
    );
  }
  return proc.cwd();
}

export function readNodeTextFile(relPath: string): string {
  const fsMod = getBuiltin<typeof NodeFs>('node:fs');
  const pathMod = getBuiltin<typeof NodePath>('node:path');
  if (!fsMod || !pathMod) {
    throw new Error(
      `Lectura de disco no disponible fuera de Node.js para "${relPath}".`
    );
  }
  return fsMod.readFileSync(pathMod.join(getProjectRoot(), relPath), 'utf-8');
}

export function readNodeJsonFile<T>(relPath: string): T {
  return JSON.parse(readNodeTextFile(relPath)) as T;
}

export function nodeFileExists(relPath: string): boolean {
  const fsMod = getBuiltin<typeof NodeFs>('node:fs');
  const pathMod = getBuiltin<typeof NodePath>('node:path');
  if (!fsMod || !pathMod) {
    return false;
  }
  return fsMod.existsSync(pathMod.join(getProjectRoot(), relPath));
}
