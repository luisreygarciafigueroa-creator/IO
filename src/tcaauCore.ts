import { sha256Hex } from './sha256.ts';
import { sha256C1Hex } from './canonicalC1.ts';
import { nodeFileExists, readNodeJsonFile } from './nodeRuntime.ts';
import {
  buildTesseractModel,
  generateArtifacts,
  loadIndependentEvalData,
  loadSpec,
  type AnnotationsPayload,
  type GeneratedArtifacts,
  type IomSpec,
} from './iomEngine.ts';
import { runT0T4VerificationProtocol, type T0T4ProtocolReport } from './protocolT0T4.ts';

export interface TcaauPerspective {
  id: string;
  label: string;
  z5_index: number;
  kind: 'posicional' | 'vectorial';
  function: string;
}

export interface TcaauAxiom {
  id: 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6' | 'A7' | 'A8';
  name: string;
  status: 'primitivo' | 'derivado';
  direct_anchor_in_canonical_pdf: boolean;
  canonical_statement: string;
  formal_note: string;
}

export interface TcaauDefinition {
  id: 'D10' | 'D11' | 'D12' | 'D13';
  title: string;
  stratum: 'núcleo_canónico' | 'canon_ampliado';
  canonical_statement: string;
  properties: string[];
}

export interface TcaauProposition {
  id: 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6' | 'R7' | 'R8';
  title: string;
  stratum: 'núcleo' | 'proyección';
  register: string;
  canonical_text: string;
  commentary: string;
  no_edge_addition_invariant: boolean;
}

export interface TcaauTheorem {
  id: string;
  name: string;
  status: 'verificado' | 'propuesto' | 'cancelado';
  statement: string;
}

export interface TcaauIdea {
  id: 'I1' | 'I2' | 'I3' | 'I4' | 'I5' | 'I6' | 'I7' | 'I8';
  name: string;
  section: string;
  anchor: string;
  status: string;
  statement: string;
  virtual_disambiguation: Array<{
    sense: string;
    meaning: string;
    relation_to_iom: string;
  }> | null;
}

export interface TcaauResearchProblem {
  id: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7';
  name: string;
  status?: 'pendiente' | 'cancelada';
  cancellation_note?: string;
  task: string;
  success_criterion: string;
  objective?: string;
  proof_criterion?: string;
  refutation_criterion?: string;
  proof_steps?: string[];
}

export interface TcaauMirrorPairRecord {
  triad_index: number;
  kind: 'lateral' | 'center';
  adv_node_id: string;
  ret_node_id: string;
  adv_label: string;
  ret_label: string;
  adv_position_index: number;
  ret_position_index: number;
}

