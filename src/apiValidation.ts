import { isValidNodeId } from './formalRules.ts';
import type { AnnotationsPayload, EvalLabel } from './iomEngine.ts';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_EVAL_LABELS = new Set<string>(['none', 'mirrorOf', 'creates', 'unsure']);

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasForbiddenKeys(record: Record<string, unknown>): boolean {
  return Object.keys(record).some((k) => FORBIDDEN_KEYS.has(k));
}

export function validateRuleCheckBody(
  body: unknown
): { ok: true; source: string; target: string } | { ok: false; error: string } {
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'El cuerpo debe ser un objeto JSON con source y target.' };
  }
  const { source, target } = body;
  if (typeof source !== 'string' || typeof target !== 'string' || !source || !target) {
    return { ok: false, error: 'Se requieren los identificadores de texto source y target.' };
  }
  if (!isValidNodeId(source) || !isValidNodeId(target)) {
    return {
      ok: false,
      error:
        'Formato de identificador inválido. Formato esperado: T01..T13_(adv|ret)_P[0-2] (p. ej. T01_adv_P0).',
    };
  }
  return { ok: true, source, target };
}

export function validateInvarianceBody(
  body: unknown,
  candidateCount: number
): { ok: true; corruptCandidateIndex?: number } | { ok: false; error: string } {
  if (body === undefined) {
    return { ok: true, corruptCandidateIndex: undefined };
  }
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'El cuerpo de /api/invariance debe ser un objeto JSON.' };
  }
  if (body.corruptCandidateIndex === undefined) {
    return { ok: true, corruptCandidateIndex: undefined };
  }
  const idx = body.corruptCandidateIndex;
  if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx >= candidateCount) {
    return {
      ok: false,
      error: `corruptCandidateIndex debe ser un entero entre 0 y ${candidateCount - 1}.`,
    };
  }
  return { ok: true, corruptCandidateIndex: idx };
}

export function validateIndependentEvalBody(
  body: unknown
):
  | { ok: true; annotations?: AnnotationsPayload; minAnnotators: number }
  | { ok: false; error: string } {
  if (body === undefined) {
    return { ok: true, annotations: undefined, minAnnotators: 3 };
  }
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'El cuerpo de /api/independent-eval/score debe ser un objeto JSON.' };
  }

  let minAnnotators = 3;
  if (body.minAnnotators !== undefined) {
    if (
      typeof body.minAnnotators !== 'number' ||
      !Number.isInteger(body.minAnnotators) ||
      body.minAnnotators < 2 ||
      body.minAnnotators > 20
    ) {
      return {
        ok: false,
        error: 'minAnnotators debe ser un entero entre 2 y 20.',
      };
    }
    minAnnotators = body.minAnnotators;
  }

  if (body.annotations === undefined) {
    return { ok: true, annotations: undefined, minAnnotators };
  }

  if (!isPlainRecord(body.annotations) || hasForbiddenKeys(body.annotations)) {
    return { ok: false, error: 'annotations debe ser un objeto JSON válido.' };
  }

  const rawAnnotators = body.annotations.annotators;
  const rawItems = body.annotations.items;
  if (
    !Array.isArray(rawAnnotators) ||
    rawAnnotators.length === 0 ||
    rawAnnotators.length > 20 ||
    !rawAnnotators.every(
      (a) => typeof a === 'string' && a.trim().length > 0 && a.length <= 64 && !FORBIDDEN_KEYS.has(a)
    )
  ) {
    return {
      ok: false,
      error: 'annotations.annotators debe ser un arreglo no vacío de cadenas válidas (máx. 20).',
    };
  }

  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 500) {
    return {
      ok: false,
      error: 'annotations.items debe ser un arreglo no vacío (máx. 500 ítems).',
    };
  }

  const cleanItems: AnnotationsPayload['items'] = [];
  for (const item of rawItems) {
    if (!isPlainRecord(item) || hasForbiddenKeys(item)) {
      return { ok: false, error: 'Cada elemento de annotations.items debe ser un objeto válido.' };
    }
    if (typeof item.id !== 'string' || item.id.trim().length === 0 || item.id.length > 64) {
      return { ok: false, error: 'Cada ítem requiere un identificador id de texto válido.' };
    }
    if (!isPlainRecord(item.annotations) || hasForbiddenKeys(item.annotations)) {
      return {
        ok: false,
        error: `annotations inválido en el ítem ${item.id}.`,
      };
    }
    const cleanMap: Record<string, EvalLabel | null> = {};
    for (const [aid, lab] of Object.entries(item.annotations)) {
      if (FORBIDDEN_KEYS.has(aid)) {
        return { ok: false, error: 'Clave reservada no permitida en anotaciones.' };
      }
      if (lab !== null && (typeof lab !== 'string' || !ALLOWED_EVAL_LABELS.has(lab))) {
        return {
          ok: false,
          error: `Etiqueta inválida en ítem ${item.id} para ${aid}: use none, mirrorOf, creates, unsure o null.`,
        };
      }
      cleanMap[aid] = lab as EvalLabel | null;
    }
    cleanItems.push({
      id: item.id,
      kind: typeof item.kind === 'string' ? item.kind : undefined,
      annotations: cleanMap,
    });
  }

  return {
    ok: true,
    minAnnotators,
    annotations: {
      annotators: [...rawAnnotators],
      status: typeof body.annotations.status === 'string' ? body.annotations.status : undefined,
      items: cleanItems,
    },
  };
}

export function validateQuizScoreBody(
  body: unknown
): { ok: true; answers: Record<string, string> } | { ok: false; error: string } {
  if (body === undefined) {
    return { ok: true, answers: {} };
  }
  if (!isPlainRecord(body)) {
    return { ok: false, error: 'El cuerpo de /api/quiz/score debe ser un objeto JSON.' };
  }
  if (body.answers === undefined) {
    return { ok: true, answers: {} };
  }
  if (!isPlainRecord(body.answers) || hasForbiddenKeys(body.answers)) {
    return { ok: false, error: 'answers debe ser un diccionario clave-valor de cadenas.' };
  }
  const entries = Object.entries(body.answers);
  if (entries.length > 100) {
    return { ok: false, error: 'Demasiadas respuestas enviadas.' };
  }
  const clean: Record<string, string> = {};
  for (const [qid, ans] of entries) {
    if (typeof ans !== 'string' || ans.length > 64) {
      return { ok: false, error: `Respuesta inválida para ${qid}: se espera una cadena corta.` };
    }
    clean[qid] = ans;
  }
  return { ok: true, answers: clean };
}
