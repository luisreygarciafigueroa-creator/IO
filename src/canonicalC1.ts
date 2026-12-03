import { sha256Hex } from './sha256.ts';

export const C1_DIGEST_FIELD_NAMES: ReadonlySet<string> = new Set([
  'pass1Hash',
  'pass2Hash',
  'c1Pass1Hash',
  'c1Pass2Hash',
  'corePass1Hash',
  'corePass2Hash',
  'c1CorePass1Hash',
  'c1CorePass2Hash',
  'fixed_point_pass1_hash',
  'fixed_point_c1_hash',
  'reference_manifest_sha256_digest',
  'signature',
  'sha256',
  'digest',
]);

export interface CanonicalC1Options {
  /**
   * When true, enforces rule C-1 §4: numbers must be safe discrete integers
   * in [-2^53 + 1, 2^53 - 1]. Set false only for auxiliary payloads with calibrated metrics.
   */
  discreteIntegersOnly?: boolean;
  /**
   * When true (default), excludes digest/signature metadata fields per rectification R-4.
   */
  excludeDigestFields?: boolean;
  digestFieldNames?: ReadonlySet<string>;
}

function compareUtf16CodeUnits(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function canonicalizeNumber(n: number, discreteIntegersOnly: boolean): string {
  if (!Number.isFinite(n)) {
    throw new Error(`C-1 invalida números no finitos (NaN/Infinity): ${String(n)}`);
  }
  const normalized = Object.is(n, -0) ? 0 : n;
  if (discreteIntegersOnly && !Number.isSafeInteger(normalized)) {
    throw new Error(
      `C-1 §4 exige enteros discretos en [-(2^53-1), 2^53-1]; recibido ${String(n)}`
    );
  }
  return JSON.stringify(normalized);
}

function serializeValue(
  value: unknown,
  opts: Required<CanonicalC1Options>,
  path: string
): string {
  if (value === null) {
    return 'null';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (typeof value === 'number') {
    return canonicalizeNumber(value, opts.discreteIntegersOnly);
  }
  if (typeof value === 'string') {
    return JSON.stringify(value.normalize('NFC'));
  }
  if (Array.isArray(value)) {
    const items = value.map((item, idx) =>
      item === undefined || typeof item === 'function' || typeof item === 'symbol'
        ? 'null'
        : serializeValue(item, opts, `${path}[${idx}]`)
    );
    return `[${items.join(',')}]`;
  }
  if (typeof value === 'object') {
    const record = isPlainObject(value)
      ? value
      : (value as Record<string, unknown>);
    const normalizedEntries = new Map<string, string>();
    for (const [rawKey, rawVal] of Object.entries(record)) {
      if (rawVal === undefined || typeof rawVal === 'function' || typeof rawVal === 'symbol') {
        continue;
      }
      if (opts.excludeDigestFields && opts.digestFieldNames.has(rawKey)) {
        continue;
      }
      const normKey = rawKey.normalize('NFC');
      if (opts.excludeDigestFields && opts.digestFieldNames.has(normKey)) {
        continue;
      }
      if (normalizedEntries.has(normKey)) {
        throw new Error(
          `Colisión de clave tras normalización Unicode NFC en ${path || '<root>'}: "${normKey}"`
        );
      }
      normalizedEntries.set(
        normKey,
        serializeValue(rawVal, opts, path ? `${path}.${normKey}` : normKey)
      );
    }
    const sortedKeys = [...normalizedEntries.keys()].sort(compareUtf16CodeUnits);
    const props = sortedKeys.map((k) => `${JSON.stringify(k)}:${normalizedEntries.get(k)!}`);
    return `{${props.join(',')}}`;
  }
  throw new Error(`Tipo no serializable bajo C-1 en ${path || '<root>'}: ${typeof value}`);
}

/**
 * Strips digest/signature metadata fields recursively from plain objects per R-4.
 */
export function stripDigestFields<T>(
  value: T,
  digestFieldNames: ReadonlySet<string> = C1_DIGEST_FIELD_NAMES
): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripDigestFields(item, digestFieldNames)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (digestFieldNames.has(k) || digestFieldNames.has(k.normalize('NFC'))) {
        continue;
      }
      out[k] = stripDigestFields(v, digestFieldNames);
    }
    return out as T;
  }
  return value;
}

/**
 * Canonical serialization C-1 (TCD §9.1):
 * - RFC 8785 (JCS) key ordering by UTF-16 code units, arrays preserved, minimal JSON
 * - Unicode NFC normalization on all keys and string values
 * - Discrete integer enforcement in [-2^53+1, 2^53-1] when discreteIntegersOnly is enabled
 * - Digest metadata exclusion (R-4) when excludeDigestFields is enabled
 */
export function canonicalizeC1(value: unknown, options: CanonicalC1Options = {}): string {
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol') {
    throw new Error('El valor raíz de canonicalizeC1 debe ser serializable en JSON');
  }
  const opts: Required<CanonicalC1Options> = {
    discreteIntegersOnly: options.discreteIntegersOnly ?? false,
    excludeDigestFields: options.excludeDigestFields ?? true,
    digestFieldNames: options.digestFieldNames ?? C1_DIGEST_FIELD_NAMES,
  };
  return serializeValue(value, opts, '');
}

/**
 * Computes UTF-8 (without BOM) SHA-256 hex digest over canonical C-1 JSON string.
 */
export function sha256C1Hex(
  value: unknown,
  options: CanonicalC1Options = {}
): { canonicalJson: string; hash: string } {
  const canonicalJson = canonicalizeC1(value, options);
  const hash = sha256Hex(canonicalJson);
  return { canonicalJson, hash };
}
