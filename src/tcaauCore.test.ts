import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildTcaauCoreSnapshot,
  extractUnorderedMirrorPairs,
  loadTcaauCore,
  verifyFourCycleFromSuperposition,
  verifyTcaauCore,
} from './tcaauCore.ts';

test('tcaauCore extracts complete canonical formal core (A1–A8, D10–D13, Corolario D11/P11, R1–R8, T1–T12, I1–I8, P1–P7)', () => {
  const core = loadTcaauCore();

  assert.equal(core.canonical_edition.date, '2026-12-25');
  assert.equal(core.canonical_edition.dec25_dual_side_a_path, '/assets/aistudio/lado_A_210306e0.jpg');
  assert.equal(core.canonical_edition.dec25_dual_side_b_path, '/assets/aistudio/lado_B_7d101082.jpg');
  assert.equal(core.canonical_edition.dec25_dual_python_suite_path, '/scripts/validate_dual_dec25.py');
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec25_dual_side_a_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec25_dual_side_b_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec25_dual_python_suite_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.dec18_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf'
  );
  assert.equal(
    core.canonical_edition.dec18_python_suite_path,
    '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py'
  );
  assert.equal(
    core.canonical_edition.dec18_cross_diagram_path,
    '/assets/aistudio/IMG_20261218_142018_073929e8.jpg'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec18_pdf_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec18_python_suite_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), 'public', core.canonical_edition.dec18_cross_diagram_path!.replace(/^\/+/, ''))
    ),
    true
  );
  assert.equal(
    core.canonical_edition.dec16_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf'
  );
  assert.equal(
    core.canonical_edition.dec16_python_suite_path,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_16-dic-2026_4109aea1.py'
  );
  assert.equal(
    core.canonical_edition.dec16_cross_diagram_path,
    '/assets/aistudio/1797483447182_84dfe6f5.jpg'
  );
  assert.equal(
    core.canonical_edition.dec16_ontological_analysis_pdf_path,
    '/assets/aistudio/An_lisis_Ontol_gico_de_la_TCAAU-_Autocreaci_n__Din_micas_de_Clausura_y_Colapso_Especular_en_Sistemas_Sin_Contenedor_Ex_geno_7f6c8d9a.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec16_pdf_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec16_python_suite_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), 'public', core.canonical_edition.dec16_cross_diagram_path!.replace(/^\/+/, ''))
    ),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec16_ontological_analysis_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.dec15_dictamen_errata_path,
    '/assets/aistudio/Nota_de_errata_del_dictamen___15_de_diciembre_de_2026_7d4c868f.md'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec15_dictamen_errata_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.dec14_autoemparejamiento_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__reemitida_20330fa7.pdf'
  );
  assert.equal(
    core.canonical_edition.dec14_autoemparejamiento_python_suite_path,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_v2_corregida__14-dic-2026_bf863985.py'
  );
  assert.equal(
    core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path,
    '/assets/aistudio/IMG_20261214_204247_c1433db3.jpg'
  );
  assert.equal(
    core.canonical_edition.prior_dec14_autoemparejamiento_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_dec14_autoemparejamiento_python_suite_path,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento__14-dic-2026_c1d990f3.py'
  );
  assert.equal(
    core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path,
    '/assets/aistudio/1797287844801_edd06281.jpg'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.dec14_autoemparejamiento_pdf_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.dec14_autoemparejamiento_python_suite_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(
        process.cwd(),
        'public',
        core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path!.replace(/^\/+/, '')
      )
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.prior_dec14_autoemparejamiento_pdf_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.prior_dec14_autoemparejamiento_python_suite_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(
        process.cwd(),
        'public',
        core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path!.replace(/^\/+/, '')
      )
    ),
    true
  );
  assert.equal(
    core.canonical_edition.principal_dec13_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_de_la_tarde_024da2a7.pdf'
  );
  assert.equal(
    core.canonical_edition.morning_dec13_principal_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___reemisi_n_13_de_diciembre_de_2026__tres_involuciones_177c2282.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_dec13_principal_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_e87efb7d.pdf'
  );
  assert.equal(
    core.canonical_edition.v1_1_0_principal_audit_report_pdf_path,
    '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Evaluaci_n_de_Invariantes__Simetr_as_Algebraicas_y_Verificaci_n_Determinista_del_Protocolo_IOM-TCD_v1.1.0_262914af.pdf'
  );
  assert.equal(
    core.canonical_edition.morning_dec13_audit_report_pdf_path,
    '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_CONSISTENCIA_GEOM_TRICA_DEL_PROTOCOLO_IOM-TCD_v1.1.0_a3ce559d.pdf'
  );
  assert.equal(
    core.canonical_edition.v1_1_0_principal_python_suite_path,
    '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py'
  );
  assert.equal(
    core.canonical_edition.morning_dec13_python_suite_path,
    '/assets/aistudio/suite_validaci_n_e113e015.py'
  );
  assert.equal(
    core.canonical_edition.principal_cross_diagram_path,
    '/assets/aistudio/1797201317531_c4d56b84.jpg'
  );
  assert.equal(
    core.canonical_edition.morning_dec13_cross_diagram_path,
    '/assets/aistudio/IMG_20261213_023853_ee1b7e17.jpg'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.principal_dec13_pdf_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.morning_dec13_principal_pdf_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.prior_dec13_principal_pdf_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.v1_1_0_principal_audit_report_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.morning_dec13_audit_report_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.v1_1_0_principal_python_suite_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.morning_dec13_python_suite_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), 'public', core.canonical_edition.principal_cross_diagram_path!.replace(/^\/+/, ''))
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(
        process.cwd(),
        'public',
        core.canonical_edition.morning_dec13_cross_diagram_path!.replace(/^\/+/, '')
      )
    ),
    true
  );
  assert.equal(
    core.canonical_edition.updated_canonical_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_dec10_canonical_pdf_path,
    '/assets/aistudio/teoria-completa-tcaau_405ca50f.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_unpublished_dec9_pdf_path,
    '/assets/aistudio/teoria-completa-tcaau_ebe53c70.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_reissued_canonical_pdf_path,
    '/assets/aistudio/teoria-completa-tcaau_983a176e.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.updated_canonical_pdf_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.prior_dec10_canonical_pdf_workspace_path!)
    ),
    true
  );
  assert.equal(
    core.canonical_edition.clausura_audit_report_pdf_path,
    '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Clausura__Invariancia_y_Trazabilidad_del_Sistema_Formal_IOM_ec63efc8.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.clausura_audit_report_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.v1_10_4_audit_report_pdf_path,
    '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_EVALUACI_N_DE_INVARIANTES_DEL_SISTEMA_IOM_v1.10.4_e49e1913.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.v1_10_4_audit_report_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.horizontal_python_suite_path,
    '/assets/aistudio/suite_validaci_n_horizontal_dc4f35ad.py'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.horizontal_python_suite_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.horizontal_test_note_image_path,
    '/assets/aistudio/note_1210_024826362_ea5a938f.png'
  );
  assert.equal(
    core.canonical_edition.horizontal_ci_note_image_path,
    '/assets/aistudio/note_1210_024443934_56e4a3db.png'
  );
  assert.equal(
    core.canonical_edition.v1_1_0_audit_report_pdf_path,
    '/assets/aistudio/Informe_de_Auditor_a_T_cnica_y_Determinista_del_Sistema_IOM-TCD__Versi_n_v1.1.0_-_Corte_Diciembre_2026__e409aa9d.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.v1_1_0_audit_report_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.v1_1_0_python_suite_path,
    '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_e9285ad8.py'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.v1_1_0_python_suite_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.tesseract_cross_4axis_diagram_path,
    '/assets/aistudio/IMG_20261211_012037_77158aec.jpg'
  );
  assert.equal(
    core.canonical_edition.cross_family_horizontal_diagram_path,
    '/assets/aistudio/IMG_20261211_050107_426a0dee.jpg'
  );
  assert.equal(
    core.canonical_edition.cross_family_vertical_diagram_path,
    '/assets/aistudio/IMG_20261211_051342_0046b5ed.jpg'
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), 'public', core.canonical_edition.tesseract_cross_4axis_diagram_path!.replace(/^\/+/, ''))
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), 'public', core.canonical_edition.cross_family_horizontal_diagram_path!.replace(/^\/+/, ''))
    ),
    true
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), 'public', core.canonical_edition.cross_family_vertical_diagram_path!.replace(/^\/+/, ''))
    ),
    true
  );
  assert.equal(
    core.canonical_edition.canonical_pdf_path,
    '/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf'
  );
  assert.equal(
    core.canonical_edition.technical_spec_pdf_path,
    '/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf'
  );
  assert.equal(
    core.canonical_edition.position_paper_pdf_path,
    '/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf'
  );
  assert.equal(
    core.canonical_edition.ontological_dictamen_pdf_path,
    '/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf'
  );
  assert.equal(
    core.canonical_edition.academic_dictamen_pdf_path,
    '/assets/aistudio/DICTAMEN_ACAD_MICO_Y_EVALUACI_N_CR_TICA_DEL_PROGRAMA_DE_INVESTIGACI_N_TCD__IOM_V1.10.0__241cd8f5.pdf'
  );
  assert.equal(
    core.canonical_edition.technical_audit_report_pdf_path,
    '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf'
  );
  assert.equal(
    core.canonical_edition.python_audit_suite_path,
    '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py'
  );
  assert.equal(
    core.canonical_edition.prior_restored_pdf_path,
    '/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_canonical_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_lrgf13_pdf_path,
    '/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf'
  );
  assert.equal(
    core.canonical_edition.prior_morning_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), 'public', core.canonical_edition.canonical_pdf_path.replace(/^\/+/, ''))),
    true
  );
  assert.equal(
    core.canonical_edition.table_edition_pdf_path,
    '/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf'
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.table_edition_workspace_path!)),
    true
  );
  assert.equal(
    core.canonical_edition.prior_table_edition_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf'
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.prior_table_edition_workspace_path!)
    ),
    true
  );
  assert.equal(
    core.canonical_edition.companion_html_site_path,
    '/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html'
  );
  assert.equal(
    fs.existsSync(
      path.join(process.cwd(), core.canonical_edition.companion_html_site_workspace_path!)
    ),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.table_edition_audit_doc_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.technical_spec_workspace_path)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.position_paper_workspace_path)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.ontological_dictamen_workspace_path)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.academic_dictamen_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.technical_audit_report_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), core.canonical_edition.python_audit_suite_workspace_path!)),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), 'public', core.canonical_edition.prior_restored_pdf_path!.replace(/^\/+/, ''))),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), 'public', core.canonical_edition.prior_canonical_pdf_path!.replace(/^\/+/, ''))),
    true
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), 'public', core.canonical_edition.prior_lrgf13_pdf_path!.replace(/^\/+/, ''))),
    true
  );
  assert.equal(
    core.canonical_edition.canonical_diagram_path,
    '/assets/aistudio/1796507028106_21cb82f4.png'
  );
  assert.equal(
    core.canonical_edition.prior_io_diagram_path,
    '/assets/aistudio/IO_c803d324.png'
  );
  assert.equal(
    core.canonical_edition.prior_mixed_diagram_path,
    '/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png'
  );
  assert.equal(core.canonical_edition.figure_3_diagram_path, '/assets/aistudio/LR_e59ef9ae.jpg');
  assert.equal(core.canonical_edition.prior_13lrgf_diagram_path, '/assets/aistudio/13LRGF_2c1d1cb4.jpg');
  assert.equal(core.canonical_edition.prior_canonical_diagram_path, '/assets/aistudio/LRGF_68fba07a.jpg');
  assert.equal(core.tesseract_and_projections.two_lines_diagram_16.cells.length, 16);
  assert.equal(core.tesseract_and_projections.two_lines_diagram_16.mixed_cells_2x4.length, 8);
  assert.equal(
    core.tesseract_and_projections.diagram_2x4_definitive.prior_figure_3_asset_path,
    '/assets/aistudio/Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg'
  );
  assert.equal(
    core.tesseract_and_projections.diagram_2x4_definitive.prior_lrgf13_asset_path,
    '/assets/aistudio/LRGF13_73e96eed.jpg'
  );
  assert.equal(core.tesseract_and_projections.diagram_2x4_definitive.prior_6dr1_asset_path, '/assets/aistudio/6dr__1__0283eca1.jpg');

  assert.deepEqual(
    core.axioms.map((a) => a.id),
    ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8']
  );
  assert.equal(core.axioms.find((a) => a.id === 'A8')?.status, 'derivado');

  assert.deepEqual(
    core.definitions_and_modes.definitions.map((d) => d.id),
    ['D10', 'D11', 'D12', 'D13']
  );
  assert.equal(core.definitions_and_modes.verifiable_traceability_corollary.id, 'Corolario D11/P11');
  assert.deepEqual(
    core.definitions_and_modes.corollaries.map((c) => c.id),
    ['C15', 'C16', 'C17']
  );

  assert.deepEqual(
    core.canonical_propositions.map((r) => r.id),
    ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8']
  );
  assert.equal(
    core.canonical_propositions.filter((r) => r.stratum === 'núcleo').length,
    7
  );
  assert.equal(
    core.canonical_propositions.find((r) => r.id === 'R8')?.stratum,
    'proyección'
  );
  assert.ok(core.canonical_propositions.every((r) => r.no_edge_addition_invariant));

  assert.deepEqual(
    core.theorems.map((t) => t.id),
    ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']
  );
  assert.equal(core.theorems.find((t) => t.id === 'T12')?.status, 'cancelado');

  assert.deepEqual(
    core.ideas.map((i) => i.id),
    ['I1', 'I2', 'I3', 'I4', 'I5', 'I6', 'I7', 'I8']
  );
  assert.equal(core.ideas.find((i) => i.id === 'I5')?.virtual_disambiguation?.length, 4);

  assert.deepEqual(
    core.research_program.map((p) => p.id),
    ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']
  );
  assert.ok(
    core.research_program.every(
      (p) =>
        p.status === 'cancelada' &&
        Boolean(p.cancellation_note) &&
        Boolean(p.objective && p.proof_criterion && p.refutation_criterion)
    )
  );
  assert.equal(core.research_program[0].proof_steps?.length, 3);
  assert.ok(
    core.external_resonances_and_borders.academic_dictamen?.final_directives.every(
      (d) => d.status === 'cancelada'
    )
  );
});

