import fs from 'node:fs';
import path from 'node:path';

export function hasPathTraversal(urlPath: string): boolean {
  if (urlPath.includes('\0') || urlPath.includes('\\')) {
    return true;
  }
  let current = urlPath;
  for (let round = 0; round < 3; round += 1) {
    if (current.includes('\0') || current.includes('\\')) {
      return true;
    }
    const segments = current.split('/');
    if (segments.some((segment) => segment === '..' || segment === '.')) {
      return true;
    }
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      return true;
    }
  }
  return false;
}

export function resolveStaticAsset(
  roots: string[],
  urlPath: string | string[] | undefined
): string | null {
  const raw = Array.isArray(urlPath) ? urlPath.join('/') : urlPath;
  if (typeof raw !== 'string' || raw.length === 0 || hasPathTraversal(raw)) {
    return null;
  }
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const relative = decoded.replace(/^\/+/, '');
  if (relative.length === 0 || relative.includes('\0') || relative.includes('\\')) {
    return null;
  }
  const segments = relative.split('/');
  if (segments.some((segment) => segment === '..' || segment === '.')) {
    return null;
  }
  for (const root of roots) {
    const rootAbs = path.resolve(root);
    const candidate = path.resolve(rootAbs, relative);
    if (candidate.startsWith(rootAbs + path.sep)) {
      return candidate;
    }
  }
  return null;
}

export function resolveExistingStaticAsset(
  roots: string[],
  urlPath: string | string[] | undefined,
  isFile: (candidate: string) => boolean = (candidate) =>
    fs.existsSync(candidate) && fs.statSync(candidate).isFile()
): string | null {
  for (const root of roots) {
    const candidate = resolveStaticAsset([root], urlPath);
    if (candidate && isFile(candidate)) {
      return candidate;
    }
  }
  return null;
}
