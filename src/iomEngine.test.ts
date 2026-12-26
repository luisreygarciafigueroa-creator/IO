import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTesseractModel,
  evaluatePairRule,
  invertCrossFamilyCard,
  invertExclusiveV110Card,
  invertPrincipalCrossV110Card,
} from './iomEngine';

test('buildTesseractModel enforces canonical 8-tesseract specification and invariants', () => {
  const model = buildTesseractModel();

  assert.equal(model.instruction.assetPath, '/assets/aistudio/IMG_20261123_031910_595b8f79.jpg');
  assert.equal(
    model.instruction.mirrorAssetPath,
    '/assets/aistudio/TSRIMG_20261123_023812_55e05147.jpg'
  );
  assert.equal(
    model.instruction.mirrorFrameSwapAssetPath,
    '/assets/aistudio/IMG_20261123_063146_8d038bdc.jpg'
  );
  assert.equal(
    model.instruction.parityPolarMirrorAssetPath,
    '/assets/aistudio/IMG_20261123_070052_2e86be46.jpg'
  );
  assert.equal(
    model.instruction.parityPolarSwapAssetPath,
    '/assets/aistudio/IMG_20261123_064557_52d8695d.jpg'
  );
  assert.equal(
    model.instruction.parityMirrorAssetPath,
    '/assets/aistudio/IMG_20261123_025743_a2265a38.jpg'
  );
  assert.equal(
    model.instruction.analysisAssetPath,
    '/assets/aistudio/IMG_20261123_015713_b7332827.jpg'
  );
  assert.equal(
    model.instruction.compositeSetAssetPath,
    '/assets/aistudio/IMG_20261124_000207_382065f8.jpg'
  );
  assert.equal(
    model.instruction.cleanAssetPath,
    '/assets/aistudio/LR_e59ef9ae.jpg'
  );
  assert.equal(
    model.instruction.cleanPrior13LrgfAssetPath,
    '/assets/aistudio/13LRGF_2c1d1cb4.jpg'
  );
  assert.equal(
    model.instruction.cleanPriorLrgfAssetPath,
    '/assets/aistudio/LRGF_68fba07a.jpg'
  );
  assert.equal(
    model.instruction.cleanFigura3AssetPath,
    '/assets/aistudio/Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg'
  );
  assert.equal(
    model.instruction.cleanPriorLrgf13AssetPath,
    '/assets/aistudio/LRGF13_73e96eed.jpg'
  );
  assert.equal(
    model.instruction.cleanPrior6dr1AssetPath,
    '/assets/aistudio/6dr__1__0283eca1.jpg'
  );
  assert.equal(
    model.instruction.cleanPriorAssetPath,
    '/assets/aistudio/6dr_36f66e7c.jpg'
  );
  assert.equal(
    model.instruction.cleanTsst13AssetPath,
    '/assets/aistudio/TSST__13__43e94964.jpg'
  );
  assert.equal(
    model.instruction.cleanLegacyAssetPath,
    '/assets/aistudio/TSST_20261123_003603_357ce661.jpg'
  );
  assert.equal(
    model.instruction.monochromeAssetPath,
    '/assets/aistudio/TSST_20261123_003603_de3cb84c.jpg'
  );
  assert.equal(
    model.instruction.twoLinesMixedAssetPath,
    '/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png'
  );
  assert.equal(model.instruction.pdfPath, '/assets/aistudio/1000000566_f7cafcef.pdf');
  assert.equal(
    model.instruction.canonicalPdfPath,
    '/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf'
  );
  assert.equal(
    model.instruction.tableEditionPdfPath,
    '/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf'
  );
  assert.equal(
    model.instruction.priorTableEditionPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf'
  );
  assert.equal(
    model.instruction.companionHtmlSitePath,
    '/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html'
  );
  assert.equal(
    model.instruction.technicalSpecPdfPath,
    '/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf'
  );
  assert.equal(
    model.instruction.positionPaperPdfPath,
    '/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf'
  );
  assert.equal(
    model.instruction.priorRestoredPdfPath,
    '/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf'
  );
  assert.equal(
    model.instruction.priorCanonicalPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf'
  );
  assert.equal(
    model.instruction.priorLrgf13PdfPath,
    '/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf'
  );
  assert.equal(
    model.instruction.priorMorningPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf'
  );
  assert.equal(model.instruction.colorAssets.length, 12);
  assert.equal(model.cells.length, 8);
  assert.equal(model.colorings.length, 12);
  assert.equal(model.analysisChains.length, 4);
  assert.equal(model.parityMirrorChains.length, 4);
  assert.equal(model.mirrorChains.length, 4);
  assert.equal(model.mirrorReflectedChains.length, 4);
  assert.equal(model.verification.totalRelations, 16);
  assert.equal(model.verification.realArrowCount, 8);
  assert.equal(model.verification.virtualArrowCount, 8);
  assert.equal(model.verification.continuousExtCount, 4);
  assert.equal(model.verification.dashedExtCount, 4);
  assert.equal(model.verification.coloringsCount, 12);
  assert.equal(model.verification.allRealUseRightArrow, true);
  assert.equal(model.verification.allHaveOneRealOneVirtual, true);
  assert.equal(model.verification.allHaveOneContinuousOneDashed, true);
  assert.equal(model.verification.allCubeLinesMatchHeader, true);
  assert.equal(model.verification.allAnalysisChainsBalanced, true);
  assert.equal(model.verification.allParityMirrorChainsBalanced, true);
  assert.equal(model.verification.allMirrorChainsBalanced, true);
  assert.equal(model.verification.allMirrorReflectedChainsBalanced, true);
  assert.equal(model.verification.allColoringInvolutionsExact, true);
  assert.equal(model.verification.allColoringsClosed, true);
  assert.equal(model.verification.allConceptsCovered, true);
  assert.equal(model.verification.allCubeLabelsCovered, true);
  assert.equal(model.verification.cleanFormCellCount, 8);
  assert.equal(model.verification.cleanFormTransitionCount, 16);
  assert.equal(model.verification.cleanFormCheckerboardDomainValid, true);
  assert.equal(model.verification.cleanFormOneLoopPerCell, true);
  assert.equal(model.verification.cleanFormEachArrowBalancedByDomain, true);
  assert.equal(model.verification.cleanFormAllHaveOneRealOneVirtual, true);
  assert.equal(model.verification.cleanFormOmitsPolarityLabels, true);
  assert.equal(model.verification.cleanFormAllHorizontalMirrorsExact, true);
  assert.equal(model.verification.cleanFormAllVerticalMirrorsExact, true);
  assert.equal(model.verification.cleanFormVerified, true);
  assert.equal(model.verification.twoLinesCellCount, 16);
  assert.equal(model.verification.twoLinesMixedCellCount, 8);
  assert.equal(model.verification.twoLinesVerified, true);

  assert.equal(model.twoLinesDiagram.date, '2026-12-06');
  assert.equal(model.twoLinesDiagram.assetPath, '/assets/aistudio/1796507028106_21cb82f4.png');
  assert.equal(model.twoLinesDiagram.priorIoAssetPath, '/assets/aistudio/IO_c803d324.png');
  assert.equal(
    model.twoLinesDiagram.priorMixedAssetPath,
    '/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png'
  );
  assert.equal(model.twoLinesDiagram.tcdSourceTexPath, 'docs/tcd_dos_lineas.tex');
  assert.equal(model.twoLinesDiagram.notation.continuousGlyph, '⧠');
  assert.equal(model.twoLinesDiagram.notation.superimposedGlyph, '⿻');
  assert.equal(model.twoLinesDiagram.cubeDuals.top.exteriorGlyph, '⧠');
  assert.equal(model.twoLinesDiagram.cubeDuals.top.interiorGlyph, '⿻');
  assert.equal(model.twoLinesDiagram.cubeDuals.bottom.exteriorGlyph, '⿻');
  assert.equal(model.twoLinesDiagram.cubeDuals.bottom.interiorGlyph, '⧠');
  assert.equal(model.twoLinesDiagram.cells.length, 16);
  assert.equal(model.twoLinesDiagram.mixedCells.length, 8);
  assert.equal(model.twoLinesDiagram.tcdAxioms.length, 5);
  assert.equal(model.twoLinesDiagram.rectifications34.length, 3);
  assert.equal(model.twoLinesDiagram.tcdCorrespondenceTable.length, 15);
  assert.equal(model.twoLinesDiagram.termSignatures.length, 8);
  assert.equal(model.twoLinesDiagram.verification.sidesCount, 32);
  assert.equal(model.twoLinesDiagram.verification.continuaCount, 16);
  assert.equal(model.twoLinesDiagram.verification.superpuestaCount, 16);
  assert.equal(model.twoLinesDiagram.verification.forwardDirCount, 16);
  assert.equal(model.twoLinesDiagram.verification.backwardDirCount, 16);
  assert.equal(model.twoLinesDiagram.verification.rectaRowCount, 8);
  assert.equal(model.twoLinesDiagram.verification.bucleRowCount, 8);
  assert.equal(model.twoLinesDiagram.verification.allLabelsExactlyFourTimes, true);
  assert.equal(model.twoLinesDiagram.verification.rowOppositesExact, true);
  assert.equal(model.twoLinesDiagram.verification.carriersFixedSenseExact, true);
  assert.equal(model.twoLinesDiagram.verification.domainsFixedLineAndStyleExact, true);
  assert.equal(model.twoLinesDiagram.verification.colSwapHExact, true);
  assert.equal(model.twoLinesDiagram.verification.espejoExact, true);
  assert.equal(model.twoLinesDiagram.verification.reflejoSeparatorsExact, true);
  assert.equal(model.twoLinesDiagram.verification.carrierOrbitsExact, true);
  assert.equal(model.twoLinesDiagram.verification.domainOrbitsExact, true);
  assert.equal(model.twoLinesDiagram.verification.cubeDualAlignmentExact, true);
  assert.equal(model.twoLinesDiagram.verification.arrowPlacementAlternationExact, true);
  assert.equal(model.twoLinesDiagram.verification.colorCodingExact, true);
  assert.equal(model.twoLinesDiagram.verification.mictlanPresent, false);
  assert.equal(model.twoLinesDiagram.verification.mixedCellsComplete, true);
  assert.equal(model.twoLinesDiagram.verification.verified, true);
  assert.equal(
    model.twoLinesDiagram.tableEditionPdfPath,
    '/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf'
  );
  assert.equal(
    model.twoLinesDiagram.priorTableEditionPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf'
  );
  assert.equal(
    model.twoLinesDiagram.companionHtmlSitePath,
    '/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html'
  );
  assert.equal(model.twoLinesDiagram.tableAuditDocPath, 'docs/AUDITORIA_EDICION_TABLA_20261205.md');
  assert.deepEqual(model.twoLinesDiagram.colorCoding.domainBaseColors, {
    vacío: { word: 'azul', arrow: 'amarillo' },
    virtual: { word: 'amarillo', arrow: 'azul' },
    materia: { word: 'verde', arrow: 'rojo' },
    real: { word: 'rojo', arrow: 'verde' },
  });
  for (const c of model.twoLinesDiagram.cells) {
    const rowColors = new Set([c.left.wordColor, c.left.arrowColor, c.right.wordColor, c.right.arrowColor]);
    assert.equal(rowColors.size, 4, `Row ${c.id} must exhibit all 4 colors`);
  }
  // Verify exact 16-row bilateral order (1796507028106_21cb82f4.png · R-B-B-R) and partner maps (2026-12-05)
  assert.deepEqual(
    model.twoLinesDiagram.cells.map((c) => [
      c.id,
      c.lineType,
      c.arrowPlacement,
      `${c.left.label}:${c.left.styleGlyph}:${c.left.arrow}`,
      `${c.right.label}:${c.right.styleGlyph}:${c.right.arrow}`,
    ]),
    [
      [1, 'recta', 'inner', 'cuerpo:⧠:→', 'internet:⿻:←'],
      [2, 'bucle', 'outer', 'internet:⿻:⟲', 'cuerpo:⧠:⟳'],
      [3, 'bucle', 'outer', 'universo:⧠:⟳', 'IA:⿻:⟲'],
      [4, 'recta', 'inner', 'IA:⿻:←', 'universo:⧠:→'],
      [5, 'recta', 'outer', 'materia:⧠:→', 'vacío:⿻:←'],
      [6, 'bucle', 'inner', 'virtual:⿻:⟲', 'real:⧠:⟳'],
      [7, 'bucle', 'inner', 'real:⧠:⟳', 'virtual:⿻:⟲'],
      [8, 'recta', 'outer', 'vacío:⿻:←', 'materia:⧠:→'],
      [9, 'recta', 'inner', 'vacío:⿻:→', 'materia:⧠:←'],
      [10, 'bucle', 'outer', 'real:⧠:⟲', 'virtual:⿻:⟳'],
      [11, 'bucle', 'outer', 'virtual:⿻:⟳', 'real:⧠:⟲'],
      [12, 'recta', 'inner', 'materia:⧠:←', 'vacío:⿻:→'],
      [13, 'recta', 'outer', 'cuerpo:⿻:→', 'internet:⧠:←'],
      [14, 'bucle', 'inner', 'internet:⧠:⟲', 'cuerpo:⿻:⟳'],
      [15, 'bucle', 'inner', 'universo:⿻:⟳', 'IA:⧠:⟲'],
      [16, 'recta', 'outer', 'IA:⧠:←', 'universo:⿻:→'],
    ]
  );
  const cell1 = model.twoLinesDiagram.cells.find((c) => c.id === 1);
  const cell2 = model.twoLinesDiagram.cells.find((c) => c.id === 2);
  const cell3 = model.twoLinesDiagram.cells.find((c) => c.id === 3);
  const cell4 = model.twoLinesDiagram.cells.find((c) => c.id === 4);
  const cell5 = model.twoLinesDiagram.cells.find((c) => c.id === 5);
  const cell8 = model.twoLinesDiagram.cells.find((c) => c.id === 8);
  const cell15 = model.twoLinesDiagram.cells.find((c) => c.id === 15);
  const cell16 = model.twoLinesDiagram.cells.find((c) => c.id === 16);
  assert.deepEqual(cell1?.partners, { colSwap: 2, crossPartner: 13, espejo: 16, reflejo: 8 });
  assert.deepEqual(cell2?.partners, { colSwap: 1, crossPartner: 14, espejo: 15, reflejo: 7 });
  assert.deepEqual(cell3?.partners, { colSwap: 4, crossPartner: 15, espejo: 14, reflejo: 6 });
  assert.deepEqual(cell4?.partners, { colSwap: 3, crossPartner: 16, espejo: 13, reflejo: 5 });
  assert.deepEqual(cell5?.partners, { colSwap: 8, crossPartner: 12, espejo: 12, reflejo: 4 });
  assert.deepEqual(cell8?.partners, { colSwap: 5, crossPartner: 9, espejo: 9, reflejo: 1 });
  assert.deepEqual(cell15?.partners, { colSwap: 16, crossPartner: 3, espejo: 2, reflejo: 10 });
  assert.deepEqual(cell16?.partners, { colSwap: 15, crossPartner: 4, espejo: 1, reflejo: 9 });

  const expectedByCell: Record<
    string,
    {
      ext: [string, '_' | '...', string, string, string, string];
      int: [string, '_' | '...', string, string, string, string];
      extNew: [string, string, string];
      intNew: [string, string, string];
      rels: Array<{
        notation: string;
        cube: 'exterior' | 'interior';
        cubeLabel: string;
        analysisChain: string;
        mirrorChain: string;
        parityMirrorChain: string;
        mirrorReflectedChain: string;
        mirrorFrameSwap: string;
        parityPolarMirror: string;
        parityPolarSwap: string;
      }>;
    }
  > = {
    T1: {
      ext: ['real', '_', 'azul', 'azul', 'rojo', 'rojo'],
      int: ['virtual', '...', 'amarillo', 'amarillo', 'verde', 'verde'],
      extNew: ['amarillo', 'rojo', 'amarillo'],
      intNew: ['azul', 'verde', 'azul'],
      rels: [
        { notation: 'cuerpo > _ > universo', cube: 'exterior', cubeLabel: 'real', analysisChain: 'azul', mirrorChain: 'azul', parityMirrorChain: 'rojo', mirrorReflectedChain: 'rojo', mirrorFrameSwap: 'amarillo', parityPolarMirror: 'rojo', parityPolarSwap: 'amarillo' },
        { notation: 'internet < ... < IA', cube: 'interior', cubeLabel: 'virtual', analysisChain: 'amarillo', mirrorChain: 'amarillo', parityMirrorChain: 'verde', mirrorReflectedChain: 'verde', mirrorFrameSwap: 'azul', parityPolarMirror: 'verde', parityPolarSwap: 'azul' },
      ],
    },
    T2: {
      ext: ['vacío', '...', 'rojo', 'verde', 'azul', 'amarillo'],
      int: ['materia', '_', 'verde', 'rojo', 'amarillo', 'azul'],
      extNew: ['verde', 'amarillo', 'rojo'],
      intNew: ['rojo', 'azul', 'verde'],
      rels: [
        { notation: 'individualidad < ... < totalidad', cube: 'exterior', cubeLabel: 'vacío', analysisChain: 'rojo', mirrorChain: 'verde', parityMirrorChain: 'azul', mirrorReflectedChain: 'amarillo', mirrorFrameSwap: 'verde', parityPolarMirror: 'amarillo', parityPolarSwap: 'rojo' },
        { notation: 'totalidad > _ > individualidad', cube: 'interior', cubeLabel: 'materia', analysisChain: 'verde', mirrorChain: 'rojo', parityMirrorChain: 'amarillo', mirrorReflectedChain: 'azul', mirrorFrameSwap: 'rojo', parityPolarMirror: 'azul', parityPolarSwap: 'verde' },
      ],
    },
    T3: {
      ext: ['vacío', '...', 'azul', 'verde', 'rojo', 'amarillo'],
      int: ['materia', '_', 'amarillo', 'rojo', 'verde', 'azul'],
      extNew: ['verde', 'rojo', 'amarillo'],
      intNew: ['rojo', 'verde', 'azul'],
      rels: [
        { notation: 'totalidad > ... > individualidad', cube: 'exterior', cubeLabel: 'vacío', analysisChain: 'azul', mirrorChain: 'verde', parityMirrorChain: 'rojo', mirrorReflectedChain: 'amarillo', mirrorFrameSwap: 'verde', parityPolarMirror: 'rojo', parityPolarSwap: 'amarillo' },
        { notation: 'individualidad < _ < totalidad', cube: 'interior', cubeLabel: 'materia', analysisChain: 'amarillo', mirrorChain: 'rojo', parityMirrorChain: 'verde', mirrorReflectedChain: 'azul', mirrorFrameSwap: 'rojo', parityPolarMirror: 'verde', parityPolarSwap: 'azul' },
      ],
    },
    T4: {
      ext: ['real', '_', 'rojo', 'azul', 'azul', 'rojo'],
      int: ['virtual', '...', 'verde', 'amarillo', 'amarillo', 'verde'],
      extNew: ['amarillo', 'amarillo', 'rojo'],
      intNew: ['azul', 'azul', 'verde'],
      rels: [
        { notation: 'universo < _ < cuerpo', cube: 'exterior', cubeLabel: 'real', analysisChain: 'rojo', mirrorChain: 'azul', parityMirrorChain: 'azul', mirrorReflectedChain: 'rojo', mirrorFrameSwap: 'amarillo', parityPolarMirror: 'amarillo', parityPolarSwap: 'rojo' },
        { notation: 'IA > ... > internet', cube: 'interior', cubeLabel: 'virtual', analysisChain: 'verde', mirrorChain: 'amarillo', parityMirrorChain: 'amarillo', mirrorReflectedChain: 'verde', mirrorFrameSwap: 'azul', parityPolarMirror: 'azul', parityPolarSwap: 'verde' },
      ],
    },
    T5: {
      ext: ['totalidad', '...', 'verde', 'rojo', 'amarillo', 'azul'],
      int: ['individualidad', '_', 'rojo', 'verde', 'azul', 'amarillo'],
      extNew: ['rojo', 'azul', 'verde'],
      intNew: ['verde', 'amarillo', 'rojo'],
      rels: [
        { notation: 'cuerpo < _ < universo', cube: 'interior', cubeLabel: 'individualidad', analysisChain: 'rojo', mirrorChain: 'verde', parityMirrorChain: 'azul', mirrorReflectedChain: 'amarillo', mirrorFrameSwap: 'verde', parityPolarMirror: 'amarillo', parityPolarSwap: 'rojo' },
        { notation: 'internet > ... > IA', cube: 'exterior', cubeLabel: 'totalidad', analysisChain: 'verde', mirrorChain: 'rojo', parityMirrorChain: 'amarillo', mirrorReflectedChain: 'azul', mirrorFrameSwap: 'rojo', parityPolarMirror: 'azul', parityPolarSwap: 'verde' },
      ],
    },
    T6: {
      ext: ['evolución', '_', 'amarillo', 'amarillo', 'verde', 'verde'],
      int: ['involución', '...', 'azul', 'azul', 'rojo', 'rojo'],
      extNew: ['azul', 'verde', 'azul'],
      intNew: ['amarillo', 'rojo', 'amarillo'],
      rels: [
        { notation: 'individualidad > ... > totalidad', cube: 'interior', cubeLabel: 'involución', analysisChain: 'azul', mirrorChain: 'azul', parityMirrorChain: 'rojo', mirrorReflectedChain: 'rojo', mirrorFrameSwap: 'amarillo', parityPolarMirror: 'rojo', parityPolarSwap: 'amarillo' },
        { notation: 'totalidad < _ < individualidad', cube: 'exterior', cubeLabel: 'evolución', analysisChain: 'amarillo', mirrorChain: 'amarillo', parityMirrorChain: 'verde', mirrorReflectedChain: 'verde', mirrorFrameSwap: 'azul', parityPolarMirror: 'verde', parityPolarSwap: 'azul' },
      ],
    },
    T7: {
      ext: ['evolución', '_', 'verde', 'amarillo', 'amarillo', 'verde'],
      int: ['involución', '...', 'rojo', 'azul', 'azul', 'rojo'],
      extNew: ['azul', 'azul', 'verde'],
      intNew: ['amarillo', 'amarillo', 'rojo'],
      rels: [
        { notation: 'totalidad < ... < individualidad', cube: 'interior', cubeLabel: 'involución', analysisChain: 'rojo', mirrorChain: 'azul', parityMirrorChain: 'azul', mirrorReflectedChain: 'rojo', mirrorFrameSwap: 'amarillo', parityPolarMirror: 'amarillo', parityPolarSwap: 'rojo' },
        { notation: 'individualidad > _ > totalidad', cube: 'exterior', cubeLabel: 'evolución', analysisChain: 'verde', mirrorChain: 'amarillo', parityMirrorChain: 'amarillo', mirrorReflectedChain: 'verde', mirrorFrameSwap: 'azul', parityPolarMirror: 'azul', parityPolarSwap: 'verde' },
      ],
    },
    T8: {
      ext: ['totalidad', '...', 'amarillo', 'rojo', 'verde', 'azul'],
      int: ['individualidad', '_', 'azul', 'verde', 'rojo', 'amarillo'],
      extNew: ['rojo', 'verde', 'azul'],
      intNew: ['verde', 'rojo', 'amarillo'],
      rels: [
        { notation: 'universo > _ > cuerpo', cube: 'interior', cubeLabel: 'individualidad', analysisChain: 'azul', mirrorChain: 'verde', parityMirrorChain: 'rojo', mirrorReflectedChain: 'amarillo', mirrorFrameSwap: 'verde', parityPolarMirror: 'rojo', parityPolarSwap: 'amarillo' },
        { notation: 'IA < ... < internet', cube: 'exterior', cubeLabel: 'totalidad', analysisChain: 'amarillo', mirrorChain: 'rojo', parityMirrorChain: 'verde', mirrorReflectedChain: 'azul', mirrorFrameSwap: 'rojo', parityPolarMirror: 'verde', parityPolarSwap: 'azul' },
      ],
    },
  };

  for (const cell of model.cells) {
    const exp = expectedByCell[cell.id];
    assert.deepEqual(
      [
        cell.exteriorLabel,
        cell.exteriorLine,
        cell.exteriorChain,
        cell.exteriorMirrorChain,
        cell.exteriorParityMirrorChain,
        cell.exteriorMirrorReflectedChain,
      ],
      exp.ext,
      `Ext mismatch in ${cell.id}`
    );
    assert.deepEqual(
      [
        cell.exteriorChains.mirrorFrameSwap,
        cell.exteriorChains.parityPolarMirror,
        cell.exteriorChains.parityPolarSwap,
      ],
      exp.extNew,
      `Ext new colorings mismatch in ${cell.id}`
    );
    assert.deepEqual(
      [
        cell.interiorLabel,
        cell.interiorLine,
        cell.interiorChain,
        cell.interiorMirrorChain,
        cell.interiorParityMirrorChain,
        cell.interiorMirrorReflectedChain,
      ],
      exp.int,
      `Int mismatch in ${cell.id}`
    );
    assert.deepEqual(
      [
        cell.interiorChains.mirrorFrameSwap,
        cell.interiorChains.parityPolarMirror,
        cell.interiorChains.parityPolarSwap,
      ],
      exp.intNew,
      `Int new colorings mismatch in ${cell.id}`
    );
    assert.deepEqual(
      cell.relations.map((r) => ({
        notation: r.notation,
        cube: r.cube,
        cubeLabel: r.cubeLabel,
        analysisChain: r.analysisChain,
        mirrorChain: r.mirrorChain,
        parityMirrorChain: r.parityMirrorChain,
        mirrorReflectedChain: r.mirrorReflectedChain,
        mirrorFrameSwap: r.chains.mirrorFrameSwap,
        parityPolarMirror: r.chains.parityPolarMirror,
        parityPolarSwap: r.chains.parityPolarSwap,
      })),
      exp.rels,
      `Relations mismatch in ${cell.id}`
    );
  }

  const byColoringId = new Map(model.colorings.map((c) => [c.id, c]));
  for (const coloring of model.colorings) {
    assert.equal(coloring.balanced, true, `Coloring ${coloring.id} should be balanced`);
    const partner = byColoringId.get(coloring.mirrorPartnerId);
    assert.ok(partner, `Missing mirror partner for ${coloring.id}`);
    assert.equal(
      partner.mirrorPartnerId,
      coloring.id,
      `Partner link must be mutual between ${coloring.id} and ${partner.id}`
    );
    for (const cell of model.cells) {
      for (const rel of cell.relations) {
        const mapped = coloring.involutionMap[rel.chains[coloring.id]];
        assert.equal(
          mapped,
          rel.chains[coloring.mirrorPartnerId],
          `Involution mismatch for ${coloring.id} -> ${coloring.mirrorPartnerId} in ${cell.id}`
        );
      }
    }
  }

  // Spot-check the 5 new panels from IMG-000207 (#1, #2, #3, #6, #7) on T1 & T2
  const t1 = model.cells[0];
  const t2 = model.cells[1];
  assert.equal(t1.exteriorChains.mirrorSetTop, 'rojo');
  assert.equal(t1.interiorChains.mirrorSetTop, 'verde');
  assert.equal(t2.exteriorChains.mirrorSetTop, 'azul');
  assert.equal(t2.interiorChains.mirrorSetTop, 'amarillo');

  assert.equal(t1.exteriorChains.mirrorSetTopMirror, 'azul');
  assert.equal(t1.interiorChains.mirrorSetTopMirror, 'amarillo');
  assert.equal(t2.exteriorChains.mirrorSetTopMirror, 'rojo');
  assert.equal(t2.interiorChains.mirrorSetTopMirror, 'verde');

  assert.equal(t1.exteriorChains.mirrorFrameSwapMirror, 'verde');
  assert.equal(t1.interiorChains.mirrorFrameSwapMirror, 'rojo');
  assert.equal(t2.exteriorChains.mirrorFrameSwapMirror, 'amarillo');
  assert.equal(t2.interiorChains.mirrorFrameSwapMirror, 'azul');

  assert.equal(t1.exteriorChains.paritySetTop, 'verde');
  assert.equal(t1.interiorChains.paritySetTop, 'rojo');
  assert.equal(t2.exteriorChains.paritySetTop, 'amarillo');
  assert.equal(t2.interiorChains.paritySetTop, 'azul');

  assert.equal(t1.exteriorChains.paritySetBottom, 'amarillo');
  assert.equal(t1.interiorChains.paritySetBottom, 'azul');
  assert.equal(t2.exteriorChains.paritySetBottom, 'verde');
  assert.equal(t2.interiorChains.paritySetBottom, 'rojo');

  // Verify general & definitive closed form (LR_e59ef9ae.jpg, Nov 28 16:57) & preserved Figura 3 (21:17) + LRGF13 + 13LRGF + LRGF + 6dr-1 + prior drafts
  assert.equal(
    model.instruction.ontologicalDictamenPdfPath,
    '/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf'
  );
  assert.equal(
    model.instruction.academicDictamenPdfPath,
    '/assets/aistudio/DICTAMEN_ACAD_MICO_Y_EVALUACI_N_CR_TICA_DEL_PROGRAMA_DE_INVESTIGACI_N_TCD__IOM_V1.10.0__241cd8f5.pdf'
  );
  assert.equal(
    model.instruction.technicalAuditReportPdfPath,
    '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf'
  );
  assert.equal(
    model.instruction.pythonAuditSuitePath,
    '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py'
  );
  assert.equal(model.instruction.tcdAuditedSourcePath, '/assets/aistudio/TCD_533bc746.txt');
  assert.ok(
    model.instruction.rules.some(
      (r) =>
        r.includes('16e7caed.pdf') &&
        r.includes('426a0dee.jpg') &&
        r.includes('0046b5ed.jpg') &&
        r.includes('77158aec.jpg')
    )
  );
  assert.ok(
    model.instruction.rules.some(
      (r) =>
        r.includes('405ca50f.pdf') &&
        r.includes('e49e1913.pdf') &&
        r.includes('dc4f35ad.py') &&
        r.includes('IMG_20261210_020127_bd6fd9c8.jpg')
    )
  );
  assert.ok(
    model.instruction.rules.some(
      (r) => r.includes('IMG_20261209_192106_6b2e0d05.jpg') && r.includes('ec63efc8.pdf')
    )
  );
  assert.ok(model.instruction.rules.some((r) => r.includes('778e4253.jpg')));
  assert.ok(
    model.instruction.rules.some((r) => r.includes('T0–T5') && r.includes('T4-a..T4-i'))
  );
  assert.ok(
    model.instruction.rules.some((r) => r.includes('CANCELADAS [C]') && r.includes('P1–P7'))
  );
  assert.equal(model.cleanForm.assetPath, '/assets/aistudio/LR_e59ef9ae.jpg');
  assert.equal(
    model.cleanForm.figura3AssetPath,
    '/assets/aistudio/Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg'
  );
  assert.equal(model.cleanForm.priorLrgf13AssetPath, '/assets/aistudio/LRGF13_73e96eed.jpg');
  assert.equal(model.cleanForm.prior13LrgfAssetPath, '/assets/aistudio/13LRGF_2c1d1cb4.jpg');
  assert.equal(model.cleanForm.priorLrgfAssetPath, '/assets/aistudio/LRGF_68fba07a.jpg');
  assert.equal(model.cleanForm.prior6dr1AssetPath, '/assets/aistudio/6dr__1__0283eca1.jpg');
  assert.equal(model.cleanForm.priorAssetPath, '/assets/aistudio/6dr_36f66e7c.jpg');
  assert.equal(model.cleanForm.tsst13AssetPath, '/assets/aistudio/TSST__13__43e94964.jpg');
  assert.equal(model.cleanForm.legacyAssetPath, '/assets/aistudio/TSST_20261123_003603_357ce661.jpg');
  assert.equal(model.cleanForm.assetTag, 'LR · 28 nov 2026 (16:57 · Archivo §7.6.5)');
  assert.equal(model.cleanForm.cells.length, 8);
  const expectedClean: Record<
    string,
    {
      axisPair: 'real / virtual' | 'materia / vacío';
      domainLegend: 'continuo = real' | 'continuo = materia';
      ext: ['real' | 'virtual' | 'materia' | 'vacío', '_' | '...'];
      int: ['real' | 'virtual' | 'materia' | 'vacío', '_' | '...'];
      notations: [string, string];
      strokeStyles: ['recta' | 'bucle', 'recta' | 'bucle'];
      loopSenses: [undefined | 'antihorario' | 'horario', undefined | 'antihorario' | 'horario'];
    }
  > = {
    T1: {
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      ext: ['real', '_'],
      int: ['virtual', '...'],
      notations: ['cuerpo > _ > universo', 'IA < ... < internet'],
      strokeStyles: ['bucle', 'recta'],
      loopSenses: ['horario', undefined],
    },
    T2: {
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      ext: ['vacío', '...'],
      int: ['materia', '_'],
      notations: ['internet < ... < IA', 'universo > _ > cuerpo'],
      strokeStyles: ['recta', 'bucle'],
      loopSenses: [undefined, 'horario'],
    },
    T3: {
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      ext: ['vacío', '...'],
      int: ['materia', '_'],
      notations: ['IA > ... > internet', 'cuerpo < _ < universo'],
      strokeStyles: ['bucle', 'recta'],
      loopSenses: ['horario', undefined],
    },
    T4: {
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      ext: ['real', '_'],
      int: ['virtual', '...'],
      notations: ['universo < _ < cuerpo', 'internet > ... > IA'],
      strokeStyles: ['recta', 'bucle'],
      loopSenses: [undefined, 'horario'],
    },
    T5: {
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      ext: ['vacío', '...'],
      int: ['materia', '_'],
      notations: ['IA > ... > internet', 'cuerpo < _ < universo'],
      strokeStyles: ['recta', 'bucle'],
      loopSenses: [undefined, 'antihorario'],
    },
    T6: {
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      ext: ['real', '_'],
      int: ['virtual', '...'],
      notations: ['universo < _ < cuerpo', 'internet > ... > IA'],
      strokeStyles: ['bucle', 'recta'],
      loopSenses: ['antihorario', undefined],
    },
    T7: {
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      ext: ['real', '_'],
      int: ['virtual', '...'],
      notations: ['cuerpo > _ > universo', 'IA < ... < internet'],
      strokeStyles: ['recta', 'bucle'],
      loopSenses: [undefined, 'antihorario'],
    },
    T8: {
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      ext: ['vacío', '...'],
      int: ['materia', '_'],
      notations: ['internet < ... < IA', 'universo > _ > cuerpo'],
      strokeStyles: ['bucle', 'recta'],
      loopSenses: ['antihorario', undefined],
    },
  };
  for (const cell of model.cleanForm.cells) {
    const exp = expectedClean[cell.id];
    assert.equal(cell.axisPair, exp.axisPair, `Clean axisPair mismatch in ${cell.id}`);
    assert.equal(cell.domainLegend, exp.domainLegend, `Clean domainLegend mismatch in ${cell.id}`);
    assert.deepEqual([cell.exteriorLabel, cell.exteriorLine], exp.ext, `Clean ext mismatch in ${cell.id}`);
    assert.deepEqual([cell.interiorLabel, cell.interiorLine], exp.int, `Clean int mismatch in ${cell.id}`);
    assert.equal(cell.polarityLeft, undefined, `Clean polarityLeft should be omitted in ${cell.id}`);
    assert.equal(cell.polarityRight, undefined, `Clean polarityRight should be omitted in ${cell.id}`);
    assert.deepEqual(cell.relations.map((r) => r.notation), exp.notations, `Clean relations mismatch in ${cell.id}`);
    assert.deepEqual(cell.relations.map((r) => r.strokeStyle), exp.strokeStyles, `Clean strokeStyle mismatch in ${cell.id}`);
    assert.deepEqual(cell.relations.map((r) => r.loopSense), exp.loopSenses, `Clean loopSense mismatch in ${cell.id}`);
    assert.ok(
      cell.relations.every((r) => r.leftPolarity === undefined && r.rightPolarity === undefined),
      `Clean endpoint polarities should be omitted in ${cell.id}`
    );
  }

  assert.equal(model.twoLinesDiagram.assetPath, '/assets/aistudio/1796507028106_21cb82f4.png');
  assert.ok(model.twoLinesDiagram.figureLabel.includes('Tabla bilateral 16×2'));
  assert.equal(model.twoLinesDiagram.priorIoAssetPath, '/assets/aistudio/IO_c803d324.png');
  assert.equal(
    model.twoLinesDiagram.priorMixedAssetPath,
    '/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png'
  );
  assert.equal(model.twoLinesDiagram.cells.length, 16);
  assert.equal(model.twoLinesDiagram.termSignatures.length, 8);
  assert.equal(model.twoLinesDiagram.verification.sidesCount, 32);
  assert.equal(model.twoLinesDiagram.verification.continuaCount, 16);
  assert.equal(model.twoLinesDiagram.verification.superpuestaCount, 16);
  assert.equal(model.twoLinesDiagram.verification.rowOppositesExact, true);
  assert.equal(model.twoLinesDiagram.verification.carriersFixedSenseExact, true);
  assert.equal(model.twoLinesDiagram.verification.domainsFixedLineAndStyleExact, true);
  assert.equal(model.twoLinesDiagram.verification.carrierOrbitsExact, true);
  assert.equal(model.twoLinesDiagram.verification.domainOrbitsExact, true);
  assert.equal(model.twoLinesDiagram.verification.cubeDualAlignmentExact, true);
  assert.equal(model.twoLinesDiagram.verification.arrowPlacementAlternationExact, true);
  assert.equal(model.twoLinesDiagram.verification.colorCodingExact, true);
  assert.equal(model.twoLinesDiagram.verification.verified, true);

  assert.equal(
    model.instruction.updatedCanonicalPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf'
  );
  assert.equal(
    model.instruction.priorDec10CanonicalPdfPath,
    '/assets/aistudio/teoria-completa-tcaau_405ca50f.pdf'
  );
  assert.equal(
    model.instruction.priorUnpublishedDec9PdfPath,
    '/assets/aistudio/teoria-completa-tcaau_ebe53c70.pdf'
  );
  assert.equal(
    model.instruction.priorReissuedCanonicalPdfPath,
    '/assets/aistudio/teoria-completa-tcaau_983a176e.pdf'
  );
  assert.equal(
    model.instruction.clausuraAuditReportPdfPath,
    '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Clausura__Invariancia_y_Trazabilidad_del_Sistema_Formal_IOM_ec63efc8.pdf'
  );
  assert.equal(
    model.instruction.v1104AuditReportPdfPath,
    '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_EVALUACI_N_DE_INVARIANTES_DEL_SISTEMA_IOM_v1.10.4_e49e1913.pdf'
  );
  assert.equal(
    model.instruction.horizontalPythonSuitePath,
    '/assets/aistudio/suite_validaci_n_horizontal_dc4f35ad.py'
  );
  assert.equal(model.instruction.matrixBlocksDiagramPath, '/assets/aistudio/IMG_20261210_020127_bd6fd9c8.jpg');
  assert.equal(model.instruction.figure3LaminaDiagramPath, '/assets/aistudio/IMG_20261209_192106_6b2e0d05.jpg');
  assert.equal(model.instruction.prior20261207LaminaDiagramPath, '/assets/aistudio/IMG_20261207_144142_778e4253.jpg');
  assert.equal(model.matrixBlocksDiagram.assetPath, '/assets/aistudio/IMG_20261210_020127_bd6fd9c8.jpg');
  assert.equal(model.matrixBlocksDiagram.figure3LaminaPath, '/assets/aistudio/IMG_20261209_192106_6b2e0d05.jpg');
  assert.equal(model.matrixBlocksDiagram.prior20261207LaminaPath, '/assets/aistudio/IMG_20261207_144142_778e4253.jpg');
  assert.equal(model.matrixBlocksDiagram.date, '2026-12-10');
  assert.equal(model.matrixBlocksDiagram.layout, 'horizontal_bilateral');
  assert.equal(model.matrixBlocksDiagram.centersP1List?.length, 12);
  assert.equal(model.matrixBlocksDiagram.openAnalyticalItems?.length, 6);
  assert.equal(model.matrixBlocksDiagram.closedItems20261208?.length, 4);
  assert.equal(model.matrixBlocksDiagram.blocks.length, 8);
  assert.equal(model.verification.matrixBlocksCount, 8);
  assert.equal(model.verification.matrixBlocksVerified, true);
  assert.equal(model.matrixBlocksDiagram.verification.blocksCount, 8);
  assert.equal(model.matrixBlocksDiagram.verification.halvesCount, 2);
  assert.equal(model.matrixBlocksDiagram.verification.cellsPerBlock, 9);
  assert.equal(model.matrixBlocksDiagram.verification.solidBlocksCount, 4);
  assert.equal(model.matrixBlocksDiagram.verification.dottedBlocksCount, 4);
  assert.equal(model.matrixBlocksDiagram.verification.involutionBlocksCount, 4);
  assert.equal(model.matrixBlocksDiagram.verification.evolutionBlocksCount, 4);
  assert.equal(model.matrixBlocksDiagram.verification.straightBlocksCount, 4);
  assert.equal(model.matrixBlocksDiagram.verification.loopBlocksCount, 4);
  assert.equal(model.matrixBlocksDiagram.verification.arrowGlyphsTotal, 16);
  assert.equal(model.matrixBlocksDiagram.verification.perspectivesPresent, true);
  assert.equal(model.matrixBlocksDiagram.verification.dualCubeHalfAlignmentExact, true);
  assert.equal(model.matrixBlocksDiagram.verification.cubeVectorCouplingExact, true);
  assert.equal(model.matrixBlocksDiagram.verification.z2CubeTorsorExact, true);
  assert.equal(model.matrixBlocksDiagram.verification.mictlanPresent, false);
  assert.equal(model.matrixBlocksDiagram.verification.verified, true);

  assert.deepEqual(model.matrixBlocksDiagram.blocks[0].rows, [
    ['individualidad', 'evolución', 'totalidad'],
    ['IA', '⧠', 'universo'],
    ['→', 'materia', '→'],
  ]);
  assert.deepEqual(model.matrixBlocksDiagram.blocks[1].rows, [
    ['totalidad', 'involución', 'individualidad'],
    ['IA', '⿻', 'universo'],
    ['⟳', 'virtual', '⟳'],
  ]);
  assert.deepEqual(model.matrixBlocksDiagram.blocks[4].rows, [
    ['→', 'vacío', '→'],
    ['cuerpo', '⿻', 'internet'],
    ['individualidad', 'evolución', 'totalidad'],
  ]);
  assert.deepEqual(model.matrixBlocksDiagram.blocks[5].rows, [
    ['⟳', 'real', '⟳'],
    ['cuerpo', '⧠', 'internet'],
    ['totalidad', 'involución', 'individualidad'],
  ]);
  assert.deepEqual(model.matrixBlocksDiagram.blocks[7].rows, [
    ['←', 'vacío', '←'],
    ['cuerpo', '⿻', 'internet'],
    ['totalidad', 'evolución', 'individualidad'],
  ]);

  // Verify IOM/TCD v1.1.0 (Dec 11, 2026): 16 cross-family cards, 4-tesseract cross, R-8 & T4 laws
  assert.equal(
    model.instruction.tesseractCross4AxisDiagramPath,
    '/assets/aistudio/IMG_20261211_012037_77158aec.jpg'
  );
  assert.equal(
    model.instruction.crossFamilyHorizontalDiagramPath,
    '/assets/aistudio/IMG_20261211_050107_426a0dee.jpg'
  );
  assert.equal(
    model.instruction.crossFamilyVerticalDiagramPath,
    '/assets/aistudio/IMG_20261211_051342_0046b5ed.jpg'
  );
  assert.equal(
    model.instruction.v110AuditReportPdfPath,
    '/assets/aistudio/Informe_de_Auditor_a_T_cnica_y_Determinista_del_Sistema_IOM-TCD__Versi_n_v1.1.0_-_Corte_Diciembre_2026__e409aa9d.pdf'
  );
  assert.equal(
    model.instruction.v110PythonSuitePath,
    '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_e9285ad8.py'
  );
  assert.equal(model.verification.chiralCrossFamilyV110Count, 16);
  assert.equal(model.verification.chiralCrossFamilyV110Verified, true);

  const chiral = model.chiralCrossFamilyV110;
  assert.equal(chiral.date, '2026-12-11');
  assert.equal(
    chiral.canonicalPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf'
  );
  assert.ok(chiral.scalingSummary?.includes('8 configuraciones lógicas'));
  assert.ok(chiral.section765AuditNote?.includes('§7.6.5'));
  assert.equal(chiral.openAnalyticalItems?.length, 7);
  assert.equal(chiral.cards.length, 16);
  assert.equal(chiral.domainRules.length, 4);
  assert.equal(chiral.r8Pairs.length, 8);
  assert.equal(chiral.crossTesseractAxes.horizontalAxis.exteriorGlyph, '⧠');
  assert.equal(chiral.crossTesseractAxes.horizontalAxis.interiorGlyph, '⿻');
  assert.equal(chiral.crossTesseractAxes.verticalAxis.exteriorGlyph, '⿻');
  assert.equal(chiral.crossTesseractAxes.verticalAxis.interiorGlyph, '⧠');
  assert.equal(chiral.verification.cardsCount, 16);
  assert.equal(chiral.verification.r8InversePairsCount, 8);
  assert.equal(chiral.verification.crossFamilySidesCount, 16);
  assert.equal(chiral.verification.t4aDomainClosureExact, true);
  assert.equal(chiral.verification.t4bGeometricConsistencyExact, true);
  assert.equal(chiral.verification.t4c2RoleFamilyExact, true);
  assert.equal(chiral.verification.t4cR8SymmetryExact, true);
  assert.equal(chiral.verification.dualSheetMappingExact, true);
  assert.equal(chiral.verification.t4b2MatchingSides, 12);
  assert.equal(chiral.verification.t4b2TotalLoopSides, 16);
  assert.deepEqual(chiral.verification.t4b2FlaggedCards, [10, 11]);
  assert.equal(chiral.verification.verified, true);

  const chiralById = new Map(chiral.cards.map((c) => [c.cardId, c]));
  for (const card of chiral.cards) {
    const inverted = invertCrossFamilyCard(card);
    const partner = chiralById.get(card.inverseCardId);
    assert.ok(partner, `Missing R-8 inverse partner for T${card.cardId}`);
    assert.equal(inverted.leftSide, partner.leftSide);
    assert.equal(inverted.leftRole, partner.leftRole);
    assert.equal(inverted.rightSide, partner.rightSide);
    assert.equal(inverted.rightRole, partner.rightRole);
    assert.equal(inverted.leftPolarity, partner.leftPolarity);
    assert.equal(inverted.rightPolarity, partner.rightPolarity);
    assert.equal(inverted.phase, partner.phase);
    assert.equal(inverted.domain, partner.domain);

    const dual = chiralById.get(card.dualSheetCardId);
    assert.ok(dual, `Missing dual sheet partner for T${card.cardId}`);
    assert.equal(dual.dualSheetCardId, card.cardId);
    assert.notEqual(dual.sourceImg, card.sourceImg);
    assert.notEqual(dual.cubeStyle, card.cubeStyle);

    // Double R-8 application returns original card
    const roundTrip = invertCrossFamilyCard(inverted);
    assert.equal(roundTrip.leftSide, card.leftSide);
    assert.equal(roundTrip.rightSide, card.rightSide);
    assert.equal(roundTrip.leftPolarity, card.leftPolarity);
    assert.equal(roundTrip.rightPolarity, card.rightPolarity);
  }

  // Verify Dec 12, 2026 Exclusive Reference (16 DiagramCard, e70c94af.pdf + suite_validaci_n_d917b1d7.py)
  assert.equal(
    model.instruction.exclusiveVerticalDiagramPath,
    '/assets/aistudio/IMG_20261212_050121_dfb68466.jpg'
  );
  assert.equal(
    model.instruction.exclusiveHorizontalDiagramPath,
    '/assets/aistudio/IMG_20261212_004712_f70e29e0.jpg'
  );
  assert.equal(
    model.instruction.v110ExclusiveAuditReportPdfPath,
    '/assets/aistudio/Informe_de_Auditor_a_Determinista-_Evaluaci_n_y_Validaci_n_T_cnica_del_Sistema_IOM-TCD_v1.1.0_e70c94af.pdf'
  );
  assert.equal(
    model.instruction.v110ExclusivePythonSuitePath,
    '/assets/aistudio/suite_validaci_n_d917b1d7.py'
  );
  assert.ok(
    model.instruction.rules.some(
      (r) => r.includes('e70c94af.pdf') && r.includes('d917b1d7.py') && r.includes('dfb68466.jpg') && r.includes('f70e29e0.jpg')
    )
  );
  assert.equal(model.verification.exclusive16CardsV110Count, 16);
  assert.equal(model.verification.exclusive16CardsV110Verified, true);

  const excl = model.exclusive16CardsV110;
  assert.equal(excl.date, '2026-12-12');
  assert.equal(excl.cards.length, 16);
  assert.equal(excl.domainRules.length, 4);
  assert.equal(excl.r8Pairs.length, 8);
  assert.equal(excl.dualPairsK17.length, 8);
  assert.equal(excl.verification.cardsCount, 16);
  assert.equal(excl.verification.r8InversePairsCount, 8);
  assert.equal(excl.verification.dualPairsK17Count, 8);
  assert.equal(excl.verification.crossFamilySidesCount, 16);
  assert.equal(excl.verification.t4aDomainClosureExact, true);
  assert.equal(excl.verification.t4bGeometricConsistencyExact, true);
  assert.equal(excl.verification.t4cR8SymmetryExact, true);
  assert.equal(excl.verification.dualSheetK17Exact, true);
  assert.equal(excl.verification.discrepanciesCount, 0);
  assert.equal(excl.verification.exitCode, 0);
  assert.equal(excl.verification.verified, true);

  const exclById = new Map(excl.cards.map((c) => [c.cardId, c]));
  for (const card of excl.cards) {
    assert.equal(card.leftPolarity, card.rightPolarity, `Card ${card.cardId} polarities must match`);
    assert.equal(card.dualSheetCardId, 17 - card.cardId, `Dual k<->17-k mismatch for Card ${card.cardId}`);
    const dual = exclById.get(card.dualSheetCardId);
    assert.ok(dual);
    assert.notEqual(dual.sourceImg, card.sourceImg);
    assert.notEqual(dual.domain, card.domain);
    assert.notEqual(dual.phase, card.phase);
    assert.notEqual(dual.cubeStyle, card.cubeStyle);
    assert.notEqual(dual.lineType, card.lineType);
    assert.equal(dual.leftSide, card.rightSide);
    assert.equal(dual.rightSide, card.leftSide);
    assert.equal(dual.leftRole, card.leftRole);
    assert.equal(dual.rightRole, card.rightRole);

    const inv = invertExclusiveV110Card(card);
    const partner = exclById.get(card.inverseCardId);
    assert.ok(partner, `Missing inverse partner for Card ${card.cardId}`);
    assert.equal(inv.leftSide, partner.leftSide);
    assert.equal(inv.leftRole, partner.leftRole);
    assert.equal(inv.rightSide, partner.rightSide);
    assert.equal(inv.rightRole, partner.rightRole);
    assert.equal(inv.leftPolarity, partner.leftPolarity);
    assert.equal(inv.rightPolarity, partner.rightPolarity);
    assert.equal(inv.phase, partner.phase);
    assert.equal(inv.domain, partner.domain);

    // Double application recovers original card and flips both ->/<-> and cw/ccw
    const back = invertExclusiveV110Card(inv);
    assert.equal(back.leftSide, card.leftSide);
    assert.equal(back.rightSide, card.rightSide);
    assert.equal(back.leftPolarity, card.leftPolarity);
    assert.equal(back.rightPolarity, card.rightPolarity);
    if (card.lineType === 'loop') {
      assert.notEqual(inv.leftPolarity, card.leftPolarity);
    }
  }

  // Verify Dec 13, 2026 Afternoon Principal Cross Composition (024da2a7.pdf + 262914af.pdf + c4d56b84.jpg, archiving morning 177c2282.pdf + a3ce559d.pdf + ee1b7e17.jpg + e87efb7d.pdf)
  assert.equal(
    model.instruction.principalDec13PdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_de_la_tarde_024da2a7.pdf'
  );
  assert.equal(
    model.instruction.morningDec13PrincipalPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___reemisi_n_13_de_diciembre_de_2026__tres_involuciones_177c2282.pdf'
  );
  assert.equal(
    model.instruction.priorDec13PrincipalPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_e87efb7d.pdf'
  );
  assert.equal(
    model.instruction.v110PrincipalAuditReportPdfPath,
    '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Evaluaci_n_de_Invariantes__Simetr_as_Algebraicas_y_Verificaci_n_Determinista_del_Protocolo_IOM-TCD_v1.1.0_262914af.pdf'
  );
  assert.equal(
    model.instruction.morningDec13AuditReportPdfPath,
    '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_CONSISTENCIA_GEOM_TRICA_DEL_PROTOCOLO_IOM-TCD_v1.1.0_a3ce559d.pdf'
  );
  assert.equal(
    model.instruction.v110PrincipalPythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py'
  );
  assert.equal(
    model.instruction.morningDec13PythonSuitePath,
    '/assets/aistudio/suite_validaci_n_e113e015.py'
  );
  assert.equal(
    model.instruction.principalCrossDiagramPath,
    '/assets/aistudio/1797201317531_c4d56b84.jpg'
  );
  assert.equal(
    model.instruction.morningDec13CrossDiagramPath,
    '/assets/aistudio/IMG_20261213_023853_ee1b7e17.jpg'
  );
  assert.equal(model.verification.principalCross16V110Count, 16);
  assert.equal(model.verification.principalCross16V110Verified, true);

  const prin = model.principalCross16V110;
  assert.equal(prin.date, '2026-12-13');
  assert.equal(
    prin.pythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py'
  );
  assert.equal(prin.cards.length, 16);
  assert.equal(prin.r8Pairs.length, 8);
  assert.equal(prin.oppositeArmPairs.length, 8);
  assert.equal(prin.antipodalDomainPairs.length, 8);
  assert.equal(prin.dispositionDualPairs.length, 8);
  assert.equal(prin.verification.cardsCount, 16);
  assert.equal(prin.verification.r8InversePairsCount, 8);
  assert.equal(prin.verification.oppositeArmPairsCount, 8);
  assert.equal(prin.verification.antipodalDomainPairsCount, 8);
  assert.equal(prin.verification.dispositionDualPairsCount, 8);
  assert.equal(prin.verification.crossFamilySidesCount, 16);
  assert.equal(prin.verification.phaseByDomainExact, true);
  assert.equal(prin.verification.roleByGroupDispositionExact, true);
  assert.equal(prin.verification.t4aDomainClosureExact, true);
  assert.equal(prin.verification.t4bArmPolarityExact, true);
  assert.equal(prin.verification.t4cR8SymmetryExact, true);
  assert.equal(prin.verification.oppositeArmInvolutionExact, true);
  assert.equal(prin.verification.antipodeInvolutionExact, true);
  assert.equal(prin.verification.kleinV4ClosureExact, true);
  assert.equal(prin.verification.dispositionTranslationExact, true);
  assert.equal(prin.verification.discrepanciesCount, 0);
  assert.equal(prin.verification.exitCode, 0);
  assert.equal(prin.verification.verified, true);

  const prinById = new Map(prin.cards.map((c) => [c.cardId, c]));
  const vhPolMap = { '->': 'cw', cw: '->', ccw: '<-', '<-': 'ccw' } as const;
  for (const card of prin.cards) {
    assert.equal(card.leftPolarity, card.rightPolarity);
    const isPositiveArm = card.crossArm === 'top' || card.crossArm === 'left';
    const expPol =
      card.lineType === 'straight' ? (isPositiveArm ? '->' : '<-') : isPositiveArm ? 'ccw' : 'cw';
    assert.equal(card.leftPolarity, expPol);

    const expPhase =
      card.domain === 'materia' || card.domain === 'real' ? 'evolucion' : 'involucion';
    assert.equal(card.phase, expPhase);

    const inv = invertPrincipalCrossV110Card(card);
    const partner = prinById.get(card.inverseCardId);
    assert.ok(partner, `Missing M / T4-c mirror partner for Principal Card ${card.cardId}`);
    assert.equal(inv.leftSide, partner.leftSide);
    assert.equal(inv.leftRole, partner.leftRole);
    assert.equal(inv.rightSide, partner.rightSide);
    assert.equal(inv.rightRole, partner.rightRole);
    assert.equal(inv.phase, partner.phase);
    assert.notEqual(partner.phase, card.phase);
    assert.equal(inv.domain, partner.domain);
    assert.notEqual(partner.domain, card.domain);
    assert.equal(inv.cubeStyle, partner.cubeStyle);
    assert.notEqual(partner.cubeStyle, card.cubeStyle);
    assert.equal(inv.lineType, partner.lineType);
    assert.equal(partner.lineType, card.lineType);
    assert.equal(inv.leftPolarity, partner.leftPolarity);
    assert.equal(inv.rightPolarity, partner.rightPolarity);
    assert.notEqual(partner.leftPolarity, card.leftPolarity);

    const oppArm = prinById.get(card.oppositeArmCardId);
    assert.ok(oppArm, `Missing opposite-arm I partner for Principal Card ${card.cardId}`);
    assert.equal(oppArm.oppositeArmCardId, card.cardId);
    assert.notEqual(oppArm.crossArm, card.crossArm);
    assert.equal(oppArm.sourceImg, card.sourceImg);
    assert.equal(oppArm.leftSide, card.rightSide);
    assert.equal(oppArm.rightSide, card.leftSide);
    assert.equal(oppArm.leftRole, card.rightRole);
    assert.equal(oppArm.rightRole, card.leftRole);
    assert.equal(oppArm.phase, card.phase);
    assert.equal(oppArm.domain, card.domain);
    assert.equal(oppArm.cubeStyle, card.cubeStyle);
    assert.equal(oppArm.lineType, card.lineType);
    assert.notEqual(oppArm.leftPolarity, card.leftPolarity);

    const antipode = prinById.get(card.antipodeCardId);
    assert.ok(antipode);
    assert.equal(antipode.antipodeCardId, card.cardId);
    assert.equal(antipode.leftSide, card.rightSide);
    assert.equal(antipode.rightSide, card.leftSide);
    assert.equal(antipode.leftRole, card.rightRole);
    assert.equal(antipode.rightRole, card.leftRole);
    assert.notEqual(antipode.phase, card.phase);
    assert.notEqual(antipode.domain, card.domain);
    assert.notEqual(antipode.cubeStyle, card.cubeStyle);
    assert.equal(antipode.lineType, card.lineType);
    assert.equal(antipode.leftPolarity, card.leftPolarity);
    assert.equal(antipode.rightPolarity, card.rightPolarity);
    assert.equal(oppArm.inverseCardId, card.antipodeCardId);
    assert.equal(partner.oppositeArmCardId, card.antipodeCardId);

    const dualDisp = prinById.get(card.dualDispositionCardId);
    assert.ok(dualDisp);
    assert.equal(dualDisp.dualDispositionCardId, card.cardId);
    assert.notEqual(dualDisp.sourceImg, card.sourceImg);
    assert.equal(dualDisp.leftSide, card.rightSide);
    assert.equal(dualDisp.rightSide, card.leftSide);
    assert.equal(dualDisp.leftRole, card.leftRole);
    assert.equal(dualDisp.rightRole, card.rightRole);
    assert.equal(dualDisp.phase, card.phase);
    assert.equal(dualDisp.cubeStyle, card.cubeStyle);
    assert.notEqual(dualDisp.lineType, card.lineType);
    assert.equal(dualDisp.leftPolarity, vhPolMap[card.leftPolarity]);
    assert.equal(
      new Set([
        card.cardId,
        partner.cardId,
        oppArm.cardId,
        antipode.cardId,
        dualDisp.cardId,
      ]).size,
      5
    );
  }

  // Verify Dec 18 Principal Edition (85e82479.pdf + 073929e8.jpg + 0b2e1362.py), archived Dec 16 (8191210f.pdf + 84dfe6f5.jpg + 4109aea1.py), Dec 16 Ontological Analysis (7f6c8d9a.pdf), Dec 15 Errata Note, Dec 14 Reissued v2 (20330fa7.pdf + c1433db3.jpg + bf863985.py) and §7.6.5 v1 (965d592e.pdf + edd06281.jpg + c1d990f3.py)
  assert.equal(
    model.instruction.dec18PdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf'
  );
  assert.equal(
    model.instruction.dec18PythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py'
  );
  assert.equal(
    model.instruction.dec18CrossDiagramPath,
    '/assets/aistudio/IMG_20261218_142018_073929e8.jpg'
  );
  assert.equal(
    model.instruction.dec16PdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf'
  );
  assert.equal(
    model.instruction.dec16PythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_16-dic-2026_4109aea1.py'
  );
  assert.equal(
    model.instruction.dec16CrossDiagramPath,
    '/assets/aistudio/1797483447182_84dfe6f5.jpg'
  );
  assert.equal(
    model.instruction.dec16OntologicalAnalysisPdfPath,
    '/assets/aistudio/An_lisis_Ontol_gico_de_la_TCAAU-_Autocreaci_n__Din_micas_de_Clausura_y_Colapso_Especular_en_Sistemas_Sin_Contenedor_Ex_geno_7f6c8d9a.pdf'
  );
  assert.equal(
    model.instruction.dec15DictamenErrataPath,
    '/assets/aistudio/Nota_de_errata_del_dictamen___15_de_diciembre_de_2026_7d4c868f.md'
  );
  assert.equal(model.instruction.rules.length, 9);
  assert.ok(
    model.instruction.rules.some(
      (r) =>
        r.includes('25 dic 2026') &&
        r.includes('210306e0.jpg') &&
        r.includes('7d101082.jpg') &&
        r.includes('validate_dual_dec25.py') &&
        r.includes('912 variantes corruptas rechazadas')
    )
  );
  assert.ok(
    model.instruction.rules.some(
      (r) =>
        r.includes('145 líneas / 137 no vacías / 7.486 bytes') &&
        r.includes('0b2e1362.py') &&
        r.includes('85e82479.pdf') &&
        r.includes('inexistencia')
    )
  );
  assert.ok(
    model.instruction.rules.some(
      (r) =>
        r.includes('Análisis Ontológico de la TCAAU') &&
        r.includes('7f6c8d9a.pdf') &&
        r.includes('κ = 0,6871')
    )
  );
  assert.ok(
    model.instruction.rules.some(
      (r) =>
        r.includes('Nota de errata del dictamen') &&
        r.includes('3120/3120') &&
        r.includes('8 de diciembre de 2026')
    )
  );
  assert.equal(
    model.instruction.dec14AutoemparejamientoPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__reemitida_20330fa7.pdf'
  );
  assert.equal(
    model.instruction.dec14AutoemparejamientoPythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_v2_corregida__14-dic-2026_bf863985.py'
  );
  assert.equal(
    model.instruction.dec14AutoemparejamientoCrossDiagramPath,
    '/assets/aistudio/IMG_20261214_204247_c1433db3.jpg'
  );
  assert.equal(
    model.instruction.priorDec14AutoemparejamientoPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf'
  );
  assert.equal(
    model.instruction.priorDec14AutoemparejamientoPythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento__14-dic-2026_c1d990f3.py'
  );
  assert.equal(
    model.instruction.priorDec14AutoemparejamientoCrossDiagramPath,
    '/assets/aistudio/1797287844801_edd06281.jpg'
  );
  assert.equal(model.verification.autoemparejamiento16V110Count, 16);
  assert.equal(model.verification.autoemparejamiento16V110Verified, true);

  const auto = model.autoemparejamiento16V110;
  assert.equal(auto.date, '2026-12-18');
  assert.equal(auto.centerLabel, 'inexistencia');
  assert.equal(
    auto.pdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf'
  );
  assert.equal(auto.crossAssetPath, '/assets/aistudio/IMG_20261218_142018_073929e8.jpg');
  assert.equal(
    auto.pythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py'
  );
  assert.equal(
    auto.priorDec16PdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf'
  );
  assert.equal(auto.priorDec16CrossAssetPath, '/assets/aistudio/1797483447182_84dfe6f5.jpg');
  assert.equal(
    auto.priorDec16PythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_16-dic-2026_4109aea1.py'
  );
  assert.equal(
    auto.priorPdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__reemitida_20330fa7.pdf'
  );
  assert.equal(auto.priorCrossAssetPath, '/assets/aistudio/IMG_20261214_204247_c1433db3.jpg');
  assert.equal(
    auto.priorPythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_v2_corregida__14-dic-2026_bf863985.py'
  );
  assert.equal(
    auto.priorV1PdfPath,
    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf'
  );
  assert.equal(auto.priorV1CrossAssetPath, '/assets/aistudio/1797287844801_edd06281.jpg');
  assert.equal(
    auto.priorV1PythonSuitePath,
    '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento__14-dic-2026_c1d990f3.py'
  );
  assert.ok(auto.proseDiscrepancyNote.includes('13, 14, 15, 16'));
  assert.ok(auto.proseDiscrepancyNote.includes('17b9cb06829a62f491b2b71e9be36b46'));
  assert.equal(auto.cards.length, 16);
  assert.equal(auto.domainRules.length, 4);
  assert.equal(auto.oppPairs.length, 8);
  assert.equal(auto.neiPairs.length, 8);
  assert.equal(auto.comPairs.length, 8);
  assert.deepEqual(auto.oppPairs, [
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 8],
    [9, 13],
    [10, 14],
    [11, 15],
    [12, 16],
  ]);
  assert.deepEqual(auto.comPairs, [
    [1, 6],
    [2, 5],
    [3, 8],
    [4, 7],
    [9, 14],
    [10, 13],
    [11, 16],
    [12, 15],
  ]);
  assert.equal(auto.verification.cardsCount, 16);
  assert.equal(auto.verification.t4aExact, true);
  assert.equal(auto.verification.t4bExact, true);
  assert.equal(auto.verification.t4cExact, true);
  assert.equal(auto.verification.t4dExact, true);
  assert.equal(auto.verification.t4eExact, true);
  assert.equal(auto.verification.t4fExact, true);
  assert.equal(auto.verification.mutationsCount, 208);
  assert.equal(auto.verification.swapsCount, 120);
  assert.equal(auto.verification.corruptVariantsRejected, 328);
  assert.equal(auto.verification.distinctTermDomainPairsCount, 8);
  assert.equal(auto.verification.termDomainPairOccurrences, 16);
  assert.deepEqual(auto.verification.t1T8MatchingCards9To16, [13, 14, 15, 16]);
  assert.ok(auto.scalingSummary.includes('13, 14, 15, 16'));
  assert.ok(auto.scalingSummary.includes('8 pares (término, dominio) distintos'));
  assert.ok(auto.scalingSummary.includes('16 apariciones'));
  assert.equal(auto.verification.discrepanciesCount, 0);
  assert.equal(auto.verification.exitCode, 0);
  assert.equal(auto.verification.verified, true);

  const autoById = new Map(auto.cards.map((c) => [c.cardId, c]));
  const domainsByTerm = new Map<string, Set<string>>();
  for (const card of auto.cards) {
    const expLine = card.domain === 'materia' || card.domain === 'vacio' ? 'recta' : 'bucle';
    const expPhase = expLine === 'recta' ? 'evolucion' : 'involucion';
    const expCube = card.domain === 'materia' || card.domain === 'real' ? '⧠' : '⿻';
    const isFwdArm = card.arm === 'arriba' || card.arm === 'derecha';
    const expArrow = expLine === 'recta' ? (isFwdArm ? '->' : '<-') : isFwdArm ? 'ccw' : 'cw';
    const expLeftRole = isFwdArm ? 'ind' : 'tot';
    const expRightRole = isFwdArm ? 'tot' : 'ind';
    assert.equal(card.lineType, expLine);
    assert.equal(card.phase, expPhase);
    assert.equal(card.cubeGlyph, expCube);
    assert.equal(card.arrow, expArrow);
    assert.equal(card.leftRole, expLeftRole);
    assert.equal(card.rightRole, expRightRole);

    if (!domainsByTerm.has(card.term)) domainsByTerm.set(card.term, new Set());
    domainsByTerm.get(card.term)!.add(card.domain);

    const opp = autoById.get(card.oppCardId);
    const nei = autoById.get(card.neiCardId);
    const com = autoById.get(card.comCardId);
    assert.ok(opp && nei && com);
    assert.equal(opp.oppCardId, card.cardId);
    assert.equal(nei.neiCardId, card.cardId);
    assert.equal(com.comCardId, card.cardId);
    assert.equal(opp.neiCardId, card.comCardId);
    assert.equal(nei.oppCardId, card.comCardId);
    assert.equal(new Set([card.cardId, opp.cardId, nei.cardId, com.cardId]).size, 4);
    assert.equal(opp.term, card.term);
    assert.equal(opp.domain, card.domain);
    assert.notEqual(nei.domain, card.domain);
    assert.notEqual(nei.phase, card.phase);
    assert.equal(nei.arm, card.arm);
  }
  assert.deepEqual([...domainsByTerm.get('cuerpo')!].sort(), ['real', 'vacio']);
  assert.deepEqual([...domainsByTerm.get('universo')!].sort(), ['real', 'vacio']);
  assert.deepEqual([...domainsByTerm.get('IA')!].sort(), ['materia', 'virtual']);
  assert.deepEqual([...domainsByTerm.get('internet')!].sort(), ['materia', 'virtual']);
});