export interface TcaauCoreDocument {
  schema_version: string;
  canonical_edition: {
    title: string;
    subtitle: string;
    author: string;
    framework: string;
    edition_label: string;
    date: string;
    reference_url: string;
    canonical_pdf_path: string;
    canonical_pdf_workspace_path: string;
    dec25_dual_side_a_path?: string;
    dec25_dual_side_a_workspace_path?: string;
    dec25_dual_side_b_path?: string;
    dec25_dual_side_b_workspace_path?: string;
    dec25_dual_python_suite_path?: string;
    dec25_dual_python_suite_workspace_path?: string;
    dec18_pdf_path?: string;
    dec18_pdf_workspace_path?: string;
    dec18_python_suite_path?: string;
    dec18_python_suite_workspace_path?: string;
    dec18_cross_diagram_path?: string;
    dec16_pdf_path?: string;
    dec16_pdf_workspace_path?: string;
    dec16_python_suite_path?: string;
    dec16_python_suite_workspace_path?: string;
    dec16_cross_diagram_path?: string;
    dec16_ontological_analysis_pdf_path?: string;
    dec16_ontological_analysis_workspace_path?: string;
    dec15_dictamen_errata_path?: string;
    dec15_dictamen_errata_workspace_path?: string;
    dec14_autoemparejamiento_pdf_path?: string;
    dec14_autoemparejamiento_pdf_workspace_path?: string;
    dec14_autoemparejamiento_python_suite_path?: string;
    dec14_autoemparejamiento_python_suite_workspace_path?: string;
    dec14_autoemparejamiento_cross_diagram_path?: string;
    prior_dec14_autoemparejamiento_pdf_path?: string;
    prior_dec14_autoemparejamiento_pdf_workspace_path?: string;
    prior_dec14_autoemparejamiento_python_suite_path?: string;
    prior_dec14_autoemparejamiento_python_suite_workspace_path?: string;
    prior_dec14_autoemparejamiento_cross_diagram_path?: string;
    principal_dec13_pdf_path?: string;
    principal_dec13_pdf_workspace_path?: string;
    morning_dec13_principal_pdf_path?: string;
    morning_dec13_principal_pdf_workspace_path?: string;
    prior_dec13_principal_pdf_path?: string;
    prior_dec13_principal_pdf_workspace_path?: string;
    updated_canonical_pdf_path?: string;
    updated_canonical_pdf_workspace_path?: string;
    prior_dec10_canonical_pdf_path?: string;
    prior_dec10_canonical_pdf_workspace_path?: string;
    prior_unpublished_dec9_pdf_path?: string;
    prior_reissued_canonical_pdf_path?: string;
    table_edition_pdf_path?: string;
    table_edition_workspace_path?: string;
    prior_table_edition_pdf_path?: string;
    prior_table_edition_workspace_path?: string;
    companion_html_site_path?: string;
    companion_html_site_workspace_path?: string;
    table_edition_audit_doc_path?: string;
    technical_spec_pdf_path: string;
    technical_spec_workspace_path: string;
    position_paper_pdf_path: string;
    position_paper_workspace_path: string;
    ontological_dictamen_pdf_path: string;
    ontological_dictamen_workspace_path: string;
    academic_dictamen_pdf_path?: string;
    academic_dictamen_workspace_path?: string;
    technical_audit_report_pdf_path?: string;
    technical_audit_report_workspace_path?: string;
    clausura_audit_report_pdf_path?: string;
    clausura_audit_report_workspace_path?: string;
    v1_10_4_audit_report_pdf_path?: string;
    v1_10_4_audit_report_workspace_path?: string;
    v1_1_0_audit_report_pdf_path?: string;
    v1_1_0_audit_report_workspace_path?: string;
    v1_1_0_exclusive_audit_report_pdf_path?: string;
    v1_1_0_exclusive_audit_report_workspace_path?: string;
    v1_1_0_principal_audit_report_pdf_path?: string;
    v1_1_0_principal_audit_report_workspace_path?: string;
    morning_dec13_audit_report_pdf_path?: string;
    morning_dec13_audit_report_workspace_path?: string;
    python_audit_suite_path?: string;
    python_audit_suite_workspace_path?: string;
    horizontal_python_suite_path?: string;
    horizontal_python_suite_workspace_path?: string;
    v1_1_0_python_suite_path?: string;
    v1_1_0_python_suite_workspace_path?: string;
    v1_1_0_exclusive_python_suite_path?: string;
    v1_1_0_exclusive_python_suite_workspace_path?: string;
    v1_1_0_principal_python_suite_path?: string;
    v1_1_0_principal_python_suite_workspace_path?: string;
    morning_dec13_python_suite_path?: string;
    morning_dec13_python_suite_workspace_path?: string;
    horizontal_test_note_image_path?: string;
    horizontal_ci_note_image_path?: string;
    principal_cross_diagram_path?: string;
    morning_dec13_cross_diagram_path?: string;
    exclusive_vertical_diagram_path?: string;
    exclusive_horizontal_diagram_path?: string;
    cross_family_horizontal_diagram_path?: string;
    cross_family_vertical_diagram_path?: string;
    tesseract_cross_4axis_diagram_path?: string;
    prior_restored_pdf_path?: string;
    prior_canonical_pdf_path?: string;
    prior_lrgf13_pdf_path?: string;
    prior_morning_pdf_path?: string;
    canonical_diagram_path: string;
    matrix_blocks_diagram_path?: string;
    figure_3_lamina_diagram_path?: string;
    prior_20261207_lamina_diagram_path?: string;
    prior_io_diagram_path?: string;
    prior_mixed_diagram_path?: string;
    figure_3_diagram_path: string;
    prior_13lrgf_diagram_path: string;
    prior_canonical_diagram_path: string;
    historical_diagram_pdf_path: string;
    tcd_audited_source_path?: string;
    tcd_audited_source_workspace_path?: string;
    prior_tcd_audited_source_path?: string;
    prior_tcd_audited_source_workspace_path?: string;
    tcd_edition_version?: string;
    canon_structure: string;
  };
  core_thesis: {
    central_thesis: string;
    one_sentence_canon: string;
    one_sentence_with_program: string;
    four_registers: Array<{ register: string; distinction: string; limit: string }>;
  };
  epistemic_registers: Array<{ id: string; label: string; scope: string; description: string }>;
  informative_unit: {
    definition: string;
    constitution_chain: string[];
    five_perspectives: TcaauPerspective[];
    triads_count: number;
    nodes_count: number;
    triads_role: string;
    relations: { mirrorOf: string; creates: string };
  };
  axioms: TcaauAxiom[];
  definitions_and_modes: {
    definitions: TcaauDefinition[];
    postulates: Array<{ id: string; title: string; canonical_statement: string }>;
    verifiable_traceability_corollary: {
      id: string;
      title: string;
      canonical_statement: string;
      operational_form: string;
    };
    corollaries: Array<{ id: string; title: string; canonical_statement: string }>;
    operational_modes: {
      modo_dependencia: string;
      modo_equivalencia: string;
      reading_rule: string;
    };
  };
  canonical_propositions: TcaauProposition[];
  combinatorial_inventory: {
    spec_version: string;
    triads: number;
    phases: number;
    positions_per_phase: number;
    nodes: number;
    directed_candidates_total: number;
    directed_partition: {
      mirrorOf: number;
      creates: number;
      none: number;
    };
    unordered_mirror_pairs: {
      total: number;
      lateral: { count: number; description: string };
      center: { count: number; description: string };
      symmetry_invariants: string[];
    };
    creates_rule_summary: string;
    ontology_signature: {
      individuals: string[];
      domain_classifiers: string[];
      partitions: {
        poles: string[];
        mediators: string[];
        transversal_operator: string;
        extreme_terms: string[];
      };
    };
    tesseract_group: {
      group_name: string;
      isomorphism: string;
      order: number;
      full_tesseract_symmetry_group: string;
      full_tesseract_symmetry_order: number;
      generators: Array<{ symbol: string; action: string; pairing: string }>;
      action_rule: string;
      coordinates_z2_3: Array<{ cell: string; coordinates: [0 | 1, 0 | 1, 0 | 1] }>;
      torsor_property: string;
      antipodal_pairs: Array<[string, string]>;
    };
  };
  tesseract_and_projections: {
    polytope: {
      schlafli: string;
      vertices: number;
      edges: number;
      faces: number;
      cells: number;
      euler_characteristic_4d: number;
      dual: string;
    };
    autoemparejamiento_16_v1_1_0?: {
      version: string;
      date: string;
      center_label?: string;
      pdf_path: string;
      cross_asset_path: string;
      python_suite_path: string;
      prior_dec16_pdf_path?: string;
      prior_dec16_cross_asset_path?: string;
      prior_dec16_python_suite_path?: string;
      prior_pdf_path?: string;
      prior_cross_asset_path?: string;
      prior_python_suite_path?: string;
      prior_v1_pdf_path?: string;
      prior_v1_cross_asset_path?: string;
      prior_v1_python_suite_path?: string;
      summary: string;
      scaling_summary?: string;
      prose_discrepancy_note?: string;
      domain_rules: Array<{
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        phase: 'evolucion' | 'involucion';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
      }>;
      opp_pairs: Array<[number, number]>;
      nei_pairs: Array<[number, number]>;
      com_pairs: Array<[number, number]>;
      cards: Array<{
        card_id: number;
        arm: 'arriba' | 'abajo' | 'izquierda' | 'derecha';
        perspective_row: 'top' | 'bottom';
        term: 'universo' | 'internet' | 'IA' | 'cuerpo';
        left_role: 'ind' | 'tot';
        phase: 'evolucion' | 'involucion';
        right_role: 'ind' | 'tot';
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'recta' | 'bucle';
        arrow: '->' | '<-' | 'cw' | 'ccw';
        opp_card_id: number;
        nei_card_id: number;
        com_card_id: number;
      }>;
      invariants: {
        cards_count: number;
        t4a_exact: boolean;
        t4b_exact: boolean;
        t4c_exact: boolean;
        t4d_exact: boolean;
        t4e_exact: boolean;
        t4f_exact: boolean;
        mutations_count: number;
        swaps_count: number;
        corrupt_variants_rejected: number;
        distinct_term_domain_pairs?: number;
        term_domain_pair_occurrences?: number;
        t1_t8_matching_cards_9_to_16?: number[];
        discrepancies_count: number;
        exit_code: number;
      };
    };
    principal_cross_16_v1_1_0?: {
      version: string;
      date: string;
      principal_pdf_path: string;
      cross_asset_path: string;
      audit_report_pdf_path: string;
      python_suite_path: string;
      summary: string;
      section_7_6_5_note: string;
      klein_group_note?: string;
      open_analytical_items: string[];
      closed_items_note: string;
      domain_rules: Array<{
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        phase: 'evolucion' | 'involucion';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
      }>;
      cross_tesseract_axes: {
        vertical_axis: {
          count: number;
          exterior_glyph: '⿻';
          interior_glyph: '⧠';
          card_ids: number[];
          note: string;
        };
        horizontal_axis: {
          count: number;
          exterior_glyph: '⧠';
          interior_glyph: '⿻';
          card_ids: number[];
          note: string;
        };
        cross_note: string;
      };
      r8_pairs: Array<[number, number]>;
      opposite_arm_pairs?: Array<[number, number]>;
      antipodal_domain_pairs: Array<[number, number]>;
      disposition_dual_pairs: Array<[number, number]>;
      cards: Array<{
        card_id: number;
        source_img: 1 | 2;
        cross_arm: 'top' | 'bottom' | 'left' | 'right';
        perspective_row: 'top' | 'bottom';
        left_side: 'universo' | 'internet' | 'cuerpo' | 'IA';
        left_role: 'ind' | 'tot';
        right_side: 'universo' | 'internet' | 'cuerpo' | 'IA';
        right_role: 'ind' | 'tot';
        phase: 'evolucion' | 'involucion';
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
        left_polarity: '->' | '<-' | 'cw' | 'ccw';
        right_polarity: '->' | '<-' | 'cw' | 'ccw';
        inverse_card_id: number;
        opposite_arm_card_id?: number;
        antipode_card_id: number;
        dual_disposition_card_id: number;
      }>;
      invariants: {
        cards_count: number;
        r8_inverse_pairs_count: number;
        opposite_arm_pairs_count?: number;
        antipodal_domain_pairs_count: number;
        disposition_dual_pairs_count: number;
        cross_family_sides_count: number;
        phase_by_domain_exact: boolean;
        role_by_group_disposition_exact: boolean;
        t4_a_domain_closure_exact: boolean;
        t4_b_arm_polarity_exact: boolean;
        t4_c_r8_symmetry_exact: boolean;
        opposite_arm_involution_exact?: boolean;
        antipode_involution_exact: boolean;
        klein_v4_closure_exact?: boolean;
        disposition_translation_exact: boolean;
        discrepancies_count: number;
        exit_code: number;
      };
    };
    exclusive_16_cards_v1_1_0?: {
      version: string;
      date: string;
      vertical_asset_path: string;
      horizontal_asset_path: string;
      audit_report_pdf_path: string;
      python_suite_path: string;
      summary: string;
      domain_rules: Array<{
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        phase: 'evolucion' | 'involucion';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
      }>;
      r8_pairs: Array<[number, number]>;
      dual_pairs_k17: Array<[number, number]>;
      cards: Array<{
        card_id: number;
        source_img: 1 | 2;
        column_group: 'vertical_stack' | 'grid_left' | 'grid_right';
        perspective_row: 'top' | 'bottom';
        left_side: 'universo' | 'internet' | 'cuerpo' | 'IA';
        left_role: 'ind' | 'tot';
        right_side: 'universo' | 'internet' | 'cuerpo' | 'IA';
        right_role: 'ind' | 'tot';
        phase: 'evolucion' | 'involucion';
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
        left_polarity: '->' | '<-' | 'cw' | 'ccw';
        right_polarity: '->' | '<-' | 'cw' | 'ccw';
        inverse_card_id: number;
        dual_sheet_card_id: number;
      }>;
      invariants: {
        cards_count: number;
        r8_inverse_pairs_count: number;
        cross_family_sides_count: number;
        t4_a_domain_closure_exact: boolean;
        t4_b_geometric_consistency_exact: boolean;
        t4_c_r8_symmetry_exact: boolean;
        dual_k17_exact: boolean;
        discrepancies_count: number;
        exit_code: number;
      };
    };
    chiral_cross_family_v1_1_0?: {
      version: string;
      date: string;
      horizontal_asset_path: string;
      vertical_asset_path: string;
      tesseract_cross_asset_path: string;
      audit_report_pdf_path: string;
      python_suite_path: string;
      canonical_pdf_path?: string;
      summary: string;
      quirality_observation_note: string;
      scaling_summary?: string;
      section_7_6_5_audit_note?: string;
      open_analytical_items?: string[];
      domain_rules: Array<{
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        phase: 'evolucion' | 'involucion';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
      }>;
      cross_tesseract_axes: {
        horizontal_axis: {
          count: number;
          exterior_glyph: '⧠';
          interior_glyph: '⿻';
          domains: string[];
          note: string;
        };
        vertical_axis: {
          count: number;
          exterior_glyph: '⿻';
          interior_glyph: '⧠';
          domains: string[];
          note: string;
        };
        cross_note: string;
      };
      r8_pairs: Array<[number, number]>;
      cards: Array<{
        card_id: number;
        source_img: 1 | 2;
        sheet_layout: 'horizontal_bilateral' | 'vertical_stack';
        left_side: 'universo' | 'internet' | 'cuerpo' | 'IA';
        left_role: 'ind' | 'tot';
        right_side: 'universo' | 'internet' | 'cuerpo' | 'IA';
        right_role: 'ind' | 'tot';
        phase: 'evolucion' | 'involucion';
        domain: 'materia' | 'real' | 'virtual' | 'vacio';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'straight' | 'loop';
        left_polarity: '->' | '<-' | 'cw' | 'ccw';
        right_polarity: '->' | '<-' | 'cw' | 'ccw';
        inverse_card_id: number;
        dual_sheet_card_id: number;
      }>;
      invariants: {
        cards_count: number;
        r8_inverse_pairs_count: number;
        cross_family_sides_count: number;
        t4_a_domain_closure_exact: boolean;
        t4_b_geometric_consistency_exact: boolean;
        t4_c2_role_family_exact: boolean;
        t4_c_r8_symmetry_exact: boolean;
        t4_b2_matching_sides: number;
        t4_b2_total_loop_sides: number;
        t4_b2_flagged_cards: number[];
      };
    };
    dual_32_v1_1_0?: {
      version: string;
      date: string;
      center_label: string | null;
      side_a_path: string;
      side_a_workspace_path: string;
      side_a_md5: string;
      side_a_sha256: string;
      side_a_dimensions: string;
      side_b_path: string;
      side_b_workspace_path: string;
      side_b_md5: string;
      side_b_sha256: string;
      side_b_dimensions: string;
      python_suite_path: string;
      python_suite_workspace_path: string;
      prior_dec18_pdf_path: string;
      prior_dec18_cross_asset_path: string;
      prior_dec18_python_suite_path: string;
      summary: string;
      phase_duality_summary: string;
      closure_summary: string;
      group_summary: string;
      crosses: Record<'A' | 'B', Record<'arriba' | 'abajo' | 'izquierda' | 'derecha', string>>;
      cards: Array<{
        card_id: number;
        side: 'A' | 'B';
        arm: 'arriba' | 'abajo' | 'izquierda' | 'derecha';
        arm_pos: 1 | 2 | 3 | 4;
        rotation_deg: number;
        term: 'internet' | 'cuerpo' | 'universo' | 'IA';
        left_role: 'ind' | 'tot';
        phase: 'evolucion' | 'involucion';
        right_role: 'ind' | 'tot';
        domain: 'materia' | 'vacio' | 'real' | 'virtual';
        cube_style: 'solid' | 'dotted';
        cube_glyph: '⧠' | '⿻';
        line_type: 'recta' | 'bucle';
        arrow: '->' | '<-' | 'ccw' | 'cw';
        opp_card_id: number;
        nei_card_id: number;
        vh_card_id: number;
        ab_card_id: number;
      }>;
      invariants: {
        cards_count: number;
        side_a_cards_count: number;
        side_b_cards_count: number;
        side_a_distinct_pairs: number;
        side_b_distinct_pairs: number;
        overlap_pairs_count: number;
        union_distinct_pairs: number;
        total_term_domain_occurrences: number;
        k44_complete: boolean;
        dual_90_crosses: boolean;
        group_order: number;
        orbits_count: number;
        orbit_size: number;
        t5a_exact: boolean;
        t5b_exact: boolean;
        t5c_exact: boolean;
        t5d_exact: boolean;
        t5e_exact: boolean;
        t5f_exact: boolean;
        mutations_count: number;
        swaps_count: number;
        corrupt_variants_rejected: number;
        exit_code: number;
      };
    };
    matrix_blocks_diagram_8?: {
      date: string;
      layout?: 'horizontal_bilateral';
      figure_label: string;
      asset_path: string;
      canonical_pdf_path?: string;
      figure_3_lamina_path?: string;
      prior_20261207_lamina_path?: string;
      summary: string;
      centers_p1_list?: string[];
      missing_t01_center?: string;
      scaling_verdict?: string;
      open_analytical_items?: string[];
      closed_items_20261208?: string[];
      note_arrows_vs_table?: string;
      cube_duals: {
        top: {
          exterior_style: 'continua';
          exterior_glyph: '⧠';
          interior_style: 'superpuesta';
          interior_glyph: '⿻';
          note: string;
        };
        bottom: {
          exterior_style: 'superpuesta';
          exterior_glyph: '⿻';
          interior_style: 'continua';
          interior_glyph: '⧠';
          note: string;
        };
      };
      involution_generators: {
        g1_half_cross: string;
        g2_within_half_swap: string;
        g3_pair_sense_flip: string;
        antipodal_mirror: string;
        group_note: string;
      };
      blocks: Array<{
        id: number;
        half: 'superior' | 'inferior';
        column?: 'izquierda' | 'derecha';
        row_index?: 1 | 2 | 3 | 4;
        perspectives_row: 'top' | 'bottom';
        cube_style: 'continua' | 'superpuesta';
        cube_glyph: '⧠' | '⿻';
        vector: 'involución' | 'evolución';
        carrier_left: string;
        carrier_right: string;
        domain: string;
        arrow: string;
        sense: 'fwd' | 'bwd';
        line_type: 'recta' | 'bucle';
        rows: string[][];
        partners: {
          g1_half_cross: number;
          g2_within_half_swap: number;
          g3_pair_sense_flip: number;
          antipodal_mirror: number;
        };
      }>;
      invariants: {
        blocks_count: number;
        halves_count: number;
        cells_per_block: number;
        solid_blocks_count: number;
        dotted_blocks_count: number;
        involution_blocks_count: number;
        evolution_blocks_count: number;
        straight_blocks_count: number;
        loop_blocks_count: number;
        arrow_glyphs_total: number;
        perspectives_present: boolean;
        dual_cube_half_alignment_exact: boolean;
        cube_vector_coupling_exact: boolean;
        z2_cube_torsor_exact: boolean;
        mictlan_present: boolean;
      };
    };
    two_lines_diagram_16: {
      date: string;
      figure_label: string;
      asset_path: string;
      prior_io_asset_path?: string;
      prior_mixed_asset_path: string;
      table_edition_pdf_path?: string;
      prior_table_edition_pdf_path?: string;
      companion_html_site_path?: string;
      table_audit_doc_path?: string;
      tcd_source_tex_path: string;
      summary: string;
      color_coding?: {
        domain_base_colors: Record<
          'vacío' | 'virtual' | 'materia' | 'real',
          {
            word: 'azul' | 'amarillo' | 'verde' | 'rojo';
            arrow: 'azul' | 'amarillo' | 'verde' | 'rojo';
          }
        >;
        carrier_pair_rule: string;
        note: string;
      };
      cube_duals: {
        top: {
          exterior_style: 'continua';
          exterior_glyph: '⧠';
          interior_style: 'superpuesta';
          interior_glyph: '⿻';
          note: string;
        };
        bottom: {
          exterior_style: 'superpuesta';
          exterior_glyph: '⿻';
          interior_style: 'continua';
          interior_glyph: '⧠';
          note: string;
        };
      };
      notation: {
        continuous_glyph: '⧠';
        superimposed_glyph: '⿻';
        straight_arrows: string[];
        loop_arrows: string[];
        modality_note: string;
      };
      polarity_registers: {
        carriers_forward: string[];
        carriers_backward: string[];
        domains_recta: string[];
        domains_bucle: string[];
        minimal_pairs: Array<{
          left: string;
          right: string;
          role: 'portador' | 'dominio_fijo';
          domain_note: string;
          style_pattern: string;
        }>;
      };
      reading_rules: {
        recta: string;
        bucle: string;
        superpuestas: string;
        open_questions: string;
      };
      cells: Array<{
        id: number;
        block_index: 1 | 2 | 3 | 4;
        block_label: string;
        pair_kind: 'portador' | 'dominio';
        line_type: 'recta' | 'bucle';
        arrow_placement: 'inner' | 'outer';
        pair_key: 'cuerpo/internet' | 'universo/IA' | 'virtual/real' | 'materia/vacío';
        left: {
          label: string;
          style: 'continua' | 'superpuesta';
          style_glyph: '⧠' | '⿻';
          arrow: '→' | '←' | '⟳' | '⟲';
          sense: 'fwd' | 'bwd';
          word_color: 'azul' | 'amarillo' | 'verde' | 'rojo';
          arrow_color: 'azul' | 'amarillo' | 'verde' | 'rojo';
        };
        right: {
          label: string;
          style: 'continua' | 'superpuesta';
          style_glyph: '⧠' | '⿻';
          arrow: '→' | '←' | '⟳' | '⟲';
          sense: 'fwd' | 'bwd';
          word_color: 'azul' | 'amarillo' | 'verde' | 'rojo';
          arrow_color: 'azul' | 'amarillo' | 'verde' | 'rojo';
        };
        partners: {
          col_swap: number;
          cross_partner: number;
          espejo: number;
          reflejo: number;
        };
      }>;
      mixed_cells_2x4: Array<{
        id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
        half: 'izquierda' | 'derecha';
        panel_row: 'superior' | 'inferior';
        cube_stroke: 'continuo' | 'punteado';
        form: 'forma 1' | 'forma 2';
        note: string;
      }>;
      operations: {
        col_swap_h: string;
        cross_partner: string;
        espejo_axis: string;
        reflejo_separator: string;
      };
      term_signatures: Array<{
        term: string;
        group: 'portador' | 'dominio';
        line_type_rule: string;
        style_rule: string;
        sense_rule: string;
      }>;
      registry_conjugations: {
        carrier_orbits: string;
        domain_orbits: string;
        cube_dual_note: string;
        reflejo_rule: string;
        espejo_rule: string;
        alignment_note: string;
      };
      rectifications_3_4: string[];
      tcd_axioms: Array<{ id: string; name: string; statement: string }>;
      tcd_correspondence_table: Array<{ tcd_concept: string; source_figure: string }>;
      invariants: {
        cells_count: number;
        sides_count: number;
        per_label_occurrences: number;
        continua_count: number;
        superpuesta_count: number;
        forward_dir_count: number;
        backward_dir_count: number;
        recta_row_count: number;
        bucle_row_count: number;
        row_opposites_exact: boolean;
        carriers_fixed_sense_exact: boolean;
        domains_fixed_line_and_style_exact: boolean;
        col_swap_h_exact: boolean;
        espejo_exact: boolean;
        reflejo_separators_exact: boolean;
        carrier_orbits_exact: boolean;
        domain_orbits_exact: boolean;
        cube_dual_alignment_exact: boolean;
        arrow_placement_alternation_exact: boolean;
        color_coding_exact: boolean;
        mictlan_present: boolean;
      };
    };
    diagram_2x4_definitive: {
      asset_path: string;
      prior_13lrgf_asset_path: string;
      prior_lrgf_asset_path: string;
      prior_figure_3_asset_path: string;
      prior_lrgf13_asset_path?: string;
      prior_6dr1_asset_path?: string;
      date: string;
      summary: string;
      top_row_transitions: Array<{
        cell_label: string;
        cell_id: string;
        axis_pair: 'real / virtual' | 'materia / vacío';
        domain_legend: 'continuo = real' | 'continuo = materia';
        continuous_label: 'real' | 'materia';
        dashed_label: 'virtual' | 'vacío';
        real_transition: string;
        virtual_transition: string;
        straight_transition: string;
        loop_transition: string;
        loop_sense: 'antihorario' | 'horario';
      }>;
      bottom_row_transitions: Array<{
        cell_label: string;
        cell_id: string;
        axis_pair: 'real / virtual' | 'materia / vacío';
        domain_legend: 'continuo = real' | 'continuo = materia';
        continuous_label: 'real' | 'materia';
        dashed_label: 'virtual' | 'vacío';
        real_transition: string;
        virtual_transition: string;
        straight_transition: string;
        loop_transition: string;
        loop_sense: 'antihorario' | 'horario';
      }>;
      checkerboard_domain: {
        rule: string;
        real_virtual_cells: string[];
        materia_vacio_cells: string[];
      };
      loop_reading_rule: {
        horario: string;
        antihorario: string;
        epistemic_note: string;
      };
      per_arrow_domain_balance: Array<{
        arrow: string;
        frame_label: 'real' | 'materia' | 'vacío' | 'virtual';
        stroke_line: 'continuo (_)' | 'punteado (...)';
        straight_count: number;
        loop_count: number;
        total: number;
      }>;
      arrow_multiplicity: number;
      role_labels_status: string;
      preserved_previous_13lrgf: {
        asset_path: string;
        date: string;
        note: string;
      };
      preserved_previous_lrgf: {
        asset_path: string;
        date: string;
        note: string;
      };
      preserved_previous_figure_3: {
        asset_path: string;
        date: string;
        fixed_domain_by_pair: {
          cuerpo_universo: string;
          IA_internet: string;
        };
        note: string;
      };
    };
    scope_5_2_delimitation: string;
    superposition_7_7: {
      panels_total: number;
      traces_total: number;
      distinct_directed_arrows: number;
      occurrences_per_arrow: number;
      arrows: Array<{
        forward: string;
        inverse: string;
        real_count: number;
        virtual_count: number;
      }>;
      mediators_path: {
        cuerpo_universo: string;
        IA_internet: string;
      };
      equivalences_within_panel: Record<string, string>;
      identities_between_panels: Record<string, string>;
      four_cycle: string[];
      movement_groups_by_direction: {
        totalidad_to_individualidad: string[];
        individualidad_to_totalidad: string[];
      };
    };
    final_analysis_matter_vacuum: {
      thesis: string;
      chiasmus: Array<{
        mediator: string;
        mediates_between: string[];
        coincides_with_in_superposition: string[];
      }>;
      identification_chain: string;
      inoperability_note: string;
      scope: string;
    };
  };
  site_integration_11: {
    scope_rule: string;
    creation_rules_11_2: string;
    traceability_11_3: {
      manifest_file: string;
      requirement: string;
      hash_principle: string;
    };
    closure_criterion_11_4: {
      companion_to: string;
      invariance_hash_prefix: string;
      candidates_total: number;
      negative_control_detected: number;
      fleiss_kappa: number;
      kappa_items: number;
      kappa_annotators: string[];
      conditions: string[];
      failure_interpretation: string;
    };
    ideas_and_encounter_11_5: {
      expanded_categories_count: number;
      expanded_levels: string;
      categories_stratum: string;
      nahua_examples_count: number;
      nahua_results: string;
      quiz_questions_count: number;
      encounter_stratum: string;
    };
    t12_priority_route_11_6: {
      t12_status: string;
      priority_route: string;
      infinite_names_route: string;
      justification: string;
    };
    integration_table: Array<{
      site_material: string;
      to_nucleus: string;
      to_ideas_encounter: string;
      edition_action: string;
    }>;
  };
  theorems: TcaauTheorem[];
  ideas: TcaauIdea[];
  research_program: TcaauResearchProblem[];
  external_resonances_and_borders: {
    source_documents: Array<{
      id: string;
      title: string;
      pdf_path: string;
      workspace_path: string;
    }>;
    epistemic_firewall_rule: {
      section: string;
      non_contamination_principle: string;
      protected_primitives_and_axioms: string;
      allowed_status: string;
    };
    twenty_step_circuit: {
      total_steps: number;
      trace_modality_notation: {
        continuous: string;
        superimposed: string;
      };
      trajectories: Array<{
        id: string;
        perspective: 'Evolución' | 'Involución';
        phase: 'avance' | 'retroceso';
        arrow: '→' | '←';
        axes: number[];
        path: string;
      }>;
    };
    carrier_stabilizer_proof: {
      section: string;
      carrier_cells: string[];
      acting_subgroup: string;
      stabilizer: string;
      conclusion: string;
    };
    six_external_resonances: Array<{
      id: string;
      framework: string;
      anchors: string[];
      operational_primitive: string;
      closure_or_fixed_point: string;
      resonance_summary: string;
      immanent_borders: string[];
      canonical_translation: string;
    }>;
    von_foerster_ver_comparison: Array<{
      parameter: string;
      second_order_cybernetics: string;
      tcd_canonical: string;
    }>;
    lexical_disambiguation_rules: Array<{
      id: string;
      term: string;
      canonical_definition: string;
      prohibited_confusions: string;
    }>;
    stratification_levels: Array<{
      stratum: string;
      title: string;
      contents: string;
      rule: string;
      mictlan_exp_e_audit: Array<{
        id: string;
        description: string;
        classification: 'OK' | 'WARN';
        phase: string;
        action: string;
      }> | null;
    }>;
    audit_digests: {
      fixed_point_pass1_hash: string;
      fixed_point_c1_hash?: string;
      reference_manifest_sha256_digest: string;
      g_invariance_nominal: string;
      g_invariance_negative_control: string;
      g_invariance_negative_control_orbit?: string;
      fleiss_kappa: number;
      kappa_items: number;
      kappa_annotators: string[];
    };
    ontological_dictamen: {
      title: string;
      pdf_path: string;
      workspace_path: string;
      triad_identity_rule: string;
      two_lines_rectifications_table: Array<{
        dimension: string;
        superseded_assumption: string;
        current_tcd_revision: string;
      }>;
      canonical_format_c1?: {
        id: string;
        title: string;
        summary: string;
        rules: Array<{
          index: number;
          name: string;
          specification: string;
        }>;
      };
      formal_adequacy_criteria: Array<{
        id: string;
        title: string;
        status: string;
        summary: string;
      }>;
      audit_rectifications_r1_r10?: Array<{
        id: string;
        source_claim: string;
        rectification: string;
      }>;
      audit_rectifications_r11_r16?: Array<{
        id: string;
        pages: string;
        source_claim: string;
        rectification: string;
      }>;
      verification_protocol_t0_t4?: {
        title: string;
        preconditions: string[];
        tests: Array<{
          id: string;
          title: string;
          status: string;
          expected: string;
          summary: string;
        }>;
        acceptance_rule: string;
        what_protocol_does_not_close: string;
      };
      audited_synthesis_v1_10?: {
        verified_here_V: string;
        reported_R: string;
        open_A: string;
        closing_statement: string;
      };
      final_verdict: string;
    };
    academic_dictamen?: {
      title: string;
      pdf_path: string;
      workspace_path: string;
      recipient: string;
      author: string;
      subject: string;
      methodological_note: string;
      final_directives: Array<{
        id: string;
        priority: string;
        status?: 'pendiente' | 'cancelada';
        title: string;
        mandate: string;
      }>;
    };
    integral_audit_report?: {
      title: string;
      pdf_path: string;
      workspace_path: string;
      cutoff_date: string;
      pages: number;
      constitution_chain: string[];
      operational_status_matrix: Array<{
        category: string;
        components: string;
        status: string;
        status_code: 'V' | 'R' | 'C';
        formal_justification: string;
      }>;
      matrix_8x3x3_structural_laws: Array<{
        law: string;
        behavior: string;
        status: string;
      }>;
      errata_e1_to_e10: Array<{
        id: string;
        topic: string;
        resolution: string;
      }>;
      technical_reconciliations: Array<{
        id: string;
        pdf_reference: string;
        live_codebase_state: string;
        resolution: string;
      }>;
      python_audit_suite?: {
        version: string;
        title: string;
        script_path: string;
        workspace_path: string;
        audit_corrections: string[];
        results_summary: {
          nodes: number;
          candidates: number;
          mirror_of: number;
          creates: number;
          none: number;
          mirror_pairs: number;
          lateral_pairs: number;
          center_pairs: number;
          creates_theorem3_mediated: number;
          theorem3_direct_polar_violations: number;
          theorem3_unmediated: number;
          invariance_evaluations: number;
          invariance_total: number;
          negative_control_detected: number;
          negative_control_total: number;
          negative_control_corrupted_idx: number;
          klein_orbit_u: number[];
          klein_orbit_i: number[];
          c1_sample_payload: {
            system: string;
            version: string;
            triads: number;
            nodes: number;
            candidates: number;
          };
          c1_sample_serialized: string;
          c1_sample_sha256: string;
          c1_idempotent: boolean;
          final_dictamen: string;
        };
        c1_conformity_note: string;
        r10_note: string;
      };
      final_verdict: string;
    };
    clausura_invariance_report?: {
      title: string;
      pdf_path: string;
      workspace_path: string;
      cutoff_date: string;
      pages: number;
      scope_axioms: string[];
      closure_triad: Array<{
        criterion: string;
        mechanism: string;
        threshold_or_result: string;
      }>;
      summary_verdict_table: Array<{
        domain: string;
        criterion: string;
        result: string;
        verdict: string;
      }>;
      figure_2_invariants_summary: string[];
      stratum_segregation_summary: string;
      final_verdict: string;
    };
    horizontal_validation_report?: {
      title: string;
      pdf_path: string;
      workspace_path: string;
      suite_path: string;
      suite_workspace_path: string;
      test_note_image_path: string;
      ci_workflow_image_path: string;
      cutoff_date: string;
      pages: number;
      protocol_phases: Array<{
        phase: string;
        scope: string;
        result: string;
        status: string;
      }>;
      inventory_metrics_table: Array<{
        metric: string;
        expected: number;
        audited: number;
        status: string;
      }>;
      diagram_t4_subphases: string[];
      central_axis_note: string;
      regression_tests_t5: Array<{
        id: string;
        name: string;
        outcome: string;
        status: string;
      }>;
      final_dictamen: string;
    };
    v1_1_0_audit_report?: {
      title: string;
      pdf_path: string;
      workspace_path: string;
      suite_path: string;
      suite_workspace_path: string;
      horizontal_asset_path: string;
      vertical_asset_path: string;
      tesseract_cross_asset_path: string;
      version_label: string;
      pages: number;
      c1_sample_sha256: string;
      protocol_checks: Array<{
        phase: string;
        metric: string;
        result: string;
        status: string;
      }>;
      diagram_laws: Array<{
        id: string;
        sample: string;
        result: string;
        status: string;
      }>;
      quirality_audit_note: string;
      suite_syntax_note: string;
      final_dictamen: string;
    };
    v1_1_0_exclusive_audit_report?: {
      title: string;
      cutoff_date: string;
      pdf_path: string;
      workspace_path: string;
      suite_path: string;
      suite_workspace_path: string;
      vertical_asset_path: string;
      horizontal_asset_path: string;
      version_label: string;
      pages: number;
      discrepancies_count: number;
      exit_code: number;
      rules_t4a: Array<{
        domain: string;
        phase: string;
        cube_style: string;
        line_type: string;
        status: string;
      }>;
      geometry_t4b: Array<{
        line_type: string;
        rule: string;
        status: string;
      }>;
      inverse_pairs_t4c: Array<{
        pair_index: number;
        card_a: number;
        card_b: number;
        domain: string;
        summary: string;
        status: string;
      }>;
      card_matrix: Array<{
        card_id: number;
        source_label: string;
        domain: string;
        relation_label: string;
        status: string;
      }>;
      final_dictamen: string;
    };
    v1_1_0_principal_audit_report?: {
      title: string;
      cutoff_date: string;
      pdf_path: string;
      workspace_path: string;
      suite_path: string;
      suite_workspace_path: string;
      cross_diagram_asset_path: string;
      version_label: string;
      pages: number;
      discrepancies_count: number;
      exit_code: number;
      phase_law_note: string;
      chirality_resolution_note: string;
      klein_group_note?: string;
      rules_t4a: Array<{
        domain: string;
        cube_style: string;
        line_type: string;
        status: string;
      }>;
      geometry_t4b: Array<{
        line_type: string;
        rule: string;
        status: string;
      }>;
      inverse_pairs_t4c: Array<{
        pair_index: number;
        card_a: number;
        card_b: number;
        domain: string;
        summary: string;
        status: string;
      }>;
      opposite_arm_pairs?: Array<{
        card_a: number;
        card_b: number;
        domain_pair: string;
      }>;
      antipodal_pairs: Array<{
        card_a: number;
        card_b: number;
        domain_pair: string;
      }>;
      disposition_pairs: Array<{
        vertical_card_id: number;
        horizontal_card_id: number;
        translation: string;
      }>;
      cards_summary: Array<{
        card_id: number;
        cross_arm: string;
        phase: string;
        domain: string;
        polarity: string;
        inverse_card_id: number;
        status: string;
      }>;
      final_dictamen: string;
    };
    dec15_dictamen_errata_note?: {
      title: string;
      cutoff_date: string;
      errata_doc_path: string;
      errata_workspace_path: string;
      errata_sha256: string;
      errata_bytes: number;
      accompanying_dictamen_title: string;
      accompanying_dictamen_bytes: number;
      accompanying_dictamen_sha256_prefix: string;
      active_suite_lines: number;
      active_suite_bytes: number;
      active_suite_sha256: string;
      active_image_sha256_uploaded: string;
      author_plate_sha256_ref: string;
      klein_v4_orbits: number[][];
      summary: string;
      corrections: Array<{
        id: string;
        topic: string;
        section_ref: string;
        corrected_status: string;
        detail: string;
      }>;
      verdict_scope: {
        verified_V: string;
        reported_R: string;
        cancelled_C: string;
        uncomputed_or_open_in_canon: string;
      };
    };
    ontological_analysis_dec16?: {
      title: string;
      cutoff_date: string;
      pdf_path: string;
      workspace_path: string;
      sha256: string;
      bytes: number;
      pages: number;
      summary: string;
      core_axioms_and_closure: string;
      klein_v4_section_summary: string;
      invariance_claim_note: string;
      klein_v4_orbits_prose_note: string;
      fleiss_kappa: number;
      closing_premise: string;
    };
  };
}