test('verifyTcaauCore confirms live agreement with iomEngine 78/390/39(26+13) and {4,3,3} clean 2x4 diagram', () => {
  const snapshot = buildTcaauCoreSnapshot();
  const v = verifyTcaauCore(snapshot.core);

  assert.equal(v.valid, true);
  assert.equal(v.coreHashIdempotent, true);
  assert.equal(v.c1CoreHashIdempotent, true);
  assert.equal(v.canonicalPdfExists, true);
  assert.equal(v.canonicalDiagramExists, true);
  assert.equal(v.countsMatchLiveEngine, true);

  assert.equal(v.mirrorPairsVerified.totalPairs, 39);
  assert.equal(v.mirrorPairsVerified.lateralPairs, 26);
  assert.equal(v.mirrorPairsVerified.centerPairs, 13);
  assert.equal(v.mirrorPairsVerified.centerSameLabelOppositePhase, true);
  assert.equal(v.mirrorPairsVerified.symmetricWithoutSelfLoops, true);
  assert.equal(v.mirrorPairsVerified.zeroInterTriadCrossings, true);
  assert.equal(v.mirrorPairsVerified.actsForVerD12, 78);

  assert.equal(v.twoLinesDiagramVerified.assetPathMatches, true);
  assert.equal(v.twoLinesDiagramVerified.priorIoAssetMatches, true);
  assert.equal(v.twoLinesDiagramVerified.priorMixedAssetMatches, true);
  assert.equal(v.twoLinesDiagramVerified.cellsCount, 16);
  assert.equal(v.twoLinesDiagramVerified.mixedCellsCount, 8);
  assert.equal(v.twoLinesDiagramVerified.sidesCount, 32);
  assert.equal(v.twoLinesDiagramVerified.continuaCount, 16);
  assert.equal(v.twoLinesDiagramVerified.superpuestaCount, 16);
  assert.equal(v.twoLinesDiagramVerified.forwardDirCount, 16);
  assert.equal(v.twoLinesDiagramVerified.backwardDirCount, 16);
  assert.equal(v.twoLinesDiagramVerified.rectaRowCount, 8);
  assert.equal(v.twoLinesDiagramVerified.bucleRowCount, 8);
  assert.equal(v.twoLinesDiagramVerified.allLabelsExactlyFourTimes, true);
  assert.equal(v.twoLinesDiagramVerified.rowOppositesExact, true);
  assert.equal(v.twoLinesDiagramVerified.carriersFixedSenseExact, true);
  assert.equal(v.twoLinesDiagramVerified.domainsFixedLineAndStyleExact, true);
  assert.equal(v.twoLinesDiagramVerified.colSwapHExact, true);
  assert.equal(v.twoLinesDiagramVerified.espejoExact, true);
  assert.equal(v.twoLinesDiagramVerified.reflejoSeparatorsExact, true);
  assert.equal(v.twoLinesDiagramVerified.carrierOrbitsExact, true);
  assert.equal(v.twoLinesDiagramVerified.domainOrbitsExact, true);
  assert.equal(v.twoLinesDiagramVerified.cubeDualAlignmentExact, true);
  assert.equal(v.twoLinesDiagramVerified.arrowPlacementAlternationExact, true);
  assert.equal(v.twoLinesDiagramVerified.colorCodingExact, true);
  assert.equal(v.twoLinesDiagramVerified.mictlanAbsent, true);
  assert.equal(v.twoLinesDiagramVerified.verified, true);

  assert.equal(v.matrixBlocksDiagramVerified.assetPathMatches, true);
  assert.equal(v.matrixBlocksDiagramVerified.blocksCount, 8);
  assert.equal(v.matrixBlocksDiagramVerified.solidBlocksCount, 4);
  assert.equal(v.matrixBlocksDiagramVerified.dottedBlocksCount, 4);
  assert.equal(v.matrixBlocksDiagramVerified.involutionBlocksCount, 4);
  assert.equal(v.matrixBlocksDiagramVerified.evolutionBlocksCount, 4);
  assert.equal(v.matrixBlocksDiagramVerified.straightBlocksCount, 4);
  assert.equal(v.matrixBlocksDiagramVerified.loopBlocksCount, 4);
  assert.equal(v.matrixBlocksDiagramVerified.arrowGlyphsTotal, 16);
  assert.equal(v.matrixBlocksDiagramVerified.perspectivesPresent, true);
  assert.equal(v.matrixBlocksDiagramVerified.dualCubeHalfAlignmentExact, true);
  assert.equal(v.matrixBlocksDiagramVerified.cubeVectorCouplingExact, true);
  assert.equal(v.matrixBlocksDiagramVerified.z2CubeTorsorExact, true);
  assert.equal(v.matrixBlocksDiagramVerified.mictlanAbsent, true);
  assert.equal(v.matrixBlocksDiagramVerified.verified, true);
  assert.equal(
    snapshot.core.canonical_edition.matrix_blocks_diagram_path,
    '/assets/aistudio/IMG_20261210_020127_bd6fd9c8.jpg'
  );
  assert.equal(
    snapshot.core.canonical_edition.figure_3_lamina_diagram_path,
    '/assets/aistudio/IMG_20261209_192106_6b2e0d05.jpg'
  );
  assert.equal(
    snapshot.core.canonical_edition.prior_20261207_lamina_diagram_path,
    '/assets/aistudio/IMG_20261207_144142_778e4253.jpg'
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.matrix_blocks_diagram_8?.layout,
    'horizontal_bilateral'
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.matrix_blocks_diagram_8?.canonical_pdf_path,
    '/assets/aistudio/teoria-completa-tcaau_405ca50f.pdf'
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.matrix_blocks_diagram_8?.centers_p1_list?.length,
    12
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.matrix_blocks_diagram_8?.open_analytical_items?.length,
    6
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.matrix_blocks_diagram_8?.closed_items_20261208?.length,
    4
  );
  assert.equal(
    snapshot.core.canonical_edition.tcd_audited_source_path,
    '/assets/aistudio/TCD_533bc746.txt'
  );
  assert.equal(
    snapshot.core.canonical_edition.prior_tcd_audited_source_path,
    '/assets/aistudio/Paste_December_02__2026_-_4_54PM_5d874758'
  );
  assert.ok(
    snapshot.core.research_program
      .find((p) => p.id === 'P5')
      ?.success_criterion.includes('G-torsor estricto sin elemento neutro privilegiado')
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.two_lines_diagram_16.tcd_correspondence_table.length,
    15
  );
  assert.equal(
    snapshot.core.tesseract_and_projections.two_lines_diagram_16.term_signatures.length,
    8
  );

  assert.equal(v.diagram2x4Verified.assetPathMatches, true);
  assert.equal(v.diagram2x4Verified.cellCount, 8);
  assert.equal(v.diagram2x4Verified.transitionCount, 16);
  assert.equal(v.diagram2x4Verified.eachArrowOccursFourTimes, true);
  assert.equal(v.diagram2x4Verified.eachArrowBalancedByDomain, true);
  assert.equal(v.diagram2x4Verified.checkerboardDomainMatches, true);
  assert.equal(v.diagram2x4Verified.loopReadingExact, true);
  assert.equal(v.diagram2x4Verified.cleanFormVerified, true);

  assert.equal(v.superposition77Verified.tracesTotalMatches, true);
  assert.equal(v.superposition77Verified.distinctArrowsMatches, true);
  assert.equal(v.superposition77Verified.fourCycleClosedWithoutFixedTerm, true);
  assert.equal(v.superposition77Verified.directionGroupsDisjointAndComplete, true);
  assert.equal(v.superposition77Verified.chiasmusExact, true);

  assert.equal(v.section11Verified.gActionFreeAndTransitive, true);
  assert.equal(v.section11Verified.antipodalMatchesSumMod2, true);
  assert.equal(v.section11Verified.verifiableTraceabilityPresent, true);
  assert.equal(v.section11Verified.siteIntegrationComplete, true);
  assert.equal(v.section11Verified.manifestFilePresent, true);
  assert.equal(v.resonancesAndBordersVerified.resonancesCount, 6);
  assert.equal(v.resonancesAndBordersVerified.lexicalRulesCount, 4);
  assert.equal(v.resonancesAndBordersVerified.circuitTotalSteps, 20);
  assert.equal(v.resonancesAndBordersVerified.trajectoriesCount, 4);
  assert.equal(v.resonancesAndBordersVerified.vonFoersterRowsCount, 3);
  assert.equal(v.resonancesAndBordersVerified.stratificationCount, 3);
  assert.equal(v.resonancesAndBordersVerified.mictlanExamplesCount, 5);
  assert.equal(v.resonancesAndBordersVerified.firewallPresent, true);
  assert.equal(v.resonancesAndBordersVerified.carrierStabilizerTrivial, true);
  assert.equal(v.resonancesAndBordersVerified.fixedPointHashMatchesEngine, true);
  assert.equal(v.resonancesAndBordersVerified.fixedPointC1MatchesEngine, true);
  assert.equal(v.resonancesAndBordersVerified.dec18PdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec18PythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec16PdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec16PythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec16OntologicalAnalysisPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec15DictamenErrataExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec14AutoemparejamientoPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec14AutoemparejamientoPythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.priorDec14AutoemparejamientoPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.priorDec14AutoemparejamientoPythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.principalDec13PdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.morningDec13PrincipalPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.priorDec13PrincipalPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.v110PrincipalAuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.morningDec13AuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.v110PrincipalPythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.morningDec13PythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.updatedCanonicalPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.priorDec10CanonicalPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec25DualSideAExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec25DualSideBExists, true);
  assert.equal(v.resonancesAndBordersVerified.dec25DualPythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.sourceDocumentsCount, 60);
  assert.equal(v.resonancesAndBordersVerified.technicalSpecPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.positionPaperPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.ontologicalDictamenPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.academicDictamenPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.technicalAuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.clausuraAuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.v1104AuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.v110AuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.v110ExclusiveAuditReportPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.pythonAuditSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.horizontalPythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.v110PythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.v110ExclusivePythonSuiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.tableEditionPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.priorTableEditionPdfExists, true);
  assert.equal(v.resonancesAndBordersVerified.companionHtmlSiteExists, true);
  assert.equal(v.resonancesAndBordersVerified.r11ToR16Count, 6);
  assert.equal(v.resonancesAndBordersVerified.dictamenVerified, true);
  assert.equal(v.resonancesAndBordersVerified.academicDictamenVerified, true);
  assert.equal(v.resonancesAndBordersVerified.integralAuditReportVerified, true);
  assert.equal(v.resonancesAndBordersVerified.clausuraInvarianceReportVerified, true);
  assert.equal(v.resonancesAndBordersVerified.horizontalValidationReportVerified, true);
  assert.equal(v.resonancesAndBordersVerified.v110AuditReportVerified, true);
  assert.equal(v.resonancesAndBordersVerified.v110ExclusiveAuditReportVerified, true);
  assert.equal(v.resonancesAndBordersVerified.v110PrincipalAuditReportVerified, true);
  assert.equal(v.resonancesAndBordersVerified.dec16OntologicalAnalysisVerified, true);
  assert.equal(v.resonancesAndBordersVerified.dec15ErrataNoteVerified, true);
  assert.equal(v.resonancesAndBordersVerified.pythonAuditSuiteVerified, true);
  assert.equal(v.resonancesAndBordersVerified.pythonAuditSuiteC1MatchesLiveEngine, true);
  assert.equal(v.resonancesAndBordersVerified.verified, true);
  assert.equal(v.dual32V110Verified.assetPathsMatch, true);
  assert.equal(v.dual32V110Verified.cardsCount, 32);
  assert.equal(v.dual32V110Verified.sideACardsCount, 16);
  assert.equal(v.dual32V110Verified.sideBCardsCount, 16);
  assert.equal(v.dual32V110Verified.overlapPairsCount, 0);
  assert.equal(v.dual32V110Verified.unionDistinctPairs, 16);
  assert.equal(v.dual32V110Verified.totalTermDomainOccurrences, 32);
  assert.equal(v.dual32V110Verified.k44Complete, true);
  assert.equal(v.dual32V110Verified.dual90Crosses, true);
  assert.equal(v.dual32V110Verified.groupOrder, 16);
  assert.equal(v.dual32V110Verified.orbitsCount, 2);
  assert.equal(v.dual32V110Verified.orbitSize, 16);
  assert.equal(v.dual32V110Verified.mutationsCount, 416);
  assert.equal(v.dual32V110Verified.swapsCount, 496);
  assert.equal(v.dual32V110Verified.corruptVariantsRejected, 912);
  assert.equal(v.dual32V110Verified.exitCode, 0);
  assert.equal(v.dual32V110Verified.verified, true);
  assert.equal(v.autoemparejamiento16V110Verified.assetPathsMatch, true);
  assert.equal(v.autoemparejamiento16V110Verified.cardsCount, 16);
  assert.equal(v.autoemparejamiento16V110Verified.t4aExact, true);
  assert.equal(v.autoemparejamiento16V110Verified.t4bExact, true);
  assert.equal(v.autoemparejamiento16V110Verified.t4cExact, true);
  assert.equal(v.autoemparejamiento16V110Verified.t4dExact, true);
  assert.equal(v.autoemparejamiento16V110Verified.t4eExact, true);
  assert.equal(v.autoemparejamiento16V110Verified.t4fExact, true);
  assert.equal(v.autoemparejamiento16V110Verified.mutationsCount, 208);
  assert.equal(v.autoemparejamiento16V110Verified.swapsCount, 120);
  assert.equal(v.autoemparejamiento16V110Verified.corruptVariantsRejected, 328);
  assert.equal(v.autoemparejamiento16V110Verified.distinctTermDomainPairsCount, 8);
  assert.equal(v.autoemparejamiento16V110Verified.termDomainPairOccurrences, 16);
  assert.deepEqual(v.autoemparejamiento16V110Verified.t1T8MatchingCards9To16, [13, 14, 15, 16]);
  assert.equal(v.autoemparejamiento16V110Verified.scalingSummaryPresent, true);
  assert.equal(v.autoemparejamiento16V110Verified.discrepanciesCount, 0);
  assert.equal(v.autoemparejamiento16V110Verified.exitCode, 0);
  assert.equal(v.autoemparejamiento16V110Verified.verified, true);
  const autoJson = snapshot.core.tesseract_and_projections.autoemparejamiento_16_v1_1_0;
  assert.ok(autoJson?.scaling_summary?.includes('13, 14, 15, 16'));
  assert.equal(autoJson?.date, '2026-12-18');
  assert.equal(autoJson?.center_label, 'inexistencia');
  assert.equal(
    autoJson?.pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf'
  );
  assert.equal(
    autoJson?.prior_dec16_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf'
  );
  assert.equal(
    autoJson?.prior_v1_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf'
  );
  assert.ok(autoJson?.prose_discrepancy_note?.includes('13, 14, 15, 16'));
  assert.ok(autoJson?.prose_discrepancy_note?.includes('17b9cb06829a62f491b2b71e9be36b46'));
  assert.equal(v.principalCross16V110Verified.assetPathsMatch, true);
  assert.equal(v.principalCross16V110Verified.cardsCount, 16);
  assert.equal(v.principalCross16V110Verified.r8InversePairsCount, 8);
  assert.equal(v.principalCross16V110Verified.oppositeArmPairsCount, 8);
  assert.equal(v.principalCross16V110Verified.antipodalDomainPairsCount, 8);
  assert.equal(v.principalCross16V110Verified.dispositionDualPairsCount, 8);
  assert.equal(v.principalCross16V110Verified.crossFamilySidesCount, 16);
  assert.equal(v.principalCross16V110Verified.phaseByDomainExact, true);
  assert.equal(v.principalCross16V110Verified.roleByGroupDispositionExact, true);
  assert.equal(v.principalCross16V110Verified.t4aDomainClosureExact, true);
  assert.equal(v.principalCross16V110Verified.t4bArmPolarityExact, true);
  assert.equal(v.principalCross16V110Verified.t4cR8SymmetryExact, true);
  assert.equal(v.principalCross16V110Verified.oppositeArmInvolutionExact, true);
  assert.equal(v.principalCross16V110Verified.antipodeInvolutionExact, true);
  assert.equal(v.principalCross16V110Verified.kleinV4ClosureExact, true);
  assert.equal(v.principalCross16V110Verified.dispositionTranslationExact, true);
  assert.equal(v.principalCross16V110Verified.discrepanciesCount, 0);
  assert.equal(v.principalCross16V110Verified.exitCode, 0);
  assert.equal(v.principalCross16V110Verified.verified, true);
  assert.equal(v.exclusive16CardsV110Verified.assetPathsMatch, true);
  assert.equal(v.exclusive16CardsV110Verified.cardsCount, 16);
  assert.equal(v.exclusive16CardsV110Verified.r8InversePairsCount, 8);
  assert.equal(v.exclusive16CardsV110Verified.dualPairsK17Count, 8);
  assert.equal(v.exclusive16CardsV110Verified.crossFamilySidesCount, 16);
  assert.equal(v.exclusive16CardsV110Verified.t4aDomainClosureExact, true);
  assert.equal(v.exclusive16CardsV110Verified.t4bGeometricConsistencyExact, true);
  assert.equal(v.exclusive16CardsV110Verified.t4cR8SymmetryExact, true);
  assert.equal(v.exclusive16CardsV110Verified.dualSheetK17Exact, true);
  assert.equal(v.exclusive16CardsV110Verified.discrepanciesCount, 0);
  assert.equal(v.exclusive16CardsV110Verified.exitCode, 0);
  assert.equal(v.exclusive16CardsV110Verified.verified, true);
  assert.equal(v.chiralCrossFamilyV110Verified.assetPathsMatch, true);
  assert.equal(v.chiralCrossFamilyV110Verified.cardsCount, 16);
  assert.equal(v.chiralCrossFamilyV110Verified.r8InversePairsCount, 8);
  assert.equal(v.chiralCrossFamilyV110Verified.crossFamilySidesCount, 16);
  assert.equal(v.chiralCrossFamilyV110Verified.t4aDomainClosureExact, true);
  assert.equal(v.chiralCrossFamilyV110Verified.t4bGeometricConsistencyExact, true);
  assert.equal(v.chiralCrossFamilyV110Verified.t4c2RoleFamilyExact, true);
  assert.equal(v.chiralCrossFamilyV110Verified.t4cR8SymmetryExact, true);
  assert.equal(v.chiralCrossFamilyV110Verified.dualSheetMappingExact, true);
  assert.equal(v.chiralCrossFamilyV110Verified.t4b2MatchingSides, 12);
  assert.equal(v.chiralCrossFamilyV110Verified.t4b2TotalLoopSides, 16);
  assert.deepEqual(v.chiralCrossFamilyV110Verified.t4b2FlaggedCards, [10, 11]);
  assert.equal(v.chiralCrossFamilyV110Verified.verified, true);
  const chiralJson = snapshot.core.tesseract_and_projections.chiral_cross_family_v1_1_0;
  assert.equal(
    chiralJson?.canonical_pdf_path,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf'
  );
  assert.equal(chiralJson?.open_analytical_items?.length, 7);
  assert.ok(chiralJson?.scaling_summary?.includes('8 configuraciones'));
  assert.ok(chiralJson?.section_7_6_5_audit_note?.includes('§7.6.5'));
  assert.equal(v.protocolT0T4.allPassed, true);
  assert.deepEqual(snapshot.core.combinatorial_inventory.tesseract_group.coordinates_z2_3, [
    { cell: 'T1', coordinates: [0, 0, 0] },
    { cell: 'T2', coordinates: [1, 0, 1] },
    { cell: 'T3', coordinates: [0, 1, 1] },
    { cell: 'T4', coordinates: [1, 1, 0] },
    { cell: 'T5', coordinates: [1, 0, 0] },
    { cell: 'T6', coordinates: [0, 0, 1] },
    { cell: 'T7', coordinates: [1, 1, 1] },
    { cell: 'T8', coordinates: [0, 1, 0] },
  ]);
  assert.equal(snapshot.core.external_resonances_and_borders.source_documents.length, 60);
  const ontDec16 = snapshot.core.external_resonances_and_borders.ontological_analysis_dec16;
  assert.ok(ontDec16);
  assert.equal(ontDec16.cutoff_date, '2026-12-16');
  assert.equal(ontDec16.bytes, 165887);
  assert.equal(ontDec16.pages, 6);
  assert.equal(ontDec16.fleiss_kappa, 0.6871);
  assert.ok(ontDec16.invariance_claim_note.includes('389/390'));
  assert.ok(ontDec16.klein_v4_orbits_prose_note.includes('1↔5'));
  const dec15Errata = snapshot.core.external_resonances_and_borders.dec15_dictamen_errata_note;
  assert.ok(dec15Errata);
  assert.equal(dec15Errata.cutoff_date, '2026-12-15');
  assert.equal(dec15Errata.errata_bytes, 3217);
  assert.equal(dec15Errata.accompanying_dictamen_bytes, 169561);
  assert.equal(dec15Errata.active_suite_lines, 144);
  assert.equal(dec15Errata.active_suite_bytes, 7284);
  assert.deepEqual(dec15Errata.klein_v4_orbits, [
    [1, 2, 7, 8],
    [3, 4, 5, 6],
    [9, 10, 13, 14],
    [11, 12, 15, 16],
  ]);
  assert.deepEqual(
    dec15Errata.corrections.map((c) => c.id),
    ['ERR-1', 'ERR-2', 'ERR-3', 'ERR-4', 'ERR-5', 'ERR-6']
  );
  assert.ok(dec15Errata.verdict_scope.verified_V.includes('3120/3120'));
  assert.ok(dec15Errata.verdict_scope.cancelled_C.includes('8 de diciembre de 2026'));
  const v110PrinReport = snapshot.core.external_resonances_and_borders.v1_1_0_principal_audit_report;
  assert.ok(v110PrinReport);
  assert.equal(
    v110PrinReport.suite_path,
    '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py'
  );
  assert.equal(v110PrinReport.pages, 6);
  assert.equal(v110PrinReport.cutoff_date, '2026-12-13');
  assert.equal(v110PrinReport.discrepancies_count, 0);
  assert.equal(v110PrinReport.exit_code, 0);
  assert.equal(v110PrinReport.rules_t4a.length, 4);
  assert.equal(v110PrinReport.geometry_t4b.length, 2);
  assert.equal(v110PrinReport.inverse_pairs_t4c.length, 8);
  assert.equal(v110PrinReport.opposite_arm_pairs?.length, 8);
  assert.equal(v110PrinReport.antipodal_pairs.length, 8);
  assert.equal(v110PrinReport.disposition_pairs.length, 8);
  assert.equal(v110PrinReport.cards_summary.length, 16);
  assert.ok(v110PrinReport.klein_group_note?.includes('Klein'));
  const v110ExclReport = snapshot.core.external_resonances_and_borders.v1_1_0_exclusive_audit_report;
  assert.ok(v110ExclReport);
  assert.equal(v110ExclReport.pages, 7);
  assert.equal(v110ExclReport.cutoff_date, '2026-12-12');
  assert.equal(v110ExclReport.discrepancies_count, 0);
  assert.equal(v110ExclReport.exit_code, 0);
  assert.equal(v110ExclReport.rules_t4a.length, 4);
  assert.equal(v110ExclReport.geometry_t4b.length, 2);
  assert.equal(v110ExclReport.inverse_pairs_t4c.length, 8);
  assert.equal(v110ExclReport.card_matrix.length, 16);
  const v110Report = snapshot.core.external_resonances_and_borders.v1_1_0_audit_report;
  assert.ok(v110Report);
  assert.equal(v110Report.pages, 7);
  assert.equal(v110Report.protocol_checks.length, 5);
  assert.equal(v110Report.diagram_laws.length, 5);
  assert.ok(v110Report.suite_syntax_note.includes('398'));
  const horizReport = snapshot.core.external_resonances_and_borders.horizontal_validation_report;
  assert.ok(horizReport);
  assert.equal(horizReport.pages, 7);
  assert.equal(horizReport.cutoff_date, '2026-12-10');
  assert.equal(horizReport.protocol_phases.length, 6);
  assert.equal(horizReport.inventory_metrics_table.length, 10);
  assert.equal(horizReport.diagram_t4_subphases.length, 7);
  assert.equal(horizReport.regression_tests_t5.length, 7);
  const clausuraReport = snapshot.core.external_resonances_and_borders.clausura_invariance_report;
  assert.ok(clausuraReport);
  assert.equal(clausuraReport.pages, 7);
  assert.equal(clausuraReport.cutoff_date, '2026-12-09');
  assert.equal(clausuraReport.scope_axioms.length, 4);
  assert.equal(clausuraReport.closure_triad.length, 3);
  assert.equal(clausuraReport.summary_verdict_table.length, 5);
  assert.equal(clausuraReport.figure_2_invariants_summary.length, 5);
  const integralReport = snapshot.core.external_resonances_and_borders.integral_audit_report;
  assert.ok(integralReport);
  assert.equal(integralReport.pages, 9);
  assert.equal(integralReport.cutoff_date, '2026-12-07');
  assert.deepEqual(
    integralReport.operational_status_matrix.map((row) => row.status_code),
    ['V', 'R', 'C']
  );
  assert.equal(integralReport.matrix_8x3x3_structural_laws.length, 5);
  assert.ok(integralReport.errata_e1_to_e10.length >= 6);
  assert.ok(integralReport.technical_reconciliations.length >= 6);
  assert.ok(integralReport.technical_reconciliations.some((r) => r.id === 'REC-E11'));
  assert.ok(integralReport.technical_reconciliations.some((r) => r.id === 'REC-DEC9-FIG2'));
  assert.ok(integralReport.technical_reconciliations.some((r) => r.id === 'REC-DEC10-HORIZ'));
  const pySuite = integralReport.python_audit_suite;
  assert.ok(pySuite);
  assert.equal(pySuite.version, 'v1.10.1');
  assert.equal(pySuite.audit_corrections.length, 5);
  assert.equal(pySuite.results_summary.invariance_evaluations, 3120);
  assert.equal(pySuite.results_summary.negative_control_detected, 389);
  assert.equal(
    pySuite.results_summary.c1_sample_sha256,
    '9b882f5a6698c3c7377754466c18983a2ab17798f8ea63c6c0ca3fae7b6b6896'
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.academic_dictamen?.final_directives.length,
    3
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.canonical_format_c1?.id,
    'C-1'
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.canonical_format_c1?.rules
      .length,
    6
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.audit_rectifications_r1_r10
      ?.length,
    10
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.audit_rectifications_r1_r10?.[9]
      ?.id,
    'R-10'
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.audit_rectifications_r11_r16
      ?.length,
    6
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.audit_rectifications_r11_r16?.[5]
      ?.id,
    'R-16'
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.verification_protocol_t0_t4
      ?.preconditions.length,
    4
  );
  assert.equal(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.verification_protocol_t0_t4
      ?.tests.length,
    5
  );
  assert.ok(
    snapshot.core.external_resonances_and_borders.ontological_dictamen.audited_synthesis_v1_10
      ?.closing_statement
  );
  assert.equal(v.ideaCount, 8);
  assert.equal(v.researchProblemCount, 7);
  assert.deepEqual(v.pendingResearchLinesCancelled, {
    t12Cancelled: true,
    researchProgramCancelledCount: 7,
    directivesCancelledCount: 3,
    allCancelled: true,
  });
});