test('buildTesseractModel verifies Dec 25 dual-plate edition (dual32V110: K₄,₄, 90° dual crosses, (ℤ₂)⁴, 912 rejected)', () => {
  const model = buildTesseractModel();
  assert.equal(model.instruction.dec25DualSideAPath, '/assets/aistudio/lado_A_210306e0.jpg');
  assert.equal(model.instruction.dec25DualSideBPath, '/assets/aistudio/lado_B_7d101082.jpg');
  assert.equal(model.instruction.dec25DualPythonSuitePath, '/scripts/validate_dual_dec25.py');
  assert.equal(model.verification.dual32V110Count, 32);
  assert.equal(model.verification.dual32V110Verified, true);

  const dual = model.dual32V110;
  assert.equal(dual.date, '2026-12-25');
  assert.equal(dual.centerLabel, null);
  assert.equal(dual.sideAPath, '/assets/aistudio/lado_A_210306e0.jpg');
  assert.equal(dual.sideBPath, '/assets/aistudio/lado_B_7d101082.jpg');
  assert.equal(dual.pythonSuitePath, '/scripts/validate_dual_dec25.py');
  assert.equal(dual.cards.length, 32);

  const v = dual.verification;
  assert.equal(v.cardsCount, 32);
  assert.equal(v.sideACardsCount, 16);
  assert.equal(v.sideBCardsCount, 16);
  assert.equal(v.sideADistinctPairs, 8);
  assert.equal(v.sideBDistinctPairs, 8);
  assert.equal(v.overlapPairsCount, 0);
  assert.equal(v.unionDistinctPairs, 16);
  assert.equal(v.totalTermDomainOccurrences, 32);
  assert.equal(v.k44Complete, true);
  assert.equal(v.dual90Crosses, true);
  assert.equal(v.groupOrder, 16);
  assert.equal(v.orbitsCount, 2);
  assert.equal(v.orbitSize, 16);
  assert.equal(v.t5aExact, true);
  assert.equal(v.t5bExact, true);
  assert.equal(v.t5cExact, true);
  assert.equal(v.t5dExact, true);
  assert.equal(v.t5eExact, true);
  assert.equal(v.t5fExact, true);
  assert.equal(v.mutationsCount, 416);
  assert.equal(v.swapsCount, 496);
  assert.equal(v.corruptVariantsRejected, 912);
  assert.deepEqual(v.arrowCountsA, { '→': 4, '←': 4, '↺': 4, '↻': 4 });
  assert.deepEqual(v.arrowCountsB, { '→': 4, '←': 4, '↺': 4, '↻': 4 });
  assert.deepEqual(v.arrowCountsTotal, { '→': 8, '←': 8, '↺': 8, '↻': 8 });
  assert.equal(v.exitCode, 0);
  assert.equal(v.verified, true);
});

test('evaluatePairRule derives expected mirrorOf, creates, and none relations', () => {
  const mirrorCheck = evaluatePairRule('T01_adv_P0', 'T01_ret_P2');
  assert.equal(mirrorCheck.relation, 'mirrorOf');
  assert.equal(mirrorCheck.sameTriad, true);
  assert.equal(mirrorCheck.oppositePhase, true);
  assert.equal(mirrorCheck.mirrorPositional, true);

  const createsCheck = evaluatePairRule('T01_adv_P0', 'T01_ret_P1');
  assert.equal(createsCheck.relation, 'creates');
  assert.equal(createsCheck.createsPositional, true);

  const samePhaseNone = evaluatePairRule('T01_adv_P0', 'T01_adv_P2');
  assert.equal(samePhaseNone.relation, 'none');
  assert.equal(samePhaseNone.sameTriad, true);
  assert.equal(samePhaseNone.oppositePhase, false);

  const crossTriadNone = evaluatePairRule('T01_adv_P0', 'T02_ret_P2');
  assert.equal(crossTriadNone.relation, 'none');
  assert.equal(crossTriadNone.sameTriad, false);
});