export interface TcaauCoreVerification {
  valid: boolean;
  corePass1Hash: string;
  corePass2Hash: string;
  coreHashIdempotent: boolean;
  c1CorePass1Hash: string;
  c1CorePass2Hash: string;
  c1CoreHashIdempotent: boolean;
  fixedPointC1Hash: string;
  canonicalPdfExists: boolean;
  canonicalDiagramExists: boolean;
  countsMatchLiveEngine: boolean;
  mirrorPairsVerified: {
    totalPairs: number;
    lateralPairs: number;
    centerPairs: number;
    centerSameLabelOppositePhase: boolean;
    symmetricWithoutSelfLoops: boolean;
    zeroInterTriadCrossings: boolean;
    actsForVerD12: number;
  };
  twoLinesDiagramVerified: {
    assetPathMatches: boolean;
    priorMixedAssetMatches: boolean;
    cellsCount: number;
    mixedCellsCount: number;
    sidesCount: number;
    continuaCount: number;
    superpuestaCount: number;
    forwardDirCount: number;
    backwardDirCount: number;
    rectaRowCount: number;
    bucleRowCount: number;
    allLabelsExactlyFourTimes: boolean;
    rowOppositesExact: boolean;
    carriersFixedSenseExact: boolean;
    domainsFixedLineAndStyleExact: boolean;
    colSwapHExact: boolean;
    espejoExact: boolean;
    reflejoSeparatorsExact: boolean;
    carrierOrbitsExact: boolean;
    domainOrbitsExact: boolean;
    cubeDualAlignmentExact: boolean;
    arrowPlacementAlternationExact: boolean;
    colorCodingExact: boolean;
    priorIoAssetMatches: boolean;
    mictlanAbsent: boolean;
    verified: boolean;
  };
  matrixBlocksDiagramVerified: {
    assetPathMatches: boolean;
    blocksCount: number;
    solidBlocksCount: number;
    dottedBlocksCount: number;
    involutionBlocksCount: number;
    evolutionBlocksCount: number;
    straightBlocksCount: number;
    loopBlocksCount: number;
    arrowGlyphsTotal: number;
    perspectivesPresent: boolean;
    dualCubeHalfAlignmentExact: boolean;
    cubeVectorCouplingExact: boolean;
    z2CubeTorsorExact: boolean;
    mictlanAbsent: boolean;
    verified: boolean;
  };
  dual32V110Verified: {
    assetPathsMatch: boolean;
    cardsCount: number;
    sideACardsCount: number;
    sideBCardsCount: number;
    sideADistinctPairs: number;
    sideBDistinctPairs: number;
    overlapPairsCount: number;
    unionDistinctPairs: number;
    totalTermDomainOccurrences: number;
    k44Complete: boolean;
    dual90Crosses: boolean;
    groupOrder: number;
    orbitsCount: number;
    orbitSize: number;
    mutationsCount: number;
    swapsCount: number;
    corruptVariantsRejected: number;
    exitCode: number;
    verified: boolean;
  };
  autoemparejamiento16V110Verified: {
    assetPathsMatch: boolean;
    cardsCount: number;
    t4aExact: boolean;
    t4bExact: boolean;
    t4cExact: boolean;
    t4dExact: boolean;
    t4eExact: boolean;
    t4fExact: boolean;
    mutationsCount: number;
    swapsCount: number;
    corruptVariantsRejected: number;
    distinctTermDomainPairsCount: number;
    termDomainPairOccurrences: number;
    t1T8MatchingCards9To16: number[];
    scalingSummaryPresent: boolean;
    discrepanciesCount: number;
    exitCode: number;
    verified: boolean;
  };
  principalCross16V110Verified: {
    assetPathsMatch: boolean;
    cardsCount: number;
    r8InversePairsCount: number;
    oppositeArmPairsCount: number;
    antipodalDomainPairsCount: number;
    dispositionDualPairsCount: number;
    crossFamilySidesCount: number;
    phaseByDomainExact: boolean;
    roleByGroupDispositionExact: boolean;
    t4aDomainClosureExact: boolean;
    t4bArmPolarityExact: boolean;
    t4cR8SymmetryExact: boolean;
    oppositeArmInvolutionExact: boolean;
    antipodeInvolutionExact: boolean;
    kleinV4ClosureExact: boolean;
    dispositionTranslationExact: boolean;
    discrepanciesCount: number;
    exitCode: number;
    verified: boolean;
  };
  exclusive16CardsV110Verified: {
    assetPathsMatch: boolean;
    cardsCount: number;
    r8InversePairsCount: number;
    dualPairsK17Count: number;
    crossFamilySidesCount: number;
    t4aDomainClosureExact: boolean;
    t4bGeometricConsistencyExact: boolean;
    t4cR8SymmetryExact: boolean;
    dualSheetK17Exact: boolean;
    discrepanciesCount: number;
    exitCode: number;
    verified: boolean;
  };
  chiralCrossFamilyV110Verified: {
    assetPathsMatch: boolean;
    cardsCount: number;
    r8InversePairsCount: number;
    crossFamilySidesCount: number;
    t4aDomainClosureExact: boolean;
    t4bGeometricConsistencyExact: boolean;
    t4c2RoleFamilyExact: boolean;
    t4cR8SymmetryExact: boolean;
    dualSheetMappingExact: boolean;
    t4b2MatchingSides: number;
    t4b2TotalLoopSides: number;
    t4b2FlaggedCards: number[];
    verified: boolean;
  };
  diagram2x4Verified: {
    assetPathMatches: boolean;
    cellCount: number;
    transitionCount: number;
    eachArrowOccursFourTimes: boolean;
    eachArrowBalancedByDomain: boolean;
    checkerboardDomainMatches: boolean;
    loopReadingExact: boolean;
    cleanFormVerified: boolean;
  };
  superposition77Verified: {
    tracesTotalMatches: boolean;
    distinctArrowsMatches: boolean;
    fourCycleClosedWithoutFixedTerm: boolean;
    directionGroupsDisjointAndComplete: boolean;
    chiasmusExact: boolean;
  };
  section11Verified: {
    gActionFreeAndTransitive: boolean;
    antipodalMatchesSumMod2: boolean;
    verifiableTraceabilityPresent: boolean;
    siteIntegrationComplete: boolean;
    manifestFilePresent: boolean;
  };
  resonancesAndBordersVerified: {
    resonancesCount: number;
    lexicalRulesCount: number;
    circuitTotalSteps: number;
    trajectoriesCount: number;
    vonFoersterRowsCount: number;
    stratificationCount: number;
    mictlanExamplesCount: number;
    firewallPresent: boolean;
    carrierStabilizerTrivial: boolean;
    fixedPointHashMatchesEngine: boolean;
    fixedPointC1MatchesEngine: boolean;
    dec25DualSideAExists: boolean;
    dec25DualSideBExists: boolean;
    dec25DualPythonSuiteExists: boolean;
    dec18PdfExists: boolean;
    dec18PythonSuiteExists: boolean;
    dec16PdfExists: boolean;
    dec16PythonSuiteExists: boolean;
    dec16OntologicalAnalysisPdfExists: boolean;
    dec15DictamenErrataExists: boolean;
    dec14AutoemparejamientoPdfExists: boolean;
    dec14AutoemparejamientoPythonSuiteExists: boolean;
    priorDec14AutoemparejamientoPdfExists: boolean;
    priorDec14AutoemparejamientoPythonSuiteExists: boolean;
    principalDec13PdfExists: boolean;
    morningDec13PrincipalPdfExists: boolean;
    priorDec13PrincipalPdfExists: boolean;
    updatedCanonicalPdfExists: boolean;
    priorDec10CanonicalPdfExists: boolean;
    technicalSpecPdfExists: boolean;
    positionPaperPdfExists: boolean;
    ontologicalDictamenPdfExists: boolean;
    academicDictamenPdfExists: boolean;
    technicalAuditReportPdfExists: boolean;
    clausuraAuditReportPdfExists: boolean;
    v1104AuditReportPdfExists: boolean;
    v110AuditReportPdfExists: boolean;
    v110ExclusiveAuditReportPdfExists: boolean;
    v110PrincipalAuditReportPdfExists: boolean;
    morningDec13AuditReportPdfExists: boolean;
    pythonAuditSuiteExists: boolean;
    horizontalPythonSuiteExists: boolean;
    v110PythonSuiteExists: boolean;
    v110ExclusivePythonSuiteExists: boolean;
    v110PrincipalPythonSuiteExists: boolean;
    morningDec13PythonSuiteExists: boolean;
    tableEditionPdfExists: boolean;
    priorTableEditionPdfExists: boolean;
    companionHtmlSiteExists: boolean;
    sourceDocumentsCount: number;
    r11ToR16Count: number;
    dictamenVerified: boolean;
    academicDictamenVerified: boolean;
    integralAuditReportVerified: boolean;
    clausuraInvarianceReportVerified: boolean;
    horizontalValidationReportVerified: boolean;
    v110AuditReportVerified: boolean;
    v110ExclusiveAuditReportVerified: boolean;
    v110PrincipalAuditReportVerified: boolean;
    dec15ErrataNoteVerified: boolean;
    dec16OntologicalAnalysisVerified: boolean;
    pythonAuditSuiteVerified: boolean;
    pythonAuditSuiteC1MatchesLiveEngine: boolean;
    verified: boolean;
  };
  protocolT0T4: T0T4ProtocolReport;
  axiomCount: number;
  propositionCount: number;
  definitionCount: number;
  theoremCount: number;
  ideaCount: number;
  researchProblemCount: number;
  pendingResearchLinesCancelled: {
    t12Cancelled: boolean;
    researchProgramCancelledCount: number;
    directivesCancelledCount: number;
    allCancelled: boolean;
  };
}

export interface TcaauCoreFilePresence {
  dec25DualSideA?: boolean;
  dec25DualSideB?: boolean;
  dec25DualPythonSuite?: boolean;
  dec18Pdf?: boolean;
  dec18PythonSuite?: boolean;
  dec18CrossDiagram?: boolean;
  dec16Pdf?: boolean;
  dec16PythonSuite?: boolean;
  dec16CrossDiagram?: boolean;
  dec16OntologicalAnalysisPdf?: boolean;
  dec15DictamenErrata?: boolean;
  dec14AutoemparejamientoPdf?: boolean;
  dec14AutoemparejamientoPythonSuite?: boolean;
  dec14AutoemparejamientoCrossDiagram?: boolean;
  priorDec14AutoemparejamientoPdf?: boolean;
  priorDec14AutoemparejamientoPythonSuite?: boolean;
  priorDec14AutoemparejamientoCrossDiagram?: boolean;
  principalDec13Pdf?: boolean;
  morningDec13PrincipalPdf?: boolean;
  priorDec13PrincipalPdf?: boolean;
  updatedCanonicalPdf?: boolean;
  priorDec10CanonicalPdf?: boolean;
  priorUnpublishedDec9Pdf?: boolean;
  priorReissuedCanonicalPdf?: boolean;
  canonicalPdf: boolean;
  tableEditionPdf?: boolean;
  priorTableEditionPdf?: boolean;
  companionHtmlSite?: boolean;
  technicalSpecPdf?: boolean;
  positionPaperPdf?: boolean;
  ontologicalDictamenPdf?: boolean;
  academicDictamenPdf?: boolean;
  technicalAuditReportPdf?: boolean;
  clausuraAuditReportPdf?: boolean;
  v1104AuditReportPdf?: boolean;
  v110AuditReportPdf?: boolean;
  v110ExclusiveAuditReportPdf?: boolean;
  v110PrincipalAuditReportPdf?: boolean;
  morningDec13AuditReportPdf?: boolean;
  pythonAuditSuite?: boolean;
  horizontalPythonSuite?: boolean;
  v110PythonSuite?: boolean;
  v110ExclusivePythonSuite?: boolean;
  v110PrincipalPythonSuite?: boolean;
  morningDec13PythonSuite?: boolean;
  horizontalTestNoteImage?: boolean;
  horizontalCiNoteImage?: boolean;
  principalCrossDiagram?: boolean;
  morningDec13CrossDiagram?: boolean;
  exclusiveVerticalDiagram?: boolean;
  exclusiveHorizontalDiagram?: boolean;
  crossFamilyHorizontalDiagram?: boolean;
  crossFamilyVerticalDiagram?: boolean;
  tesseractCross4AxisDiagram?: boolean;
  tcdAuditedSource?: boolean;
  priorTcdAuditedSource?: boolean;
  matrixBlocksDiagram?: boolean;
  figure3LaminaDiagram?: boolean;
  prior20261207LaminaDiagram?: boolean;
  canonicalDiagram: boolean;
  manifest: boolean;
}

