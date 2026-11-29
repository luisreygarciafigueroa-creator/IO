import fs from 'node:fs';
import path from 'node:path';

export function resolveStaticAsset(
  roots: string[],
  urlPath: string | string[] | undefined
): string | null {
  const relative = (Array.isArray(urlPath) ? urlPath.join('/') : urlPath)?.replace(/^\/+/, '');
  if (typeof relative !== 'string' || relative.length === 0 || relative.includes('\0')) {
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