test('extractUnorderedMirrorPairs produces 13 center eigenform pairs (I3) and §7.7 four-cycle closes cleanly', () => {
  const pairs = extractUnorderedMirrorPairs();
  const centerPairs = pairs.filter((p) => p.kind === 'center');
  assert.equal(centerPairs.length, 13);
  for (const cp of centerPairs) {
    assert.equal(cp.adv_position_index, 1);
    assert.equal(cp.ret_position_index, 1);
    assert.equal(cp.adv_label, cp.ret_label);
  }

  const core = loadTcaauCore();
  const cycleCheck = verifyFourCycleFromSuperposition(core);
  assert.equal(cycleCheck.isValidFourCycle, true);
  assert.deepEqual(cycleCheck.closedCycle, ['internet', 'universo', 'IA', 'cuerpo', 'internet']);

  // Verify schema file is valid JSON Schema and matches core top-level & resonances required keys
  const schema = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data/tcaau_core.schema.json'), 'utf-8')
  ) as {
    $schema?: string;
    required?: string[];
    properties?: {
      external_resonances_and_borders?: {
        required?: string[];
        properties?: {
          ontological_dictamen?: { required?: string[] };
          academic_dictamen?: { required?: string[] };
        };
      };
    };
  };
  assert.ok(schema.$schema?.includes('2020-12'));
  assert.ok(schema.required?.includes('canonical_propositions'));
  assert.ok(schema.required?.includes('external_resonances_and_borders'));
  for (const key of schema.required ?? []) {
    assert.ok(key in core, `Missing top-level required key in core: ${key}`);
  }
  for (const key of schema.properties?.external_resonances_and_borders?.required ?? []) {
    assert.ok(
      key in core.external_resonances_and_borders,
      `Missing external_resonances_and_borders required key: ${key}`
    );
  }
  assert.ok(
    schema.properties?.external_resonances_and_borders?.required?.includes('ontological_dictamen')
  );
  for (const key of schema.properties?.external_resonances_and_borders?.properties?.ontological_dictamen
    ?.required ?? []) {
    assert.ok(
      key in core.external_resonances_and_borders.ontological_dictamen,
      `Missing ontological_dictamen required key: ${key}`
    );
  }
  assert.ok(core.external_resonances_and_borders.academic_dictamen);
  for (const key of schema.properties?.external_resonances_and_borders?.properties?.academic_dictamen
    ?.required ?? []) {
    assert.ok(
      key in core.external_resonances_and_borders.academic_dictamen,
      `Missing academic_dictamen required key: ${key}`
    );
  }

  type SchemaNode = {
    type?: string | string[];
    const?: unknown;
    enum?: unknown[];
    pattern?: string;
    minimum?: number;
    maximum?: number;
    minItems?: number;
    maxItems?: number;
    items?: SchemaNode;
    required?: string[];
    additionalProperties?: boolean | SchemaNode;
    properties?: Record<string, SchemaNode>;
  };

  const validateNode = (val: unknown, node: SchemaNode, ptr: string): void => {
    if (node.const !== undefined) {
      assert.deepEqual(val, node.const, `Schema const mismatch at ${ptr}`);
    }
    if (node.enum !== undefined) {
      assert.ok(node.enum.includes(val), `Schema enum mismatch at ${ptr}: ${String(val)}`);
    }
    if (node.type !== undefined) {
      const allowed = Array.isArray(node.type) ? node.type : [node.type];
      const matchesType = allowed.some((t) => {
        if (t === 'null') return val === null;
        if (t === 'array') return Array.isArray(val);
        if (t === 'integer') return typeof val === 'number' && Number.isInteger(val);
        if (t === 'number') return typeof val === 'number' && Number.isFinite(val);
        if (t === 'object') return typeof val === 'object' && val !== null && !Array.isArray(val);
        return typeof val === t;
      });
      assert.ok(matchesType, `Schema type mismatch at ${ptr}: expected ${allowed.join('|')}`);
    }
    if (typeof val === 'string' && node.pattern) {
      assert.ok(new RegExp(node.pattern).test(val), `Schema pattern mismatch at ${ptr}`);
    }
    if (typeof val === 'number') {
      if (node.minimum !== undefined) assert.ok(val >= node.minimum, `Schema minimum at ${ptr}`);
      if (node.maximum !== undefined) assert.ok(val <= node.maximum, `Schema maximum at ${ptr}`);
    }
    if (Array.isArray(val)) {
      if (node.minItems !== undefined) assert.ok(val.length >= node.minItems, `Schema minItems at ${ptr}`);
      if (node.maxItems !== undefined) assert.ok(val.length <= node.maxItems, `Schema maxItems at ${ptr}`);
      if (node.items) {
        val.forEach((item, idx) => validateNode(item, node.items!, `${ptr}[${idx}]`));
      }
    } else if (typeof val === 'object' && val !== null) {
      const obj = val as Record<string, unknown>;
      for (const reqKey of node.required ?? []) {
        assert.ok(reqKey in obj, `Missing required property ${reqKey} at ${ptr}`);
      }
      const props = node.properties ?? {};
      for (const [k, v] of Object.entries(obj)) {
        if (k in props) {
          validateNode(v, props[k], `${ptr}.${k}`);
        } else if (node.additionalProperties === false) {
          assert.fail(`Unexpected additionalProperty "${k}" at ${ptr}`);
        } else if (typeof node.additionalProperties === 'object' && node.additionalProperties !== null) {
          validateNode(v, node.additionalProperties, `${ptr}.${k}`);
        }
      }
    }
  };

  validateNode(core, schema as SchemaNode, '$');
});