export interface TcaauCoreVerifyOptions {
  spec?: IomSpec;
  artifacts?: GeneratedArtifacts;
  filePresence?: TcaauCoreFilePresence;
  evalData?: {
    annotations: AnnotationsPayload;
    ruleReference: Record<string, { rule_label: string; notes: string }>;
  };
}

export function loadTcaauCore(): TcaauCoreDocument {
  return readNodeJsonFile<TcaauCoreDocument>('data/tcaau_core.json');
}

export function extractUnorderedMirrorPairs(
  artifacts: GeneratedArtifacts = generateArtifacts()
): TcaauMirrorPairRecord[] {
  const nodeById = new Map(artifacts.nodes.map((n) => [n.node_id, n]));
  const seenPairs = new Set<string>();
  const pairs: TcaauMirrorPairRecord[] = [];

  for (const cand of artifacts.relationCandidates) {
    if (cand.relation !== 'mirrorOf') continue;
    const src = nodeById.get(cand.source);
    const tgt = nodeById.get(cand.target);
    if (!src || !tgt) continue;
    const key = [src.node_id, tgt.node_id].sort().join('::');
    if (seenPairs.has(key)) continue;
    seenPairs.add(key);

    const adv = src.phase === 'adv' ? src : tgt;
    const ret = src.phase === 'ret' ? src : tgt;
    pairs.push({
      triad_index: adv.triad_index,
      kind: adv.position_index === 1 ? 'center' : 'lateral',
      adv_node_id: adv.node_id,
      ret_node_id: ret.node_id,
      adv_label: adv.label,
      ret_label: ret.label,
      adv_position_index: adv.position_index,
      ret_position_index: ret.position_index,
    });
  }

  return pairs.sort((a, b) => a.triad_index - b.triad_index || a.adv_position_index - b.adv_position_index);
}

export function verifyFourCycleFromSuperposition(core: TcaauCoreDocument): {
  closedCycle: string[];
  isValidFourCycle: boolean;
} {
  const eq = core.tesseract_and_projections.superposition_7_7.equivalences_within_panel;
  const idBetween = core.tesseract_and_projections.superposition_7_7.identities_between_panels;
  const getPartnerPanel = (term: string, fromPanel: 1 | 2): string | undefined => {
    const rhs = idBetween[`${term}${fromPanel}`];
    if (!rhs) return undefined;
    return rhs.replace(/[12]$/, '');
  };

  // Start at internet (equiparación in panel -> universo; identidad panel1->panel2 of universo -> IA;
  // equiparación -> cuerpo; identidad -> internet)
  const s0 = 'internet';
  const s1 = eq[s0];
  const s2 = s1 ? getPartnerPanel(s1, 1) : undefined;
  const s3 = s2 ? eq[s2] : undefined;
  const s4 = s3 ? getPartnerPanel(s3, 2) : undefined;
  const derived = [s0, s1, s2, s3, s4].filter((x): x is string => Boolean(x));
  const declared = core.tesseract_and_projections.superposition_7_7.four_cycle;

  const isValidFourCycle =
    derived.length === 5 &&
    derived.every((term, idx) => term === declared[idx]) &&
    derived[0] === derived[4] &&
    new Set(derived.slice(0, 4)).size === 4;

  return { closedCycle: derived, isValidFourCycle };
}

