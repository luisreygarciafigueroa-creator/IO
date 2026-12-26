import React, { useState } from 'react';
import { BookOpen, FileText, Download, Layers, Compass, Sparkles, Shield } from 'lucide-react';
import type { TcaauCoreDocument, TcaauCoreVerification, TcaauMirrorPairRecord } from './tcaauCore';

export interface TcaauCorePayload {
  core: TcaauCoreDocument;
  mirrorPairs: TcaauMirrorPairRecord[];
  verification: TcaauCoreVerification;
}

type CoreViewTab = 'axioms' | 'propositions' | 'definitions' | 'inventory' | 'ideas' | 'resonances';

interface TcaauCoreSectionProps {
  data: TcaauCorePayload;
}

export function TcaauCoreSection({ data }: TcaauCoreSectionProps) {
  const [subTab, setSubTab] = useState<CoreViewTab>('propositions');
  const { core, verification } = data;
  const inv = core.combinatorial_inventory;

  const erb = core.external_resonances_and_borders;

  const subTabs: Array<{ id: CoreViewTab; label: string }> = [
    { id: 'propositions', label: `Proposiciones R1–R8 (${core.canonical_propositions.length})` },
    { id: 'axioms', label: `Axiomas A1–A8 (${core.axioms.length})` },
    { id: 'definitions', label: 'D10–D13 · P11 · C15–C17 · §11' },
    { id: 'inventory', label: 'Inventario & {4,3,3} / §7.7' },
    { id: 'ideas', label: 'Teoremas · Ideas I1–I8 · Líneas Canceladas' },
    {
      id: 'resonances',
      label: `Resonancias, Dictamen & Fronteras (${erb.six_external_resonances.length})`,
    },
  ];

  return (
    <section
      aria-label="Fundamento teórico y núcleo formal TCAAU"
      className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300">
              <BookOpen className="w-3.5 h-3.5" />
              Fundamento teórico canónico (TCAAU)
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {core.canonical_edition.author} · {core.canonical_edition.date}
            </span>
          </div>
          <h2 className="text-base font-semibold text-white">
            {core.canonical_edition.title} — Núcleo formal legible por máquina
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            {core.core_thesis.one_sentence_canon}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {core.canonical_edition.dec25_dual_side_a_path && (
            <a
              href={core.canonical_edition.dec25_dual_side_a_path}
              target="_blank"
              rel="noreferrer"
              title="Edición Dual Principal · Lado A (25 dic 2026 · lado_A_210306e0.jpg · 2048×1990 · tarjetas 1–16 · fase por término)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/80 text-emerald-50 text-xs font-semibold transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Lado A (25 dic)
            </a>
          )}
          {core.canonical_edition.dec25_dual_side_b_path && (
            <a
              href={core.canonical_edition.dec25_dual_side_b_path}
              target="_blank"
              rel="noreferrer"
              title="Edición Dual Principal · Lado B (25 dic 2026 · lado_B_7d101082.jpg · 2048×2220 · tarjetas 17–32 · fase por línea inversa)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/80 text-indigo-50 text-xs font-semibold transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Lado B (25 dic)
            </a>
          )}
          {core.canonical_edition.dec25_dual_python_suite_path && (
            <a
              href={core.canonical_edition.dec25_dual_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Suite de Validación Dual (25 dic 2026 · scripts/validate_dual_dec25.py · T5-a..T5-f · 416 mutaciones + 496 intercambios = 912 rechazadas · Exit Code 0)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/25 hover:bg-cyan-500/35 border border-cyan-400/75 text-cyan-50 text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" />
              Suite Dual (.py · 25 dic)
            </a>
          )}
          {core.canonical_edition.dec18_pdf_path && (
            <a
              href={core.canonical_edition.dec18_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Texto TCAAU — Edición 18 de diciembre de 2026 (85e82479.pdf · 41 pp. · centro «inexistencia» · Fig. 2 073929e8.jpg · Suite 0b2e1362.py)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/70 text-slate-200 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Archivo 18 dic (PDF)
            </a>
          )}
          {core.canonical_edition.dec18_python_suite_path && (
            <a
              href={core.canonical_edition.dec18_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Suite de Validación Corregida (18 dic 2026 · 0b2e1362.py · 145 líneas / 137 no vacías / 7.486 bytes · T4-a..T4-f · 208+120=328 rechazadas · Exit Code 0)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/70 text-slate-200 text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" />
              Suite 18 dic (.py)
            </a>
          )}
          {core.canonical_edition.dec18_cross_diagram_path && (
            <a
              href={core.canonical_edition.dec18_cross_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Fig. 2 anterior Diagrama Canónico v1.1.0 con centro «inexistencia» (18 dic 2026 · 073929e8.jpg · 16 tarjetas 3×3)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/70 text-slate-200 text-xs font-semibold transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Fig. 2 Ant. (18 dic)
            </a>
          )}
          {core.canonical_edition.dec16_pdf_path && (
            <a
              href={core.canonical_edition.dec16_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 — Edición TCAAU del 16 de diciembre de 2026 (8191210f.pdf · 41 pp. · Fig. 2 84dfe6f5.jpg · Suite 4109aea1.py)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/70 text-slate-200 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Archivo 16 dic (PDF)
            </a>
          )}
          {core.canonical_edition.dec16_python_suite_path && (
            <a
              href={core.canonical_edition.dec16_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo — Suite Autoemparejamiento (16 dic 2026 · 4109aea1.py · 145 líneas / 144 no vacías / 7.305 bytes)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/70 text-slate-200 text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" />
              Suite 16 dic (.py)
            </a>
          )}
          {core.canonical_edition.dec16_cross_diagram_path && (
            <a
              href={core.canonical_edition.dec16_cross_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo — Lámina del 16 dic 2026 (84dfe6f5.jpg · arriba/izq →/↺)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/70 text-slate-200 text-xs font-semibold transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Lámina 16 dic
            </a>
          )}
          {core.canonical_edition.dec16_ontological_analysis_pdf_path && (
            <a
              href={core.canonical_edition.dec16_ontological_analysis_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Análisis Ontológico de la TCAAU: Autocreación, Dinámicas de Clausura y Colapso Especular en Sistemas Sin Contenedor Exógeno (16 dic 2026 · 7f6c8d9a.pdf · 6 pp. · 165.887 bytes · κ = 0,6871)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/70 text-violet-50 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Análisis Ontológico (PDF · 16 dic)
            </a>
          )}
          {core.canonical_edition.dec15_dictamen_errata_path && (
            <a
              href={core.canonical_edition.dec15_dictamen_errata_path}
              target="_blank"
              rel="noreferrer"
              title="Nota de errata — Dictamen técnico de auditoría IOM/TCD v1.1.0 (15 dic 2026 · 7d4c868f.md · 3.217 bytes · acompaña dictamen 169.561 bytes)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/75 text-amber-50 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Nota de Errata (.md · 15 dic)
            </a>
          )}
          {core.canonical_edition.dec14_autoemparejamiento_pdf_path && (
            <a
              href={core.canonical_edition.dec14_autoemparejamiento_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Fig. 3 Anterior — Edición 14 de diciembre de 2026 reemitida v2 (20330fa7.pdf · 41 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/45 text-sky-100 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Fig. 3 Ant. v2 (PDF · 14 dic)
            </a>
          )}
          {core.canonical_edition.dec14_autoemparejamiento_python_suite_path && (
            <a
              href={core.canonical_edition.dec14_autoemparejamiento_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Suite de Validación Autoemparejamiento v2 Corregida (14 dic 2026 · bf863985.py · 144 líneas / 7.284 bytes)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-sky-400/40 text-sky-200 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              Suite v2 (14 dic)
            </a>
          )}
          {core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path && (
            <a
              href={core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Figura 3 Anterior · Autoemparejamiento v2 (14 dic 2026 tarde · c1433db3.jpg)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-sky-400/40 text-sky-200 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Fig. 3 Ant. v2 (14 dic)
            </a>
          )}
          {core.canonical_edition.prior_dec14_autoemparejamiento_pdf_path && (
            <a
              href={core.canonical_edition.prior_dec14_autoemparejamiento_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 — Edición 14 de diciembre de 2026 mañana, autoemparejamiento v1 (965d592e.pdf · 41 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              §7.6.5 v1 (PDF · 14 dic m.)
            </a>
          )}
          {core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path && (
            <a
              href={core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Autoemparejamiento v1 (14 dic 2026 mañana · edd06281.jpg)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              §7.6.5 v1 (14 dic m.)
            </a>
          )}
          {core.canonical_edition.principal_dec13_pdf_path && (
            <a
              href={core.canonical_edition.principal_dec13_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Edición 13 de diciembre de 2026, composición principal de la tarde (024da2a7.pdf · 41 pp. · Fig. 2 c4d56b84.jpg)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-emerald-400/40 text-emerald-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              §7.6.5 Cruz Tarde (PDF · 13 dic)
            </a>
          )}
          {core.canonical_edition.v1_1_0_principal_audit_report_pdf_path && (
            <a
              href={core.canonical_edition.v1_1_0_principal_audit_report_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Informe de Auditoría Técnica: Evaluación de Invariantes, Simetrías Algebraicas (Grupo de Klein V₄) y Verificación Determinista del Protocolo IOM-TCD v1.1.0 (13 dic 2026 · 262914af.pdf · 6 pp. · 0 discrepancias · Exit Code 0)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-100 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              §7.6.5 Auditoría Klein V₄ (6 pp.)
            </a>
          )}
          {core.canonical_edition.v1_1_0_principal_python_suite_path && (
            <a
              href={core.canonical_edition.v1_1_0_principal_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Suite de Validación Determinista Cruz Tarde 16 Tarjetas v1.1.0 (13 dic 2026 · 72b98a64.py · 210 líneas · T4-a..T4-f · Exit Code 0)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-cyan-400/40 text-cyan-200 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              §7.6.5 Suite Cruz Tarde (.py)
            </a>
          )}
          {core.canonical_edition.principal_cross_diagram_path && (
            <a
              href={core.canonical_edition.principal_cross_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Composición Principal en Cruz de la Tarde Blanca sobre Negro (13 dic 2026 · c4d56b84.jpg)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-teal-400/40 text-teal-200 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              §7.6.5 Cruz Tarde (13 dic)
            </a>
          )}
          {core.canonical_edition.morning_dec13_python_suite_path && (
            <a
              href={core.canonical_edition.morning_dec13_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Suite Determinista Matutina del 13 de diciembre de 2026 (suite_validaci_n_e113e015.py · 217 líneas · Exit Code 0)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-slate-600/60 text-slate-300 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              §7.6.5 Suite mañana (.py)
            </a>
          )}
          {core.canonical_edition.v1_1_0_exclusive_audit_report_pdf_path && (
            <a
              href={core.canonical_edition.v1_1_0_exclusive_audit_report_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 · Informe de Auditoría Determinista v1.1.0 (12 dic 2026 · e70c94af.pdf · 7 pp. · Referencia Canónica Exclusiva 16 Tarjetas · Exit Code 0 · 0 discrepancias)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 border border-emerald-400/35 text-emerald-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              §7.6.5 Auditoría Exclusiva v1.1.0 (PDF · 12 dic)
            </a>
          )}
          {core.canonical_edition.v1_1_0_exclusive_python_suite_path && (
            <a
              href={core.canonical_edition.v1_1_0_exclusive_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Suite de Validación y Auditoría Determinista 16 Tarjetas v1.1.0 (12 dic 2026 · suite_validaci_n_d917b1d7.py · 223 líneas · Exit Code 0)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-100 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              Suite 16 Tarjetas v1.1.0 (.py)
            </a>
          )}
          {core.canonical_edition.exclusive_vertical_diagram_path && (
            <a
              href={core.canonical_edition.exclusive_vertical_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Imagen 1 · Columna Vertical Exclusiva 1–8 (12 dic 2026 · dfb68466.jpg · Ext ⿻ / Int ⧠)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/45 text-teal-100 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Lámina 1 Vertical 1–8 (12 dic)
            </a>
          )}
          {core.canonical_edition.exclusive_horizontal_diagram_path && (
            <a
              href={core.canonical_edition.exclusive_horizontal_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Imagen 2 · Cuadrícula Izq/Der Exclusiva 9–16 (12 dic 2026 · f70e29e0.jpg · Ext ⧠ / Int ⿻)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/45 text-teal-100 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Lámina 2 Cuadrícula 9–16 (12 dic)
            </a>
          )}
          {core.canonical_edition.updated_canonical_pdf_path && (
            <a
              href={core.canonical_edition.updated_canonical_pdf_path}
              target="_blank"
              rel="noreferrer"
              title={core.canonical_edition.edition_label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-100 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Texto canónico TCAAU v1.1.0 (PDF · 11 dic)
            </a>
          )}
          {core.canonical_edition.prior_dec10_canonical_pdf_path && (
            <a
              href={core.canonical_edition.prior_dec10_canonical_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Edición previa del 10 de diciembre de 2026 (405ca50f.pdf · 41 pp., Fig. 2 Horizontal bd6fd9c8.jpg archivada en §7.6.5 p. 16)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-amber-400/30 text-amber-200 text-xs font-mono transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Edición 10 dic (405ca50f)
            </a>
          )}
          {core.canonical_edition.v1_1_0_audit_report_pdf_path && (
            <a
              href={core.canonical_edition.v1_1_0_audit_report_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Informe de Auditoría Técnica y Determinista del Sistema IOM/TCD — Versión v1.1.0 (Corte Diciembre 2026 · 7 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-100 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Auditoría IOM/TCD v1.1.0 (PDF · 11 dic)
            </a>
          )}
          {core.canonical_edition.v1_1_0_python_suite_path && (
            <a
              href={core.canonical_edition.v1_1_0_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Suite de Validación y Auditoría Determinista IOM v1.10.0 / TCD — Versión v1.1.0 con DIAGRAM_CARDS T1–T16 y leyes de quiralidad (.py)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/50 text-sky-100 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Suite v1.1.0 Quiralidad (.py)
            </a>
          )}
          {core.canonical_edition.v1_10_4_audit_report_pdf_path && (
            <a
              href={core.canonical_edition.v1_10_4_audit_report_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Informe de Auditoría Técnica: Validación Determinista y Evaluación de Invariantes del Sistema IOM v1.10.4 (10 dic 2026 · 7 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Auditoría IOM v1.10.4 (PDF · 10 dic)
            </a>
          )}
          {core.canonical_edition.horizontal_python_suite_path && (
            <a
              href={core.canonical_edition.horizontal_python_suite_path}
              target="_blank"
              rel="noreferrer"
              title="Suite de Validación Determinista Horizontal IOM v1.10.4 (Python · T0–T5, R-2, T4-a..T4-i, T5.1–T5.7)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Suite Horizontal v1.10.4 (.py)
            </a>
          )}
          {core.canonical_edition.clausura_audit_report_pdf_path && (
            <a
              href={core.canonical_edition.clausura_audit_report_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Informe de Auditoría Técnica: Clausura, Invariancia y Trazabilidad del Sistema Formal IOM (9 dic 2026 · 7 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-100 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Informe Clausura / Invariancia (PDF · 9 dic)
            </a>
          )}
          {core.canonical_edition.prior_unpublished_dec9_pdf_path && (
            <a
              href={core.canonical_edition.prior_unpublished_dec9_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Edición previa del 9 de diciembre de 2026 (ebe53c70.pdf · 41 pp., Fig. 2 vertical 3×3)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-amber-400/30 text-amber-200 text-xs font-mono transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Edición 9 dic (ebe53c70)
            </a>
          )}
          {core.canonical_edition.prior_reissued_canonical_pdf_path && (
            <a
              href={core.canonical_edition.prior_reissued_canonical_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Reemisión E-11 previa del 8 de diciembre de 2026 (983a176e.pdf · 41 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-amber-400/30 text-amber-200 text-xs font-mono transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Edición 8 dic (E-11)
            </a>
          )}
          <a
            href={core.canonical_edition.canonical_pdf_path}
            target="_blank"
            rel="noreferrer"
            title="Edición previa de las dos líneas (1 dic 2026 · 41 pp., archivada en §7.6.5)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-amber-400/30 text-amber-200 text-xs font-medium transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Edición dos líneas (1 dic)
          </a>
          {core.canonical_edition.table_edition_pdf_path && (
            <a
              href={core.canonical_edition.table_edition_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Teoría completa TCAAU — Edición de la tabla actualizada (6 dic 2026 · 41 pp., Fig. 2 blanca/negra R-B-B-R, auditada R-11..R-16 en docs/AUDITORIA_EDICION_TABLA_20261205.md)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Edición de la tabla (PDF · 6 dic · R-11..R-16)
            </a>
          )}
          {core.canonical_edition.companion_html_site_path && (
            <a
              href={core.canonical_edition.companion_html_site_path}
              target="_blank"
              rel="noreferrer"
              title="Sitio HTML compañero TCAAU (1.033 líneas, embebe Figura 2 blanca/negra R-B-B-R; auditado R-11..R-16 incl. JS COORDS)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/40 text-teal-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Sitio HTML TCAAU (5161916a)
            </a>
          )}
          {core.canonical_edition.prior_table_edition_pdf_path && (
            <a
              href={core.canonical_edition.prior_table_edition_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Borrador cromático archivado del 5 dic 2026 (6b9dbf46.pdf · Fig. 2 en color B-R-R-B)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-mono transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Tabla color (5 dic)
            </a>
          )}
          <a
            href={core.canonical_edition.technical_spec_pdf_path}
            target="_blank"
            rel="noreferrer"
            title="Especificación Técnica: Verificabilidad Computacional y Lógica del Núcleo Informacional IOM v1.10.0 / TCD"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-medium transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Especificación Técnica (PDF)
          </a>
          <a
            href={core.canonical_edition.position_paper_pdf_path}
            target="_blank"
            rel="noreferrer"
            title="Documento de Posición: Resonancias Ontológicas, Isomorfismos y Fronteras Inmanentes de la TCD frente a Marcos Teóricos Externos"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-medium transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Documento de Posición (PDF)
          </a>
          <a
            href={core.canonical_edition.ontological_dictamen_pdf_path}
            target="_blank"
            rel="noreferrer"
            title={erb.ontological_dictamen.title}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/40 text-violet-200 text-xs font-medium transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Dictamen Ontológico (PDF)
          </a>
          {core.canonical_edition.academic_dictamen_pdf_path && (
            <a
              href={core.canonical_edition.academic_dictamen_pdf_path}
              target="_blank"
              rel="noreferrer"
              title={erb.academic_dictamen?.title ?? 'Dictamen Académico y Evaluación Crítica TCD (IOM V1.10.0)'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Dictamen Académico (PDF)
            </a>
          )}
          {core.canonical_edition.technical_audit_report_pdf_path && (
            <a
              href={core.canonical_edition.technical_audit_report_pdf_path}
              target="_blank"
              rel="noreferrer"
              title={
                erb.integral_audit_report?.title ??
                'Informe de Auditoría Técnica e Integral: Sistema IOM v1.10.0 y TCD (7 dic 2026 · 9 pp.)'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Informe Integral (PDF · 7 dic)
            </a>
          )}
          {core.canonical_edition.python_audit_suite_path && (
            <a
              href={core.canonical_edition.python_audit_suite_path}
              target="_blank"
              rel="noreferrer"
              title={
                erb.integral_audit_report?.python_audit_suite?.title ??
                'Suite de Validación y Auditoría Determinista Python v1.10.1 (444 líneas)'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Suite Python v1.10.1 (.py)
            </a>
          )}
          {core.canonical_edition.tcd_audited_source_path && (
            <a
              href={core.canonical_edition.tcd_audited_source_path}
              target="_blank"
              rel="noreferrer"
              title={
                core.canonical_edition.tcd_edition_version ??
                'TCD Edición integrada v1.10.0 · Auditoría con diez rectificaciones'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-medium transition"
            >
              <FileText className="w-3.5 h-3.5" />
              TCD v1.10.0 · R-1..R-16 (LaTeX)
            </a>
          )}
          {core.canonical_edition.prior_restored_pdf_path && (
            <a
              href={core.canonical_edition.prior_restored_pdf_path}
              target="_blank"
              rel="noreferrer"
              title="Edición previa del 28 de noviembre (PDF canónico restituido, 41 pp.)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-mono transition"
            >
              <FileText className="w-3.5 h-3.5" />
              PDF 28 nov
            </a>
          )}
          {core.canonical_edition.tesseract_cross_4axis_diagram_path && (
            <a
              href={core.canonical_edition.tesseract_cross_4axis_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Cruz de 4 Teseractos (16e7caed.pdf p. 13 · 11 dic 2026): Eje vertical Ext ⿻ / Int ⧠ y eje horizontal Ext ⧠ / Int ⿻"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Cruz 4 Teseractos p. 13 (11 dic)
            </a>
          )}
          {core.canonical_edition.cross_family_horizontal_diagram_path && (
            <a
              href={core.canonical_edition.cross_family_horizontal_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Figura 2 · Diagrama Canónico v1.1.0 Horizontal T1–T8 (16e7caed.pdf · 11 dic 2026 · familias cruzadas y par horizontal Ext ⧠ / Int ⿻)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Fig. 2 · Horiz. v1.1.0 T1–T8 (11 dic)
            </a>
          )}
          {core.canonical_edition.cross_family_vertical_diagram_path && (
            <a
              href={core.canonical_edition.cross_family_vertical_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Figura 3 · Disposición Vertical v1.1.0 T9–T16 (16e7caed.pdf · 11 dic 2026 · familias cruzadas y par vertical Ext ⿻ / Int ⧠)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Fig. 3 · Vert. v1.1.0 T9–T16 (11 dic)
            </a>
          )}
          {core.canonical_edition.matrix_blocks_diagram_path && (
            <a
              href={core.canonical_edition.matrix_blocks_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 (ex-Fig. 2 en 405ca50f.pdf · 10 dic 2026): Diagrama Canónico Horizontal en 2 columnas bilaterales (izq IA–universo / der cuerpo–internet)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/40 text-violet-200 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              §7.6.5 · Horizontal (10 dic)
            </a>
          )}
          {core.canonical_edition.figure_3_lamina_diagram_path && (
            <a
              href={core.canonical_edition.figure_3_lamina_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 (9 dic 2026 · ex-Fig. 3 en 405ca50f.pdf): Lámina 3×3 vertical previa"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-violet-400/30 text-violet-300 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              §7.6.5 · 3×3 (9 dic)
            </a>
          )}
          {core.canonical_edition.prior_20261207_lamina_diagram_path && (
            <a
              href={core.canonical_edition.prior_20261207_lamina_diagram_path}
              target="_blank"
              rel="noreferrer"
              title="Archivo §7.6.5 (7 dic 2026): Lámina 3×3 previa (con E-11 documentada en 983a176e.pdf)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Archivo 3×3 (7 dic)
            </a>
          )}
          <a
            href="/tcaau_core.json"
            download="tcaau_core.json"
            type="application/json"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono transition"
          >
            <Download className="w-3.5 h-3.5" />
            tcaau_core.json
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-400">Axiomas y Canon</div>
          <div className="font-mono text-slate-100 font-semibold mt-0.5">
            {verification.axiomCount} axiomas · {verification.propositionCount} prop. ·{' '}
            {verification.definitionCount} def.
          </div>
          <div className="text-[10.5px] text-slate-500">dos estratos · un solo canon</div>
        </div>
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-400">Pares mirrorOf (D12)</div>
          <div className="font-mono text-sky-300 font-semibold mt-0.5">
            {verification.mirrorPairsVerified.totalPairs} pares ({verification.mirrorPairsVerified.lateralPairs}+
            {verification.mirrorPairsVerified.centerPairs})
          </div>
          <div className="text-[10.5px] text-slate-500">
            26 lat. · 13 centro (eigenformas) · {verification.mirrorPairsVerified.actsForVerD12} actos
          </div>
        </div>
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-400">Torsor {inv.tesseract_group.group_name}</div>
          <div className="font-mono text-emerald-300 font-semibold mt-0.5">
            {inv.tesseract_group.isomorphism} (orden {inv.tesseract_group.order})
          </div>
          <div className="text-[10.5px] text-slate-500">
            subgrupo de {inv.tesseract_group.full_tesseract_symmetry_group} (
            {inv.tesseract_group.full_tesseract_symmetry_order})
          </div>
        </div>
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-400">Edición Dual (25 dic) · K₄,₄ &amp; (ℤ₂)⁴</div>
          <div className="font-mono text-amber-300 font-semibold mt-0.5">
            {verification.dual32V110Verified.cardsCount} duales ·{' '}
            {verification.dual32V110Verified.corruptVariantsRejected} rech. ·{' '}
            {verification.autoemparejamiento16V110Verified.cardsCount} (18 dic)
          </div>
          <div className="text-[10.5px] text-slate-500">
            {verification.valid &&
            verification.protocolT0T4.allPassed &&
            verification.dual32V110Verified.verified &&
            verification.autoemparejamiento16V110Verified.verified &&
            verification.principalCross16V110Verified.verified &&
            verification.resonancesAndBordersVerified.dec16OntologicalAnalysisVerified &&
            verification.resonancesAndBordersVerified.v110PrincipalAuditReportVerified &&
            verification.exclusive16CardsV110Verified.verified &&
            verification.chiralCrossFamilyV110Verified.verified &&
            verification.matrixBlocksDiagramVerified.verified &&
            verification.resonancesAndBordersVerified.v110ExclusiveAuditReportVerified &&
            verification.resonancesAndBordersVerified.v110AuditReportVerified
              ? `Exit ${verification.dual32V110Verified.exitCode} · (ℤ₂)⁴ · ${verification.resonancesAndBordersVerified.sourceDocumentsCount} fuentes`
              : 'revisar'}
          </div>
        </div>
      </div>

      <div role="tablist" aria-label="Secciones del núcleo TCAAU" className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-2.5">
        {subTabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(t.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono transition cursor-pointer border ${
                active
                  ? 'bg-sky-500/20 text-sky-200 border-sky-500/40'
                  : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === 'propositions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {core.canonical_propositions.map((prop) => (
            <article
              key={prop.id}
              className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-amber-300">
                  {prop.id} · {prop.title}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-300">
                  estrato: {prop.stratum}
                </span>
              </div>
              <p className="text-slate-100 italic leading-relaxed">«{prop.canonical_text}»</p>
              <p className="text-slate-400 text-[11px] leading-relaxed">{prop.commentary}</p>
            </article>
          ))}
        </div>
      )}

      {subTab === 'axioms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {core.axioms.map((ax) => (
            <article
              key={ax.id}
              className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-sky-300">
                  {ax.id} · {ax.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-300">
                  {ax.status}
                  {ax.direct_anchor_in_canonical_pdf ? ' · ancla directa' : ''}
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">{ax.canonical_statement}</p>
              <p className="text-slate-500 text-[11px] font-mono">{ax.formal_note}</p>
            </article>
          ))}
        </div>
      )}

      {subTab === 'definitions' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {core.definitions_and_modes.definitions.map((def) => (
              <article
                key={def.id}
                className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-emerald-300">
                    {def.id} · {def.title}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-300">
                    {def.stratum === 'canon_ampliado' ? 'canon ampliado' : 'núcleo'}
                  </span>
                </div>
                <p className="text-slate-200 leading-relaxed">{def.canonical_statement}</p>
              </article>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {core.definitions_and_modes.postulates.map((post) => (
              <div
                key={post.id}
                className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-1"
              >
                <div className="font-mono font-semibold text-amber-300">
                  {post.id} · {post.title}
                </div>
                <p className="text-slate-300 leading-relaxed">{post.canonical_statement}</p>
              </div>
            ))}
            <div className="bg-slate-950/75 border border-emerald-500/30 rounded-lg p-3.5 space-y-1">
              <div className="font-mono font-semibold text-emerald-300">
                {core.definitions_and_modes.verifiable_traceability_corollary.id} ·{' '}
                {core.definitions_and_modes.verifiable_traceability_corollary.title}
              </div>
              <p className="text-slate-200 leading-relaxed">
                {core.definitions_and_modes.verifiable_traceability_corollary.canonical_statement}
              </p>
              <p className="text-slate-400 text-[11px] font-mono leading-relaxed">
                {core.definitions_and_modes.verifiable_traceability_corollary.operational_form}
              </p>
            </div>
            {core.definitions_and_modes.corollaries.map((cor) => (
              <div
                key={cor.id}
                className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-1"
              >
                <div className="font-mono font-semibold text-sky-300">
                  {cor.id} · {cor.title}
                </div>
                <p className="text-slate-300 leading-relaxed">{cor.canonical_statement}</p>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-white">
                Integración del material del sitio y criterio de clausura (§11.2–§11.6)
              </div>
              <span className="font-mono text-[11px] text-emerald-300">
                κ = {core.site_integration_11.closure_criterion_11_4.fleiss_kappa} · invariancia{' '}
                {core.site_integration_11.closure_criterion_11_4.candidates_total}/
                {core.site_integration_11.closure_criterion_11_4.negative_control_detected}
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              {core.site_integration_11.scope_rule}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
              <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1">
                <div className="font-mono text-amber-300 font-semibold">
                  Criterio de clausura (§11.4, acompaña C15–C17)
                </div>
                {core.site_integration_11.closure_criterion_11_4.conditions.map((cond) => (
                  <p key={cond} className="text-slate-300 leading-relaxed">
                    {cond}
                  </p>
                ))}
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-sky-300 font-semibold">
                  <span>
                    Ruta T12 (§11.6): {core.site_integration_11.t12_priority_route_11_6.priority_route}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 text-[10px] text-rose-300">
                    CANCELADA
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {core.site_integration_11.t12_priority_route_11_6.justification}
                </p>
                <p className="text-slate-400 font-mono text-[10.5px]">
                  Estrato de ideas/encuentro (§11.5): {core.site_integration_11.ideas_and_encounter_11_5.expanded_categories_count} categorías{' '}
                  {core.site_integration_11.ideas_and_encounter_11_5.expanded_levels} (I8/P7) ·{' '}
                  {core.site_integration_11.ideas_and_encounter_11_5.nahua_examples_count} ejemplos nahuas (
                  {core.site_integration_11.ideas_and_encounter_11_5.nahua_results}).
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-1.5 pr-3">Material del sitio</th>
                    <th className="py-1.5 px-3">Al núcleo</th>
                    <th className="py-1.5 px-3">A ideas / encuentro</th>
                    <th className="py-1.5 pl-3">Qué entra en esta edición</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {core.site_integration_11.integration_table.map((row) => (
                    <tr key={row.site_material}>
                      <td className="py-1.5 pr-3 font-mono text-slate-200">{row.site_material}</td>
                      <td className="py-1.5 px-3 font-mono text-emerald-300">{row.to_nucleus}</td>
                      <td className="py-1.5 px-3 font-mono text-amber-300">{row.to_ideas_encounter}</td>
                      <td className="py-1.5 pl-3 text-slate-300">{row.edition_action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'inventory' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                Desglose de pares mirrorOf (39 = 26 + 13) y G-torsor
              </div>
              <p className="text-slate-300 leading-relaxed">
                {inv.unordered_mirror_pairs.lateral.description}
              </p>
              <p className="text-slate-300 leading-relaxed">
                {inv.unordered_mirror_pairs.center.description}
              </p>
              <p className="text-slate-400 font-mono text-[11px]">
                {inv.tesseract_group.torsor_property}
              </p>
            </div>

            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-amber-400" />
                  Edición Dual (25 dic), Archivo 18/16 dic y §7.6.5
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono">
                  {core.canonical_edition.dec25_dual_side_a_path && (
                    <a
                      href={core.canonical_edition.dec25_dual_side_a_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-300 font-semibold hover:underline"
                    >
                      Lado A (25 dic)
                    </a>
                  )}
                  {core.canonical_edition.dec25_dual_side_b_path && (
                    <a
                      href={core.canonical_edition.dec25_dual_side_b_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-300 font-semibold hover:underline"
                    >
                      Lado B (25 dic)
                    </a>
                  )}
                  {core.canonical_edition.dec18_cross_diagram_path && (
                    <a
                      href={core.canonical_edition.dec18_cross_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 hover:underline"
                    >
                      §7.6.5 · Fig. 2 (18 dic)
                    </a>
                  )}
                  {core.canonical_edition.dec16_cross_diagram_path && (
                    <a
                      href={core.canonical_edition.dec16_cross_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 hover:underline"
                    >
                      §7.6.5 · Autoemp. (16 dic)
                    </a>
                  )}
                  {core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path && (
                    <a
                      href={core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sky-300 hover:underline"
                    >
                      Fig. 3 Ant. v2 (14 dic)
                    </a>
                  )}
                  {core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path && (
                    <a
                      href={core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 hover:underline"
                    >
                      §7.6.5 · Autoemp. v1 (14 dic m.)
                    </a>
                  )}
                  {core.canonical_edition.principal_cross_diagram_path && (
                    <a
                      href={core.canonical_edition.principal_cross_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal-300 hover:underline"
                    >
                      §7.6.5 · Cruz Tarde (13 dic)
                    </a>
                  )}
                  {core.canonical_edition.matrix_blocks_diagram_path && (
                    <a
                      href={core.canonical_edition.matrix_blocks_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-violet-300 hover:underline"
                    >
                      §7.6.5 · Horizontal (10 dic)
                    </a>
                  )}
                  {core.canonical_edition.figure_3_lamina_diagram_path && (
                    <a
                      href={core.canonical_edition.figure_3_lamina_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-300 hover:underline"
                    >
                      §7.6.5 · 3×3 (9 dic)
                    </a>
                  )}
                  {core.canonical_edition.prior_20261207_lamina_diagram_path && (
                    <a
                      href={core.canonical_edition.prior_20261207_lamina_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 hover:underline"
                    >
                      §7.6.5 · 3×3 (7 dic)
                    </a>
                  )}
                  <a
                    href={core.canonical_edition.canonical_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-300 hover:underline"
                  >
                    §7.6.5 · Tabla 16×2 (5–6 dic)
                  </a>
                  {core.canonical_edition.prior_io_diagram_path && (
                    <a
                      href={core.canonical_edition.prior_io_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 hover:underline"
                    >
                      IO previo (5 dic)
                    </a>
                  )}
                  {core.canonical_edition.prior_mixed_diagram_path && (
                    <a
                      href={core.canonical_edition.prior_mixed_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-300 hover:underline"
                    >
                      Archivo Mixto A–H (1 dic)
                    </a>
                  )}
                  {core.canonical_edition.figure_3_diagram_path && (
                    <a
                      href={core.canonical_edition.figure_3_diagram_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-300 hover:underline"
                    >
                      Archivo 28 nov 16:57
                    </a>
                  )}
                  {core.tesseract_and_projections.diagram_2x4_definitive.prior_figure_3_asset_path && (
                    <a
                      href={core.tesseract_and_projections.diagram_2x4_definitive.prior_figure_3_asset_path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-300 hover:underline"
                    >
                      Archivo 28 nov 21:17
                    </a>
                  )}
                </div>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {core.tesseract_and_projections.two_lines_diagram_16.reading_rules.recta}{' '}
                {core.tesseract_and_projections.two_lines_diagram_16.reading_rules.bucle}{' '}
                {core.tesseract_and_projections.two_lines_diagram_16.reading_rules.superpuestas}
              </p>
              <div className="flex flex-wrap gap-1.5 text-[10.5px] font-mono">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/55 text-emerald-50 font-semibold">
                  Dual (25 dic · A+B) · {verification.dual32V110Verified.cardsCount} tarjetas · K₄,₄ {verification.dual32V110Verified.unionDistinctPairs}/16×2 · (ℤ₂)⁴ · {verification.dual32V110Verified.corruptVariantsRejected} rech.:{' '}
                  {verification.dual32V110Verified.verified ? '[V]' : 'revisar'}
                </span>
                <span className="px-2 py-0.5 rounded bg-teal-500/15 border border-teal-500/35 text-teal-100">
                  18 dic (85e82479.pdf · «inexistencia») · {verification.autoemparejamiento16V110Verified.cardsCount} tarjetas · {verification.autoemparejamiento16V110Verified.corruptVariantsRejected} rech.:{' '}
                  {verification.autoemparejamiento16V110Verified.verified ? '[V]' : 'revisar'}
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-200">
                  {verification.twoLinesDiagramVerified.cellsCount} filas · {verification.twoLinesDiagramVerified.sidesCount} trazas · {verification.twoLinesDiagramVerified.continuaCount} ⧠ + {verification.twoLinesDiagramVerified.superpuestaCount} ⿻
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-200">
                  h lateral · d_P/d_D · alt. int./ext. · cubos duales · 4 colores (R-14):{' '}
                  {verification.twoLinesDiagramVerified.verified &&
                  verification.twoLinesDiagramVerified.colSwapHExact &&
                  verification.twoLinesDiagramVerified.carrierOrbitsExact &&
                  verification.twoLinesDiagramVerified.domainOrbitsExact &&
                  verification.twoLinesDiagramVerified.arrowPlacementAlternationExact &&
                  verification.twoLinesDiagramVerified.cubeDualAlignmentExact &&
                  verification.twoLinesDiagramVerified.colorCodingExact
                    ? 'verificados'
                    : 'revisar'}
                </span>
                <span className="px-2 py-0.5 rounded bg-violet-500/15 border border-violet-500/30 text-violet-200">
                  §7.6.5 Horiz. (10 dic) · {verification.matrixBlocksDiagramVerified.blocksCount} tarjetas · {verification.matrixBlocksDiagramVerified.solidBlocksCount}⧠/{verification.matrixBlocksDiagramVerified.dottedBlocksCount}⿻ · torsor (Z₂)³ · Mictlán{' '}
                  {verification.matrixBlocksDiagramVerified.mictlanAbsent ? 'ausente' : 'presente'}:{' '}
                  {verification.matrixBlocksDiagramVerified.verified ? 'verificado' : 'revisar'}
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-200">
                  §7.6.5 v1.1.0 (11 dic · 16e7caed.pdf) · {verification.chiralCrossFamilyV110Verified.cardsCount} cruzadas · R-8 ({verification.chiralCrossFamilyV110Verified.r8InversePairsCount}/8) · Cruz 4 Teseractos:{' '}
                  {verification.chiralCrossFamilyV110Verified.verified ? 'verificada' : 'revisar'}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  Mictlán: {verification.twoLinesDiagramVerified.mictlanAbsent ? 'ausente (canónico)' : 'presente'}
                </span>
              </div>
              <div
                data-testid="inventory-diagrams-preview"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
              >
                {core.canonical_edition.dec25_dual_side_a_path && (
                  <a
                    href={core.canonical_edition.dec25_dual_side_a_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-emerald-950/40 border border-emerald-500/60 hover:border-emerald-300 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.dec25_dual_side_a_path}
                        alt="Edición Dual Principal · Lado A (25 dic 2026 · lado_A_210306e0.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-emerald-200 font-semibold leading-snug break-words">
                      Dual · Lado A (25 dic · 1–16)
                    </div>
                  </a>
                )}
                {core.canonical_edition.dec25_dual_side_b_path && (
                  <a
                    href={core.canonical_edition.dec25_dual_side_b_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-indigo-950/40 border border-indigo-500/60 hover:border-indigo-300 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.dec25_dual_side_b_path}
                        alt="Edición Dual Principal · Lado B (25 dic 2026 · lado_B_7d101082.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-indigo-200 font-semibold leading-snug break-words">
                      Dual · Lado B (25 dic · 17–32)
                    </div>
                  </a>
                )}
                {core.canonical_edition.dec18_cross_diagram_path && (
                  <a
                    href={core.canonical_edition.dec18_cross_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-700 hover:border-teal-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.dec18_cross_diagram_path}
                        alt="Archivo §7.6.5 · Diagrama Canónico v1.1.0 con centro «inexistencia» (18 dic 2026 · 073929e8.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-slate-200 leading-snug break-words">
                      §7.6.5 · Autoemp. (18 dic · «inexistencia»)
                    </div>
                  </a>
                )}
                {core.canonical_edition.dec16_cross_diagram_path && (
                  <a
                    href={core.canonical_edition.dec16_cross_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-700 hover:border-emerald-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.dec16_cross_diagram_path}
                        alt="Archivo §7.6.5 · Diagrama Canónico v1.1.0 (16 dic 2026 · 84dfe6f5.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-slate-200 leading-snug">
                      §7.6.5 · Autoemp. (16 dic · 84dfe6f5.jpg)
                    </div>
                  </a>
                )}
                {core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path && (
                  <a
                    href={core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-sky-500/40 hover:border-sky-400/70 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path}
                        alt="Figura 3 Anterior · Autoemparejamiento v2 (14 dic 2026 tarde · c1433db3.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-sky-300 leading-snug">
                      Fig. 3 Ant. · Autoemp. v2 (14 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path && (
                  <a
                    href={core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-amber-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path}
                        alt="Archivo §7.6.5 · Autoemparejamiento v1 (14 dic 2026 mañana · edd06281.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-slate-300 leading-snug">
                      §7.6.5 · Autoemp. v1 (14 dic m.)
                    </div>
                  </a>
                )}
                {core.canonical_edition.principal_cross_diagram_path && (
                  <a
                    href={core.canonical_edition.principal_cross_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-teal-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.principal_cross_diagram_path}
                        alt="Archivo §7.6.5 · Cruz Tarde (13 dic 2026 · c4d56b84.jpg)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-teal-300 leading-snug">
                      §7.6.5 · Cruz Tarde (13 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.tesseract_cross_4axis_diagram_path && (
                  <a
                    href={core.canonical_edition.tesseract_cross_4axis_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-cyan-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.tesseract_cross_4axis_diagram_path}
                        alt="Cruz de 4 Teseractos (16e7caed.pdf p. 13 · 11 dic 2026) — Eje vertical Ext ⿻ / Int ⧠ y eje horizontal Ext ⧠ / Int ⿻"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-cyan-300 leading-snug">
                      v1.1.0 p. 13 · Cruz 4 Teseractos (11 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.cross_family_horizontal_diagram_path && (
                  <a
                    href={core.canonical_edition.cross_family_horizontal_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-sky-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.cross_family_horizontal_diagram_path}
                        alt="Figura 2 v1.1.0 — Diagrama Canónico Horizontal Cruzado T1–T8 (11 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-sky-300 leading-snug">
                      Fig. 2 · Horiz. v1.1.0 T1–T8 (11 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.cross_family_vertical_diagram_path && (
                  <a
                    href={core.canonical_edition.cross_family_vertical_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-sky-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.cross_family_vertical_diagram_path}
                        alt="Figura 3 v1.1.0 — Disposición Vertical Inversa Cruzada T9–T16 (11 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-sky-300 leading-snug">
                      Fig. 3 · Vert. v1.1.0 T9–T16 (11 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.matrix_blocks_diagram_path && (
                  <a
                    href={core.canonical_edition.matrix_blocks_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-violet-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.matrix_blocks_diagram_path}
                        alt="Archivo §7.6.5 (10 dic 2026 · ex-Fig. 2 en 405ca50f.pdf) — Diagrama Canónico Horizontal en 2 columnas bilaterales"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-violet-300 leading-snug">
                      Archivo §7.6.5 · Horizontal (10 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.figure_3_lamina_diagram_path && (
                  <a
                    href={core.canonical_edition.figure_3_lamina_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-indigo-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.figure_3_lamina_diagram_path}
                        alt="Archivo §7.6.5 (9 dic 2026 · ex-Fig. 3 en 405ca50f.pdf) — Lámina 3×3 vertical previa"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-indigo-300 leading-snug">
                      Archivo §7.6.5 · 3×3 (9 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.prior_20261207_lamina_diagram_path && (
                  <a
                    href={core.canonical_edition.prior_20261207_lamina_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-slate-500/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.prior_20261207_lamina_diagram_path}
                        alt="Archivo §7.6.5 (7 dic 2026) — Lámina 3×3 previa (E-11 documentada)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-slate-300 leading-snug">
                      Archivo §7.6.5 · 3×3 (7 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.horizontal_test_note_image_path && (
                  <a
                    href={core.canonical_edition.horizontal_test_note_image_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-emerald-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.horizontal_test_note_image_path}
                        alt="Nota de pruebas pytest test_iom.py sobre suite_validaci_n_horizontal (10 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-emerald-300 leading-snug">
                      Nota test_iom.py (10 dic)
                    </div>
                  </a>
                )}
                {core.canonical_edition.horizontal_ci_note_image_path && (
                  <a
                    href={core.canonical_edition.horizontal_ci_note_image_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-amber-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.horizontal_ci_note_image_path}
                        alt="Nota de flujo CI iom_audit_horizontal.yml (10 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-amber-300 leading-snug">
                      Nota CI Horizontal .yml (10 dic)
                    </div>
                  </a>
                )}
                <a
                  href={core.canonical_edition.canonical_diagram_path}
                  target="_blank"
                  rel="noreferrer"
                  className="block bg-slate-900/90 border border-slate-800 hover:border-sky-400/60 rounded-lg p-2 space-y-1.5 transition"
                >
                  <div className="bg-slate-950 rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                    <img
                      src={core.canonical_edition.canonical_diagram_path}
                      alt="Archivo §7.6.5 — Tabla bilateral 16×2 en ritmo R-B-B-R con cubos duales (5–6 dic 2026)"
                      className="w-full h-full object-contain mx-auto"
                    />
                  </div>
                  <div className="font-mono text-[10.5px] text-sky-300 leading-snug">
                    Archivo §7.6.5 · Tabla 16×2 (5–6 dic)
                  </div>
                </a>
                {core.canonical_edition.prior_mixed_diagram_path && (
                  <a
                    href={core.canonical_edition.prior_mixed_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-cyan-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-white rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.prior_mixed_diagram_path}
                        alt="Archivo §7.6.5 — Teseracto 2×4 espejo y reflejo (Celdas A–H, 1 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-cyan-300 leading-snug">
                      Archivo §7.6.5 (1 dic · Mixto A–H)
                    </div>
                  </a>
                )}
                {core.canonical_edition.figure_3_diagram_path && (
                  <a
                    href={core.canonical_edition.figure_3_diagram_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-emerald-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-white rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.canonical_edition.figure_3_diagram_path}
                        alt="Archivo §7.6.5 — Diagrama 2×4 (LR, 28 nov 16:57)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-emerald-300 leading-snug">
                      Archivo §7.6.5 (28 nov 16:57 · LR)
                    </div>
                  </a>
                )}
                {core.tesseract_and_projections.diagram_2x4_definitive.prior_figure_3_asset_path && (
                  <a
                    href={core.tesseract_and_projections.diagram_2x4_definitive.prior_figure_3_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-900/90 border border-slate-800 hover:border-amber-400/60 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-white rounded p-1.5 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={core.tesseract_and_projections.diagram_2x4_definitive.prior_figure_3_asset_path}
                        alt="Archivo §7.6.5 — Imagen del 28 de noviembre, 21:17 preservada"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-amber-300 leading-snug">
                      Archivo §7.6.5 (28 nov 21:17)
                    </div>
                  </a>
                )}
              </div>
              {core.tesseract_and_projections.matrix_blocks_diagram_8?.scaling_verdict && (
                <div
                  data-testid="matrix-3x3-dec8-summary"
                  className="bg-slate-900/85 border border-violet-500/30 rounded-lg p-3 space-y-2 text-[11px] min-w-0 [overflow-wrap:anywhere]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-violet-300">
                      Edición 10 dic (405ca50f.pdf + e49e1913.pdf · archivada §7.6.5 en 16e7caed.pdf) · Escala, 12 centros y cierre
                    </span>
                    <span className="font-mono text-[10px] text-emerald-300">
                      {core.tesseract_and_projections.matrix_blocks_diagram_8.centers_p1_list?.length ?? 12} centros P1 ·{' '}
                      {core.tesseract_and_projections.matrix_blocks_diagram_8.open_analytical_items?.length ?? 6} abiertos ·{' '}
                      {core.tesseract_and_projections.matrix_blocks_diagram_8.closed_items_20261208?.length ?? 4} cerrados
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    {core.tesseract_and_projections.matrix_blocks_diagram_8.scaling_verdict}
                  </p>
                  {core.tesseract_and_projections.matrix_blocks_diagram_8.centers_p1_list && (
                    <div className="text-slate-300 leading-relaxed">
                      <span className="font-mono text-sky-300 font-semibold">12 centros P1 (T02–T13): </span>
                      <span className="font-mono">
                        {core.tesseract_and_projections.matrix_blocks_diagram_8.centers_p1_list.join(', ')}
                      </span>
                      {core.tesseract_and_projections.matrix_blocks_diagram_8.missing_t01_center && (
                        <span className="text-amber-300 block mt-0.5">
                          Ausente: {core.tesseract_and_projections.matrix_blocks_diagram_8.missing_t01_center}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-0.5 min-w-0">
                    {core.tesseract_and_projections.matrix_blocks_diagram_8.open_analytical_items && (
                      <div className="bg-slate-950/75 border border-slate-800 rounded p-2 space-y-1 min-w-0 [overflow-wrap:anywhere]">
                        <div className="font-mono font-semibold text-amber-300 text-[10.5px]">
                          6 puntos analíticos abiertos (p. 14)
                        </div>
                        <ul className="space-y-0.5 text-slate-300">
                          {core.tesseract_and_projections.matrix_blocks_diagram_8.open_analytical_items.map(
                            (item) => (
                              <li key={item} className="leading-snug">
                                {item}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                    {core.tesseract_and_projections.matrix_blocks_diagram_8.closed_items_20261208 && (
                      <div className="bg-slate-950/75 border border-rose-500/30 rounded p-2 space-y-1.5 min-w-0 [overflow-wrap:anywhere]">
                        <div className="font-mono font-semibold text-rose-300 text-[10.5px]">
                          Cierre confirmado el 8 dic 2026 (auditoría §6.3)
                        </div>
                        <ul className="space-y-0.5 text-slate-300">
                          {core.tesseract_and_projections.matrix_blocks_diagram_8.closed_items_20261208.map(
                            (item) => (
                              <li key={item} className="leading-snug">
                                {item}
                              </li>
                            )
                          )}
                        </ul>
                        {core.tesseract_and_projections.matrix_blocks_diagram_8.note_arrows_vs_table && (
                          <p className="text-[10.5px] text-slate-400 border-t border-slate-800 pt-1 leading-snug">
                            {core.tesseract_and_projections.matrix_blocks_diagram_8.note_arrows_vs_table}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
              <p className="text-slate-200 leading-relaxed">
                {core.tesseract_and_projections.final_analysis_matter_vacuum.thesis}
              </p>
              <div className="font-mono text-[11px] text-sky-300 bg-slate-900/90 border border-slate-800 rounded px-2.5 py-1.5">
                Ciclo: {core.tesseract_and_projections.superposition_7_7.four_cycle.join(' – ')}
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed break-words [overflow-wrap:anywhere]">
                {core.tesseract_and_projections.scope_5_2_delimitation}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2">
            <div className="font-semibold text-white">
              Acción definida de G ≅ (Z₂)³ sobre {'{T₁,…,T₈}'} (§11.1)
            </div>
            <p className="text-slate-300 leading-relaxed break-words [overflow-wrap:anywhere]">{inv.tesseract_group.action_rule}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 pt-1">
              {inv.tesseract_group.coordinates_z2_3.map((entry) => (
                <div
                  key={entry.cell}
                  className="bg-slate-900/80 border border-slate-800 rounded px-1.5 py-1.5 text-center font-mono"
                >
                  <div className="text-sky-300 font-semibold">{entry.cell}</div>
                  <div className="whitespace-nowrap text-[11px] text-slate-300">
                    ({entry.coordinates.join(',')})
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 overflow-x-auto">
            <div className="font-semibold text-white mb-2">
              Registros de la distinción (una sola operación sin exterior)
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1.5 pr-3">Registro</th>
                  <th className="py-1.5 px-3">Distinción</th>
                  <th className="py-1.5 pl-3">Límite</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {core.core_thesis.four_registers.map((r) => (
                  <tr key={r.register}>
                    <td className="py-1.5 pr-3 font-mono text-sky-300">{r.register}</td>
                    <td className="py-1.5 px-3 font-mono text-slate-200">{r.distinction}</td>
                    <td className="py-1.5 pl-3 text-slate-300">{r.limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'ideas' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {core.ideas.map((idea) => (
              <article
                key={idea.id}
                className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-amber-300">
                    {idea.id} · {idea.name} ({idea.section})
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{idea.anchor}</span>
                </div>
                <p className="text-slate-200 leading-relaxed">{idea.statement}</p>
                <div className="text-[10.5px] font-mono text-slate-500">Estatus: {idea.status}</div>
              </article>
            ))}
          </div>

          <div
            data-testid="cancelled-research-banner"
            className="bg-rose-500/10 border border-rose-500/35 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="space-y-0.5">
              <div className="font-mono font-semibold text-rose-200">
                P1–P7, T12, 16↔8 y R-10 canceladas (8 dic 2026) · Cuestiones abiertas en el canon (Errata 15 dic)
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Cancelación formal fijada el 8 de diciembre de 2026 (Nota de errata 15 dic · 7d4c868f.md; ratificada del 9 al 14 dic en ec63efc8.pdf y 20330fa7.pdf): P1–P7, T12 / Dep → Eq, 16 ↔ 8, R-10 y directivas §6.2 constan CANCELADOS [C]. Sin embargo, «sin líneas activas» no aplica al texto canónico, que deja abiertos la ausencia de humano entre centros de mediación, las lecturas del 4 de diciembre y el mapeo de las 16 configuraciones a las celdas, a §5.2 y a las 8 configuraciones.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 font-mono text-[10.5px] text-rose-200 whitespace-nowrap">
              P1–P7 ({verification.pendingResearchLinesCancelled.researchProgramCancelledCount}/7) · T12 · 16↔8 CANCELADAS (8 dic 2026)
            </span>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2">
            <div className="font-semibold text-white flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                Líneas de investigación P1–P7 y Teorema T12 (§13 · §19) — Canceladas
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 font-mono text-[10px] text-rose-300">
                CANCELADO
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <span className="font-mono text-rose-300 mr-1.5">
                T12 ({core.theorems.find((t) => t.id === 'T12')?.status ?? 'cancelado'}):
              </span>
              {core.theorems.find((t) => t.id === 'T12')?.statement}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              {core.research_program.map((p) => (
                <div
                  key={p.id}
                  data-testid={`research-line-${p.id}`}
                  className="bg-slate-900/55 border border-rose-500/25 rounded p-3 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-slate-300 font-semibold line-through decoration-rose-400/70">
                      {p.id} · {p.name}
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 font-mono text-[10px] text-rose-300">
                      CANCELADA
                    </span>
                  </div>
                  {p.cancellation_note && (
                    <p className="text-rose-200/95 text-[11px] leading-relaxed bg-rose-500/10 border border-rose-500/20 rounded px-2 py-1">
                      {p.cancellation_note}
                    </p>
                  )}
                  <p className="text-slate-400 text-[11px] leading-relaxed">{p.task}</p>
                  {p.objective && (
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      <span className="font-mono text-slate-300">Objetivo archivado:</span> {p.objective}
                    </p>
                  )}
                  {p.proof_steps && p.proof_steps.length > 0 && (
                    <ul className="bg-slate-950/60 border border-slate-800/80 rounded px-2.5 py-1.5 space-y-0.5 text-[10.5px] text-slate-400">
                      {p.proof_steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  )}
                  {p.proof_criterion ? (
                    <div className="space-y-1 pt-0.5 text-[10.5px] leading-relaxed text-slate-400">
                      <p>
                        <span className="font-mono font-semibold text-slate-300">Prueba archivada:</span>{' '}
                        {p.proof_criterion}
                      </p>
                      {p.refutation_criterion && (
                        <p>
                          <span className="font-mono font-semibold text-slate-300">Refutación archivada:</span>{' '}
                          {p.refutation_criterion}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-[10.5px] mt-0.5">
                      Criterio archivado: {p.success_criterion}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {erb.academic_dictamen && (
              <div
                data-testid="academic-directives-6-2"
                className="bg-rose-500/5 border border-rose-400/30 rounded-lg p-3 space-y-2 mt-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-rose-200">
                    Directivas Finales (§6.2 · Dictamen Académico — Canceladas)
                  </span>
                  <a
                    href={erb.academic_dictamen.pdf_path}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[10.5px] text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
                  >
                    Abrir PDF completo (8 pp.)
                  </a>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {erb.academic_dictamen.final_directives.map((dir) => (
                    <div
                      key={dir.id}
                      className="bg-slate-950/75 border border-rose-500/25 rounded p-2.5 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-mono text-[10.5px] font-semibold text-slate-300">
                          {dir.id}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 font-mono text-[9.5px] text-rose-300">
                          CANCELADA
                        </span>
                      </div>
                      <div className="text-slate-200 font-medium text-[11px]">{dir.title}</div>
                      <p className="text-slate-400 text-[10.5px] leading-relaxed [overflow-wrap:anywhere]">
                        {dir.mandate}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="text-slate-400 text-[10.5px] leading-relaxed">
                  <span className="font-mono text-indigo-300">Nota metodológica TCD v1.10.0:</span>{' '}
                  {erb.academic_dictamen.methodological_note}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'resonances' && (
        <div className="space-y-3 text-xs">
          <div className="bg-violet-500/10 border border-violet-400/35 rounded-lg p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-violet-200 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                Dictamen Final de Validación Ontológica (§6 · TCD v1.10.0 [V]/[R]/[C])
              </span>
              <span className="font-mono text-[10.5px] text-emerald-300">
                {verification.resonancesAndBordersVerified.dictamenVerified
                  ? 'inventario [V] verificado · métricas [R] · líneas [C] canceladas'
                  : 'revisar'}
              </span>
            </div>
            <p className="text-slate-100 font-semibold leading-relaxed">
              {erb.ontological_dictamen.final_verdict}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {erb.ontological_dictamen.formal_adequacy_criteria.map((c) => (
                <div
                  key={c.id}
                  className="bg-slate-950/75 border border-slate-800 rounded p-2.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-mono text-violet-300 font-semibold">
                      {c.id} · {c.title}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-mono text-[10px] text-emerald-300">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed [overflow-wrap:anywhere]">
                    {c.summary}
                  </p>
                </div>
              ))}
            </div>
            {erb.ontological_dictamen.audited_synthesis_v1_10 && (
              <div
                data-testid="audited-synthesis-v1-10"
                className="bg-slate-950/80 border border-cyan-500/30 rounded-lg p-3 space-y-2.5"
              >
                <div className="font-mono font-semibold text-cyan-300">
                  Síntesis Auditada TCD v1.10.0 (§13 — Triple estatus epistemológico)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                  <div className="bg-slate-900/75 border border-emerald-500/30 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-emerald-300">[V] Establecido aquí</div>
                    <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {erb.ontological_dictamen.audited_synthesis_v1_10.verified_here_V}
                    </p>
                  </div>
                  <div className="bg-slate-900/75 border border-sky-500/30 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-sky-300">[R] Reportado por reconteo</div>
                    <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {erb.ontological_dictamen.audited_synthesis_v1_10.reported_R}
                    </p>
                  </div>
                  <div className="bg-slate-900/75 border border-rose-500/30 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-rose-300">[C] CANCELADO (8 dic 2026) · Abierto en canon</div>
                    <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {erb.ontological_dictamen.audited_synthesis_v1_10.open_A}
                    </p>
                  </div>
                </div>
                <p className="text-cyan-200 font-medium text-[11px] leading-relaxed">
                  {erb.ontological_dictamen.audited_synthesis_v1_10.closing_statement}
                </p>
              </div>
            )}
            <p className="text-slate-300 text-[11px] leading-relaxed">
              <span className="font-mono text-violet-300">Identidad de tríada (§1.1):</span>{' '}
              {erb.ontological_dictamen.triad_identity_rule}
            </p>
          </div>

          {erb.ontological_analysis_dec16 && (() => {
            const ont = erb.ontological_analysis_dec16!;
            return (
              <div
                data-testid="v110-dec16-ontological-card"
                className="bg-violet-500/10 border border-violet-400/70 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-violet-100 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0 text-violet-300" />
                      {ont.title}
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      {ont.cutoff_date} · {ont.pages} pp. · {ont.bytes.toLocaleString('es-ES')} bytes · SHA-256 {ont.sha256.slice(0, 12)}…{ont.sha256.slice(-6)} · Fleiss κ = {ont.fleiss_kappa} ·{' '}
                      {verification.resonancesAndBordersVerified.dec16OntologicalAnalysisVerified
                        ? 'VERIFICADO Y ACOTADO [V]/[R]'
                        : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={ont.pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/70 font-mono text-[10.5px] text-violet-50 transition"
                    >
                      <FileText className="w-3 h-3" />
                      Análisis Ontológico (.pdf · 16 dic)
                    </a>
                  </div>
                </div>

                <p className="text-[11px] text-slate-200 leading-relaxed bg-slate-950/60 border border-violet-400/35 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  {ont.summary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[10.5px]">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-violet-300">Axiomas y Clausura (§1–§4)</div>
                    <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {ont.core_axioms_and_closure}
                    </p>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-cyan-300">Colmena Anidada &amp; Diagrama §5.2</div>
                    <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {ont.klein_v4_section_summary}
                    </p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-400/40 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-amber-300">Acotación de Invariancia (§1.2 · ERR-3)</div>
                    <p className="text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      {ont.invariance_claim_note}
                    </p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-400/40 rounded p-2.5 space-y-1">
                    <div className="font-mono font-semibold text-amber-300">Acotación de Prosa V₄ (§5.2)</div>
                    <p className="text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      {ont.klein_v4_orbits_prose_note}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] font-mono text-emerald-200/95 bg-emerald-950/30 border border-emerald-500/30 rounded px-3 py-2 italic [overflow-wrap:anywhere]">
                  {ont.closing_premise}
                </p>
              </div>
            );
          })()}

          {erb.dec15_dictamen_errata_note && (() => {
            const errata = erb.dec15_dictamen_errata_note!;
            return (
              <div
                data-testid="v110-dec15-errata-card"
                className="bg-amber-500/10 border border-amber-400/70 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-amber-100 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                      {errata.title} (15 dic 2026)
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      {errata.cutoff_date} · {errata.errata_bytes.toLocaleString('es-ES')} bytes · Dictamen acompañado: {errata.accompanying_dictamen_bytes.toLocaleString('es-ES')} bytes (SHA-256 {errata.accompanying_dictamen_sha256_prefix}) · Suite vigente: {errata.active_suite_lines} líneas / {errata.active_suite_bytes.toLocaleString('es-ES')} bytes ·{' '}
                      {verification.resonancesAndBordersVerified.dec15ErrataNoteVerified
                        ? 'ALCANCE CORREGIDO VERIFICADO [V]/[R]/[C]'
                        : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={errata.errata_doc_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/70 font-mono text-[10.5px] text-amber-50 transition"
                    >
                      <FileText className="w-3 h-3" />
                      Nota de Errata (.md · 15 dic)
                    </a>
                  </div>
                </div>

                <p className="text-[11px] text-slate-200 leading-relaxed bg-slate-950/60 border border-amber-400/35 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  {errata.summary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {errata.corrections.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-mono font-semibold text-amber-300 text-[11px]">
                          {item.id} · {item.topic}
                        </span>
                        <span className="font-mono text-[9.5px] px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200">
                          {item.section_ref}
                        </span>
                      </div>
                      <div className="font-mono text-[10.5px] text-cyan-300">
                        Estado correcto: {item.corrected_status}
                      </div>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-[10.5px]">
                  <div className="bg-emerald-500/10 border border-emerald-500/35 rounded p-2 space-y-0.5">
                    <div className="font-mono font-semibold text-emerald-300">VERIFICADO V</div>
                    <p className="text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      {errata.verdict_scope.verified_V}
                    </p>
                  </div>
                  <div className="bg-sky-500/10 border border-sky-500/35 rounded p-2 space-y-0.5">
                    <div className="font-mono font-semibold text-sky-300">REPORTADO R</div>
                    <p className="text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      {errata.verdict_scope.reported_R}
                    </p>
                  </div>
                  <div className="bg-rose-500/10 border border-rose-500/35 rounded p-2 space-y-0.5">
                    <div className="font-mono font-semibold text-rose-300">CANCELADO C</div>
                    <p className="text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      {errata.verdict_scope.cancelled_C}
                    </p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/35 rounded p-2 space-y-0.5">
                    <div className="font-mono font-semibold text-amber-300">No computado / Abierto en canon</div>
                    <p className="text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      {errata.verdict_scope.uncomputed_or_open_in_canon}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-400 flex flex-wrap gap-x-4 gap-y-1 [overflow-wrap:anywhere]">
                  <span>
                    Órbitas Klein V₄ (errata 15 dic): {errata.klein_v4_orbits.map((o) => `{${o.join(',')}}`).join(' · ')}
                  </span>
                  <span>
                    Suite bf863985 SHA-256: {errata.active_suite_sha256.slice(0, 16)}…{errata.active_suite_sha256.slice(-7)}
                  </span>
                  <span>
                    Imagen c1433db3 subida: {errata.active_image_sha256_uploaded.slice(0, 8)}…{errata.active_image_sha256_uploaded.slice(-5)} vs lámina autor: {errata.author_plate_sha256_ref}
                  </span>
                </div>
              </div>
            );
          })()}

          {core.tesseract_and_projections.dual_32_v1_1_0 && (() => {
            const dual = core.tesseract_and_projections.dual_32_v1_1_0!;
            return (
              <div
                data-testid="v110-dual32-report-card"
                className="bg-emerald-500/15 border border-emerald-400/80 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-emerald-50 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                      Edición Dual Principal · Lado A + Lado B (25 dic 2026 · K₄,₄ · (ℤ₂)⁴)
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300 [overflow-wrap:anywhere]">
                      {dual.invariants.cards_count} tarjetas (16 A + 16 B) · T5-a..T5-f · {dual.invariants.mutations_count} mutaciones + {dual.invariants.swaps_count} intercambios = {dual.invariants.corrupt_variants_rejected} rechazadas · Exit Code {dual.invariants.exit_code} ·{' '}
                      {verification.resonancesAndBordersVerified.sourceDocumentsCount} fuentes ·{' '}
                      A∩B={dual.invariants.overlap_pairs_count} · A∪B={dual.invariants.union_distinct_pairs}/16 × 2 ·{' '}
                      {verification.dual32V110Verified.verified ? 'VERIFICADO [V]' : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={dual.side_a_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/65 font-mono text-[10.5px] text-emerald-50 transition"
                    >
                      <Layers className="w-3 h-3" />
                      Lado A ↗
                    </a>
                    <a
                      href={dual.side_b_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/65 font-mono text-[10.5px] text-indigo-50 transition"
                    >
                      <Layers className="w-3 h-3" />
                      Lado B ↗
                    </a>
                    <a
                      href={dual.python_suite_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/55 font-mono text-[10.5px] text-cyan-100 transition"
                    >
                      <Download className="w-3 h-3" />
                      Suite Dual (.py)
                    </a>
                    <a
                      href={dual.prior_dec18_pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/60 font-mono text-[10.5px] text-slate-200 transition"
                    >
                      <FileText className="w-3 h-3" />
                      PDF 18 dic ↗
                    </a>
                  </div>
                </div>
                <p className="text-[11px] font-mono text-emerald-100 bg-emerald-500/15 border border-emerald-400/45 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  {dual.summary}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10.5px] font-mono">
                  <div className="bg-slate-950/70 border border-emerald-500/35 rounded px-2.5 py-2 text-emerald-100 [overflow-wrap:anywhere]">
                    <div className="text-emerald-300 font-semibold mb-0.5">Dualidad de fase</div>
                    {dual.phase_duality_summary}
                  </div>
                  <div className="bg-slate-950/70 border border-indigo-500/35 rounded px-2.5 py-2 text-indigo-100 [overflow-wrap:anywhere]">
                    <div className="text-indigo-300 font-semibold mb-0.5">Clausura completa K₄,₄</div>
                    {dual.closure_summary}
                  </div>
                  <div className="bg-slate-950/70 border border-cyan-500/35 rounded px-2.5 py-2 text-cyan-100 [overflow-wrap:anywhere]">
                    <div className="text-cyan-300 font-semibold mb-0.5">Grupo ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴</div>
                    {dual.group_summary}
                  </div>
                </div>
              </div>
            );
          })()}

          {core.tesseract_and_projections.autoemparejamiento_16_v1_1_0 && (() => {
            const auto = core.tesseract_and_projections.autoemparejamiento_16_v1_1_0!;
            return (
              <div
                data-testid="v110-autoemparejamiento-report-card"
                className="bg-slate-900/75 border border-teal-500/45 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-emerald-50 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                      Archivo §7.6.5 · Autoemparejamiento V₄ (18 dic 2026 · «inexistencia»)
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      {auto.version} · {auto.invariants.cards_count} tarjetas · T4-a..T4-f · {auto.invariants.mutations_count} mutaciones + {auto.invariants.swaps_count} intercambios = {auto.invariants.corrupt_variants_rejected} rechazadas · Exit Code {auto.invariants.exit_code} ·{' '}
                      {verification.resonancesAndBordersVerified.sourceDocumentsCount} fuentes ·{' '}
                      4/8 T1–T8 en {verification.autoemparejamiento16V110Verified.t1T8MatchingCards9To16.join(',')} · {verification.autoemparejamiento16V110Verified.distinctTermDomainPairsCount} pares × 2 = {verification.autoemparejamiento16V110Verified.termDomainPairOccurrences} apar. ·{' '}
                      {verification.autoemparejamiento16V110Verified.verified ? 'VERIFICADO [V]' : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={auto.pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/60 font-mono text-[10.5px] text-emerald-50 transition"
                    >
                      <FileText className="w-3 h-3" />
                      PDF Principal (41 pp. · 18 dic)
                    </a>
                    <a
                      href={auto.python_suite_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/55 font-mono text-[10.5px] text-cyan-100 transition"
                    >
                      <Download className="w-3 h-3" />
                      Suite 0b2e1362.py (145 lín. / 137 no vac.)
                    </a>
                    <a
                      href={auto.cross_asset_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/55 font-mono text-[10.5px] text-teal-100 transition"
                    >
                      <Layers className="w-3 h-3" />
                      Fig. 2 Principal ↗
                    </a>
                    {auto.prior_dec16_cross_asset_path && (
                      <a
                        href={auto.prior_dec16_cross_asset_path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/60 font-mono text-[10.5px] text-slate-200 transition"
                      >
                        <Layers className="w-3 h-3" />
                        Archivo 16 dic ↗
                      </a>
                    )}
                    <a
                      href={auto.prior_cross_asset_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/55 font-mono text-[10.5px] text-amber-100 transition"
                    >
                      <Layers className="w-3 h-3" />
                      14 dic v2 ↗
                    </a>
                  </div>
                </div>
                <p className="text-[11px] font-mono text-emerald-100 bg-emerald-500/15 border border-emerald-400/45 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  {auto.summary}
                </p>
                {auto.scaling_summary && (
                  <p className="text-[11px] font-mono text-teal-100 bg-teal-500/10 border border-teal-400/40 rounded px-3 py-2 [overflow-wrap:anywhere]">
                    {auto.scaling_summary}
                  </p>
                )}
                {auto.prose_discrepancy_note && (
                  <p className="text-[11px] font-mono text-amber-100 bg-amber-500/10 border border-amber-400/40 rounded px-3 py-2 [overflow-wrap:anywhere]">
                    {auto.prose_discrepancy_note}
                  </p>
                )}
              </div>
            );
          })()}

          {erb.v1_1_0_principal_audit_report && (() => {
            const pr = erb.v1_1_0_principal_audit_report!;
            return (
              <div
                data-testid="v110-principal-audit-report-card"
                className="bg-emerald-500/10 border border-emerald-400/50 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-emerald-100 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                      Archivo §7.6.5 · {pr.title}
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      {pr.version_label} · {pr.cutoff_date} · {pr.pages} pp. · {pr.discrepancies_count} discrepancias · Exit Code {pr.exit_code} ·{' '}
                      {verification.resonancesAndBordersVerified.sourceDocumentsCount} fuentes ·{' '}
                      {verification.resonancesAndBordersVerified.v110PrincipalAuditReportVerified
                        ? 'T4-a, T4-b (→/←/↺/↻) y T4-c / M (8/8) verificados (§7.6.5)'
                        : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={pr.pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/55 font-mono text-[10.5px] text-emerald-100 transition"
                    >
                      <FileText className="w-3 h-3" />
                      PDF Klein V₄ ({pr.pages} pp. · 13 dic)
                    </a>
                    <a
                      href={pr.suite_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 font-mono text-[10.5px] text-cyan-100 transition"
                    >
                      <Download className="w-3 h-3" />
                      Suite Tarde (.py · 13 dic)
                    </a>
                    <a
                      href={pr.cross_diagram_asset_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 font-mono text-[10.5px] text-amber-100 transition"
                    >
                      <Layers className="w-3 h-3" />
                      §7.6.5 Cruz Tarde ↗
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 items-start">
                  <a
                    href={pr.cross_diagram_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-950/90 border border-slate-800 hover:border-emerald-400/55 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-black rounded p-1 h-40 flex items-center justify-center overflow-hidden">
                      <img
                        src={pr.cross_diagram_asset_path}
                        alt="Figura 2 Principal de la Tarde · Composición en Cruz 16 Tarjetas (13 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10px] text-emerald-300 leading-snug">
                      Fig. 2 Tarde · Cruz blanca/negro (c4d56b84.jpg · 13 dic) ↗
                    </div>
                  </a>
                  <div className="md:col-span-2 grid grid-cols-1 gap-2">
                    <div className="bg-slate-950/85 border border-slate-800 rounded p-2.5 text-[10.5px] text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      <span className="font-mono font-semibold text-amber-300 block mb-0.5">
                        Ley de fase por dominio ontológico (13 dic · 024da2a7.pdf pp. 14–15):
                      </span>
                      {pr.phase_law_note}
                    </div>
                    <div className="bg-slate-950/85 border border-slate-800 rounded p-2.5 text-[10.5px] text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                      <span className="font-mono font-semibold text-cyan-300 block mb-0.5">
                        Quiralidad por brazo (Fig. 2 tarde · c4d56b84.jpg):
                      </span>
                      {pr.chirality_resolution_note}
                    </div>
                    {pr.klein_group_note && (
                      <div className="bg-slate-950/85 border border-teal-500/35 rounded p-2.5 text-[10.5px] text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                        <span className="font-mono font-semibold text-teal-300 block mb-0.5">
                          Grupo de Klein V₄ = &#123;e, M, D, I&#125; (024da2a7.pdf &amp; 262914af.pdf):
                        </span>
                        {pr.klein_group_note}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-2">
                    <div className="font-mono text-[10.5px] font-semibold text-emerald-300">
                      T4-a Clausura Dominio→Cubo/Línea ({pr.rules_t4a.length} reglas) y T4-b Polaridad por Brazo ({pr.geometry_t4b.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {pr.rules_t4a.map((rule) => (
                        <div
                          key={rule.domain}
                          className="bg-slate-900/75 border border-slate-800 rounded p-1.5 text-[10px] font-mono space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-emerald-200">{rule.domain}</span>
                            <span className="text-emerald-300">{rule.status}</span>
                          </div>
                          <div className="text-slate-300">
                            {rule.cube_style} · {rule.line_type}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      {pr.geometry_t4b.map((geo) => (
                        <div
                          key={geo.line_type}
                          className="bg-slate-900/75 border border-slate-800 rounded p-1.5 text-[10px] space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-1 font-mono">
                            <span className="font-semibold text-teal-200">{geo.line_type}</span>
                            <span className="text-emerald-300">{geo.status}</span>
                          </div>
                          <div className="text-slate-300 [overflow-wrap:anywhere]">{geo.rule}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-teal-300">
                      Klein V₄: T4-c ({pr.inverse_pairs_t4c.length}/8), Brazos opuestos ({pr.opposite_arm_pairs?.length ?? 0}/8), Antípodas ({pr.antipodal_pairs.length}/8) y Dual V↔H ({pr.disposition_pairs.length}/8)
                    </div>
                    <div className="grid grid-cols-1 gap-1 max-h-44 overflow-y-auto pr-1">
                      {pr.inverse_pairs_t4c.map((pair) => (
                        <div
                          key={pair.pair_index}
                          className="bg-slate-900/75 border border-slate-800 rounded px-2 py-1 text-[10px] flex flex-wrap items-center justify-between gap-1"
                        >
                          <span className="text-slate-200 font-mono [overflow-wrap:anywhere]">
                            Par {pair.pair_index}: {pair.summary}
                          </span>
                          <span className="font-mono text-emerald-300 whitespace-nowrap">
                            {pair.status}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1 text-[9.5px] font-mono">
                      {pr.opposite_arm_pairs && (
                        <div className="bg-slate-900/70 border border-teal-500/35 rounded p-1.5 space-y-0.5">
                          <div className="text-teal-300 font-semibold">Brazos opuestos (8/8)</div>
                          <div className="text-slate-300 leading-relaxed">
                            {pr.opposite_arm_pairs.map((p) => `${p.card_a}↔${p.card_b} (${p.domain_pair})`).join(' · ')}
                          </div>
                        </div>
                      )}
                      <div className="bg-slate-900/70 border border-slate-800 rounded p-1.5 space-y-0.5">
                        <div className="text-violet-300 font-semibold">Antípodas de dominio (8/8)</div>
                        <div className="text-slate-300 leading-relaxed">
                          {pr.antipodal_pairs.map((p) => `${p.card_a}↔${p.card_b} (${p.domain_pair})`).join(' · ')}
                        </div>
                      </div>
                      <div className="bg-slate-900/70 border border-slate-800 rounded p-1.5 space-y-0.5">
                        <div className="text-sky-300 font-semibold">Traslación V↔H (8/8)</div>
                        <div className="text-slate-300 leading-relaxed">
                          {pr.disposition_pairs.map((p) => `${p.vertical_card_id}↔${p.horizontal_card_id}`).join(' · ')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] font-mono text-emerald-100 bg-emerald-500/15 border border-emerald-400/45 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  {pr.final_dictamen}
                </p>
              </div>
            );
          })()}

          {erb.v1_1_0_exclusive_audit_report && (() => {
            const ex = erb.v1_1_0_exclusive_audit_report!;
            return (
              <div
                data-testid="v110-exclusive-audit-report-card"
                className="bg-emerald-500/10 border border-emerald-400/50 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-emerald-200 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      {ex.title}
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      {ex.version_label} · {ex.pages} pp. · {ex.discrepancies_count} discrepancias · Exit Code {ex.exit_code} ·{' '}
                      {verification.resonancesAndBordersVerified.sourceDocumentsCount} documentos fuente ·{' '}
                      {verification.resonancesAndBordersVerified.v110ExclusiveAuditReportVerified
                        ? 'T4-a, T4-b y T4-c (8/8 pares inversos) verificados'
                        : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={ex.pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 font-mono text-[10.5px] text-emerald-100 transition"
                    >
                      <FileText className="w-3 h-3" />
                      PDF Exclusivo ({ex.pages} pp. · 12 dic)
                    </a>
                    <a
                      href={ex.suite_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/45 font-mono text-[10.5px] text-teal-100 transition"
                    >
                      <Download className="w-3 h-3" />
                      Suite 16 Tarjetas (.py)
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <a
                    href={ex.vertical_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-950/85 border border-slate-800 hover:border-emerald-400/50 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1 h-32 flex items-center justify-center overflow-hidden">
                      <img
                        src={ex.vertical_asset_path}
                        alt="Imagen 1 · Columna Vertical Tarjetas 1–8 (12 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-emerald-300 leading-snug">
                      Imagen 1 · Columna Vertical (Cards 1–8 · Ext ⿻ / Int ⧠) ↗
                    </div>
                  </a>
                  <a
                    href={ex.horizontal_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-950/85 border border-slate-800 hover:border-teal-400/50 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1 h-32 flex items-center justify-center overflow-hidden">
                      <img
                        src={ex.horizontal_asset_path}
                        alt="Imagen 2 · Cuadrícula Izq/Der Tarjetas 9–16 (12 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-teal-300 leading-snug">
                      Imagen 2 · Cuadrícula Izq/Der (Cards 9–16 · Ext ⧠ / Int ⿻) ↗
                    </div>
                  </a>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-2">
                    <div className="font-mono text-[10.5px] font-semibold text-emerald-300">
                      T4-a Clausura Dominio→Fase/Cubo/Línea ({ex.rules_t4a.length} reglas) y T4-b Geometría ({ex.geometry_t4b.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {ex.rules_t4a.map((rule) => (
                        <div
                          key={rule.domain}
                          className="bg-slate-900/75 border border-slate-800 rounded p-1.5 text-[10px] font-mono space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-emerald-200">{rule.domain}</span>
                            <span className="text-emerald-300">{rule.status}</span>
                          </div>
                          <div className="text-slate-300">
                            {rule.phase} · {rule.cube_style} · {rule.line_type}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      {ex.geometry_t4b.map((geo) => (
                        <div
                          key={geo.line_type}
                          className="bg-slate-900/75 border border-slate-800 rounded p-1.5 text-[10px] space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-1 font-mono">
                            <span className="font-semibold text-teal-200">{geo.line_type}</span>
                            <span className="text-emerald-300">{geo.status}</span>
                          </div>
                          <div className="text-slate-300 [overflow-wrap:anywhere]">{geo.rule}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-teal-300">
                      T4-c Simetría e Inversión ({ex.inverse_pairs_t4c.length}/8 pares inversos · Matriz {ex.card_matrix.length}/16 [V])
                    </div>
                    <div className="grid grid-cols-1 gap-1 max-h-56 overflow-y-auto pr-1">
                      {ex.inverse_pairs_t4c.map((pair) => (
                        <div
                          key={pair.pair_index}
                          className="bg-slate-900/75 border border-slate-800 rounded px-2 py-1 text-[10px] flex flex-wrap items-center justify-between gap-1"
                        >
                          <span className="text-slate-200 font-mono [overflow-wrap:anywhere]">
                            Par {pair.pair_index}: {pair.summary}
                          </span>
                          <span className="font-mono text-emerald-300 whitespace-nowrap">
                            {pair.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] font-mono text-emerald-200 bg-emerald-500/10 border border-emerald-500/30 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  {ex.final_dictamen}
                </p>
              </div>
            );
          })()}

          {erb.v1_1_0_audit_report && (() => {
            const vr = erb.v1_1_0_audit_report!;
            return (
              <div
                data-testid="v110-audit-report-card"
                className="bg-cyan-500/10 border border-cyan-400/45 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-cyan-200 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      {vr.title}
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      {vr.version_label} · {vr.pages} pp. · {verification.resonancesAndBordersVerified.sourceDocumentsCount} documentos fuente ·{' '}
                      {verification.resonancesAndBordersVerified.v110AuditReportVerified
                        ? 'T0–T2, R-2, C-1 y leyes T4-a/b/c2/c verificadas'
                        : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={vr.pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 font-mono text-[10.5px] text-cyan-100 transition"
                    >
                      <FileText className="w-3 h-3" />
                      PDF v1.1.0 ({vr.pages} pp. · 11 dic)
                    </a>
                    <a
                      href={vr.suite_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 font-mono text-[10.5px] text-sky-100 transition"
                    >
                      <Download className="w-3 h-3" />
                      Suite v1.1.0 (.py)
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <a
                    href={vr.tesseract_cross_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-950/85 border border-slate-800 hover:border-cyan-400/50 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={vr.tesseract_cross_asset_path}
                        alt="Cruz Axial de 4 Teseractos (11 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-cyan-300 leading-snug">
                      Cruz Axial de 4 Teseractos ↗
                    </div>
                  </a>
                  <a
                    href={vr.horizontal_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-950/85 border border-slate-800 hover:border-sky-400/50 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={vr.horizontal_asset_path}
                        alt="Díptico Horizontal Cruzado T1–T8 (11 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-sky-300 leading-snug">
                      Lámina 1 · Díptico Horiz. T1–T8 ↗
                    </div>
                  </a>
                  <a
                    href={vr.vertical_asset_path}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-slate-950/85 border border-slate-800 hover:border-sky-400/50 rounded-lg p-2 space-y-1.5 transition"
                  >
                    <div className="bg-slate-950 rounded p-1 h-28 flex items-center justify-center overflow-hidden">
                      <img
                        src={vr.vertical_asset_path}
                        alt="Díptico Vertical Inverso Cruzado T9–T16 (11 dic 2026)"
                        className="w-full h-full object-contain mx-auto"
                      />
                    </div>
                    <div className="font-mono text-[10.5px] text-sky-300 leading-snug">
                      Lámina 2 · Díptico Vert. T9–T16 ↗
                    </div>
                  </a>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-emerald-300">
                      Protocolo Formal T0–T2, R-2 y C-1 ({vr.protocol_checks.length} fases)
                    </div>
                    <div className="space-y-1.5">
                      {vr.protocol_checks.map((chk) => (
                        <div
                          key={chk.phase}
                          className="bg-slate-900/75 border border-slate-800 rounded p-2 text-[10.5px] space-y-0.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1 font-mono">
                            <span className="font-semibold text-emerald-200">{chk.phase}</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-[9.5px] text-emerald-200 whitespace-nowrap">
                              {chk.status}
                            </span>
                          </div>
                          <div className="text-slate-400">{chk.metric}</div>
                          <div className="text-slate-200 [overflow-wrap:anywhere]">{chk.result}</div>
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] font-mono text-cyan-300 break-all pt-1">
                      SHA-256 C-1 (T1): {vr.c1_sample_sha256}
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-sky-300">
                      Leyes Diagramáticas Cruzadas T4 ({vr.diagram_laws.length} leyes sobre T1–T16)
                    </div>
                    <div className="space-y-1.5">
                      {vr.diagram_laws.map((law) => (
                        <div
                          key={law.id}
                          className="bg-slate-900/75 border border-slate-800 rounded p-2 text-[10.5px] space-y-0.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1 font-mono">
                            <span className="font-semibold text-sky-200">{law.id}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[9.5px] whitespace-nowrap ${
                                law.status.includes('VERIFICADO')
                                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                                  : 'bg-amber-500/15 border-amber-500/35 text-amber-200'
                              }`}
                            >
                              {law.status}
                            </span>
                          </div>
                          <div className="text-slate-400">{law.sample}</div>
                          <div className="text-slate-200 [overflow-wrap:anywhere]">{law.result}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[10.5px]">
                  <div className="bg-amber-500/10 border border-amber-400/35 rounded p-2.5 text-amber-200 leading-relaxed [overflow-wrap:anywhere]">
                    <span className="font-mono font-semibold block mb-0.5">
                      T4-b2 Quiralidad &amp; Auditoría OCR:
                    </span>
                    {vr.quirality_audit_note}
                  </div>
                  <div className="bg-slate-950/85 border border-slate-700 rounded p-2.5 text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                    <span className="font-mono font-semibold text-sky-300 block mb-0.5">
                      Nota técnica Suite Python v1.1.0 (e9285ad8.py):
                    </span>
                    {vr.suite_syntax_note}
                  </div>
                </div>

                <p className="text-[11px] font-mono text-cyan-200 bg-cyan-500/10 border border-cyan-500/30 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  DICTAMEN v1.1.0: {vr.final_dictamen}
                </p>
              </div>
            );
          })()}

          {erb.horizontal_validation_report && (() => {
            const hr = erb.horizontal_validation_report!;
            return (
              <div
                data-testid="horizontal-validation-report-card"
                className="bg-emerald-500/10 border border-emerald-400/45 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-mono font-semibold text-emerald-200 flex items-center gap-1.5 [overflow-wrap:anywhere]">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      {hr.title}
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      Corte: {hr.cutoff_date} · {hr.pages} páginas ·{' '}
                      {verification.resonancesAndBordersVerified.horizontalValidationReportVerified
                        ? 'protocolo T0–T5, R-2, C-1 y Diagrama Horizontal verificados'
                        : 'revisar'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={hr.pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 font-mono text-[10.5px] text-emerald-100 transition"
                    >
                      <FileText className="w-3 h-3" />
                      PDF ({hr.pages} pp. · 10 dic)
                    </a>
                    <a
                      href={hr.suite_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 font-mono text-[10.5px] text-amber-100 transition"
                    >
                      <Download className="w-3 h-3" />
                      Suite Horizontal (.py)
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {hr.protocol_phases.map((ph) => (
                    <div
                      key={ph.phase}
                      className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-mono text-[10.5px] font-semibold text-emerald-300">
                          {ph.phase}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-mono text-[9.5px] text-emerald-200 whitespace-nowrap">
                          {ph.status}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-400 leading-relaxed [overflow-wrap:anywhere]">
                        {ph.scope}
                      </p>
                      <p className="text-[10.5px] text-slate-200 leading-relaxed [overflow-wrap:anywhere]">
                        {ph.result}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 overflow-x-auto space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-sky-300">
                      Resumen Combinatorio Auditado (10 métricas · EXPECTED vs Auditado)
                    </div>
                    <table className="w-full text-left text-[10.5px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-1 pr-2">Métrica / Variable</th>
                          <th className="py-1 px-2">Esperado</th>
                          <th className="py-1 px-2">Auditado</th>
                          <th className="py-1 pl-2">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono">
                        {hr.inventory_metrics_table.map((m) => (
                          <tr key={m.metric}>
                            <td className="py-1 pr-2 text-slate-200 font-sans">{m.metric}</td>
                            <td className="py-1 px-2 text-slate-300">{m.expected}</td>
                            <td className="py-1 px-2 text-cyan-300">{m.audited}</td>
                            <td className="py-1 pl-2 text-emerald-300 whitespace-nowrap">{m.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-2">
                    <div className="font-mono text-[10.5px] font-semibold text-violet-300">
                      Validación Topológica del Diagrama Canónico Horizontal (T4-a .. T4-i)
                    </div>
                    <ul className="space-y-1 text-[10.5px] text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {hr.diagram_t4_subphases.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                    <div className="bg-amber-500/10 border border-amber-400/35 rounded p-2 text-[10.5px] text-amber-200 leading-relaxed [overflow-wrap:anywhere]">
                      {hr.central_axis_note}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                  <div className="font-mono text-[10.5px] font-semibold text-amber-300">
                    Pruebas de Regresión, Límites y Fuzzing (T5.1 – T5.7 · Suite Python Horizontal)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-[10px]">
                    {hr.regression_tests_t5.map((t) => (
                      <div
                        key={t.id}
                        className="bg-slate-900/80 border border-slate-800 rounded p-2 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-1 font-mono">
                          <span className="font-semibold text-amber-200">{t.id}</span>
                          <span className="text-emerald-300 whitespace-nowrap">{t.status}</span>
                        </div>
                        <div className="text-slate-100 font-medium [overflow-wrap:anywhere]">{t.name}</div>
                        <p className="text-slate-400 leading-snug [overflow-wrap:anywhere]">{t.outcome}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={hr.test_note_image_path}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 bg-slate-950/85 border border-slate-800 hover:border-emerald-400/50 rounded-lg p-2.5 transition"
                  >
                    <img
                      src={hr.test_note_image_path}
                      alt="Nota visual test_iom.py para suite_validaci_n_horizontal"
                      className="w-16 h-16 object-contain rounded bg-slate-900 shrink-0"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-mono text-[10.5px] font-semibold text-emerald-300">
                        Nota test_iom.py (pytest) ↗
                      </div>
                      <p className="text-[10px] text-slate-400 leading-snug [overflow-wrap:anywhere]">
                        test_audit_suite() (exit 0) &amp; test_diagram_invariants() sobre DIAGRAM_CARDS.
                      </p>
                    </div>
                  </a>
                  <a
                    href={hr.ci_workflow_image_path}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 bg-slate-950/85 border border-slate-800 hover:border-amber-400/50 rounded-lg p-2.5 transition"
                  >
                    <img
                      src={hr.ci_workflow_image_path}
                      alt="Nota visual flujo CI iom_audit_horizontal.yml"
                      className="w-16 h-16 object-contain rounded bg-slate-900 shrink-0"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-mono text-[10.5px] font-semibold text-amber-300">
                        Nota CI iom_audit_horizontal.yml ↗
                      </div>
                      <p className="text-[10px] text-slate-400 leading-snug [overflow-wrap:anywhere]">
                        Flujo GitHub Actions: Python 3.11 + ejecución determinista de la suite horizontal.
                      </p>
                    </div>
                  </a>
                </div>

                <p className="text-[11px] font-mono text-emerald-200 bg-emerald-500/10 border border-emerald-500/30 rounded px-3 py-2 [overflow-wrap:anywhere]">
                  DICTAMEN FINAL: {hr.final_dictamen}
                </p>
              </div>
            );
          })()}

          {erb.clausura_invariance_report && (() => {
            const cr = erb.clausura_invariance_report!;
            return (
              <div
                data-testid="clausura-invariance-report-card"
                className="bg-cyan-500/10 border border-cyan-400/40 rounded-lg p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-mono font-semibold text-cyan-200 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />
                      {cr.title}
                    </span>
                    <div className="text-[10.5px] font-mono text-slate-300">
                      Corte: {cr.cutoff_date} · {cr.pages} páginas ·{' '}
                      {verification.resonancesAndBordersVerified.clausuraInvarianceReportVerified
                        ? 'clausura formal, invariancia y trazabilidad verificadas'
                        : 'revisar'}
                    </div>
                  </div>
                  <a
                    href={cr.pdf_path}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 font-mono text-[10.5px] text-cyan-100 transition"
                  >
                    <FileText className="w-3 h-3" />
                    PDF ({cr.pages} pp. · 9 dic)
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-sky-300">
                      Axiomas de Alcance Inmanente (§1)
                    </div>
                    <ul className="space-y-1 text-[10.5px] text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {cr.scope_axioms.map((ax) => (
                        <li key={ax}>• {ax}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] font-semibold text-emerald-300">
                      Tríada de Clausura Formal (§5 · κ en §11.4)
                    </div>
                    <div className="space-y-1.5">
                      {cr.closure_triad.map((item) => (
                        <div
                          key={item.criterion}
                          className="bg-slate-900/75 border border-slate-800 rounded px-2 py-1.5 text-[10.5px] space-y-0.5"
                        >
                          <div className="font-mono font-semibold text-emerald-200">
                            {item.criterion} · {item.mechanism}
                          </div>
                          <div className="text-slate-300 [overflow-wrap:anywhere]">
                            {item.threshold_or_result}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 overflow-x-auto space-y-1.5">
                  <div className="font-mono text-[10.5px] font-semibold text-cyan-200">
                    Matriz Resumen del Dictamen de Auditoría (§7 · Tabla 4)
                  </div>
                  <table className="w-full text-left text-[10.5px]">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1.5 pr-3">Dominio Auditoría</th>
                        <th className="py-1.5 px-3">Criterio Verificado</th>
                        <th className="py-1.5 px-3">Resultado Métrico / Formal</th>
                        <th className="py-1.5 pl-3">Dictamen Final</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {cr.summary_verdict_table.map((row) => (
                        <tr key={row.domain}>
                          <td className="py-1.5 pr-3 font-mono font-semibold text-slate-100 align-top">
                            {row.domain}
                          </td>
                          <td className="py-1.5 px-3 text-slate-300 align-top [overflow-wrap:anywhere]">
                            {row.criterion}
                          </td>
                          <td className="py-1.5 px-3 font-mono text-sky-200 align-top [overflow-wrap:anywhere]">
                            {row.result}
                          </td>
                          <td className="py-1.5 pl-3 font-mono text-emerald-300 whitespace-nowrap align-top">
                            {row.verdict}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 text-[10.5px]">
                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                    <div className="font-mono font-semibold text-violet-300">
                      Invariantes de la Figura 2 Canónica y Cancelaciones (§6)
                    </div>
                    <ul className="space-y-1 text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                      {cr.figure_2_invariants_summary.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-2">
                    <div className="space-y-1">
                      <div className="font-mono font-semibold text-amber-300">
                        Segregación Estricta de Estratos (Estrato 1 vs Estrato 2 / Parte III)
                      </div>
                      <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                        {cr.stratum_segregation_summary}
                      </p>
                    </div>
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded p-2 space-y-0.5">
                      <div className="font-mono font-semibold text-emerald-300">
                        Conclusión de Auditoría (9 dic 2026)
                      </div>
                      <p className="text-slate-100 leading-relaxed [overflow-wrap:anywhere]">
                        {cr.final_verdict}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {erb.integral_audit_report && (
            <div
              data-testid="integral-audit-report-card"
              className="bg-emerald-500/10 border border-emerald-400/35 rounded-lg p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="font-mono font-semibold text-emerald-200 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    {erb.integral_audit_report.title}
                  </span>
                  <div className="text-[10.5px] font-mono text-slate-300">
                    Corte: {erb.integral_audit_report.cutoff_date} · {erb.integral_audit_report.pages} páginas ·{' '}
                    {verification.resonancesAndBordersVerified.integralAuditReportVerified
                      ? 'auditoría [V]/[R]/[C] verificada'
                      : 'revisar'}
                  </div>
                </div>
                <a
                  href={erb.integral_audit_report.pdf_path}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 font-mono text-[10.5px] text-emerald-100 transition"
                >
                  <FileText className="w-3 h-3" />
                  PDF (9 pp. · 7 dic)
                </a>
              </div>

              <div className="bg-slate-950/75 border border-slate-800 rounded p-2.5 space-y-1">
                <div className="font-mono text-[10px] text-cyan-300 uppercase">
                  Cadena operativa inmanente (§1 · 6 eslabones)
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-slate-200">
                  {erb.integral_audit_report.constitution_chain.map((step, idx) => (
                    <React.Fragment key={step}>
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 [overflow-wrap:anywhere]">
                        {step}
                      </span>
                      {idx < erb.integral_audit_report!.constitution_chain.length - 1 && (
                        <span className="text-cyan-400">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10.5px] font-semibold text-emerald-200">
                  Cuadro de Estatus Operacional (§6.3 · V / R / C)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {erb.integral_audit_report.operational_status_matrix.map((row) => (
                    <div
                      key={row.category}
                      className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono text-[10.5px] font-semibold text-slate-100">
                          {row.category}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded border font-mono text-[9.5px] whitespace-nowrap ${
                            row.status_code === 'V'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : row.status_code === 'R'
                                ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                                : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                          }`}
                        >
                          {row.status}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                        {row.components}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-relaxed [overflow-wrap:anywhere]">
                        {row.formal_justification}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-mono text-[10.5px] font-semibold text-amber-200">
                  Leyes estructurales de las 8 tarjetas triádicas 3×3 (§5.1)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {erb.integral_audit_report.matrix_8x3x3_structural_laws.map((item) => (
                    <div
                      key={item.law}
                      className="bg-slate-950/75 border border-slate-800 rounded p-2.5 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-mono text-[10.5px] font-semibold text-amber-300">
                          {item.law}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-mono text-[9.5px] text-emerald-300 whitespace-nowrap">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                        {item.behavior}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                <div className="bg-slate-950/75 border border-slate-800 rounded p-2.5 space-y-1.5">
                  <div className="font-mono text-[10.5px] font-semibold text-violet-300">
                    Fe de Erratas del PDF resuelta (E-1 a E-10 · §6.2)
                  </div>
                  <div className="space-y-1.5">
                    {erb.integral_audit_report.errata_e1_to_e10.map((err) => (
                      <div
                        key={err.id}
                        className="bg-slate-900/75 border border-slate-800 rounded px-2 py-1.5 space-y-0.5"
                      >
                        <div className="font-mono text-[10px] font-semibold text-violet-200">
                          {err.id} · {err.topic}
                        </div>
                        <p className="text-[10px] text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                          {err.resolution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950/75 border border-slate-800 rounded p-2.5 space-y-1.5">
                  <div className="font-mono text-[10.5px] font-semibold text-cyan-300">
                    Reconciliación técnica con el motor vivo
                  </div>
                  <div className="space-y-1.5">
                    {erb.integral_audit_report.technical_reconciliations.map((rec) => (
                      <div
                        key={rec.id}
                        className="bg-slate-900/75 border border-slate-800 rounded px-2 py-1.5 space-y-0.5"
                      >
                        <div className="font-mono text-[10px] font-semibold text-cyan-200">
                          {rec.id} · {rec.pdf_reference}
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed [overflow-wrap:anywhere]">
                          {rec.live_codebase_state}
                        </p>
                        <p className="text-[10px] text-emerald-300 leading-relaxed [overflow-wrap:anywhere]">
                          {rec.resolution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {erb.integral_audit_report.python_audit_suite && (() => {
                const py = erb.integral_audit_report!.python_audit_suite!;
                const pyOk =
                  verification.resonancesAndBordersVerified.pythonAuditSuiteVerified &&
                  verification.resonancesAndBordersVerified.pythonAuditSuiteC1MatchesLiveEngine;
                return (
                  <div
                    data-testid="python-audit-suite-panel"
                    className="bg-amber-500/10 border border-amber-400/35 rounded-lg p-3 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-amber-200 flex flex-wrap items-center gap-1.5 [overflow-wrap:anywhere]">
                          <span>{py.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[9.5px] text-amber-100 whitespace-nowrap">
                            {py.version}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[9.5px] whitespace-nowrap ${
                              pyOk
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                            }`}
                          >
                            {pyOk ? 'Cómputo real + C-1 en vivo [V]' : 'Revisar'}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-300 [overflow-wrap:anywhere]">
                          {py.results_summary.final_dictamen}
                        </p>
                      </div>
                      <a
                        href={py.script_path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 font-mono text-[10.5px] text-amber-100 transition whitespace-nowrap"
                      >
                        <Download className="w-3 h-3" />
                        Suite {py.version} (.py)
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[10px] font-mono">
                      <div className="bg-slate-950/80 border border-slate-800 rounded p-2 space-y-0.5">
                        <div className="text-amber-300 font-semibold">[T0] Inventario & T3</div>
                        <div className="text-slate-200">
                          {py.results_summary.nodes} nodos · {py.results_summary.candidates} cand.
                        </div>
                        <div className="text-slate-400">
                          {py.results_summary.mirror_of} mirrorOf ({py.results_summary.lateral_pairs}L+{py.results_summary.center_pairs}C) · {py.results_summary.creates} creates · Teorema 3: {py.results_summary.creates_theorem3_mediated}/{py.results_summary.creates}
                        </div>
                      </div>
                      <div className="bg-slate-950/80 border border-slate-800 rounded p-2 space-y-0.5">
                        <div className="text-emerald-300 font-semibold">[T2] Grupo H ≅ (Z₂)³</div>
                        <div className="text-slate-200">
                          {py.results_summary.invariance_evaluations}/{py.results_summary.invariance_total} (100.0%)
                        </div>
                        <div className="text-slate-400">
                          Control neg. idx {py.results_summary.negative_control_corrupted_idx}: {py.results_summary.negative_control_detected}/{py.results_summary.negative_control_total}
                        </div>
                      </div>
                      <div className="bg-slate-950/80 border border-slate-800 rounded p-2 space-y-0.5">
                        <div className="text-cyan-300 font-semibold">[R-2] Órbitas Klein ⟨d, s⟩</div>
                        <div className="text-slate-200">
                          U = [{py.results_summary.klein_orbit_u.join(', ')}]
                        </div>
                        <div className="text-slate-400">
                          I = [{py.results_summary.klein_orbit_i.join(', ')}] · libre, no transitiva
                        </div>
                      </div>
                      <div className="bg-slate-950/80 border border-slate-800 rounded p-2 space-y-0.5">
                        <div className="text-violet-300 font-semibold">[T1] Idempotencia C-1</div>
                        <div className="text-slate-200">
                          Doble pasada: {String(py.results_summary.c1_idempotent)}
                        </div>
                        <div className="text-slate-400">
                          Cruce src/canonicalC1.ts: {verification.resonancesAndBordersVerified.pythonAuditSuiteC1MatchesLiveEngine ? 'exacto' : 'desfase'}
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1.5">
                      <div className="font-mono text-[10px] font-semibold text-amber-200">
                        5 correcciones de auditoría ({py.version})
                      </div>
                      <ul className="space-y-1 text-[10px] text-slate-300 list-disc pl-4">
                        {py.audit_corrections.map((item) => (
                          <li key={item} className="leading-relaxed [overflow-wrap:anywhere]">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1 font-mono text-[10px]">
                      <div className="text-slate-300 break-all">
                        <span className="text-cyan-300">C-1 UTF-8:</span> {py.results_summary.c1_sample_serialized}
                      </div>
                      <div className="text-emerald-300 break-all">
                        <span className="text-cyan-300">SHA-256:</span> {py.results_summary.c1_sample_sha256}
                      </div>
                      <p className="font-sans text-[10px] text-slate-400 leading-relaxed [overflow-wrap:anywhere]">
                        {py.c1_conformity_note} {py.r10_note}
                      </p>
                    </div>
                  </div>
                );
              })()}

              <p className="text-[11px] text-emerald-100 font-medium leading-relaxed">
                {erb.integral_audit_report.final_verdict}
              </p>
            </div>
          )}

          {erb.academic_dictamen && (
            <div
              data-testid="academic-dictamen-card"
              className="bg-indigo-500/10 border border-indigo-400/35 rounded-lg p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-indigo-200 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  {erb.academic_dictamen.title}
                </span>
                <a
                  href={erb.academic_dictamen.pdf_path}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 font-mono text-[10.5px] text-indigo-200 transition"
                >
                  <FileText className="w-3 h-3" />
                  PDF (8 pp.)
                </a>
              </div>
              <p className="text-slate-200 text-[11px] leading-relaxed">
                <span className="font-mono text-indigo-300">Objeto (§1–§6):</span>{' '}
                {erb.academic_dictamen.subject}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {erb.academic_dictamen.final_directives.map((dir) => (
                  <div
                    key={dir.id}
                    className="bg-slate-950/75 border border-slate-800 rounded p-2.5 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-mono text-[10.5px] font-semibold text-slate-300">
                        {dir.id}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 font-mono text-[9.5px] text-rose-300">
                        CANCELADA
                      </span>
                    </div>
                    <div className="text-slate-100 font-medium text-[11px]">{dir.title}</div>
                    <p className="text-slate-300 text-[10.5px] leading-relaxed [overflow-wrap:anywhere]">
                      {dir.mandate}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-slate-300 text-[10.5px] leading-relaxed">
                <span className="font-mono text-indigo-300">Nota de auditoría TCD v1.10.0:</span>{' '}
                {erb.academic_dictamen.methodological_note}
              </p>
            </div>
          )}

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 overflow-x-auto space-y-2">
            <div className="font-semibold text-white">
              Tabla de Rectificaciones del Diagrama (§5.3 · Edición integrada v1.10.0 · diciembre 2026)
            </div>
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1.5 pr-3">Dimensión</th>
                  <th className="py-1.5 px-3">Supuesto Superado (Versiones Previas)</th>
                  <th className="py-1.5 pl-3">Revisión TCD Vigente (Diciembre 2026)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {erb.ontological_dictamen.two_lines_rectifications_table.map((row) => (
                  <tr key={row.dimension}>
                    <td className="py-1.5 pr-3 font-mono text-amber-300">{row.dimension}</td>
                    <td className="py-1.5 px-3 text-slate-400">{row.superseded_assumption}</td>
                    <td className="py-1.5 pl-3 text-emerald-200">{row.current_tcd_revision}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {erb.ontological_dictamen.canonical_format_c1 && (
            <div
              data-testid="canonical-format-c1"
              className="bg-slate-950/75 border border-cyan-500/35 rounded-lg p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-cyan-200">
                  {erb.ontological_dictamen.canonical_format_c1.title}
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 font-mono text-[10px] text-cyan-200">
                  Precondición 1 · {erb.ontological_dictamen.canonical_format_c1.id}
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {erb.ontological_dictamen.canonical_format_c1.summary}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                {erb.ontological_dictamen.canonical_format_c1.rules.map((rule) => (
                  <div
                    key={rule.index}
                    className="bg-slate-900/75 border border-slate-800 rounded p-2.5 space-y-1"
                  >
                    <div className="font-mono font-semibold text-cyan-300">
                      {rule.index}. {rule.name}
                    </div>
                    <p className="text-slate-300 text-[10.5px] leading-relaxed [overflow-wrap:anywhere]">
                      {rule.specification}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {erb.ontological_dictamen.audit_rectifications_r1_r10 && (
            <div
              data-testid="audit-rectifications-r1-r10"
              className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2.5"
            >
              <div className="font-semibold text-white">
                Apéndice A · Diez Rectificaciones de Auditoría (R-1 a R-10 · TCD v1.10.0)
              </div>
              <div className="space-y-2 md:hidden">
                {erb.ontological_dictamen.audit_rectifications_r1_r10.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1 text-[11px]"
                  >
                    <div className="font-mono font-semibold text-cyan-300">{item.id}</div>
                    <p className="text-slate-400 break-words leading-relaxed">{item.source_claim}</p>
                    <p className="text-slate-200 break-words leading-relaxed">{item.rectification}</p>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 pr-3">ID</th>
                      <th className="py-1.5 px-3">Afirmación / Referente en fuente</th>
                      <th className="py-1.5 pl-3">Rectificación TCD v1.10.0</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {erb.ontological_dictamen.audit_rectifications_r1_r10.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5 pr-3 font-mono font-semibold text-cyan-300 whitespace-nowrap align-top">
                          {item.id}
                        </td>
                        <td className="py-1.5 px-3 text-slate-400 break-words align-top">
                          {item.source_claim}
                        </td>
                        <td className="py-1.5 pl-3 text-slate-200 break-words align-top">
                          {item.rectification}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {erb.ontological_dictamen.audit_rectifications_r11_r16 && (
            <div
              data-testid="audit-rectifications-r11-r16"
              className="bg-slate-950/75 border border-rose-500/35 rounded-lg p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-rose-200">
                  Apéndice A.2 · Auditoría de la Edición de la tabla actualizada, Sitio HTML y borrador cromático (R-11 a R-16 · Prop. 5.2 · 6 dic 2026)
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {core.canonical_edition.table_edition_pdf_path && (
                    <a
                      href={core.canonical_edition.table_edition_pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[10.5px] text-rose-300 hover:text-rose-200 underline underline-offset-2"
                    >
                      PDF Edición actualizada (6 dic · 41 pp.)
                    </a>
                  )}
                  {core.canonical_edition.companion_html_site_path && (
                    <a
                      href={core.canonical_edition.companion_html_site_path}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[10.5px] text-teal-300 hover:text-teal-200 underline underline-offset-2"
                    >
                      Sitio HTML compañero
                    </a>
                  )}
                  {core.canonical_edition.prior_table_edition_pdf_path && (
                    <a
                      href={core.canonical_edition.prior_table_edition_pdf_path}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[10.5px] text-slate-400 hover:text-slate-200 underline underline-offset-2"
                    >
                      Tabla color archivada (5 dic)
                    </a>
                  )}
                </div>
              </div>
              <div className="space-y-2 md:hidden">
                {erb.ontological_dictamen.audit_rectifications_r11_r16.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900/70 border border-rose-500/25 rounded p-2.5 space-y-1.5 text-[11px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-rose-300">{item.id}</span>
                      <span className="font-mono text-[10px] text-slate-400">{item.pages}</span>
                    </div>
                    <p className="text-slate-400 break-words leading-relaxed">{item.source_claim}</p>
                    <p className="text-slate-200 break-words leading-relaxed">{item.rectification}</p>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 pr-3">ID</th>
                      <th className="py-1.5 px-3">Páginas</th>
                      <th className="py-1.5 px-3">Texto / lámina auditada</th>
                      <th className="py-1.5 pl-3">Rectificación TCD v1.10.0 sobre R-B-B-R</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {erb.ontological_dictamen.audit_rectifications_r11_r16.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5 pr-3 font-mono font-semibold text-rose-300 whitespace-nowrap align-top">
                          {item.id}
                        </td>
                        <td className="py-1.5 px-3 font-mono text-slate-400 whitespace-nowrap align-top">
                          {item.pages}
                        </td>
                        <td className="py-1.5 px-3 text-slate-400 break-words align-top">
                          {item.source_claim}
                        </td>
                        <td className="py-1.5 pl-3 text-slate-200 break-words align-top">
                          {item.rectification}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {erb.ontological_dictamen.verification_protocol_t0_t4 && (
            <div
              data-testid="verification-protocol-t0-t4"
              className="bg-slate-950/75 border border-emerald-500/35 rounded-lg p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-emerald-200">
                  {erb.ontological_dictamen.verification_protocol_t0_t4.title}
                </span>
                <span className="font-mono text-[10.5px] text-emerald-300">
                  {verification.protocolT0T4.allPassed
                    ? 'Ejecución en vivo: T0–T4 aprobados (D11)'
                    : 'Revisar ejecución T0–T4'}
                </span>
              </div>
              <div
                data-testid="live-protocol-t0-t4-bar"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-[10.5px] font-mono"
              >
                <div className="bg-slate-900/90 border border-emerald-500/30 rounded p-2 space-y-0.5">
                  <div className="text-emerald-300 font-semibold">
                    T0 · {verification.protocolT0T4.t0.passed ? 'OK' : 'FAIL'}
                  </div>
                  <div className="text-slate-300">
                    {verification.protocolT0T4.t0.nodesCount}/{verification.protocolT0T4.t0.candidatesTotal} · G (Z₂)³{' '}
                    {verification.protocolT0T4.t0.z2CubeFreeAndTransitive ? 'libre+trans.' : 'error'}
                  </div>
                </div>
                <div className="bg-slate-900/90 border border-cyan-500/30 rounded p-2 space-y-0.5">
                  <div className="text-cyan-300 font-semibold">
                    T1 · {verification.protocolT0T4.t1.passed ? 'OK' : 'FAIL'}
                  </div>
                  <div className="text-slate-300">
                    C-1 {verification.protocolT0T4.t1.c1Idempotent ? 'idemp.' : 'diff'} · R-4{' '}
                    {verification.protocolT0T4.t1.r4DigestExclusionInvariant ? 'invar.' : 'fail'}
                  </div>
                </div>
                <div className="bg-slate-900/90 border border-emerald-500/30 rounded p-2 space-y-0.5">
                  <div className="text-emerald-300 font-semibold">
                    T2 · {verification.protocolT0T4.t2.passed ? 'OK' : 'FAIL'}
                  </div>
                  <div className="text-slate-300">
                    {verification.protocolT0T4.t2.equivariantMatched}/390 · neg{' '}
                    {verification.protocolT0T4.t2.negativeControlRuleMatched}/
                    {verification.protocolT0T4.t2.negativeControlEquivariantMatched}
                  </div>
                </div>
                <div className="bg-slate-900/90 border border-sky-500/30 rounded p-2 space-y-0.5">
                  <div className="text-sky-300 font-semibold">
                    T3 · {verification.protocolT0T4.t3.passed ? 'OK' : 'FAIL'}
                  </div>
                  <div className="text-slate-300">
                    κ={verification.protocolT0T4.t3.fleissKappa} (≥{verification.protocolT0T4.t3.threshold} ·{' '}
                    {verification.protocolT0T4.t3.itemsScored} ítems)
                  </div>
                </div>
                <div className="bg-slate-900/90 border border-amber-500/30 rounded p-2 space-y-0.5">
                  <div className="text-amber-300 font-semibold">
                    T4 · {verification.protocolT0T4.t4.passed ? 'OK' : 'FAIL'}
                  </div>
                  <div className="text-slate-300">
                    {verification.protocolT0T4.t4.cellsCount}f/{verification.protocolT0T4.t4.sidesCount}t · h+d_P/d_D+4col{' '}
                    {verification.protocolT0T4.t4.colSwapHExact &&
                    verification.protocolT0T4.t4.carrierOrbitsExact &&
                    verification.protocolT0T4.t4.domainOrbitsExact &&
                    verification.protocolT0T4.t4.arrowPlacementAlternationExact &&
                    verification.protocolT0T4.t4.cubeDualAlignmentExact &&
                    verification.protocolT0T4.t4.colorCodingExact
                      ? 'exacto'
                      : 'error'}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10.5px]">
                {erb.ontological_dictamen.verification_protocol_t0_t4.preconditions.map((pre) => (
                  <div
                    key={pre}
                    className="bg-slate-900/70 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300"
                  >
                    {pre}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
                {erb.ontological_dictamen.verification_protocol_t0_t4.tests.map((testItem) => (
                  <div
                    key={testItem.id}
                    className={`bg-slate-900/80 border border-slate-800 rounded p-2.5 space-y-1.5 ${
                      testItem.id === 'T4' ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono font-semibold text-emerald-300">
                        {testItem.id} · {testItem.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 font-mono text-[9.5px] text-slate-200 whitespace-nowrap">
                        {testItem.status}
                      </span>
                    </div>
                    <div className="font-mono text-[10.5px] text-sky-300 [overflow-wrap:anywhere]">
                      {testItem.expected}
                    </div>
                    <p className="text-slate-400 text-[10.5px] leading-relaxed [overflow-wrap:anywhere]">
                      {testItem.summary}
                    </p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] pt-0.5">
                <p className="bg-slate-900/60 border border-emerald-500/25 rounded p-2.5 text-slate-200 leading-relaxed">
                  <span className="font-mono font-semibold text-emerald-300">Regla de aceptación:</span>{' '}
                  {erb.ontological_dictamen.verification_protocol_t0_t4.acceptance_rule}
                </p>
                <p className="bg-slate-900/60 border border-rose-500/25 rounded p-2.5 text-slate-300 leading-relaxed">
                  <span className="font-mono font-semibold text-rose-300">Líneas canceladas (R-9/R-10):</span>{' '}
                  {erb.ontological_dictamen.verification_protocol_t0_t4.what_protocol_does_not_close}
                </p>
              </div>
            </div>
          )}

          <div className="bg-amber-500/10 border border-amber-400/35 rounded-lg p-3.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-amber-300 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Cortafuegos Epistemológico — {erb.epistemic_firewall_rule.section}
              </span>
              <span className="font-mono text-[10.5px] text-emerald-300">
                {verification.resonancesAndBordersVerified.verified ? 'clausura verificada' : 'revisar'}
              </span>
            </div>
            <p className="text-slate-100 leading-relaxed">
              {erb.epistemic_firewall_rule.non_contamination_principle}
            </p>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              <span className="font-mono text-amber-200">Invariantes protegidos:</span>{' '}
              {erb.epistemic_firewall_rule.protected_primitives_and_axioms}
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              {erb.epistemic_firewall_rule.allowed_status}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-white">
                  Circuito Formal de {erb.twenty_step_circuit.total_steps} Pasos (4 × 5)
                </span>
                <span className="font-mono text-[10.5px] text-sky-300">
                  {erb.twenty_step_circuit.trajectories.length} trayectorias
                </span>
              </div>
              <div className="text-[11px] text-slate-400 space-y-0.5 font-mono">
                <div>{erb.twenty_step_circuit.trace_modality_notation.continuous}</div>
                <div>{erb.twenty_step_circuit.trace_modality_notation.superimposed}</div>
              </div>
              <div className="space-y-1.5 pt-1">
                {erb.twenty_step_circuit.trajectories.map((tr) => (
                  <div
                    key={tr.id}
                    className="bg-slate-900/75 border border-slate-800 rounded px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
                  >
                    <span className="text-sky-300 font-semibold">
                      {tr.perspective} ({tr.phase} {tr.arrow})
                    </span>
                    <span className="text-slate-200">{tr.path}</span>
                    <span className="text-slate-400 text-[10px]">[{tr.axes.join(',')}]</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-white">
                  {erb.carrier_stabilizer_proof.section}
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  {erb.carrier_stabilizer_proof.stabilizer}
                </span>
              </div>
              <p className="text-slate-300 text-[11px] font-mono">
                {erb.carrier_stabilizer_proof.acting_subgroup}
              </p>
              <p className="text-slate-200 leading-relaxed">
                {erb.carrier_stabilizer_proof.conclusion}
              </p>
              <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5 font-mono text-[10.5px] space-y-1">
                <div className="text-amber-300 font-semibold">Digests de Cierre Contable (C-1 &amp; R-10)</div>
                <div className="text-cyan-300 break-all">
                  c1Pass1Hash (C-1 JCS+NFC+R-4): {verification.fixedPointC1Hash}
                </div>
                <div className="text-slate-300 break-all">
                  pass1Hash (legado JSON.stringify = spec): {erb.audit_digests.fixed_point_pass1_hash}
                </div>
                <div className="text-slate-400 break-all">
                  MANIFEST ref. histórico externo (R-10): {erb.audit_digests.reference_manifest_sha256_digest}
                </div>
                <div className="text-emerald-300">
                  Invariancia ⟨φ, μ, ι⟩: {erb.audit_digests.g_invariance_nominal} · ctrl neg.:{' '}
                  {erb.audit_digests.g_invariance_negative_control} (regla T2b) /{' '}
                  {erb.audit_digests.g_invariance_negative_control_orbit ?? '382/390'} (órbita T2a) · Fleiss κ ={' '}
                  {erb.audit_digests.fleiss_kappa} ({erb.audit_digests.kappa_items} ítems ·{' '}
                  {erb.audit_digests.kappa_annotators.join('/')})
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {erb.six_external_resonances.map((res) => (
              <article
                key={res.id}
                className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-sky-300">{res.framework}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-amber-200">
                    {res.anchors.join(' · ')}
                  </span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  <span className="font-mono text-slate-400">Primitivo:</span>{' '}
                  {res.operational_primitive}
                </p>
                <p className="text-slate-200 leading-relaxed">{res.resonance_summary}</p>
                <div className="bg-slate-900/60 border border-slate-800 rounded p-2 space-y-1">
                  <div className="font-mono text-[10px] text-rose-300 uppercase">
                    Fronteras Inmanentes
                  </div>
                  {res.immanent_borders.map((border) => (
                    <p key={border} className="text-slate-300 text-[11px] leading-relaxed">
                      • {border}
                    </p>
                  ))}
                </div>
                <p className="text-emerald-300 font-mono text-[10.5px]">
                  Traducción canónica: {res.canonical_translation}
                </p>
              </article>
            ))}
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 overflow-x-auto space-y-2">
            <div className="font-semibold text-white">
              Frontera TCD vs. Cibernética de 2º Orden (von Foerster / Kauffman · D12 &amp; R3)
            </div>
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1.5 pr-3">Parámetro</th>
                  <th className="py-1.5 px-3">Cibernética de 2º Orden</th>
                  <th className="py-1.5 pl-3">Modelo TCD Canónico (D12 / R3)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {erb.von_foerster_ver_comparison.map((row) => (
                  <tr key={row.parameter}>
                    <td className="py-1.5 pr-3 font-mono text-amber-300">{row.parameter}</td>
                    <td className="py-1.5 px-3 text-slate-300">{row.second_order_cybernetics}</td>
                    <td className="py-1.5 pl-3 text-emerald-200">{row.tcd_canonical}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-white px-0.5">
              Reglas de Desambiguación Léxico-Ontológica (§5.2 · Idea I5)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {erb.lexical_disambiguation_rules.map((rule) => (
                <div
                  key={rule.id}
                  className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-1.5"
                >
                  <div className="font-mono font-semibold text-amber-300">
                    {rule.id} · {rule.term}
                  </div>
                  <p className="text-slate-200 leading-relaxed">{rule.canonical_definition}</p>
                  <p className="text-rose-300/90 text-[11px] leading-relaxed">
                    <span className="font-mono font-semibold">Confusión prohibida:</span>{' '}
                    {rule.prohibited_confusions}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-3">
            <div className="font-semibold text-white">
              Arquitectura de Tres Estratos y Auditoría EXP-E del Mictlán
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {erb.stratification_levels.map((st) => (
                <div
                  key={st.stratum}
                  className="bg-slate-900/70 border border-slate-800 rounded p-2.5 space-y-1"
                >
                  <div className="font-mono font-semibold text-sky-300">
                    {st.stratum} · {st.title}
                  </div>
                  <p className="text-slate-200 text-[11px] leading-relaxed">{st.contents}</p>
                  <p className="text-slate-400 text-[10.5px] leading-relaxed">{st.rule}</p>
                </div>
              ))}
            </div>
            {erb.stratification_levels[2]?.mictlan_exp_e_audit && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 pr-3">ID</th>
                      <th className="py-1.5 px-3">Motivo Cosmología del Mictlán</th>
                      <th className="py-1.5 px-3">Estado</th>
                      <th className="py-1.5 px-3">Fase</th>
                      <th className="py-1.5 pl-3">Regla de estrato</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {erb.stratification_levels[2].mictlan_exp_e_audit.map((item) => (
                      <tr key={item.id}>
                        <td className="py-1.5 pr-3 font-mono text-slate-200">{item.id}</td>
                        <td className="py-1.5 px-3 text-slate-200">{item.description}</td>
                        <td className="py-1.5 px-3 font-mono">
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] ${
                              item.classification === 'OK'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                            }`}
                          >
                            {item.classification}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 font-mono text-slate-300">{item.phase}</td>
                        <td className="py-1.5 pl-3 text-slate-300">{item.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