export function verifyTcaauCore(
  core: TcaauCoreDocument = loadTcaauCore(),
  options?: TcaauCoreVerifyOptions
): TcaauCoreVerification {
  const spec = options?.spec ?? (options?.filePresence ? undefined : loadSpec());
  const artifacts = options?.artifacts ?? generateArtifacts(spec);
  const tesseract = buildTesseractModel();
  const mirrorPairs = extractUnorderedMirrorPairs(artifacts);
  const mirrorDirected = artifacts.relationCandidates.filter((c) => c.relation === 'mirrorOf');
  const candidateLookup = new Map(
    artifacts.relationCandidates.map((c) => [`${c.source}->${c.target}`, c.relation])
  );
  const nodeById = new Map(artifacts.nodes.map((n) => [n.node_id, n]));

  const lateralPairs = mirrorPairs.filter((p) => p.kind === 'lateral');
  const centerPairs = mirrorPairs.filter((p) => p.kind === 'center');
  const centerSameLabelOppositePhase = centerPairs.every(
    (p) => p.adv_position_index === 1 && p.ret_position_index === 1 && p.adv_label === p.ret_label
  );
  const symmetricWithoutSelfLoops = mirrorDirected.every(
    (c) => c.source !== c.target && candidateLookup.get(`${c.target}->${c.source}`) === 'mirrorOf'
  );
  const zeroInterTriadCrossings = mirrorDirected.every((c) => {
    const s = nodeById.get(c.source);
    const t = nodeById.get(c.target);
    return Boolean(s && t && s.triad_index === t.triad_index);
  });

  const inv = core.combinatorial_inventory;
  const countsMatchLiveEngine =
    artifacts.counts.triads === inv.triads &&
    artifacts.counts.nodes === inv.nodes &&
    artifacts.counts.totalCandidates === inv.directed_candidates_total &&
    artifacts.counts.mirrorDirected === inv.directed_partition.mirrorOf &&
    artifacts.counts.createsDirected === inv.directed_partition.creates &&
    artifacts.counts.noneDirected === inv.directed_partition.none &&
    artifacts.fixedPoint.idempotent &&
    mirrorPairs.length === inv.unordered_mirror_pairs.total &&
    lateralPairs.length === inv.unordered_mirror_pairs.lateral.count &&
    centerPairs.length === inv.unordered_mirror_pairs.center.count;

  const diag = core.tesseract_and_projections.diagram_2x4_definitive;
  const arrowCounts = new Map<
    string,
    { arrow: string; straight: number; loop: number; labels: Set<string> }
  >();
  const flowTotals = new Map<string, number>();
  for (const row of [...diag.top_row_transitions, ...diag.bottom_row_transitions]) {
    const sLabel =
      row.straight_transition === row.real_transition ? row.continuous_label : row.dashed_label;
    const sKey = `${row.straight_transition}::${sLabel}`;
    const sEntry = arrowCounts.get(sKey) ?? {
      arrow: row.straight_transition,
      straight: 0,
      loop: 0,
      labels: new Set<string>(),
    };
    sEntry.straight += 1;
    sEntry.labels.add(sLabel);
    arrowCounts.set(sKey, sEntry);
    flowTotals.set(row.straight_transition, (flowTotals.get(row.straight_transition) ?? 0) + 1);

    const lLabel =
      row.loop_transition === row.real_transition ? row.continuous_label : row.dashed_label;
    const lKey = `${row.loop_transition}::${lLabel}`;
    const lEntry = arrowCounts.get(lKey) ?? {
      arrow: row.loop_transition,
      straight: 0,
      loop: 0,
      labels: new Set<string>(),
    };
    lEntry.loop += 1;
    lEntry.labels.add(lLabel);
    arrowCounts.set(lKey, lEntry);
    flowTotals.set(row.loop_transition, (flowTotals.get(row.loop_transition) ?? 0) + 1);
  }
  const eachArrowOccursFourTimes =
    flowTotals.size === 4 &&
    [...flowTotals.values()].every((count) => count === diag.arrow_multiplicity) &&
    arrowCounts.size === 4 &&
    [...arrowCounts.values()].every((v) => v.straight + v.loop === 4);
  const eachArrowBalancedByDomain =
    arrowCounts.size === 4 &&
    [...arrowCounts.values()].every((v) => v.straight === 2 && v.loop === 2 && v.labels.size === 1) &&
    diag.per_arrow_domain_balance.length === 4 &&
    diag.per_arrow_domain_balance.every((entry) => {
      const counts = arrowCounts.get(`${entry.arrow}::${entry.frame_label}`);
      return Boolean(
        counts &&
          counts.straight === entry.straight_count &&
          counts.loop === entry.loop_count &&
          counts.straight + counts.loop === entry.total &&
          counts.labels.has(entry.frame_label)
      );
    });

  const checkerboardDomainMatches =
    diag.top_row_transitions.map((r) => r.domain_legend).join('|') ===
      'continuo = real|continuo = materia|continuo = materia|continuo = real' &&
    diag.bottom_row_transitions.map((r) => r.domain_legend).join('|') ===
      'continuo = materia|continuo = real|continuo = real|continuo = materia' &&
    diag.checkerboard_domain.real_virtual_cells.join(',') === 'T1,T4,T6,T7' &&
    diag.checkerboard_domain.materia_vacio_cells.join(',') === 'T2,T3,T5,T8';

  const loopReadingExact =
    diag.top_row_transitions.every((r) => r.loop_sense === 'horario') &&
    diag.bottom_row_transitions.every((r) => r.loop_sense === 'antihorario');

  const assetPathMatches =
    diag.asset_path === core.canonical_edition.figure_3_diagram_path &&
    diag.asset_path === tesseract.cleanForm.assetPath &&
    diag.prior_13lrgf_asset_path === core.canonical_edition.prior_13lrgf_diagram_path &&
    diag.prior_13lrgf_asset_path === tesseract.cleanForm.prior13LrgfAssetPath &&
    diag.prior_lrgf_asset_path === core.canonical_edition.prior_canonical_diagram_path &&
    diag.prior_lrgf_asset_path === tesseract.cleanForm.priorLrgfAssetPath &&
    diag.prior_figure_3_asset_path === tesseract.cleanForm.figura3AssetPath &&
    (!diag.prior_lrgf13_asset_path ||
      diag.prior_lrgf13_asset_path === tesseract.cleanForm.priorLrgf13AssetPath);

  const twoLines = core.tesseract_and_projections.two_lines_diagram_16;
  const twoLinesAssetPathMatches =
    twoLines.asset_path === core.canonical_edition.canonical_diagram_path &&
    twoLines.asset_path === tesseract.twoLinesDiagram.assetPath;
  const twoLinesPriorIoMatches =
    (!core.canonical_edition.prior_io_diagram_path ||
      core.canonical_edition.prior_io_diagram_path === tesseract.twoLinesDiagram.priorIoAssetPath) &&
    (!twoLines.prior_io_asset_path ||
      twoLines.prior_io_asset_path === tesseract.twoLinesDiagram.priorIoAssetPath);
  const twoLinesPriorMixedMatches =
    twoLines.prior_mixed_asset_path === tesseract.twoLinesDiagram.priorMixedAssetPath &&
    (!core.canonical_edition.prior_mixed_diagram_path ||
      twoLines.prior_mixed_asset_path === core.canonical_edition.prior_mixed_diagram_path);
  const twoLinesCellsMatchEngine =
    twoLines.cells.length === tesseract.twoLinesDiagram.cells.length &&
    twoLines.cells.every((cell, idx) => {
      const live = tesseract.twoLinesDiagram.cells[idx];
      return Boolean(
        live &&
          cell.id === live.id &&
          cell.block_index === live.blockIndex &&
          cell.pair_kind === live.pairKind &&
          cell.line_type === live.lineType &&
          cell.arrow_placement === live.arrowPlacement &&
          cell.pair_key === live.pairKey &&
          cell.left.label === live.left.label &&
          cell.left.style === live.left.style &&
          cell.left.style_glyph === live.left.styleGlyph &&
          cell.left.arrow === live.left.arrow &&
          cell.left.sense === live.left.sense &&
          cell.left.word_color === live.left.wordColor &&
          cell.left.arrow_color === live.left.arrowColor &&
          cell.right.label === live.right.label &&
          cell.right.style === live.right.style &&
          cell.right.style_glyph === live.right.styleGlyph &&
          cell.right.arrow === live.right.arrow &&
          cell.right.sense === live.right.sense &&
          cell.right.word_color === live.right.wordColor &&
          cell.right.arrow_color === live.right.arrowColor &&
          cell.partners.col_swap === live.partners.colSwap &&
          cell.partners.cross_partner === live.partners.crossPartner &&
          cell.partners.espejo === live.partners.espejo &&
          cell.partners.reflejo === live.partners.reflejo
      );
    });
  const twoLinesMixedMatchEngine =
    twoLines.mixed_cells_2x4.length === tesseract.twoLinesDiagram.mixedCells.length &&
    twoLines.mixed_cells_2x4.every((mc, idx) => {
      const live = tesseract.twoLinesDiagram.mixedCells[idx];
      return Boolean(
        live &&
          mc.id === live.id &&
          mc.half === live.half &&
          mc.panel_row === live.panelRow &&
          mc.cube_stroke === live.cubeStroke &&
          mc.form === live.form
      );
    });
  const twoLinesV = tesseract.twoLinesDiagram.verification;
  const twoLinesDiagramVerified = {
    assetPathMatches: twoLinesAssetPathMatches,
    priorIoAssetMatches: twoLinesPriorIoMatches,
    priorMixedAssetMatches: twoLinesPriorMixedMatches,
    cellsCount: twoLines.cells.length,
    mixedCellsCount: twoLines.mixed_cells_2x4.length,
    sidesCount: twoLines.invariants.sides_count,
    continuaCount: twoLinesV.continuaCount,
    superpuestaCount: twoLinesV.superpuestaCount,
    forwardDirCount: twoLinesV.forwardDirCount,
    backwardDirCount: twoLinesV.backwardDirCount,
    rectaRowCount: twoLinesV.rectaRowCount,
    bucleRowCount: twoLinesV.bucleRowCount,
    allLabelsExactlyFourTimes: twoLinesV.allLabelsExactlyFourTimes,
    rowOppositesExact: twoLinesV.rowOppositesExact,
    carriersFixedSenseExact: twoLinesV.carriersFixedSenseExact,
    domainsFixedLineAndStyleExact: twoLinesV.domainsFixedLineAndStyleExact,
    colSwapHExact: twoLinesV.colSwapHExact,
    espejoExact: twoLinesV.espejoExact,
    reflejoSeparatorsExact: twoLinesV.reflejoSeparatorsExact,
    carrierOrbitsExact: twoLinesV.carrierOrbitsExact,
    domainOrbitsExact: twoLinesV.domainOrbitsExact,
    cubeDualAlignmentExact: twoLinesV.cubeDualAlignmentExact,
    arrowPlacementAlternationExact: twoLinesV.arrowPlacementAlternationExact,
    colorCodingExact: twoLinesV.colorCodingExact,
    mictlanAbsent: !twoLines.invariants.mictlan_present && !twoLinesV.mictlanPresent,
    verified:
      twoLinesAssetPathMatches &&
      twoLinesPriorIoMatches &&
      twoLinesPriorMixedMatches &&
      twoLinesCellsMatchEngine &&
      twoLinesMixedMatchEngine &&
      (!twoLines.table_edition_pdf_path ||
        twoLines.table_edition_pdf_path === tesseract.twoLinesDiagram.tableEditionPdfPath) &&
      (!twoLines.prior_table_edition_pdf_path ||
        twoLines.prior_table_edition_pdf_path === tesseract.twoLinesDiagram.priorTableEditionPdfPath) &&
      (!twoLines.companion_html_site_path ||
        twoLines.companion_html_site_path === tesseract.twoLinesDiagram.companionHtmlSitePath) &&
      (!twoLines.table_audit_doc_path ||
        twoLines.table_audit_doc_path === tesseract.twoLinesDiagram.tableAuditDocPath) &&
      twoLines.notation.continuous_glyph === '⧠' &&
      twoLines.notation.superimposed_glyph === '⿻' &&
      twoLines.cube_duals.top.exterior_glyph === '⧠' &&
      twoLines.cube_duals.top.interior_glyph === '⿻' &&
      twoLines.cube_duals.bottom.exterior_glyph === '⿻' &&
      twoLines.cube_duals.bottom.interior_glyph === '⧠' &&
      twoLines.term_signatures.length === 8 &&
      Boolean(twoLines.registry_conjugations.carrier_orbits) &&
      Boolean(twoLines.registry_conjugations.domain_orbits) &&
      twoLines.rectifications_3_4.length === 3 &&
      twoLines.tcd_axioms.length === 5 &&
      twoLines.tcd_correspondence_table.length === 15 &&
      twoLines.invariants.cells_count === 16 &&
      twoLines.invariants.sides_count === 32 &&
      twoLines.invariants.per_label_occurrences === 4 &&
      twoLines.invariants.continua_count === 16 &&
      twoLines.invariants.superpuesta_count === 16 &&
      twoLines.invariants.forward_dir_count === 16 &&
      twoLines.invariants.backward_dir_count === 16 &&
      twoLines.invariants.recta_row_count === 8 &&
      twoLines.invariants.bucle_row_count === 8 &&
      twoLines.invariants.row_opposites_exact &&
      twoLines.invariants.carriers_fixed_sense_exact &&
      twoLines.invariants.domains_fixed_line_and_style_exact &&
      twoLines.invariants.col_swap_h_exact &&
      twoLines.invariants.espejo_exact &&
      twoLines.invariants.reflejo_separators_exact &&
      twoLines.invariants.carrier_orbits_exact &&
      twoLines.invariants.domain_orbits_exact &&
      twoLines.invariants.cube_dual_alignment_exact &&
      twoLines.invariants.arrow_placement_alternation_exact &&
      twoLines.invariants.color_coding_exact &&
      !twoLines.invariants.mictlan_present &&
      twoLinesV.verified,
  };

  const matrixDiag = core.tesseract_and_projections.matrix_blocks_diagram_8;
  const liveMatrix = tesseract.matrixBlocksDiagram;
  const matrixAssetPathMatches = Boolean(
    matrixDiag &&
      matrixDiag.asset_path === core.canonical_edition.matrix_blocks_diagram_path &&
      matrixDiag.asset_path === liveMatrix.assetPath
  );
  const matrixBlocksMatchEngine = Boolean(
    matrixDiag &&
      matrixDiag.blocks.length === liveMatrix.blocks.length &&
      matrixDiag.blocks.every((b, idx) => {
        const live = liveMatrix.blocks[idx];
        return Boolean(
          live &&
            b.id === live.id &&
            b.half === live.half &&
            (!b.column || b.column === live.column) &&
            (!b.row_index || b.row_index === live.rowIndex) &&
            b.perspectives_row === live.perspectivesRow &&
            b.cube_style === live.cubeStyle &&
            b.cube_glyph === live.cubeGlyph &&
            b.vector === live.vector &&
            b.carrier_left === live.carrierLeft &&
            b.carrier_right === live.carrierRight &&
            b.domain === live.domain &&
            b.arrow === live.arrow &&
            b.sense === live.sense &&
            b.line_type === live.lineType &&
            b.rows.length === 3 &&
            b.rows.every((row, rIdx) => row.join('|') === live.rows[rIdx]?.join('|')) &&
            b.partners.g1_half_cross === live.partners.g1HalfCross &&
            b.partners.g2_within_half_swap === live.partners.g2WithinHalfSwap &&
            b.partners.g3_pair_sense_flip === live.partners.g3PairSenseFlip &&
            b.partners.antipodal_mirror === live.partners.antipodalMirror
        );
      })
  );
  const matrixInv = matrixDiag?.invariants;
  const matrixBlocksDiagramVerified = {
    assetPathMatches: matrixAssetPathMatches,
    blocksCount: matrixDiag?.blocks.length ?? 0,
    solidBlocksCount: liveMatrix.verification.solidBlocksCount,
    dottedBlocksCount: liveMatrix.verification.dottedBlocksCount,
    involutionBlocksCount: liveMatrix.verification.involutionBlocksCount,
    evolutionBlocksCount: liveMatrix.verification.evolutionBlocksCount,
    straightBlocksCount: liveMatrix.verification.straightBlocksCount,
    loopBlocksCount: liveMatrix.verification.loopBlocksCount,
    arrowGlyphsTotal: liveMatrix.verification.arrowGlyphsTotal,
    perspectivesPresent: liveMatrix.verification.perspectivesPresent,
    dualCubeHalfAlignmentExact: liveMatrix.verification.dualCubeHalfAlignmentExact,
    cubeVectorCouplingExact: liveMatrix.verification.cubeVectorCouplingExact,
    z2CubeTorsorExact: liveMatrix.verification.z2CubeTorsorExact,
    mictlanAbsent: Boolean(
      matrixInv && !matrixInv.mictlan_present && !liveMatrix.verification.mictlanPresent
    ),
    verified: Boolean(
      matrixDiag &&
        matrixInv &&
        matrixAssetPathMatches &&
        matrixBlocksMatchEngine &&
        matrixDiag.layout === 'horizontal_bilateral' &&
        matrixDiag.cube_duals.top.exterior_glyph === '⧠' &&
        matrixDiag.cube_duals.top.interior_glyph === '⿻' &&
        matrixDiag.cube_duals.bottom.exterior_glyph === '⿻' &&
        matrixDiag.cube_duals.bottom.interior_glyph === '⧠' &&
        matrixInv.blocks_count === 8 &&
        matrixInv.halves_count === 2 &&
        matrixInv.cells_per_block === 9 &&
        matrixInv.solid_blocks_count === 4 &&
        matrixInv.dotted_blocks_count === 4 &&
        matrixInv.involution_blocks_count === 4 &&
        matrixInv.evolution_blocks_count === 4 &&
        matrixInv.straight_blocks_count === 4 &&
        matrixInv.loop_blocks_count === 4 &&
        matrixInv.arrow_glyphs_total === 16 &&
        matrixInv.perspectives_present &&
        matrixInv.dual_cube_half_alignment_exact &&
        matrixInv.cube_vector_coupling_exact &&
        matrixInv.z2_cube_torsor_exact &&
        !matrixInv.mictlan_present &&
        (!matrixDiag.canonical_pdf_path ||
          !(core.canonical_edition.prior_dec10_canonical_pdf_path ?? core.canonical_edition.updated_canonical_pdf_path) ||
          matrixDiag.canonical_pdf_path ===
            (core.canonical_edition.prior_dec10_canonical_pdf_path ??
              core.canonical_edition.updated_canonical_pdf_path)) &&
        (!matrixDiag.centers_p1_list || matrixDiag.centers_p1_list.length === 12) &&
        (!matrixDiag.open_analytical_items || matrixDiag.open_analytical_items.length === 6) &&
        (!matrixDiag.closed_items_20261208 || matrixDiag.closed_items_20261208.length >= 4) &&
        liveMatrix.verification.verified
    ),
  };

  const chiralCore = core.tesseract_and_projections.chiral_cross_family_v1_1_0;
  const liveChiral = tesseract.chiralCrossFamilyV110;
  const chiralAssetPathsMatch = Boolean(
    chiralCore &&
      chiralCore.horizontal_asset_path === core.canonical_edition.cross_family_horizontal_diagram_path &&
      chiralCore.horizontal_asset_path === liveChiral.horizontalAssetPath &&
      chiralCore.vertical_asset_path === core.canonical_edition.cross_family_vertical_diagram_path &&
      chiralCore.vertical_asset_path === liveChiral.verticalAssetPath &&
      chiralCore.tesseract_cross_asset_path === core.canonical_edition.tesseract_cross_4axis_diagram_path &&
      chiralCore.tesseract_cross_asset_path === liveChiral.tesseractCrossAssetPath &&
      chiralCore.audit_report_pdf_path === core.canonical_edition.v1_1_0_audit_report_pdf_path &&
      chiralCore.audit_report_pdf_path === liveChiral.auditReportPdfPath &&
      chiralCore.python_suite_path === core.canonical_edition.v1_1_0_python_suite_path &&
      chiralCore.python_suite_path === liveChiral.pythonSuitePath &&
      (!chiralCore.canonical_pdf_path ||
        (chiralCore.canonical_pdf_path === core.canonical_edition.updated_canonical_pdf_path &&
          chiralCore.canonical_pdf_path === liveChiral.canonicalPdfPath))
  );
  const chiralCardsMatchEngine = Boolean(
    chiralCore &&
      chiralCore.cards.length === liveChiral.cards.length &&
      chiralCore.cards.every((c, idx) => {
        const live = liveChiral.cards[idx];
        return Boolean(
          live &&
            c.card_id === live.cardId &&
            c.source_img === live.sourceImg &&
            c.sheet_layout === live.sheetLayout &&
            c.left_side === live.leftSide &&
            c.left_role === live.leftRole &&
            c.right_side === live.rightSide &&
            c.right_role === live.rightRole &&
            c.phase === live.phase &&
            c.domain === live.domain &&
            c.cube_style === live.cubeStyle &&
            c.cube_glyph === live.cubeGlyph &&
            c.line_type === live.lineType &&
            c.left_polarity === live.leftPolarity &&
            c.right_polarity === live.rightPolarity &&
            c.inverse_card_id === live.inverseCardId &&
            c.dual_sheet_card_id === live.dualSheetCardId
        );
      })
  );
  const chiralInv = chiralCore?.invariants;
  const chiralCrossFamilyV110Verified = {
    assetPathsMatch: chiralAssetPathsMatch,
    cardsCount: liveChiral.verification.cardsCount,
    r8InversePairsCount: liveChiral.verification.r8InversePairsCount,
    crossFamilySidesCount: liveChiral.verification.crossFamilySidesCount,
    t4aDomainClosureExact: liveChiral.verification.t4aDomainClosureExact,
    t4bGeometricConsistencyExact: liveChiral.verification.t4bGeometricConsistencyExact,
    t4c2RoleFamilyExact: liveChiral.verification.t4c2RoleFamilyExact,
    t4cR8SymmetryExact: liveChiral.verification.t4cR8SymmetryExact,
    dualSheetMappingExact: liveChiral.verification.dualSheetMappingExact,
    t4b2MatchingSides: liveChiral.verification.t4b2MatchingSides,
    t4b2TotalLoopSides: liveChiral.verification.t4b2TotalLoopSides,
    t4b2FlaggedCards: liveChiral.verification.t4b2FlaggedCards,
    verified: Boolean(
      chiralCore &&
        chiralInv &&
        chiralAssetPathsMatch &&
        chiralCardsMatchEngine &&
        chiralCore.domain_rules.length === 4 &&
        chiralCore.r8_pairs.length === 8 &&
        chiralCore.cross_tesseract_axes.horizontal_axis.exterior_glyph === '⧠' &&
        chiralCore.cross_tesseract_axes.horizontal_axis.interior_glyph === '⿻' &&
        chiralCore.cross_tesseract_axes.vertical_axis.exterior_glyph === '⿻' &&
        chiralCore.cross_tesseract_axes.vertical_axis.interior_glyph === '⧠' &&
        chiralInv.cards_count === 16 &&
        chiralInv.r8_inverse_pairs_count === 8 &&
        chiralInv.cross_family_sides_count === 16 &&
        chiralInv.t4_a_domain_closure_exact &&
        chiralInv.t4_b_geometric_consistency_exact &&
        chiralInv.t4_c2_role_family_exact &&
        chiralInv.t4_c_r8_symmetry_exact &&
        chiralInv.t4_b2_matching_sides === 12 &&
        chiralInv.t4_b2_flagged_cards.join(',') === '10,11' &&
        liveChiral.verification.verified
    ),
  };

  const dualArrowMap: Record<'->' | '<-' | 'ccw' | 'cw', '→' | '←' | '↺' | '↻'> = {
    '->': '→',
    '<-': '←',
    ccw: '↺',
    cw: '↻',
  };
  const dualCore = core.tesseract_and_projections.dual_32_v1_1_0;
  const liveDual = tesseract.dual32V110;
  const dualAssetPathsMatch = Boolean(
    dualCore &&
      dualCore.center_label === null &&
      dualCore.side_a_path === core.canonical_edition.dec25_dual_side_a_path &&
      dualCore.side_a_path === liveDual.sideAPath &&
      dualCore.side_b_path === core.canonical_edition.dec25_dual_side_b_path &&
      dualCore.side_b_path === liveDual.sideBPath &&
      dualCore.python_suite_path === core.canonical_edition.dec25_dual_python_suite_path &&
      dualCore.python_suite_path === liveDual.pythonSuitePath &&
      dualCore.prior_dec18_pdf_path === core.canonical_edition.dec18_pdf_path &&
      dualCore.prior_dec18_cross_asset_path === core.canonical_edition.dec18_cross_diagram_path &&
      dualCore.prior_dec18_python_suite_path === core.canonical_edition.dec18_python_suite_path
  );
  const dualCardsMatchEngine = Boolean(
    dualCore &&
      dualCore.cards.length === liveDual.cards.length &&
      dualCore.cards.every((c, idx) => {
        const live = liveDual.cards[idx];
        return Boolean(
          live &&
            c.card_id === live.cardId &&
            c.side === live.side &&
            c.arm === live.arm &&
            c.arm_pos === live.armPos &&
            c.rotation_deg === live.rotationDeg &&
            c.term === live.term &&
            c.left_role === live.leftRole &&
            c.phase === live.phase &&
            c.right_role === live.rightRole &&
            c.domain === live.domain &&
            c.cube_style === live.cubeStyle &&
            c.cube_glyph === live.cubeGlyph &&
            c.line_type === live.lineType &&
            dualArrowMap[c.arrow] === live.arrow &&
            c.opp_card_id === live.oppCardId &&
            c.nei_card_id === live.neiCardId &&
            c.vh_card_id === live.vhCardId &&
            c.ab_card_id === live.abCardId
        );
      })
  );
  const dualInv = dualCore?.invariants;
  const dual32V110Verified = {
    assetPathsMatch: dualAssetPathsMatch,
    cardsCount: liveDual.verification.cardsCount,
    sideACardsCount: liveDual.verification.sideACardsCount,
    sideBCardsCount: liveDual.verification.sideBCardsCount,
    sideADistinctPairs: liveDual.verification.sideADistinctPairs,
    sideBDistinctPairs: liveDual.verification.sideBDistinctPairs,
    overlapPairsCount: liveDual.verification.overlapPairsCount,
    unionDistinctPairs: liveDual.verification.unionDistinctPairs,
    totalTermDomainOccurrences: liveDual.verification.totalTermDomainOccurrences,
    k44Complete: liveDual.verification.k44Complete,
    dual90Crosses: liveDual.verification.dual90Crosses,
    groupOrder: liveDual.verification.groupOrder,
    orbitsCount: liveDual.verification.orbitsCount,
    orbitSize: liveDual.verification.orbitSize,
    mutationsCount: liveDual.verification.mutationsCount,
    swapsCount: liveDual.verification.swapsCount,
    corruptVariantsRejected: liveDual.verification.corruptVariantsRejected,
    exitCode: liveDual.verification.exitCode,
    verified: Boolean(
      dualCore &&
        dualInv &&
        dualAssetPathsMatch &&
        dualCardsMatchEngine &&
        dualInv.cards_count === 32 &&
        dualInv.k44_complete &&
        dualInv.dual_90_crosses &&
        dualInv.group_order === 16 &&
        dualInv.orbits_count === 2 &&
        dualInv.orbit_size === 16 &&
        dualInv.t5a_exact &&
        dualInv.t5b_exact &&
        dualInv.t5c_exact &&
        dualInv.t5d_exact &&
        dualInv.t5e_exact &&
        dualInv.t5f_exact &&
        dualInv.mutations_count === 416 &&
        dualInv.swaps_count === 496 &&
        dualInv.corrupt_variants_rejected === 912 &&
        dualInv.exit_code === 0 &&
        liveDual.verification.verified
    ),
  };

  const autoCore = core.tesseract_and_projections.autoemparejamiento_16_v1_1_0;
  const liveAuto = tesseract.autoemparejamiento16V110;
  const autoAssetPathsMatch = Boolean(
    autoCore &&
      autoCore.center_label === 'inexistencia' &&
      autoCore.center_label === liveAuto.centerLabel &&
      autoCore.pdf_path === core.canonical_edition.dec18_pdf_path &&
      autoCore.pdf_path === liveAuto.pdfPath &&
      autoCore.cross_asset_path === core.canonical_edition.dec18_cross_diagram_path &&
      autoCore.cross_asset_path === liveAuto.crossAssetPath &&
      autoCore.python_suite_path === core.canonical_edition.dec18_python_suite_path &&
      autoCore.python_suite_path === liveAuto.pythonSuitePath &&
      autoCore.prior_dec16_pdf_path === core.canonical_edition.dec16_pdf_path &&
      autoCore.prior_dec16_pdf_path === liveAuto.priorDec16PdfPath &&
      autoCore.prior_dec16_cross_asset_path === core.canonical_edition.dec16_cross_diagram_path &&
      autoCore.prior_dec16_cross_asset_path === liveAuto.priorDec16CrossAssetPath &&
      autoCore.prior_dec16_python_suite_path === core.canonical_edition.dec16_python_suite_path &&
      autoCore.prior_dec16_python_suite_path === liveAuto.priorDec16PythonSuitePath &&
      autoCore.prior_pdf_path === core.canonical_edition.dec14_autoemparejamiento_pdf_path &&
      autoCore.prior_pdf_path === liveAuto.priorPdfPath &&
      autoCore.prior_cross_asset_path === core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path &&
      autoCore.prior_cross_asset_path === liveAuto.priorCrossAssetPath &&
      autoCore.prior_python_suite_path === core.canonical_edition.dec14_autoemparejamiento_python_suite_path &&
      autoCore.prior_python_suite_path === liveAuto.priorPythonSuitePath &&
      autoCore.prior_v1_pdf_path === core.canonical_edition.prior_dec14_autoemparejamiento_pdf_path &&
      autoCore.prior_v1_pdf_path === liveAuto.priorV1PdfPath &&
      autoCore.prior_v1_cross_asset_path === core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path &&
      autoCore.prior_v1_cross_asset_path === liveAuto.priorV1CrossAssetPath &&
      autoCore.prior_v1_python_suite_path === core.canonical_edition.prior_dec14_autoemparejamiento_python_suite_path &&
      autoCore.prior_v1_python_suite_path === liveAuto.priorV1PythonSuitePath
  );
  const autoCardsMatchEngine = Boolean(
    autoCore &&
      autoCore.cards.length === liveAuto.cards.length &&
      autoCore.cards.every((c, idx) => {
        const live = liveAuto.cards[idx];
        return Boolean(
          live &&
            c.card_id === live.cardId &&
            c.arm === live.arm &&
            c.perspective_row === live.perspectiveRow &&
            c.term === live.term &&
            c.left_role === live.leftRole &&
            c.phase === live.phase &&
            c.right_role === live.rightRole &&
            c.domain === live.domain &&
            c.cube_style === live.cubeStyle &&
            c.cube_glyph === live.cubeGlyph &&
            c.line_type === live.lineType &&
            c.arrow === live.arrow &&
            c.opp_card_id === live.oppCardId &&
            c.nei_card_id === live.neiCardId &&
            c.com_card_id === live.comCardId
        );
      })
  );
  const autoInv = autoCore?.invariants;
  const autoScalingSummaryPresent = Boolean(
    autoCore?.scaling_summary &&
      liveAuto.scalingSummary &&
      autoCore?.prose_discrepancy_note &&
      liveAuto.proseDiscrepancyNote
  );
  const autoemparejamiento16V110Verified = {
    assetPathsMatch: autoAssetPathsMatch,
    cardsCount: liveAuto.verification.cardsCount,
    t4aExact: liveAuto.verification.t4aExact,
    t4bExact: liveAuto.verification.t4bExact,
    t4cExact: liveAuto.verification.t4cExact,
    t4dExact: liveAuto.verification.t4dExact,
    t4eExact: liveAuto.verification.t4eExact,
    t4fExact: liveAuto.verification.t4fExact,
    mutationsCount: liveAuto.verification.mutationsCount,
    swapsCount: liveAuto.verification.swapsCount,
    corruptVariantsRejected: liveAuto.verification.corruptVariantsRejected,
    distinctTermDomainPairsCount: liveAuto.verification.distinctTermDomainPairsCount,
    termDomainPairOccurrences: liveAuto.verification.termDomainPairOccurrences,
    t1T8MatchingCards9To16: liveAuto.verification.t1T8MatchingCards9To16,
    scalingSummaryPresent: autoScalingSummaryPresent,
    discrepanciesCount: liveAuto.verification.discrepanciesCount,
    exitCode: liveAuto.verification.exitCode,
    verified: Boolean(
      autoCore &&
        autoInv &&
        autoAssetPathsMatch &&
        autoCardsMatchEngine &&
        autoScalingSummaryPresent &&
        autoCore.domain_rules.length === 4 &&
        autoCore.opp_pairs.length === 8 &&
        autoCore.nei_pairs.length === 8 &&
        autoCore.com_pairs.length === 8 &&
        autoInv.cards_count === 16 &&
        autoInv.t4a_exact &&
        autoInv.t4b_exact &&
        autoInv.t4c_exact &&
        autoInv.t4d_exact &&
        autoInv.t4e_exact &&
        autoInv.t4f_exact &&
        autoInv.mutations_count === 208 &&
        autoInv.swaps_count === 120 &&
        autoInv.corrupt_variants_rejected === 328 &&
        autoInv.distinct_term_domain_pairs === 8 &&
        autoInv.term_domain_pair_occurrences === 16 &&
        autoInv.t1_t8_matching_cards_9_to_16?.join(',') === '13,14,15,16' &&
        liveAuto.verification.distinctTermDomainPairsCount === 8 &&
        liveAuto.verification.termDomainPairOccurrences === 16 &&
        liveAuto.verification.t1T8MatchingCards9To16.join(',') === '13,14,15,16' &&
        autoInv.discrepancies_count === 0 &&
        autoInv.exit_code === 0 &&
        liveAuto.verification.verified
    ),
  };

  const principalCore = core.tesseract_and_projections.principal_cross_16_v1_1_0;
  const livePrincipal = tesseract.principalCross16V110;
  const principalAssetPathsMatch = Boolean(
    principalCore &&
      principalCore.principal_pdf_path === core.canonical_edition.principal_dec13_pdf_path &&
      principalCore.principal_pdf_path === livePrincipal.principalPdfPath &&
      principalCore.cross_asset_path === core.canonical_edition.principal_cross_diagram_path &&
      principalCore.cross_asset_path === livePrincipal.crossAssetPath &&
      principalCore.audit_report_pdf_path === core.canonical_edition.v1_1_0_principal_audit_report_pdf_path &&
      principalCore.audit_report_pdf_path === livePrincipal.auditReportPdfPath &&
      principalCore.python_suite_path === core.canonical_edition.v1_1_0_principal_python_suite_path &&
      principalCore.python_suite_path === livePrincipal.pythonSuitePath
  );
  const principalCardsMatchEngine = Boolean(
    principalCore &&
      principalCore.cards.length === livePrincipal.cards.length &&
      principalCore.cards.every((c, idx) => {
        const live = livePrincipal.cards[idx];
        return Boolean(
          live &&
            c.card_id === live.cardId &&
            c.source_img === live.sourceImg &&
            c.cross_arm === live.crossArm &&
            c.perspective_row === live.perspectiveRow &&
            c.left_side === live.leftSide &&
            c.left_role === live.leftRole &&
            c.right_side === live.rightSide &&
            c.right_role === live.rightRole &&
            c.phase === live.phase &&
            c.domain === live.domain &&
            c.cube_style === live.cubeStyle &&
            c.cube_glyph === live.cubeGlyph &&
            c.line_type === live.lineType &&
            c.left_polarity === live.leftPolarity &&
            c.right_polarity === live.rightPolarity &&
            c.inverse_card_id === live.inverseCardId &&
            c.opposite_arm_card_id === live.oppositeArmCardId &&
            c.antipode_card_id === live.antipodeCardId &&
            c.dual_disposition_card_id === live.dualDispositionCardId
        );
      })
  );
  const principalInv = principalCore?.invariants;
  const principalCross16V110Verified = {
    assetPathsMatch: principalAssetPathsMatch,
    cardsCount: livePrincipal.verification.cardsCount,
    r8InversePairsCount: livePrincipal.verification.r8InversePairsCount,
    oppositeArmPairsCount: livePrincipal.verification.oppositeArmPairsCount,
    antipodalDomainPairsCount: livePrincipal.verification.antipodalDomainPairsCount,
    dispositionDualPairsCount: livePrincipal.verification.dispositionDualPairsCount,
    crossFamilySidesCount: livePrincipal.verification.crossFamilySidesCount,
    phaseByDomainExact: livePrincipal.verification.phaseByDomainExact,
    roleByGroupDispositionExact: livePrincipal.verification.roleByGroupDispositionExact,
    t4aDomainClosureExact: livePrincipal.verification.t4aDomainClosureExact,
    t4bArmPolarityExact: livePrincipal.verification.t4bArmPolarityExact,
    t4cR8SymmetryExact: livePrincipal.verification.t4cR8SymmetryExact,
    oppositeArmInvolutionExact: livePrincipal.verification.oppositeArmInvolutionExact,
    antipodeInvolutionExact: livePrincipal.verification.antipodeInvolutionExact,
    kleinV4ClosureExact: livePrincipal.verification.kleinV4ClosureExact,
    dispositionTranslationExact: livePrincipal.verification.dispositionTranslationExact,
    discrepanciesCount: livePrincipal.verification.discrepanciesCount,
    exitCode: livePrincipal.verification.exitCode,
    verified: Boolean(
      principalCore &&
        principalInv &&
        principalAssetPathsMatch &&
        principalCardsMatchEngine &&
        Boolean(principalCore.klein_group_note) &&
        principalCore.domain_rules.length === 4 &&
        principalCore.r8_pairs.length === 8 &&
        principalCore.opposite_arm_pairs?.length === 8 &&
        principalCore.antipodal_domain_pairs.length === 8 &&
        principalCore.disposition_dual_pairs.length === 8 &&
        principalCore.open_analytical_items.length === 6 &&
        principalInv.cards_count === 16 &&
        principalInv.r8_inverse_pairs_count === 8 &&
        principalInv.opposite_arm_pairs_count === 8 &&
        principalInv.antipodal_domain_pairs_count === 8 &&
        principalInv.disposition_dual_pairs_count === 8 &&
        principalInv.cross_family_sides_count === 16 &&
        principalInv.phase_by_domain_exact &&
        principalInv.role_by_group_disposition_exact &&
        principalInv.t4_a_domain_closure_exact &&
        principalInv.t4_b_arm_polarity_exact &&
        principalInv.t4_c_r8_symmetry_exact &&
        principalInv.opposite_arm_involution_exact &&
        principalInv.antipode_involution_exact &&
        principalInv.klein_v4_closure_exact &&
        principalInv.disposition_translation_exact &&
        principalInv.discrepancies_count === 0 &&
        principalInv.exit_code === 0 &&
        livePrincipal.verification.verified
    ),
  };

  const exclCore = core.tesseract_and_projections.exclusive_16_cards_v1_1_0;
  const liveExcl = tesseract.exclusive16CardsV110;
  const exclAssetPathsMatch = Boolean(
    exclCore &&
      exclCore.vertical_asset_path === core.canonical_edition.exclusive_vertical_diagram_path &&
      exclCore.vertical_asset_path === liveExcl.verticalAssetPath &&
      exclCore.horizontal_asset_path === core.canonical_edition.exclusive_horizontal_diagram_path &&
      exclCore.horizontal_asset_path === liveExcl.horizontalAssetPath &&
      exclCore.audit_report_pdf_path === core.canonical_edition.v1_1_0_exclusive_audit_report_pdf_path &&
      exclCore.audit_report_pdf_path === liveExcl.auditReportPdfPath &&
      exclCore.python_suite_path === core.canonical_edition.v1_1_0_exclusive_python_suite_path &&
      exclCore.python_suite_path === liveExcl.pythonSuitePath
  );
  const exclCardsMatchEngine = Boolean(
    exclCore &&
      exclCore.cards.length === liveExcl.cards.length &&
      exclCore.cards.every((c, idx) => {
        const live = liveExcl.cards[idx];
        return Boolean(
          live &&
            c.card_id === live.cardId &&
            c.source_img === live.sourceImg &&
            c.column_group === live.columnGroup &&
            c.perspective_row === live.perspectiveRow &&
            c.left_side === live.leftSide &&
            c.left_role === live.leftRole &&
            c.right_side === live.rightSide &&
            c.right_role === live.rightRole &&
            c.phase === live.phase &&
            c.domain === live.domain &&
            c.cube_style === live.cubeStyle &&
            c.cube_glyph === live.cubeGlyph &&
            c.line_type === live.lineType &&
            c.left_polarity === live.leftPolarity &&
            c.right_polarity === live.rightPolarity &&
            c.inverse_card_id === live.inverseCardId &&
            c.dual_sheet_card_id === live.dualSheetCardId
        );
      })
  );
  const exclInv = exclCore?.invariants;
  const exclusive16CardsV110Verified = {
    assetPathsMatch: exclAssetPathsMatch,
    cardsCount: liveExcl.verification.cardsCount,
    r8InversePairsCount: liveExcl.verification.r8InversePairsCount,
    dualPairsK17Count: liveExcl.verification.dualPairsK17Count,
    crossFamilySidesCount: liveExcl.verification.crossFamilySidesCount,
    t4aDomainClosureExact: liveExcl.verification.t4aDomainClosureExact,
    t4bGeometricConsistencyExact: liveExcl.verification.t4bGeometricConsistencyExact,
    t4cR8SymmetryExact: liveExcl.verification.t4cR8SymmetryExact,
    dualSheetK17Exact: liveExcl.verification.dualSheetK17Exact,
    discrepanciesCount: liveExcl.verification.discrepanciesCount,
    exitCode: liveExcl.verification.exitCode,
    verified: Boolean(
      exclCore &&
        exclInv &&
        exclAssetPathsMatch &&
        exclCardsMatchEngine &&
        exclCore.domain_rules.length === 4 &&
        exclCore.r8_pairs.length === 8 &&
        exclCore.dual_pairs_k17.length === 8 &&
        exclInv.cards_count === 16 &&
        exclInv.r8_inverse_pairs_count === 8 &&
        exclInv.cross_family_sides_count === 16 &&
        exclInv.t4_a_domain_closure_exact &&
        exclInv.t4_b_geometric_consistency_exact &&
        exclInv.t4_c_r8_symmetry_exact &&
        exclInv.dual_k17_exact &&
        exclInv.discrepancies_count === 0 &&
        exclInv.exit_code === 0 &&
        liveExcl.verification.verified
    ),
  };

  const sup = core.tesseract_and_projections.superposition_7_7;
  const { isValidFourCycle } = verifyFourCycleFromSuperposition(core);
  const totalArrowOccurrences = sup.arrows.reduce(
    (acc, a) => acc + (a.real_count + a.virtual_count) * 2,
    0
  );
  const tracesTotalMatches = sup.traces_total === 32 && totalArrowOccurrences === 32;
  const distinctArrowsMatches = sup.distinct_directed_arrows === 8 && sup.arrows.length * 2 === 8;
  const g1 = sup.movement_groups_by_direction.totalidad_to_individualidad;
  const g2 = sup.movement_groups_by_direction.individualidad_to_totalidad;
  const directionGroupsDisjointAndComplete =
    g1.length === 4 && g2.length === 4 && new Set([...g1, ...g2]).size === 8;

  const chiasmus = core.tesseract_and_projections.final_analysis_matter_vacuum.chiasmus;
  const vac = chiasmus.find((c) => c.mediator === 'vacío');
  const mat = chiasmus.find((c) => c.mediator === 'materia');
  const chiasmusExact = Boolean(
    vac &&
      mat &&
      vac.mediates_between.join(',') === mat.coincides_with_in_superposition.join(',') &&
      mat.mediates_between.join(',') === vac.coincides_with_in_superposition.join(',')
  );

  const technicalSpecPdfExists = options?.filePresence
    ? (options.filePresence.technicalSpecPdf ?? Boolean(options.filePresence.canonicalPdf))
    : nodeFileExists(core.canonical_edition.technical_spec_workspace_path);
  const positionPaperPdfExists = options?.filePresence
    ? (options.filePresence.positionPaperPdf ?? Boolean(options.filePresence.canonicalPdf))
    : nodeFileExists(core.canonical_edition.position_paper_workspace_path);
  const ontologicalDictamenPdfExists = options?.filePresence
    ? (options.filePresence.ontologicalDictamenPdf ?? Boolean(options.filePresence.canonicalPdf))
    : nodeFileExists(core.canonical_edition.ontological_dictamen_workspace_path);
  const academicDictamenPdfExists = options?.filePresence
    ? (options.filePresence.academicDictamenPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.academic_dictamen_workspace_path ||
        nodeFileExists(core.canonical_edition.academic_dictamen_workspace_path));
  const technicalAuditReportPdfExists = options?.filePresence
    ? (options.filePresence.technicalAuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.technical_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.technical_audit_report_workspace_path));
  const clausuraAuditReportPdfExists = options?.filePresence
    ? (options.filePresence.clausuraAuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.clausura_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.clausura_audit_report_workspace_path));
  const v1104AuditReportPdfExists = options?.filePresence
    ? (options.filePresence.v1104AuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_10_4_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_10_4_audit_report_workspace_path));
  const v110AuditReportPdfExists = options?.filePresence
    ? (options.filePresence.v110AuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_1_0_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_1_0_audit_report_workspace_path));
  const v110ExclusiveAuditReportPdfExists = options?.filePresence
    ? (options.filePresence.v110ExclusiveAuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_1_0_exclusive_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_1_0_exclusive_audit_report_workspace_path));
  const v110PrincipalAuditReportPdfExists = options?.filePresence
    ? (options.filePresence.v110PrincipalAuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_1_0_principal_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_1_0_principal_audit_report_workspace_path));
  const morningDec13AuditReportPdfExists = options?.filePresence
    ? (options.filePresence.morningDec13AuditReportPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.morning_dec13_audit_report_workspace_path ||
        nodeFileExists(core.canonical_edition.morning_dec13_audit_report_workspace_path));
  const pythonAuditSuiteExists = options?.filePresence
    ? (options.filePresence.pythonAuditSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.python_audit_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.python_audit_suite_workspace_path));
  const horizontalPythonSuiteExists = options?.filePresence
    ? (options.filePresence.horizontalPythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.horizontal_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.horizontal_python_suite_workspace_path));
  const v110PythonSuiteExists = options?.filePresence
    ? (options.filePresence.v110PythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_1_0_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_1_0_python_suite_workspace_path));
  const v110ExclusivePythonSuiteExists = options?.filePresence
    ? (options.filePresence.v110ExclusivePythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_1_0_exclusive_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_1_0_exclusive_python_suite_workspace_path));
  const v110PrincipalPythonSuiteExists = options?.filePresence
    ? (options.filePresence.v110PrincipalPythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.v1_1_0_principal_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.v1_1_0_principal_python_suite_workspace_path));
  const morningDec13PythonSuiteExists = options?.filePresence
    ? (options.filePresence.morningDec13PythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.morning_dec13_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.morning_dec13_python_suite_workspace_path));
  const tableEditionPdfExists = options?.filePresence
    ? (options.filePresence.tableEditionPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.table_edition_workspace_path ||
        nodeFileExists(core.canonical_edition.table_edition_workspace_path));
  const priorTableEditionPdfExists = options?.filePresence
    ? (options.filePresence.priorTableEditionPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_table_edition_workspace_path ||
        nodeFileExists(core.canonical_edition.prior_table_edition_workspace_path));
  const companionHtmlSiteExists = options?.filePresence
    ? (options.filePresence.companionHtmlSite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.companion_html_site_workspace_path ||
        nodeFileExists(core.canonical_edition.companion_html_site_workspace_path));
  const tcdAuditedSourceExists = options?.filePresence
    ? (options.filePresence.tcdAuditedSource ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.tcd_audited_source_workspace_path ||
        nodeFileExists(core.canonical_edition.tcd_audited_source_workspace_path));
  const priorTcdAuditedSourceExists = options?.filePresence
    ? (options.filePresence.priorTcdAuditedSource ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_tcd_audited_source_workspace_path ||
        nodeFileExists(core.canonical_edition.prior_tcd_audited_source_workspace_path));

  const dec25DualSideAExists = options?.filePresence
    ? (options.filePresence.dec25DualSideA ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.dec25_dual_side_a_workspace_path ||
        nodeFileExists(core.canonical_edition.dec25_dual_side_a_workspace_path));
  const dec25DualSideBExists = options?.filePresence
    ? (options.filePresence.dec25DualSideB ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.dec25_dual_side_b_workspace_path ||
        nodeFileExists(core.canonical_edition.dec25_dual_side_b_workspace_path));
  const dec25DualPythonSuiteExists = options?.filePresence
    ? (options.filePresence.dec25DualPythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec25_dual_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.dec25_dual_python_suite_workspace_path));
  const dec18PdfExists = options?.filePresence
    ? (options.filePresence.dec18Pdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec18_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.dec18_pdf_workspace_path));
  const dec18PythonSuiteExists = options?.filePresence
    ? (options.filePresence.dec18PythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec18_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.dec18_python_suite_workspace_path));
  const dec16PdfExists = options?.filePresence
    ? (options.filePresence.dec16Pdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec16_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.dec16_pdf_workspace_path));
  const dec16PythonSuiteExists = options?.filePresence
    ? (options.filePresence.dec16PythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec16_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.dec16_python_suite_workspace_path));
  const dec16OntologicalAnalysisPdfExists = options?.filePresence
    ? (options.filePresence.dec16OntologicalAnalysisPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec16_ontological_analysis_workspace_path ||
        nodeFileExists(core.canonical_edition.dec16_ontological_analysis_workspace_path));
  const dec15DictamenErrataExists = options?.filePresence
    ? (options.filePresence.dec15DictamenErrata ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec15_dictamen_errata_workspace_path ||
        nodeFileExists(core.canonical_edition.dec15_dictamen_errata_workspace_path));
  const dec14AutoemparejamientoPdfExists = options?.filePresence
    ? (options.filePresence.dec14AutoemparejamientoPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec14_autoemparejamiento_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.dec14_autoemparejamiento_pdf_workspace_path));
  const dec14AutoemparejamientoPythonSuiteExists = options?.filePresence
    ? (options.filePresence.dec14AutoemparejamientoPythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.dec14_autoemparejamiento_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.dec14_autoemparejamiento_python_suite_workspace_path));
  const priorDec14AutoemparejamientoPdfExists = options?.filePresence
    ? (options.filePresence.priorDec14AutoemparejamientoPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_dec14_autoemparejamiento_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.prior_dec14_autoemparejamiento_pdf_workspace_path));
  const priorDec14AutoemparejamientoPythonSuiteExists = options?.filePresence
    ? (options.filePresence.priorDec14AutoemparejamientoPythonSuite ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_dec14_autoemparejamiento_python_suite_workspace_path ||
        nodeFileExists(core.canonical_edition.prior_dec14_autoemparejamiento_python_suite_workspace_path));
  const principalDec13PdfExists = options?.filePresence
    ? (options.filePresence.principalDec13Pdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.principal_dec13_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.principal_dec13_pdf_workspace_path));
  const morningDec13PrincipalPdfExists = options?.filePresence
    ? (options.filePresence.morningDec13PrincipalPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.morning_dec13_principal_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.morning_dec13_principal_pdf_workspace_path));
  const priorDec13PrincipalPdfExists = options?.filePresence
    ? (options.filePresence.priorDec13PrincipalPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_dec13_principal_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.prior_dec13_principal_pdf_workspace_path));
  const updatedCanonicalPdfExists = options?.filePresence
    ? (options.filePresence.updatedCanonicalPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.updated_canonical_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.updated_canonical_pdf_workspace_path));
  const priorDec10CanonicalPdfExists = options?.filePresence
    ? (options.filePresence.priorDec10CanonicalPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_dec10_canonical_pdf_workspace_path ||
        nodeFileExists(core.canonical_edition.prior_dec10_canonical_pdf_workspace_path));
  const priorUnpublishedDec9PdfExists = options?.filePresence
    ? (options.filePresence.priorUnpublishedDec9Pdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_unpublished_dec9_pdf_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_unpublished_dec9_pdf_path.replace(/^\/+/, '')}`
        ));
  const priorReissuedCanonicalPdfExists = options?.filePresence
    ? (options.filePresence.priorReissuedCanonicalPdf ?? Boolean(options.filePresence.canonicalPdf))
    : (!core.canonical_edition.prior_reissued_canonical_pdf_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_reissued_canonical_pdf_path.replace(/^\/+/, '')}`
        ));

  const canonicalPdfExists = options?.filePresence
    ? Boolean(options.filePresence.canonicalPdf) &&
      dec16PdfExists &&
      dec16PythonSuiteExists &&
      dec16OntologicalAnalysisPdfExists &&
      dec15DictamenErrataExists &&
      dec14AutoemparejamientoPdfExists &&
      dec14AutoemparejamientoPythonSuiteExists &&
      priorDec14AutoemparejamientoPdfExists &&
      priorDec14AutoemparejamientoPythonSuiteExists &&
      principalDec13PdfExists &&
      morningDec13PrincipalPdfExists &&
      priorDec13PrincipalPdfExists &&
      updatedCanonicalPdfExists &&
      priorDec10CanonicalPdfExists &&
      priorUnpublishedDec9PdfExists &&
      priorReissuedCanonicalPdfExists &&
      tableEditionPdfExists &&
      priorTableEditionPdfExists &&
      companionHtmlSiteExists &&
      technicalSpecPdfExists &&
      positionPaperPdfExists &&
      ontologicalDictamenPdfExists &&
      academicDictamenPdfExists &&
      technicalAuditReportPdfExists &&
      clausuraAuditReportPdfExists &&
      v1104AuditReportPdfExists &&
      v110AuditReportPdfExists &&
      v110ExclusiveAuditReportPdfExists &&
      v110PrincipalAuditReportPdfExists &&
      morningDec13AuditReportPdfExists &&
      pythonAuditSuiteExists &&
      horizontalPythonSuiteExists &&
      v110PythonSuiteExists &&
      v110ExclusivePythonSuiteExists &&
      v110PrincipalPythonSuiteExists &&
      morningDec13PythonSuiteExists &&
      tcdAuditedSourceExists &&
      priorTcdAuditedSourceExists
    : nodeFileExists(core.canonical_edition.canonical_pdf_workspace_path) &&
      dec16PdfExists &&
      dec16PythonSuiteExists &&
      dec16OntologicalAnalysisPdfExists &&
      dec15DictamenErrataExists &&
      dec14AutoemparejamientoPdfExists &&
      dec14AutoemparejamientoPythonSuiteExists &&
      priorDec14AutoemparejamientoPdfExists &&
      priorDec14AutoemparejamientoPythonSuiteExists &&
      principalDec13PdfExists &&
      morningDec13PrincipalPdfExists &&
      priorDec13PrincipalPdfExists &&
      updatedCanonicalPdfExists &&
      priorDec10CanonicalPdfExists &&
      priorUnpublishedDec9PdfExists &&
      priorReissuedCanonicalPdfExists &&
      tableEditionPdfExists &&
      priorTableEditionPdfExists &&
      companionHtmlSiteExists &&
      technicalSpecPdfExists &&
      positionPaperPdfExists &&
      ontologicalDictamenPdfExists &&
      academicDictamenPdfExists &&
      technicalAuditReportPdfExists &&
      clausuraAuditReportPdfExists &&
      v1104AuditReportPdfExists &&
      v110AuditReportPdfExists &&
      v110ExclusiveAuditReportPdfExists &&
      v110PrincipalAuditReportPdfExists &&
      morningDec13AuditReportPdfExists &&
      pythonAuditSuiteExists &&
      horizontalPythonSuiteExists &&
      v110PythonSuiteExists &&
      v110ExclusivePythonSuiteExists &&
      v110PrincipalPythonSuiteExists &&
      morningDec13PythonSuiteExists &&
      tcdAuditedSourceExists &&
      priorTcdAuditedSourceExists &&
      (!core.canonical_edition.prior_restored_pdf_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_restored_pdf_path.replace(/^\/+/, '')}`
        )) &&
      (!core.canonical_edition.prior_canonical_pdf_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_canonical_pdf_path.replace(/^\/+/, '')}`
        )) &&
      (!core.canonical_edition.prior_lrgf13_pdf_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_lrgf13_pdf_path.replace(/^\/+/, '')}`
        )) &&
      (!core.canonical_edition.prior_morning_pdf_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_morning_pdf_path.replace(/^\/+/, '')}`
        ));
  const matrixBlocksDiagramExists = options?.filePresence
    ? (options.filePresence.matrixBlocksDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.matrix_blocks_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.matrix_blocks_diagram_path.replace(/^\/+/, '')}`
        ));
  const crossFamilyHorizontalDiagramExists = options?.filePresence
    ? (options.filePresence.crossFamilyHorizontalDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.cross_family_horizontal_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.cross_family_horizontal_diagram_path.replace(/^\/+/, '')}`
        ));
  const crossFamilyVerticalDiagramExists = options?.filePresence
    ? (options.filePresence.crossFamilyVerticalDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.cross_family_vertical_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.cross_family_vertical_diagram_path.replace(/^\/+/, '')}`
        ));
  const tesseractCross4AxisDiagramExists = options?.filePresence
    ? (options.filePresence.tesseractCross4AxisDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.tesseract_cross_4axis_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.tesseract_cross_4axis_diagram_path.replace(/^\/+/, '')}`
        ));
  const figure3LaminaDiagramExists = options?.filePresence
    ? (options.filePresence.figure3LaminaDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.figure_3_lamina_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.figure_3_lamina_diagram_path.replace(/^\/+/, '')}`
        ));
  const prior20261207LaminaDiagramExists = options?.filePresence
    ? (options.filePresence.prior20261207LaminaDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.prior_20261207_lamina_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_20261207_lamina_diagram_path.replace(/^\/+/, '')}`
        ));
  const horizontalTestNoteImageExists = options?.filePresence
    ? (options.filePresence.horizontalTestNoteImage ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.horizontal_test_note_image_path ||
        nodeFileExists(
          `public/${core.canonical_edition.horizontal_test_note_image_path.replace(/^\/+/, '')}`
        ));
  const horizontalCiNoteImageExists = options?.filePresence
    ? (options.filePresence.horizontalCiNoteImage ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.horizontal_ci_note_image_path ||
        nodeFileExists(
          `public/${core.canonical_edition.horizontal_ci_note_image_path.replace(/^\/+/, '')}`
        ));
  const dec16CrossDiagramExists = options?.filePresence
    ? (options.filePresence.dec16CrossDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.dec16_cross_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.dec16_cross_diagram_path.replace(/^\/+/, '')}`
        ));
  const dec14AutoemparejamientoCrossDiagramExists = options?.filePresence
    ? (options.filePresence.dec14AutoemparejamientoCrossDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.dec14_autoemparejamiento_cross_diagram_path.replace(/^\/+/, '')}`
        ));
  const priorDec14AutoemparejamientoCrossDiagramExists = options?.filePresence
    ? (options.filePresence.priorDec14AutoemparejamientoCrossDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_dec14_autoemparejamiento_cross_diagram_path.replace(/^\/+/, '')}`
        ));
  const principalCrossDiagramExists = options?.filePresence
    ? (options.filePresence.principalCrossDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.principal_cross_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.principal_cross_diagram_path.replace(/^\/+/, '')}`
        ));
  const morningDec13CrossDiagramExists = options?.filePresence
    ? (options.filePresence.morningDec13CrossDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.morning_dec13_cross_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.morning_dec13_cross_diagram_path.replace(/^\/+/, '')}`
        ));
  const exclusiveVerticalDiagramExists = options?.filePresence
    ? (options.filePresence.exclusiveVerticalDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.exclusive_vertical_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.exclusive_vertical_diagram_path.replace(/^\/+/, '')}`
        ));
  const exclusiveHorizontalDiagramExists = options?.filePresence
    ? (options.filePresence.exclusiveHorizontalDiagram ?? Boolean(options.filePresence.canonicalDiagram))
    : (!core.canonical_edition.exclusive_horizontal_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.exclusive_horizontal_diagram_path.replace(/^\/+/, '')}`
        ));
  const canonicalDiagramExists = options?.filePresence
    ? Boolean(options.filePresence.canonicalDiagram) &&
      dec16CrossDiagramExists &&
      dec14AutoemparejamientoCrossDiagramExists &&
      priorDec14AutoemparejamientoCrossDiagramExists &&
      principalCrossDiagramExists &&
      morningDec13CrossDiagramExists &&
      exclusiveVerticalDiagramExists &&
      exclusiveHorizontalDiagramExists &&
      matrixBlocksDiagramExists &&
      crossFamilyHorizontalDiagramExists &&
      crossFamilyVerticalDiagramExists &&
      tesseractCross4AxisDiagramExists &&
      figure3LaminaDiagramExists &&
      prior20261207LaminaDiagramExists &&
      horizontalTestNoteImageExists &&
      horizontalCiNoteImageExists
    : nodeFileExists(
        `public/${core.canonical_edition.canonical_diagram_path.replace(/^\/+/, '')}`
      ) &&
      dec16CrossDiagramExists &&
      dec14AutoemparejamientoCrossDiagramExists &&
      priorDec14AutoemparejamientoCrossDiagramExists &&
      principalCrossDiagramExists &&
      morningDec13CrossDiagramExists &&
      exclusiveVerticalDiagramExists &&
      exclusiveHorizontalDiagramExists &&
      matrixBlocksDiagramExists &&
      crossFamilyHorizontalDiagramExists &&
      crossFamilyVerticalDiagramExists &&
      tesseractCross4AxisDiagramExists &&
      figure3LaminaDiagramExists &&
      prior20261207LaminaDiagramExists &&
      horizontalTestNoteImageExists &&
      horizontalCiNoteImageExists &&
      (!core.canonical_edition.prior_io_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_io_diagram_path.replace(/^\/+/, '')}`
        )) &&
      (!core.canonical_edition.prior_mixed_diagram_path ||
        nodeFileExists(
          `public/${core.canonical_edition.prior_mixed_diagram_path.replace(/^\/+/, '')}`
        )) &&
      nodeFileExists(
        `public/${core.canonical_edition.figure_3_diagram_path.replace(/^\/+/, '')}`
      ) &&
      (!diag.prior_figure_3_asset_path ||
        nodeFileExists(`public/${diag.prior_figure_3_asset_path.replace(/^\/+/, '')}`)) &&
      (!diag.prior_lrgf13_asset_path ||
        nodeFileExists(`public/${diag.prior_lrgf13_asset_path.replace(/^\/+/, '')}`));

  const coordsList = inv.tesseract_group.coordinates_z2_3 ?? [];
  const coordMap = new Map(coordsList.map((entry) => [entry.cell, entry.coordinates]));
  const coordKeys = new Set(coordsList.map((entry) => entry.coordinates.join(',')));
  const gActionFreeAndTransitive =
    coordsList.length === 8 &&
    coordKeys.size === 8 &&
    Boolean(inv.tesseract_group.action_rule) &&
    coordsList.every(
      (entry) =>
        entry.coordinates.length === 3 &&
        entry.coordinates.every((bit) => bit === 0 || bit === 1)
    ) &&
    coordKeys.has('0,0,0');

  const digestPayloadObj = {
    core,
    mirrorPairs,
    fixedPointHash: artifacts.fixedPoint.pass1Hash,
    fixedPointC1Hash: artifacts.fixedPoint.c1Pass1Hash,
    cleanAssetPath: tesseract.cleanForm.assetPath,
    twoLinesAssetPath: tesseract.twoLinesDiagram.assetPath,
    matrixBlocksAssetPath: tesseract.matrixBlocksDiagram.assetPath,
  };
  const digestPayload = JSON.stringify(digestPayloadObj);
  const corePass1Hash = sha256Hex(digestPayload);
  const corePass2Hash = sha256Hex(digestPayload);
  const c1CorePass1Hash = sha256C1Hex(digestPayloadObj, { excludeDigestFields: true }).hash;
  const c1CorePass2Hash = sha256C1Hex(digestPayloadObj, { excludeDigestFields: true }).hash;

  const evalData =
    options?.evalData ?? (options?.filePresence ? undefined : loadIndependentEvalData());

  const protocolT0T4 = runT0T4VerificationProtocol({
    spec: spec ?? {
      schema_version: core.schema_version,
      spec_version: core.combinatorial_inventory.spec_version,
      title: core.canonical_edition.title,
      source_date: core.canonical_edition.date,
      source_note: core.canonical_edition.edition_label,
      triad_index_range: { min: 1, max: 13 },
      positions: { indices: [0, 1, 2], adv_labels: [], ret_labels: [], perspectives: [], note: '' },
      perspectives: [],
      five_perspectives: [],
      perspective_labels: {},
      phases: {
        adv: { label: 'avance', direction: '→', arrow: '→' },
        ret: { label: 'retroceso', direction: '←', arrow: '←' },
      },
      triads: { index_base: 1, adv: [[]], ret: [[]], note: '' },
      vectors: [],
      creation_rules: [],
      expanded_categories: {},
      migrations: [],
      purpose: { id: '', label: '', definition: '', criterion: '', chain: [], perspective_roles: {}, note: '' },
    },
    artifacts,
    tesseract,
    core,
    c1CorePass1Hash,
    c1CorePass2Hash,
    annotations: evalData?.annotations,
    ruleReference: evalData?.ruleReference,
  });

  const gActionFreeAndTransitiveVerified =
    gActionFreeAndTransitive && protocolT0T4.t0.z2CubeFreeAndTransitive;
  const antipodalMatchesSigma =
    inv.tesseract_group.antipodal_pairs.length === 4 &&
    inv.tesseract_group.antipodal_pairs.every(([a, b]) => {
      const ca = coordMap.get(a);
      const cb = coordMap.get(b);
      return Boolean(
        ca &&
          cb &&
          (ca[0] ^ 1) === cb[0] &&
          ca[1] === cb[1] &&
          ca[2] === cb[2]
      );
    }) &&
    protocolT0T4.t0.z2CubeAntipodalMatchesSigma;

  const verifiableTraceabilityPresent = Boolean(
    core.definitions_and_modes.verifiable_traceability_corollary &&
      core.site_integration_11?.traceability_11_3?.manifest_file === 'MANIFEST.sha256'
  );
  const siteIntegrationComplete = Boolean(
    core.site_integration_11?.scope_rule &&
      core.site_integration_11?.creation_rules_11_2 &&
      core.site_integration_11?.closure_criterion_11_4 &&
      core.site_integration_11?.ideas_and_encounter_11_5 &&
      core.site_integration_11?.t12_priority_route_11_6 &&
      core.site_integration_11?.integration_table?.length === 7
  );
  const manifestFilePresent = options?.filePresence
    ? Boolean(options.filePresence.manifest)
    : nodeFileExists(core.site_integration_11.traceability_11_3.manifest_file);

  const erb = core.external_resonances_and_borders;
  const resonancesCount = erb?.six_external_resonances?.length ?? 0;
  const lexicalRulesCount = erb?.lexical_disambiguation_rules?.length ?? 0;
  const circuitTotalSteps = erb?.twenty_step_circuit?.total_steps ?? 0;
  const trajectoriesCount = erb?.twenty_step_circuit?.trajectories?.length ?? 0;
  const vonFoersterRowsCount = erb?.von_foerster_ver_comparison?.length ?? 0;
  const stratificationCount = erb?.stratification_levels?.length ?? 0;
  const mictlanExamplesCount =
    erb?.stratification_levels?.find((s) => Array.isArray(s.mictlan_exp_e_audit))
      ?.mictlan_exp_e_audit?.length ?? 0;
  const firewallPresent = Boolean(
    erb?.epistemic_firewall_rule?.non_contamination_principle &&
      erb?.epistemic_firewall_rule?.protected_primitives_and_axioms
  );
  const carrierStabilizerTrivial = Boolean(
    erb?.carrier_stabilizer_proof?.stabilizer?.includes('{e}') &&
      erb?.carrier_stabilizer_proof?.carrier_cells?.length === 8
  );
  const fixedPointHashMatchesEngine = Boolean(
    erb?.audit_digests?.fixed_point_pass1_hash &&
      erb.audit_digests.fixed_point_pass1_hash === artifacts.fixedPoint.pass1Hash
  );
  const fixedPointC1MatchesEngine = erb?.audit_digests?.fixed_point_c1_hash
    ? erb.audit_digests.fixed_point_c1_hash === artifacts.fixedPoint.c1Pass1Hash
    : artifacts.fixedPoint.c1Idempotent;
  const r11ToR16Count = erb?.ontological_dictamen?.audit_rectifications_r11_r16?.length ?? 0;
  const dictamenVerified = Boolean(
    erb?.ontological_dictamen?.canonical_format_c1?.rules?.length === 6 &&
      erb?.ontological_dictamen?.formal_adequacy_criteria?.length >= 3 &&
      erb?.ontological_dictamen?.audit_rectifications_r1_r10?.length === 10 &&
      r11ToR16Count === 6 &&
      erb?.ontological_dictamen?.verification_protocol_t0_t4?.tests?.length === 5 &&
      erb?.ontological_dictamen?.final_verdict
  );
  const academicDictamenVerified = Boolean(
    erb?.academic_dictamen?.final_directives?.length === 3 &&
      erb?.academic_dictamen?.methodological_note
  );
  const report = erb?.integral_audit_report;
  const pySuite = report?.python_audit_suite;
  const pyC1Live = pySuite
    ? sha256C1Hex(pySuite.results_summary.c1_sample_payload, {
        discreteIntegersOnly: true,
        excludeDigestFields: true,
      })
    : null;
  const pythonAuditSuiteC1MatchesLiveEngine = Boolean(
    pySuite &&
      pyC1Live &&
      pyC1Live.canonicalJson === pySuite.results_summary.c1_sample_serialized &&
      pyC1Live.hash === pySuite.results_summary.c1_sample_sha256 &&
      pySuite.results_summary.c1_idempotent === true
  );
  const pythonAuditSuiteVerified = Boolean(
    pySuite &&
      pySuite.version === 'v1.10.1' &&
      pySuite.audit_corrections.length === 5 &&
      pySuite.results_summary.nodes === 78 &&
      pySuite.results_summary.candidates === 390 &&
      pySuite.results_summary.mirror_of === 78 &&
      pySuite.results_summary.creates === 104 &&
      pySuite.results_summary.none === 208 &&
      pySuite.results_summary.mirror_pairs === 39 &&
      pySuite.results_summary.lateral_pairs === 26 &&
      pySuite.results_summary.center_pairs === 13 &&
      pySuite.results_summary.creates_theorem3_mediated === 104 &&
      pySuite.results_summary.theorem3_direct_polar_violations === 0 &&
      pySuite.results_summary.theorem3_unmediated === 0 &&
      pySuite.results_summary.invariance_evaluations === 3120 &&
      pySuite.results_summary.invariance_total === 3120 &&
      pySuite.results_summary.negative_control_detected === 389 &&
      pySuite.results_summary.negative_control_total === 390 &&
      pySuite.results_summary.klein_orbit_u.join(',') === '1,4,14,15' &&
      pySuite.results_summary.klein_orbit_i.join(',') === '2,3,13,16' &&
      pythonAuditSuiteC1MatchesLiveEngine
  );
  const integralAuditReportVerified = Boolean(
    report &&
      report.pages === 9 &&
      report.cutoff_date === '2026-12-07' &&
      report.constitution_chain.length === 6 &&
      report.operational_status_matrix.length === 3 &&
      report.operational_status_matrix.map((r) => r.status_code).join(',') === 'V,R,C' &&
      report.matrix_8x3x3_structural_laws.length === 5 &&
      report.errata_e1_to_e10.length >= 6 &&
      report.technical_reconciliations.length >= 6 &&
      pythonAuditSuiteVerified &&
      report.final_verdict
  );

  const clausuraReport = erb?.clausura_invariance_report;
  const clausuraInvarianceReportVerified = Boolean(
    clausuraReport &&
      clausuraReport.pages === 7 &&
      clausuraReport.cutoff_date === '2026-12-09' &&
      clausuraReport.scope_axioms.length === 4 &&
      clausuraReport.closure_triad.length === 3 &&
      clausuraReport.summary_verdict_table.length === 5 &&
      clausuraReport.figure_2_invariants_summary.length === 5 &&
      Boolean(clausuraReport.stratum_segregation_summary) &&
      Boolean(clausuraReport.final_verdict)
  );

  const horizReport = erb?.horizontal_validation_report;
  const horizontalValidationReportVerified = Boolean(
    horizReport &&
      horizReport.pages === 7 &&
      horizReport.cutoff_date === '2026-12-10' &&
      horizReport.protocol_phases.length === 6 &&
      horizReport.inventory_metrics_table.length === 10 &&
      horizReport.diagram_t4_subphases.length === 7 &&
      horizReport.regression_tests_t5.length === 7 &&
      Boolean(horizReport.central_axis_note) &&
      Boolean(horizReport.test_note_image_path) &&
      Boolean(horizReport.ci_workflow_image_path) &&
      Boolean(horizReport.final_dictamen)
  );

  const v110Report = erb?.v1_1_0_audit_report;
  const v110AuditReportVerified = Boolean(
    v110Report &&
      v110Report.pages === 7 &&
      v110Report.c1_sample_sha256 === pySuite?.results_summary.c1_sample_sha256 &&
      v110Report.protocol_checks.length === 5 &&
      v110Report.diagram_laws.length === 5 &&
      Boolean(v110Report.quirality_audit_note) &&
      Boolean(v110Report.suite_syntax_note) &&
      Boolean(v110Report.final_dictamen)
  );

  const v110ExclusiveReport = erb?.v1_1_0_exclusive_audit_report;
  const v110ExclusiveAuditReportVerified = Boolean(
    v110ExclusiveReport &&
      v110ExclusiveReport.pages === 7 &&
      v110ExclusiveReport.cutoff_date === '2026-12-12' &&
      v110ExclusiveReport.discrepancies_count === 0 &&
      v110ExclusiveReport.exit_code === 0 &&
      v110ExclusiveReport.rules_t4a.length === 4 &&
      v110ExclusiveReport.geometry_t4b.length === 2 &&
      v110ExclusiveReport.inverse_pairs_t4c.length === 8 &&
      v110ExclusiveReport.card_matrix.length === 16 &&
      Boolean(v110ExclusiveReport.final_dictamen)
  );

  const v110PrincipalReport = erb?.v1_1_0_principal_audit_report;
  const v110PrincipalAuditReportVerified = Boolean(
    v110PrincipalReport &&
      v110PrincipalReport.pages === 6 &&
      v110PrincipalReport.cutoff_date === '2026-12-13' &&
      v110PrincipalReport.discrepancies_count === 0 &&
      v110PrincipalReport.exit_code === 0 &&
      v110PrincipalReport.rules_t4a.length === 4 &&
      v110PrincipalReport.geometry_t4b.length === 2 &&
      v110PrincipalReport.inverse_pairs_t4c.length === 8 &&
      v110PrincipalReport.opposite_arm_pairs?.length === 8 &&
      v110PrincipalReport.antipodal_pairs.length === 8 &&
      v110PrincipalReport.disposition_pairs.length === 8 &&
      v110PrincipalReport.cards_summary.length === 16 &&
      Boolean(v110PrincipalReport.phase_law_note) &&
      Boolean(v110PrincipalReport.chirality_resolution_note) &&
      Boolean(v110PrincipalReport.klein_group_note) &&
      Boolean(v110PrincipalReport.final_dictamen)
  );

  const dec15Errata = erb?.dec15_dictamen_errata_note;
  const dec15ErrataNoteVerified = Boolean(
    dec15Errata &&
      dec15Errata.cutoff_date === '2026-12-15' &&
      dec15Errata.errata_bytes === 3217 &&
      dec15Errata.accompanying_dictamen_bytes === 169561 &&
      dec15Errata.active_suite_lines === 144 &&
      dec15Errata.active_suite_bytes === 7284 &&
      dec15Errata.errata_sha256 ===
        '7d4c868f0fc4d0465697ee3cb00c852555ae6a9325ee4d7bd32ad9b0c463abc1' &&
      dec15Errata.active_suite_sha256 ===
        'bf8639850bdc25a05fa97a6ac7d358031b5d5524295c5692f8fd4c083fe2d173' &&
      dec15Errata.active_image_sha256_uploaded ===
        'c1433db3f8a116b4806420c949c52a6f448f3b8081ee6ed2f30ef3caaa71b5d1' &&
      dec15Errata.klein_v4_orbits.length === 4 &&
      JSON.stringify(dec15Errata.klein_v4_orbits.map((o) => [...o].sort((a, b) => a - b))) ===
        '[[1,2,7,8],[3,4,5,6],[9,10,13,14],[11,12,15,16]]' &&
      dec15Errata.corrections.length === 6 &&
      dec15Errata.corrections.map((c) => c.id).join(',') === 'ERR-1,ERR-2,ERR-3,ERR-4,ERR-5,ERR-6' &&
      Boolean(
        dec15Errata.verdict_scope?.verified_V &&
          dec15Errata.verdict_scope?.reported_R &&
          dec15Errata.verdict_scope?.cancelled_C &&
          dec15Errata.verdict_scope?.uncomputed_or_open_in_canon
      )
  );

  const ontoDec16 = erb?.ontological_analysis_dec16;
  const dec16OntologicalAnalysisVerified = Boolean(
    ontoDec16 &&
      ontoDec16.cutoff_date === '2026-12-16' &&
      ontoDec16.bytes === 165887 &&
      ontoDec16.pages === 6 &&
      ontoDec16.sha256 ===
        '7f6c8d9a2ff1eb2bca0d5f39d7436ef4e6c7b9126d7f9ae2645e75e1880f3307' &&
      ontoDec16.fleiss_kappa === 0.6871 &&
      ontoDec16.pdf_path === core.canonical_edition.dec16_ontological_analysis_pdf_path &&
      ontoDec16.workspace_path === core.canonical_edition.dec16_ontological_analysis_workspace_path &&
      Boolean(
        ontoDec16.title &&
          ontoDec16.summary &&
          ontoDec16.core_axioms_and_closure &&
          ontoDec16.klein_v4_section_summary &&
          ontoDec16.invariance_claim_note &&
          ontoDec16.klein_v4_orbits_prose_note &&
          ontoDec16.closing_premise
      )
  );

  const resonancesAndBordersVerified = {
    resonancesCount,
    lexicalRulesCount,
    circuitTotalSteps,
    trajectoriesCount,
    vonFoersterRowsCount,
    stratificationCount,
    mictlanExamplesCount,
    firewallPresent,
    carrierStabilizerTrivial,
    fixedPointHashMatchesEngine,
    fixedPointC1MatchesEngine,
    dec25DualSideAExists,
    dec25DualSideBExists,
    dec25DualPythonSuiteExists,
    dec18PdfExists,
    dec18PythonSuiteExists,
    dec16PdfExists,
    dec16PythonSuiteExists,
    dec16OntologicalAnalysisPdfExists,
    dec15DictamenErrataExists,
    dec14AutoemparejamientoPdfExists,
    dec14AutoemparejamientoPythonSuiteExists,
    priorDec14AutoemparejamientoPdfExists,
    priorDec14AutoemparejamientoPythonSuiteExists,
    principalDec13PdfExists,
    morningDec13PrincipalPdfExists,
    priorDec13PrincipalPdfExists,
    updatedCanonicalPdfExists,
    priorDec10CanonicalPdfExists,
    technicalSpecPdfExists,
    positionPaperPdfExists,
    ontologicalDictamenPdfExists,
    academicDictamenPdfExists,
    technicalAuditReportPdfExists,
    clausuraAuditReportPdfExists,
    v1104AuditReportPdfExists,
    v110AuditReportPdfExists,
    v110ExclusiveAuditReportPdfExists,
    v110PrincipalAuditReportPdfExists,
    morningDec13AuditReportPdfExists,
    pythonAuditSuiteExists,
    horizontalPythonSuiteExists,
    v110PythonSuiteExists,
    v110ExclusivePythonSuiteExists,
    v110PrincipalPythonSuiteExists,
    morningDec13PythonSuiteExists,
    tableEditionPdfExists,
    priorTableEditionPdfExists,
    companionHtmlSiteExists,
    sourceDocumentsCount: erb?.source_documents?.length ?? 0,
    r11ToR16Count,
    dictamenVerified,
    academicDictamenVerified,
    integralAuditReportVerified,
    clausuraInvarianceReportVerified,
    horizontalValidationReportVerified,
    v110AuditReportVerified,
    v110ExclusiveAuditReportVerified,
    v110PrincipalAuditReportVerified,
    dec15ErrataNoteVerified,
    dec16OntologicalAnalysisVerified,
    pythonAuditSuiteVerified,
    pythonAuditSuiteC1MatchesLiveEngine,
    verified: Boolean(
      erb &&
        erb.source_documents?.length >= 60 &&
        firewallPresent &&
        circuitTotalSteps === 20 &&
        trajectoriesCount === 4 &&
        carrierStabilizerTrivial &&
        resonancesCount === 6 &&
        vonFoersterRowsCount === 3 &&
        lexicalRulesCount === 4 &&
        stratificationCount === 3 &&
        mictlanExamplesCount === 5 &&
        fixedPointHashMatchesEngine &&
        fixedPointC1MatchesEngine &&
        dec25DualSideAExists &&
        dec25DualSideBExists &&
        dec25DualPythonSuiteExists &&
        dec18PdfExists &&
        dec18PythonSuiteExists &&
        dec16PdfExists &&
        dec16PythonSuiteExists &&
        dec16OntologicalAnalysisPdfExists &&
        dec15DictamenErrataExists &&
        dec14AutoemparejamientoPdfExists &&
        dec14AutoemparejamientoPythonSuiteExists &&
        priorDec14AutoemparejamientoPdfExists &&
        priorDec14AutoemparejamientoPythonSuiteExists &&
        principalDec13PdfExists &&
        morningDec13PrincipalPdfExists &&
        priorDec13PrincipalPdfExists &&
        updatedCanonicalPdfExists &&
        priorDec10CanonicalPdfExists &&
        technicalSpecPdfExists &&
        positionPaperPdfExists &&
        ontologicalDictamenPdfExists &&
        academicDictamenPdfExists &&
        technicalAuditReportPdfExists &&
        clausuraAuditReportPdfExists &&
        v1104AuditReportPdfExists &&
        v110AuditReportPdfExists &&
        v110ExclusiveAuditReportPdfExists &&
        v110PrincipalAuditReportPdfExists &&
        morningDec13AuditReportPdfExists &&
        pythonAuditSuiteExists &&
        horizontalPythonSuiteExists &&
        v110PythonSuiteExists &&
        v110ExclusivePythonSuiteExists &&
        v110PrincipalPythonSuiteExists &&
        morningDec13PythonSuiteExists &&
        tableEditionPdfExists &&
        priorTableEditionPdfExists &&
        companionHtmlSiteExists &&
        dictamenVerified &&
        academicDictamenVerified &&
        integralAuditReportVerified &&
        clausuraInvarianceReportVerified &&
        horizontalValidationReportVerified &&
        v110AuditReportVerified &&
        v110ExclusiveAuditReportVerified &&
        v110PrincipalAuditReportVerified &&
        dec15ErrataNoteVerified &&
        dec16OntologicalAnalysisVerified &&
        pythonAuditSuiteVerified &&
        erb.audit_digests?.g_invariance_nominal === '390/390' &&
        erb.audit_digests?.g_invariance_negative_control === '389/390' &&
        erb.audit_digests?.fleiss_kappa === 0.6871
    ),
  };

  const t12Cancelled = core.theorems.find((t) => t.id === 'T12')?.status === 'cancelado';
  const researchProgramCancelledCount = core.research_program.filter(
    (p) => p.status === 'cancelada'
  ).length;
  const directivesList = erb?.academic_dictamen?.final_directives ?? [];
  const directivesCancelledCount = directivesList.filter((d) => d.status === 'cancelada').length;
  const allPendingLinesCancelled =
    t12Cancelled &&
    core.research_program.length === 7 &&
    researchProgramCancelledCount === 7 &&
    directivesList.length === 3 &&
    directivesCancelledCount === 3;

  const valid =
    corePass1Hash === corePass2Hash &&
    c1CorePass1Hash === c1CorePass2Hash &&
    protocolT0T4.allPassed &&
    canonicalPdfExists &&
    canonicalDiagramExists &&
    countsMatchLiveEngine &&
    centerSameLabelOppositePhase &&
    symmetricWithoutSelfLoops &&
    zeroInterTriadCrossings &&
    twoLinesDiagramVerified.verified &&
    matrixBlocksDiagramVerified.verified &&
    dual32V110Verified.verified &&
    autoemparejamiento16V110Verified.verified &&
    principalCross16V110Verified.verified &&
    exclusive16CardsV110Verified.verified &&
    chiralCrossFamilyV110Verified.verified &&
    assetPathMatches &&
    eachArrowOccursFourTimes &&
    eachArrowBalancedByDomain &&
    checkerboardDomainMatches &&
    loopReadingExact &&
    tesseract.verification.cleanFormVerified &&
    tracesTotalMatches &&
    distinctArrowsMatches &&
    isValidFourCycle &&
    directionGroupsDisjointAndComplete &&
    chiasmusExact &&
    gActionFreeAndTransitiveVerified &&
    antipodalMatchesSigma &&
    verifiableTraceabilityPresent &&
    siteIntegrationComplete &&
    manifestFilePresent &&
    resonancesAndBordersVerified.verified &&
    allPendingLinesCancelled &&
    core.axioms.length === 8 &&
    core.canonical_propositions.length === 8 &&
    core.definitions_and_modes.definitions.length === 4 &&
    core.theorems.length === 12 &&
    core.ideas.length === 8 &&
    core.research_program.length === 7;

  return {
    valid,
    corePass1Hash,
    corePass2Hash,
    coreHashIdempotent: corePass1Hash === corePass2Hash,
    c1CorePass1Hash,
    c1CorePass2Hash,
    c1CoreHashIdempotent: c1CorePass1Hash === c1CorePass2Hash,
    fixedPointC1Hash: artifacts.fixedPoint.c1Pass1Hash,
    canonicalPdfExists,
    canonicalDiagramExists,
    countsMatchLiveEngine,
    mirrorPairsVerified: {
      totalPairs: mirrorPairs.length,
      lateralPairs: lateralPairs.length,
      centerPairs: centerPairs.length,
      centerSameLabelOppositePhase,
      symmetricWithoutSelfLoops,
      zeroInterTriadCrossings,
      actsForVerD12: mirrorPairs.length * 2,
    },
    twoLinesDiagramVerified,
    matrixBlocksDiagramVerified,
    dual32V110Verified,
    autoemparejamiento16V110Verified,
    principalCross16V110Verified,
    exclusive16CardsV110Verified,
    chiralCrossFamilyV110Verified,
    diagram2x4Verified: {
      assetPathMatches,
      cellCount: diag.top_row_transitions.length + diag.bottom_row_transitions.length,
      transitionCount: (diag.top_row_transitions.length + diag.bottom_row_transitions.length) * 2,
      eachArrowOccursFourTimes,
      eachArrowBalancedByDomain,
      checkerboardDomainMatches,
      loopReadingExact,
      cleanFormVerified: tesseract.verification.cleanFormVerified,
    },
    superposition77Verified: {
      tracesTotalMatches,
      distinctArrowsMatches,
      fourCycleClosedWithoutFixedTerm: isValidFourCycle,
      directionGroupsDisjointAndComplete,
      chiasmusExact,
    },
    section11Verified: {
      gActionFreeAndTransitive: gActionFreeAndTransitiveVerified,
      antipodalMatchesSumMod2: antipodalMatchesSigma,
      verifiableTraceabilityPresent,
      siteIntegrationComplete,
      manifestFilePresent,
    },
    resonancesAndBordersVerified,
    protocolT0T4,
    axiomCount: core.axioms.length,
    propositionCount: core.canonical_propositions.length,
    definitionCount: core.definitions_and_modes.definitions.length,
    theoremCount: core.theorems.length,
    ideaCount: core.ideas.length,
    researchProblemCount: core.research_program.length,
    pendingResearchLinesCancelled: {
      t12Cancelled,
      researchProgramCancelledCount,
      directivesCancelledCount,
      allCancelled: allPendingLinesCancelled,
    },
  };
}

export function buildTcaauCoreSnapshot(
  core: TcaauCoreDocument = loadTcaauCore(),
  options?: TcaauCoreVerifyOptions
) {
  const verification = verifyTcaauCore(core, options);
  const mirrorPairs = extractUnorderedMirrorPairs(options?.artifacts);
  return {
    core,
    mirrorPairs,
    verification,
  };
}
