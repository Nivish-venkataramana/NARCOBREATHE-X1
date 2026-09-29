const fs = require('fs');
const path = require('path');

const orig = fs.readFileSync('original_app.js', 'utf8');

const customHeader = `/**
 * NARCOBREATHE X1 — Unified Complete Microfluidic 3D Hardware Assembly
 * Combines BOTH Lower Separator/SAP Trap AND Upper Sensor Manifold / AeroCapture / NanoMIP-8 Array
 * with 4-Quadrant Enclosure, Live Telemetry Canvas Screen, Remote Cartridge Replacement,
 * Exploded View Spread Parts, and Interactive Raycast Tooltips.
 */

document.addEventListener('DOMContentLoaded', () => {
  let scene, camera, renderer, controls;
  let fullAssemblyGroup, flapDiscGroup;
  let currentMode = 'xray';
  let frameCount = 0;

  // Modular Sub-Groups for Exploded View & Hierarchy
  let groupMouthpiece, groupIntakeChamber, groupLogicGate, groupUpperBridgeAero;
  let groupPumps, groupSensorPlumbing, groupElectronics, reservoirRackGroup;
  let wireHarnessGroup, clampGroup, outerCaseGroup;

  // Outer Case 6-Face Groups & Interactivity State
  let faceFront, faceBack, faceTop, faceBottom, faceLeft, faceRight, cartridgeHatchDoor;
  let isCaseOpen = false;
  let isPartsSpread = false;
  let isWiresVisible = true;
  let isHatchOpen = false;

  // Cartridge and Fluid Meshes Map for Replacement Animations
  const cartridgeGroups = {};
  const cartridgeFluidMeshes = {};
  let isReplacingCartridge = false;

  // Materials
  let acrylicMat, sapMat, logicGateMat, pumpMat, membraneMat, nanoMipMat, valveMat, goldMat, flapMat, chassisMat, accentMat;
  let solarCellMat, solarBusbarMat, solarFrameMat, solarGlassMat;
  let nozzlePlateMat, nozzleConeMat, nozzleBevelMat, boreDarkMat;
  let solventFluidMat, solventDropletMat, airWaveMat, detectionGlowMat;
  let sensirionPcbMat, sensirionChipMat, sensorPinMat, siliconeTubeMat, sfmClearBodyMat, sfmBlackBodyMat;
  let cableJacketMat, cableNutMat, cableInsertMat;
  let outerCaseMat, screenBezelMat, screenFaceMat;

  // Canvas Screen Texture
  let screenCanvas, screenCtx, screenTexture;

  // Raycasting & Hover State
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(-1000, -1000);
  let hoveredObject = null;

  // DOM Elements
  const container = document.getElementById('canvas-container');
  const btnSolid = document.getElementById('btn-mode-solid');
  const btnXray = document.getElementById('btn-mode-xray');
  const btnToggleCase = document.getElementById('btn-toggle-case');
  const btnToggleWires = document.getElementById('btn-toggle-wires');
  const btnToggleSpread = document.getElementById('btn-toggle-spread');
  const labelCase = document.getElementById('label-case');
  const labelWires = document.getElementById('label-wires');
  const labelSpread = document.getElementById('label-spread');
  const partTooltip = document.getElementById('part-tooltip');
  const tooltipTitle = document.getElementById('tooltip-title');
  const tooltipUse = document.getElementById('tooltip-use');
  const tooltipAction = document.getElementById('tooltip-action');

  initThree();
  initUI();
  animate();

  if (window.lucide) {
    window.lucide.createIcons();
  }

  function initThree() {
    scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth || 1920;
    const height = container.clientHeight || window.innerHeight || 1080;
    const aspect = width / height;
    camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 1000);
    camera.position.set(12, 28, 205);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxDistance = 500;
    controls.minDistance = 15.0;
    controls.target.set(12, 26, 0);

    // Studio Lighting - Balanced Natural Whites (No white washout / glare)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.70);
    scene.add(ambientLight);

    const topLeftKey = new THREE.DirectionalLight(0xffffff, 1.10);
    topLeftKey.position.set(-30, 80, 80);
    scene.add(topLeftKey);

    const rightRim = new THREE.DirectionalLight(0xffffff, 0.75);
    rightRim.position.set(120, 40, -40);
    scene.add(rightRim);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.40);
    fillLight.position.set(30, -60, 50);
    scene.add(fillLight);

    initMaterials();
    initScreenTexture();
    buildUnifiedAssembly();
    buildOuterCase();

    setMode('xray');

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('dblclick', onSceneDoubleClick);
    window.addEventListener('click', onSceneClick);
  }
`;

// Extract buildUnifiedAssembly body from original_app.js
const startBuildIdx = orig.indexOf('function buildUnifiedAssembly() {');
const endBuildIdx = orig.indexOf('scene.add(fullAssemblyGroup);\n  }');

if (startBuildIdx === -1 || endBuildIdx === -1) {
  console.error('Could not locate buildUnifiedAssembly boundaries in original_app.js');
  process.exit(1);
}

// Slice out the exact inner code of buildUnifiedAssembly (approx 90 KB)
let buildUnifiedBody = orig.substring(startBuildIdx, endBuildIdx + 'scene.add(fullAssemblyGroup);\n  }'.length);

// Remove all transmission > 0 properties
buildUnifiedBody = buildUnifiedBody.replace(/transmission:\s*0\.[0-9]+/g, 'transmission: 0.0');

// Replace the EXACT old display block only
const oldDisplayMarkerStart = '// (L) RASPBERRY PI TOUCH DISPLAY - FRONT-FACING DASHBOARD UI';
const oldDisplayMarkerEnd = 'fullAssemblyGroup.add(displayGroup);';
const sIdx = buildUnifiedBody.indexOf(oldDisplayMarkerStart);
const eIdx = buildUnifiedBody.indexOf(oldDisplayMarkerEnd, sIdx);

if (sIdx !== -1 && eIdx !== -1) {
  // Find preceding comment line if present
  let replaceStart = buildUnifiedBody.lastIndexOf('// =========================================================================', sIdx);
  if (replaceStart === -1 || (sIdx - replaceStart > 100)) replaceStart = sIdx;
  const replaceEnd = eIdx + oldDisplayMarkerEnd.length;

  const newDisplayCode = `// =========================================================================
    // (L) INTERNAL COMPUTING HARDWARE & DSI INTERCONNECT
    // Master compute tier interface & high-speed display bus
    // =========================================================================
    const driverMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.70,
      metalness: 0.20
    });

    const driverBoard = new THREE.Mesh(new THREE.BoxGeometry(50.0, 30.0, 3.0), driverMat);
    driverBoard.position.set(27.0, 9.0, 16.0);
    groupElectronics.add(driverBoard);

    const driverIc = new THREE.Mesh(
      new THREE.BoxGeometry(14.0, 14.0, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 })
    );
    driverIc.position.set(27.0, 9.0, 17.6);
    groupElectronics.add(driverIc);

    const fpcConn = new THREE.Mesh(
      new THREE.BoxGeometry(24.0, 4.0, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.80 })
    );
    fpcConn.position.set(27.0, -3.0, 17.6);
    groupElectronics.add(fpcConn);`;

  buildUnifiedBody = buildUnifiedBody.substring(0, replaceStart) + newDisplayCode + buildUnifiedBody.substring(replaceEnd);
} else {
  console.error('Could not locate old display block in buildUnifiedBody');
  process.exit(1);
}

// Map subassemblies to groups
buildUnifiedBody = buildUnifiedBody.replace(
  'fullAssemblyGroup.add(sfmGroup);',
  'tagObject(sfmGroup, "Sensirion SFM3300-AW", "Measures respiratory mass flow rate and total breath volume.");\n    groupMouthpiece.add(sfmGroup);'
);

buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(horizContOuter\);/g, 'groupIntakeChamber.add(horizContOuter);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(horizContInner\);/g, 'groupIntakeChamber.add(horizContInner);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(shtGroup\);/g, 'tagObject(shtGroup, "Sensirion SHT45", "Monitors breath sample temperature and relative humidity.");\ngroupIntakeChamber.add(shtGroup);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(funnelOuter\);/g, 'groupIntakeChamber.add(funnelOuter);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(funnelInner\);/g, 'groupIntakeChamber.add(funnelInner);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(orificeOuter\);/g, 'groupIntakeChamber.add(orificeOuter);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(sapBox\);/g, 'groupIntakeChamber.add(sapBox);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(sapLining\);/g, 'tagObject(groupIntakeChamber, "Saliva Separator & SAP Trap", "Separates and absorbs oral saliva while routing clean aerosol upwards.");\ngroupIntakeChamber.add(sapLining);');

buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(chimneyOuter\);/g, 'groupLogicGate.add(chimneyOuter);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(chimneyInner\);/g, 'groupLogicGate.add(chimneyInner);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(scdGroup\);/g, 'tagObject(scdGroup, "Sensirion SCD41", "NDIR sensor measuring real-time capnography CO2 levels.");\ngroupLogicGate.add(scdGroup);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(luminGroup\);/g, 'tagObject(luminGroup, "LuminOx LOX-02", "Optical fluorescence sensor measuring breath O2 concentration.");\ngroupLogicGate.add(luminGroup);');

buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(solventPump\);/g, 'groupPumps.add(solventPump);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(airPump\);/g, 'groupPumps.add(airPump);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(cleanPump\);/g, 'tagObject(groupPumps, "Microfluidic Pumps", "Delivers pure solvent, pneumatic pressure pulses, and cleaning buffer.");\ngroupPumps.add(cleanPump);');

buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(slfGroup\);/g, 'tagObject(slfGroup, "Sensirion SLF3S Flow Sensor", "Monitors micro-liquid elution flow rate with nanoliter precision.");\ngroupSensorPlumbing.add(slfGroup);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(hscGroup\);/g, 'tagObject(hscGroup, "Honeywell HSC Pressure", "Monitors pneumatic pressure during air purge cycle.");\ngroupSensorPlumbing.add(hscGroup);');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(adgGroup\);/g, 'tagObject(adgGroup, "NanoMIP-8 Chemosensor Array", "Electrochemical array detecting target narcotic molecules.");\ngroupSensorPlumbing.add(adgGroup);');

buildUnifiedBody = buildUnifiedBody.replace(/const reservoirRackGroup = new THREE\.Group\(\);/g, '// reservoirRackGroup initialized at top');
buildUnifiedBody = buildUnifiedBody.replace(/const clampGroup = new THREE\.Group\(\);/g, '// clampGroup initialized at top');

// Replace Nozzle Block with wider bottom orifice, lowered position, and dynamic materials:
const nStart = buildUnifiedBody.indexOf('// 1. SOLID MULTI-NOZZLE MANIFOLD PLATE: Spans across chamber ceiling at Y = 49.0');
const nEnd = buildUnifiedBody.indexOf('// 3. Porous Collection Membrane', nStart);

if (nStart !== -1 && nEnd !== -1) {
  const newNozzleCode = `// 1. SOLID MULTI-NOZZLE MANIFOLD PLATE: Spans across chamber ceiling at Y = 47.5 (moved down slightly)
    const nozzlePlate = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, 1.2, chD - wall * 2),
      nozzlePlateMat
    );
    nozzlePlate.position.set(56.0, 47.5, 0);
    groupUpperBridgeAero.add(nozzlePlate);

    // 2. MULTI-LAYER 2D GRID OF OPEN-ENDED PRECISION MICRO-NOZZLES (3 Rows x 7 Columns = 21 Nozzles)
    // Wide upward funnel mouth (Diameter 3.0mm) tapering down to wider open jet orifice tip (Diameter 1.6mm / radius 0.80mm)
    const nozzleRowsZ = [-5.0, 0.0, 5.0];
    const nozzleColsX = [44.0, 48.0, 52.0, 56.0, 60.0, 64.0, 68.0];

    nozzleRowsZ.forEach((nz) => {
      nozzleColsX.forEach((nx) => {
        // Hollow, open-ended tapered micro-nozzle cone (top radius 1.50mm, bottom radius 0.80mm, height 3.4mm, moved down slightly to Y = 45.2)
        const openNozzleCone = new THREE.Mesh(
          new THREE.CylinderGeometry(1.50, 0.80, 3.4, 24, 1, true),
          nozzleConeMat
        );
        openNozzleCone.position.set(nx, 45.2, nz);
        groupUpperBridgeAero.add(openNozzleCone);

        // Wide polished metallic chamfered intake bevel ring on plate top surface (R = 1.45 to 1.85mm)
        const wideBevelRing = new THREE.Mesh(
          new THREE.RingGeometry(1.45, 1.85, 32),
          nozzleBevelMat
        );
        wideBevelRing.rotation.x = -Math.PI / 2;
        wideBevelRing.position.set(nx, 48.11, nz);
        groupUpperBridgeAero.add(wideBevelRing);

        // Wide open dark through-hole intake bore mouth (Radius 1.45mm / Diameter 2.9mm wide upward opening)
        const wideThroughBore = new THREE.Mesh(
          new THREE.CircleGeometry(1.45, 32),
          boreDarkMat
        );
        wideThroughBore.rotation.x = -Math.PI / 2;
        wideThroughBore.position.set(nx, 48.12, nz);
        groupUpperBridgeAero.add(wideThroughBore);

        // Bottom open nozzle jet orifice tip ring (increased size to radius 0.55 to 0.82mm at Y = 43.5)
        const botOrificeRing = new THREE.Mesh(
          new THREE.RingGeometry(0.55, 0.82, 24),
          nozzleBevelMat
        );
        botOrificeRing.rotation.x = Math.PI / 2;
        botOrificeRing.position.set(nx, 43.5, nz);
        groupUpperBridgeAero.add(botOrificeRing);
      });
    });\n\n    `;

  buildUnifiedBody = buildUnifiedBody.substring(0, nStart) + newNozzleCode + buildUnifiedBody.substring(nEnd);
}

buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(clampGroup\);/g, '// clampGroup handled separately');
buildUnifiedBody = buildUnifiedBody.replace(/fullAssemblyGroup\.add\(createWireHarness\(/g, 'wireHarnessGroup.add(createWireHarness(');

// In buildUnifiedAssembly start, initialize the groups:
const initGroupsCode = `function buildUnifiedAssembly() {
    fullAssemblyGroup = new THREE.Group();
    fullAssemblyGroup.name = "Complete_Unified_NarcoBreathe_Assembly";

    // Initialize Modular Groups
    groupMouthpiece = new THREE.Group(); groupMouthpiece.name = "Group_Mouthpiece";
    groupIntakeChamber = new THREE.Group(); groupIntakeChamber.name = "Group_Intake_Chamber";
    groupLogicGate = new THREE.Group(); groupLogicGate.name = "Group_Logic_Gate";
    groupUpperBridgeAero = new THREE.Group(); groupUpperBridgeAero.name = "Group_Upper_Bridge_AeroCapture";
    groupPumps = new THREE.Group(); groupPumps.name = "Group_Pumps";
    groupSensorPlumbing = new THREE.Group(); groupSensorPlumbing.name = "Group_Sensor_Plumbing";
    groupElectronics = new THREE.Group(); groupElectronics.name = "Group_Electronics";
    reservoirRackGroup = new THREE.Group(); reservoirRackGroup.name = "Group_Reservoir_Rack";
    wireHarnessGroup = new THREE.Group(); wireHarnessGroup.name = "Group_Wire_Harness";
    clampGroup = new THREE.Group(); clampGroup.name = "Group_Wire_Clamps";
`;

buildUnifiedBody = buildUnifiedBody.replace('function buildUnifiedAssembly() {\n    fullAssemblyGroup = new THREE.Group();\n    fullAssemblyGroup.name = "Complete_Unified_NarcoBreathe_Assembly";\n', initGroupsCode);

// At end of buildUnifiedAssembly, add all sub-groups to fullAssemblyGroup:
const endAssemblyAssemble = `
    // Tag and attach cartridge references
    if (typeof solventCartridge !== 'undefined') {
      cartridgeGroups['solvent'] = solventCartridge;
      tagObject(solventCartridge, "Fresh Solvent Cartridge", "Supplies high-purity elution solvent to extract captured drugs.", "Click to Replace Cartridge", "cartridge", "solvent");
    }
    if (typeof cleaningCartridge !== 'undefined') {
      cartridgeGroups['cleaning'] = cleaningCartridge;
      tagObject(cleaningCartridge, "Cleaning Liquid Cartridge", "Supplies decontaminating buffer to flush microchannels.", "Click to Replace Cartridge", "cartridge", "cleaning");
    }
    if (typeof wasteCartridge !== 'undefined') {
      cartridgeGroups['waste'] = wasteCartridge;
      tagObject(wasteCartridge, "Used Waste Cartridge", "Collects post-sensing effluent and chemical waste safely.", "Click to Replace Cartridge", "cartridge", "waste");
    }

    fullAssemblyGroup.add(groupMouthpiece);
    fullAssemblyGroup.add(groupIntakeChamber);
    fullAssemblyGroup.add(groupLogicGate);
    fullAssemblyGroup.add(groupUpperBridgeAero);
    fullAssemblyGroup.add(groupPumps);
    fullAssemblyGroup.add(groupSensorPlumbing);
    fullAssemblyGroup.add(groupElectronics);
    fullAssemblyGroup.add(reservoirRackGroup);
    fullAssemblyGroup.add(wireHarnessGroup);
    fullAssemblyGroup.add(clampGroup);

    scene.add(fullAssemblyGroup);
  }`;

buildUnifiedBody = buildUnifiedBody.replace('scene.add(fullAssemblyGroup);\n  }', endAssemblyAssemble);

const additionalMethods = `
  function initMaterials() {
    acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0x64748b,
      transmission: 0.0,
      opacity: 0.15,
      transparent: true,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    sapMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      roughness: 0.85,
      metalness: 0.0,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });

    logicGateMat = new THREE.MeshStandardMaterial({ color: 0x4a90e2, roughness: 0.65, metalness: 0.05 });
    pumpMat = new THREE.MeshStandardMaterial({ color: 0x4a90e2, roughness: 0.65, metalness: 0.05 });
    membraneMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });
    nanoMipMat = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.80, roughness: 0.30 });
    valveMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.65, side: THREE.DoubleSide });
    goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c010, roughness: 0.1, metalness: 0.95 });

    flapMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181b,
      transmission: 0.0,
      transparent: true,
      opacity: 0.92,
      roughness: 0.35,
      side: THREE.DoubleSide
    });

    outerCaseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.10,
      metalness: 0.0,
      transparent: true,
      opacity: 0.10,
      transmission: 0.0,
      clearcoat: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    screenBezelMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.35,
      metalness: 0.70
    });

    chassisMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.8 });
    accentMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3, metalness: 0.6 });

    solarCellMat = new THREE.MeshStandardMaterial({
      color: 0x0b1329,
      roughness: 0.18,
      metalness: 0.75,
      transparent: true,
      opacity: 1.0
    });
    solarBusbarMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.12,
      metalness: 0.95,
      transparent: true,
      opacity: 1.0
    });
    solarFrameMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.35,
      metalness: 0.65,
      transparent: true,
      opacity: 1.0
    });
    solarGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.0,
      opacity: 0.35,
      transparent: true,
      roughness: 0.05
    });

    nozzlePlateMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.20,
      roughness: 0.15,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });

    nozzleConeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.15,
      roughness: 0.10,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });

    nozzleBevelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.80,
      roughness: 0.15,
      transparent: true,
      opacity: 0.70,
      side: THREE.DoubleSide
    });

    boreDarkMat = new THREE.MeshBasicMaterial({
      color: 0x030712,
      side: THREE.DoubleSide
    });

    sensirionPcbMat = new THREE.MeshStandardMaterial({ color: 0x052e16, roughness: 0.35, metalness: 0.2 });
    sensirionChipMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6, metalness: 0.4 });
    sensorPinMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.1, metalness: 0.95 });

    siliconeTubeMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transmission: 0.0,
      opacity: 0.28,
      transparent: true,
      roughness: 0.15,
      depthWrite: false
    });

    sfmClearBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x64748b,
      transmission: 0.0,
      opacity: 0.18,
      transparent: true,
      roughness: 0.08,
      depthWrite: false
    });

    sfmBlackBodyMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.45, metalness: 0.3 });
    cableJacketMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.1 });
    cableNutMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.35, metalness: 0.7 });
    cableInsertMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8, metalness: 0.1 });

    solventFluidMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.2, transparent: true, opacity: 0.85 });
    solventDropletMat = new THREE.MeshBasicMaterial({ color: 0x7c3aed });
    airWaveMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 });
    detectionGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  }

  function initScreenTexture() {
    screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 800;
    screenCtx = screenCanvas.getContext('2d');

    screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.anisotropy = 4;
    drawAnalyticsScreen(0);
  }

  function drawAnalyticsScreen(time) {
    if (!screenCtx) return;

    const w = screenCanvas.width;
    const h = screenCanvas.height;

    // Premium Matte Dark Background
    screenCtx.fillStyle = '#050507';
    screenCtx.fillRect(0, 0, w, h);

    // Subtle Technical Grid
    screenCtx.strokeStyle = '#141418';
    screenCtx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      screenCtx.beginPath();
      screenCtx.moveTo(x, 0);
      screenCtx.lineTo(x, h);
      screenCtx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      screenCtx.beginPath();
      screenCtx.moveTo(0, y);
      screenCtx.lineTo(w, y);
      screenCtx.stroke();
    }

    // 1. Top Header Bar
    screenCtx.fillStyle = '#09090c';
    screenCtx.fillRect(20, 16, 984, 68);
    screenCtx.strokeStyle = '#27272a';
    screenCtx.strokeRect(20, 16, 984, 68);

    screenCtx.fillStyle = '#ffffff';
    screenCtx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    screenCtx.fillText('NARCOBREATHE-X1', 44, 58);

    screenCtx.fillStyle = '#71717a';
    screenCtx.font = '500 14px "JetBrains Mono", monospace';
    screenCtx.fillText('TACTICAL NON-INVASIVE RESPIRATORY SCREENING', 320, 58);

    const pulse = (Math.sin(time * 3) + 1) / 2;
    screenCtx.fillStyle = 'rgba(255, 255, 255, ' + (0.6 + pulse * 0.4) + ')';
    screenCtx.fillRect(850, 44, 12, 12);

    screenCtx.fillStyle = '#a1a1aa';
    screenCtx.font = '14px "JetBrains Mono", monospace';
    screenCtx.fillText('LIVE TELEMETRY', 872, 55);

    // 2. Upper Left Panel: Respiratory Mass Flow & Capnography Waveform
    screenCtx.fillStyle = '#09090c';
    screenCtx.fillRect(20, 96, 480, 280);
    screenCtx.strokeStyle = '#27272a';
    screenCtx.strokeRect(20, 96, 480, 280);

    screenCtx.fillStyle = '#ffffff';
    screenCtx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    screenCtx.fillText('RESPIRATORY MASS FLOW (SFM3300-AW)', 40, 128);

    screenCtx.fillStyle = '#71717a';
    screenCtx.font = '12px "JetBrains Mono", monospace';
    screenCtx.fillText('TARGET: 28.5 L/min (Active Breath Sample)', 40, 150);

    // Dynamic Flow Waveform
    screenCtx.strokeStyle = '#ffffff';
    screenCtx.lineWidth = 3.0;
    screenCtx.beginPath();
    for (let x = 0; x <= 440; x += 5) {
      const px = 40 + x;
      const angle = (x * 0.025) + (time * 2.5);
      const py = 270 - Math.sin(angle) * 55 - Math.cos(angle * 0.5) * 25;
      if (x === 0) screenCtx.moveTo(px, py);
      else screenCtx.lineTo(px, py);
    }
    screenCtx.stroke();

    // 3. Upper Right Panel: NanoMIP-8 Chemosensor Array (8 Target Channels)
    screenCtx.fillStyle = '#09090c';
    screenCtx.fillRect(516, 96, 488, 280);
    screenCtx.strokeStyle = '#27272a';
    screenCtx.strokeRect(516, 96, 488, 280);

    screenCtx.fillStyle = '#ffffff';
    screenCtx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    screenCtx.fillText('NANOMIP-8 ELECTROCHEMICAL CHEMOSENSOR ARRAY', 536, 128);

    const channels = [
      { label: 'THC', val: 0.22 },
      { label: 'COC', val: 0.35 },
      { label: 'OPI', val: 0.45 },
      { label: 'AMP', val: 0.18 },
      { label: 'MTH', val: 0.25 },
      { label: 'KTM', val: 0.15 },
      { label: 'BZO', val: 0.20 },
      { label: 'REF', val: 0.92 }
    ];

    channels.forEach((ch, idx) => {
      const bx = 536 + idx * 56;
      const barH = ch.val * 135 + Math.sin(time * 2.2 + idx) * 10;
      const by = 330 - barH;

      screenCtx.fillStyle = '#141418';
      screenCtx.fillRect(bx, 165, 38, 165);

      screenCtx.fillStyle = '#ffffff';
      screenCtx.fillRect(bx, by, 38, barH);

      screenCtx.fillStyle = '#a1a1aa';
      screenCtx.font = '13px "JetBrains Mono", monospace';
      screenCtx.fillText(ch.label, bx + 6, 356);
    });

    // 4. Middle Telemetry Metric Cards
    screenCtx.fillStyle = '#09090c';
    screenCtx.fillRect(20, 390, 984, 150);
    screenCtx.strokeStyle = '#27272a';
    screenCtx.strokeRect(20, 390, 984, 150);

    const stats = [
      { title: 'PNEUMATIC PRESS', value: '101.3 kPa', sub: 'SDP31 ΔP: 12 Pa' },
      { title: 'ELUTION SOLVENT', value: '2.40 µL/s', sub: 'SLF3S Luer Active' },
      { title: 'FRACTIONAL O2', value: '15.8%', sub: 'LuminOx LOX-02' },
      { title: 'END-TIDAL CO2', value: '4.25%', sub: 'Sensirion SCD41' }
    ];

    stats.forEach((st, idx) => {
      const sx = 40 + idx * 246;
      screenCtx.fillStyle = '#71717a';
      screenCtx.font = '600 13px "JetBrains Mono", monospace';
      screenCtx.fillText(st.title, sx, 426);

      screenCtx.fillStyle = '#ffffff';
      screenCtx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
      screenCtx.fillText(st.value, sx, 466);

      screenCtx.fillStyle = '#a1a1aa';
      screenCtx.font = '13px "JetBrains Mono", monospace';
      screenCtx.fillText(st.sub, sx, 500);
    });

    // 5. Bottom Diagnostics & Microfluidic Subsystem Status
    screenCtx.fillStyle = '#09090c';
    screenCtx.fillRect(20, 554, 984, 226);
    screenCtx.strokeStyle = '#27272a';
    screenCtx.strokeRect(20, 554, 984, 226);

    screenCtx.fillStyle = '#ffffff';
    screenCtx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    screenCtx.fillText('MICROFLUIDIC SUBSYSTEM HEALTH & ACTUATORS', 40, 588);

    const subsystems = [
      { name: 'VALVE 1: CAPILLARY SOLENOID', status: 'LOCKED / READY' },
      { name: 'VALVE 2: REAR EXHAUST VENT', status: 'ACTIVE / SEALED' },
      { name: 'SOLVENT MICRO-PUMP A', status: 'STANDBY (0.0 µL/s)' },
      { name: 'AIR PURGE PUMP B', status: 'STANDBY (0.0 kPa)' },
      { name: 'SAP SALIVA ABSORPTION TRAP', status: 'CAPACITY 94%' },
      { name: '3x REAGENT QUICK-SWAP BAY', status: 'ENGAGED / SEALED' }
    ];

    subsystems.forEach((sub, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const subX = 40 + col * 486;
      const subY = 626 + row * 44;

      screenCtx.fillStyle = '#ffffff';
      screenCtx.fillRect(subX, subY - 10, 8, 8);

      screenCtx.fillStyle = '#e4e4e7';
      screenCtx.font = '500 13px "JetBrains Mono", monospace';
      screenCtx.fillText(sub.name, subX + 18, subY);

      screenCtx.fillStyle = '#71717a';
      screenCtx.fillText(sub.status, subX + 330, subY);
    });

    screenTexture.needsUpdate = true;
  }

  function setMode(mode) {
    currentMode = mode;
    btnSolid.classList.toggle('active', mode === 'solid');
    btnXray.classList.toggle('active', mode === 'xray');

    if (mode === 'solid') {
      acrylicMat.transparent = false;
      acrylicMat.opacity = 1.0;
      acrylicMat.roughness = 0.65;
      acrylicMat.metalness = 0.05;
      acrylicMat.clearcoat = 0.0;
      acrylicMat.color.setHex(0x94a3b8);
      acrylicMat.depthWrite = true;
      acrylicMat.needsUpdate = true;

      sfmClearBodyMat.transparent = false;
      sfmClearBodyMat.opacity = 1.0;
      sfmClearBodyMat.roughness = 0.65;
      sfmClearBodyMat.color.setHex(0x64748b);
      sfmClearBodyMat.depthWrite = true;
      sfmClearBodyMat.needsUpdate = true;

      siliconeTubeMat.transparent = false;
      siliconeTubeMat.opacity = 1.0;
      siliconeTubeMat.roughness = 0.55;
      siliconeTubeMat.color.setHex(0x475569);
      siliconeTubeMat.depthWrite = true;
      siliconeTubeMat.needsUpdate = true;

      flapMat.transparent = false;
      flapMat.opacity = 1.0;
      flapMat.depthWrite = true;
      flapMat.needsUpdate = true;

      if (!isCaseOpen) {
        outerCaseMat.transparent = false;
        outerCaseMat.opacity = 0.96;
        outerCaseMat.roughness = 0.45;
        outerCaseMat.metalness = 0.35;
        outerCaseMat.color.setHex(0x18181b);
        outerCaseMat.depthWrite = true;
        outerCaseMat.needsUpdate = true;
      }

      nozzlePlateMat.transparent = false;
      nozzlePlateMat.opacity = 1.0;
      nozzlePlateMat.color.setHex(0x475569);
      nozzlePlateMat.metalness = 0.85;
      nozzlePlateMat.roughness = 0.25;
      nozzlePlateMat.depthWrite = true;
      nozzlePlateMat.needsUpdate = true;

      nozzleConeMat.transparent = false;
      nozzleConeMat.opacity = 1.0;
      nozzleConeMat.color.setHex(0x64748b);
      nozzleConeMat.metalness = 0.85;
      nozzleConeMat.roughness = 0.25;
      nozzleConeMat.depthWrite = true;
      nozzleConeMat.needsUpdate = true;

      nozzleBevelMat.transparent = false;
      nozzleBevelMat.opacity = 1.0;
      nozzleBevelMat.color.setHex(0xf1f5f9);
      nozzleBevelMat.metalness = 0.95;
      nozzleBevelMat.roughness = 0.15;
      nozzleBevelMat.depthWrite = true;
      nozzleBevelMat.needsUpdate = true;
    } else {
      acrylicMat.transparent = true;
      acrylicMat.opacity = 0.15;
      acrylicMat.roughness = 0.06;
      acrylicMat.metalness = 0.0;
      acrylicMat.clearcoat = 0.0;
      acrylicMat.color.setHex(0x64748b);
      acrylicMat.depthWrite = false;
      acrylicMat.needsUpdate = true;

      sfmClearBodyMat.transparent = true;
      sfmClearBodyMat.opacity = 0.18;
      sfmClearBodyMat.roughness = 0.08;
      sfmClearBodyMat.color.setHex(0x64748b);
      sfmClearBodyMat.depthWrite = false;
      sfmClearBodyMat.needsUpdate = true;

      siliconeTubeMat.transparent = true;
      siliconeTubeMat.opacity = 0.28;
      siliconeTubeMat.roughness = 0.15;
      siliconeTubeMat.color.setHex(0x38bdf8);
      siliconeTubeMat.depthWrite = false;
      siliconeTubeMat.needsUpdate = true;

      flapMat.transparent = true;
      flapMat.opacity = 0.92;
      flapMat.depthWrite = false;
      flapMat.needsUpdate = true;

      if (!isCaseOpen) {
        outerCaseMat.transparent = true;
        outerCaseMat.opacity = 0.10;
        outerCaseMat.roughness = 0.10;
        outerCaseMat.metalness = 0.0;
        outerCaseMat.clearcoat = 0.0;
        outerCaseMat.color.setHex(0x0f172a);
        outerCaseMat.depthWrite = false;
        outerCaseMat.needsUpdate = true;
      }

      nozzlePlateMat.transparent = true;
      nozzlePlateMat.opacity = 0.45;
      nozzlePlateMat.color.setHex(0xe2e8f0);
      nozzlePlateMat.metalness = 0.20;
      nozzlePlateMat.roughness = 0.15;
      nozzlePlateMat.depthWrite = false;
      nozzlePlateMat.needsUpdate = true;

      nozzleConeMat.transparent = true;
      nozzleConeMat.opacity = 0.55;
      nozzleConeMat.color.setHex(0xffffff);
      nozzleConeMat.metalness = 0.15;
      nozzleConeMat.roughness = 0.10;
      nozzleConeMat.depthWrite = false;
      nozzleConeMat.needsUpdate = true;

      nozzleBevelMat.transparent = true;
      nozzleBevelMat.opacity = 0.70;
      nozzleBevelMat.color.setHex(0xffffff);
      nozzleBevelMat.metalness = 0.80;
      nozzleBevelMat.roughness = 0.15;
      nozzleBevelMat.depthWrite = false;
      nozzleBevelMat.needsUpdate = true;
    }
  }

  function tagObject(obj, name, use, action = null, type = 'part', id = null) {
    if (!obj) return;
    obj.userData = { name, use, action, type, id };
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData = { name, use, action, type, id };
      }
    });
  }

  function buildOuterCase() {
    outerCaseGroup = new THREE.Group();
    outerCaseGroup.name = "Outer_Protective_Case_Assembly";

    const caseBezelMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.35,
      metalness: 0.65,
      transparent: true,
      opacity: 1.0
    });

    const solarSubstrateMat = new THREE.MeshStandardMaterial({
      color: 0x05070a,
      roughness: 0.85,
      metalness: 0.1,
      transparent: true,
      opacity: 1.0
    });

    const solarCornerMat = new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 1.0
    });

    const displayBezelMat = new THREE.MeshBasicMaterial({
      color: 0x09090b,
      transparent: true,
      opacity: 1.0
    });

    const screenFrameMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.35,
      metalness: 0.40,
      transparent: true,
      opacity: 1.0
    });

    const hatchPanelMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.45,
      metalness: 0.50,
      transparent: true,
      opacity: 1.0
    });

    const hatchRibMat = new THREE.MeshStandardMaterial({
      color: 0x52525b,
      roughness: 0.3,
      transparent: true,
      opacity: 1.0
    });

    const cx = 28.0;
    const cy = 11.0;
    const cz = -14.0;
    const W = 144.0;
    const H = 120.0;
    const D = 68.0;
    const T = 2.0;

    // 1. TOP FACE (Y = +Top) — Integrated Photovoltaic Solar Panel
    faceTop = new THREE.Group();
    faceTop.name = "Case_Face_Top";
    faceTop.position.set(cx, cy + H / 2, cz);
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), outerCaseMat);
    faceTop.add(topPlate);

    // Dedicated Photovoltaic Solar Panel Assembly
    const solarPanelGroup = new THREE.Group();
    solarPanelGroup.name = "Top_Photovoltaic_Solar_Panel";
    solarPanelGroup.position.set(0, T / 2 + 0.3, 0);

    // Dark Substrate covering the whole top face
    const solarSubstrate = new THREE.Mesh(
      new THREE.BoxGeometry(W - 2.0, 0.8, D - 2.0),
      solarSubstrateMat
    );
    solarPanelGroup.add(solarSubstrate);

    // 6 Columns x 3 Rows = 18 Monocrystalline Photovoltaic Silicon Cells
    const cellW = 21.5;
    const cellD = 19.5;
    for (let col = 0; col < 6; col++) {
      for (let row = 0; row < 3; row++) {
        const cellX = -57.5 + col * 23.0;
        const cellZ = -21.0 + row * 21.0;

        const cell = new THREE.Mesh(
          new THREE.BoxGeometry(cellW, 0.4, cellD),
          solarCellMat
        );
        cell.position.set(cellX, 0.6, cellZ);
        solarPanelGroup.add(cell);

        // Silver / Metallic Conductive Busbars (3 busbars per cell)
        [-6.8, 0, 6.8].forEach(bx => {
          const busbar = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.45, cellD),
            solarBusbarMat
          );
          busbar.position.set(cellX + bx, 0.62, cellZ);
          solarPanelGroup.add(busbar);
        });

        // Anti-reflective corner chamfer accents
        [-cellW / 2, cellW / 2].forEach(cxo => {
          [-cellD / 2, cellD / 2].forEach(czo => {
            const corner = new THREE.Mesh(
              new THREE.BoxGeometry(1.5, 0.42, 1.5),
              solarCornerMat
            );
            corner.position.set(cellX + cxo, 0.63, cellZ + czo);
            solarPanelGroup.add(corner);
          });
        });
      }
    }

    // Tempered Protective Solar Glass Layer
    const solarGlass = new THREE.Mesh(
      new THREE.BoxGeometry(W - 2.0, 0.5, D - 2.0),
      solarGlassMat
    );
    solarGlass.position.set(0, 0.9, 0);
    solarPanelGroup.add(solarGlass);

    // Anodized Aluminum Solar Frame Rim
    const frameRim = new THREE.Mesh(
      new THREE.BoxGeometry(W, 1.8, D),
      solarFrameMat
    );
    frameRim.position.set(0, 0.6, 0);
    solarPanelGroup.add(frameRim);

    tagObject(solarPanelGroup, "Integrated Solar Photovoltaic Panel", "Harvests ambient solar energy to recharge internal Li-Ion battery pack.");
    faceTop.add(solarPanelGroup);

    tagObject(faceTop, "Outer Case (Top Panel & Solar Array)", "Double click to open case and inspect internal microfluidics.", "Double Click to Open", "case");
    outerCaseGroup.add(faceTop);

    // 2. BOTTOM FACE (Y = -Bottom)
    faceBottom = new THREE.Group();
    faceBottom.name = "Case_Face_Bottom";
    faceBottom.position.set(cx, cy - H / 2, cz);
    const botPlate = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), outerCaseMat);
    faceBottom.add(botPlate);
    tagObject(faceBottom, "Outer Case (Bottom Panel)", "Double click to open case and inspect internal microfluidics.", "Double Click to Open", "case");
    outerCaseGroup.add(faceBottom);

    // 3. LEFT FACE (X = -Left)
    faceLeft = new THREE.Group();
    faceLeft.name = "Case_Face_Left";
    faceLeft.position.set(cx - W / 2, cy, cz);
    const leftPlate = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerCaseMat);
    faceLeft.add(leftPlate);

    const rimLeft = new THREE.Mesh(new THREE.TorusGeometry(9.0, 1.2, 16, 32), caseBezelMat);
    rimLeft.rotation.y = Math.PI / 2;
    rimLeft.position.set(0, -3.0, 14.0);
    faceLeft.add(rimLeft);

    tagObject(faceLeft, "Outer Case (Left Panel & Mouthpiece Port)", "Double click to open case and inspect internal microfluidics.", "Double Click to Open", "case");
    outerCaseGroup.add(faceLeft);

    // 4. RIGHT FACE (X = +Right)
    faceRight = new THREE.Group();
    faceRight.name = "Case_Face_Right";
    faceRight.position.set(cx + W / 2, cy, cz);
    const rightPlate = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerCaseMat);
    faceRight.add(rightPlate);
    tagObject(faceRight, "Outer Case (Right Panel)", "Double click to open case and inspect internal microfluidics.", "Double Click to Open", "case");
    outerCaseGroup.add(faceRight);

    // 5. BACK FACE (Z = -Back)
    faceBack = new THREE.Group();
    faceBack.name = "Case_Face_Back";
    faceBack.position.set(cx, cy, cz - D / 2);

    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), outerCaseMat);
    faceBack.add(backPlate);

    cartridgeHatchDoor = new THREE.Group();
    cartridgeHatchDoor.name = "Cartridge_Service_Hatch";
    cartridgeHatchDoor.position.set(-46.0, -45.0, -0.2);

    const hatchPanel = new THREE.Mesh(new THREE.BoxGeometry(36.0, 26.0, 2.5), hatchPanelMat);
    cartridgeHatchDoor.add(hatchPanel);

    [-6, 0, 6].forEach(gy => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(24.0, 1.2, 0.8), hatchRibMat);
      rib.position.set(0, gy, -1.3);
      cartridgeHatchDoor.add(rib);
    });

    tagObject(cartridgeHatchDoor, "Cartridge Service Hatch", "Protective sliding door covering the 3 reagent cartridges.", "Click to Open Hatch", "hatch");
    faceBack.add(cartridgeHatchDoor);

    tagObject(faceBack, "Outer Case (Rear Panel & Service Bay)", "Double click to open case and inspect internal microfluidics.", "Double Click to Open", "case");
    outerCaseGroup.add(faceBack);

    // 6. FRONT FACE (Z = +Front) — Carries Full Front-Face Screen
    faceFront = new THREE.Group();
    faceFront.name = "Case_Face_Front";
    faceFront.position.set(cx, cy, cz + D / 2);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(W - 2.0, H - 2.0, 1.8), displayBezelMat);
    bezel.position.set(0, 0, -0.9);
    faceFront.add(bezel);

    screenFaceMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
      transparent: true,
      opacity: 1.0
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 4.0, H - 4.0), screenFaceMat);
    screen.position.set(0, 0, 0.05);
    faceFront.add(screen);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(W, 2.0, 2.0), screenFrameMat);
    frameTop.position.set(0, H / 2 - 1.0, 0);
    faceFront.add(frameTop);

    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(W, 2.0, 2.0), screenFrameMat);
    frameBot.position.set(0, -H / 2 + 1.0, 0);
    faceFront.add(frameBot);

    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(2.0, H, 2.0), screenFrameMat);
    frameLeft.position.set(-W / 2 + 1.0, 0, 0);
    faceFront.add(frameLeft);

    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(2.0, H, 2.0), screenFrameMat);
    frameRight.position.set(W / 2 - 1.0, 0, 0);
    faceFront.add(frameRight);

    tagObject(faceFront, "Front Analytics Dashboard", "Real-time tactical breath telemetry and sensor readout.", "Double Click to Open", "case");
    outerCaseGroup.add(faceFront);

    scene.add(outerCaseGroup);
  }

  function toggleCase(forceState = null) {
    const targetOpen = forceState !== null ? forceState : !isCaseOpen;
    if (targetOpen === isCaseOpen) return;
    isCaseOpen = targetOpen;

    const cx = 28.0;
    const cy = 11.0;
    const cz = -14.0;
    const W = 144.0;
    const H = 120.0;
    const D = 68.0;
    const explodeDist = 70.0;

    // Collect all case & accessory materials for unified fade
    const caseMaterials = [];
    if (outerCaseGroup) {
      outerCaseGroup.traverse((child) => {
        if (child.isMesh && child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => { if (!caseMaterials.includes(m)) caseMaterials.push(m); });
          } else {
            if (!caseMaterials.includes(child.material)) caseMaterials.push(child.material);
          }
        }
      });
    }

    if (window.gsap) {
      if (isCaseOpen) {
        // Move all 6 faces outward
        gsap.to(faceFront.position, { z: cz + D / 2 + explodeDist, duration: 0.8, ease: "power2.out" });
        gsap.to(faceBack.position, { z: cz - D / 2 - explodeDist, duration: 0.8, ease: "power2.out" });
        gsap.to(faceTop.position, { y: cy + H / 2 + explodeDist, duration: 0.8, ease: "power2.out" });
        gsap.to(faceBottom.position, { y: cy - H / 2 - explodeDist, duration: 0.8, ease: "power2.out" });
        gsap.to(faceLeft.position, { x: cx - W / 2 - explodeDist, duration: 0.8, ease: "power2.out" });
        gsap.to(faceRight.position, { x: cx + W / 2 + explodeDist, duration: 0.8, ease: "power2.out" });

        // Fade out ALL outer case, solar panel, and screen materials smoothly to 0
        caseMaterials.forEach(mat => {
          mat.transparent = true;
          gsap.to(mat, { opacity: 0.0, duration: 0.65, ease: "power2.out" });
        });

        gsap.to({}, {
          duration: 0.70,
          onComplete: () => {
            outerCaseGroup.visible = false;
          }
        });

        labelCase.textContent = "Case: Off";
        btnToggleCase.classList.remove('active');
      } else {
        outerCaseGroup.visible = true;

        // Move all 6 faces back
        gsap.to(faceFront.position, { z: cz + D / 2, duration: 0.8, ease: "power2.out" });
        gsap.to(faceBack.position, { z: cz - D / 2, duration: 0.8, ease: "power2.out" });
        gsap.to(faceTop.position, { y: cy + H / 2, duration: 0.8, ease: "power2.out" });
        gsap.to(faceBottom.position, { y: cy - H / 2, duration: 0.8, ease: "power2.out" });
        gsap.to(faceLeft.position, { x: cx - W / 2, duration: 0.8, ease: "power2.out" });
        gsap.to(faceRight.position, { x: cx + W / 2, duration: 0.8, ease: "power2.out" });

        // Fade in all materials back to their resting opacities
        caseMaterials.forEach(mat => {
          let targetOp = 1.0;
          if (mat === outerCaseMat) {
            targetOp = currentMode === 'solid' ? 0.96 : 0.10;
          } else if (mat === solarGlassMat) {
            targetOp = 0.35;
          }
          gsap.to(mat, { opacity: targetOp, duration: 0.75, ease: "power2.out" });
        });

        labelCase.textContent = "Case: On";
        btnToggleCase.classList.add('active');
      }
    }
  }

  function toggleSpreadParts() {
    isPartsSpread = !isPartsSpread;

    if (window.gsap) {
      if (isPartsSpread) {
        if (!isCaseOpen) toggleCase(true);

        wireHarnessGroup.visible = false;
        clampGroup.visible = false;

        gsap.to(groupMouthpiece.position, { x: -50, duration: 1.0, ease: "power2.out" });
        gsap.to(groupIntakeChamber.position, { x: -20, duration: 1.0, ease: "power2.out" });
        gsap.to(groupLogicGate.position, { y: 45, duration: 1.0, ease: "power2.out" });
        gsap.to(groupUpperBridgeAero.position, { x: 25, y: 35, duration: 1.0, ease: "power2.out" });
        gsap.to(groupPumps.position, { x: -25, y: 30, z: -20, duration: 1.0, ease: "power2.out" });
        gsap.to(groupSensorPlumbing.position, { x: 50, y: -20, z: -15, duration: 1.0, ease: "power2.out" });
        gsap.to(groupElectronics.position, { y: -40, z: -30, duration: 1.0, ease: "power2.out" });
        gsap.to(reservoirRackGroup.position, { x: -40, y: -35, z: 20, duration: 1.0, ease: "power2.out" });

        labelSpread.textContent = "Reassemble Parts";
        btnToggleSpread.classList.add('active');
      } else {
        gsap.to(groupMouthpiece.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(groupIntakeChamber.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(groupLogicGate.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(groupUpperBridgeAero.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(groupPumps.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(groupSensorPlumbing.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(groupElectronics.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });
        gsap.to(reservoirRackGroup.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out", onComplete: () => {
          if (isWiresVisible) {
            wireHarnessGroup.visible = true;
            clampGroup.visible = true;
          }
        }});

        labelSpread.textContent = "Spread Parts";
        btnToggleSpread.classList.remove('active');
      }
    }
  }

  function toggleWires() {
    isWiresVisible = !isWiresVisible;
    wireHarnessGroup.visible = isWiresVisible;
    clampGroup.visible = isWiresVisible;

    labelWires.textContent = isWiresVisible ? "Wires: Visible" : "Wires: Hidden";
    btnToggleWires.classList.toggle('active', isWiresVisible);
  }

  function toggleHatchDoor() {
    isHatchOpen = !isHatchOpen;
    if (window.gsap) {
      const targetY = isHatchOpen ? -70.0 : -45.0;
      gsap.to(cartridgeHatchDoor.position, {
        y: targetY,
        duration: 0.7,
        ease: "power2.out"
      });
    }
  }

  function replaceCartridge(type) {
    if (isReplacingCartridge) return;
    const cart = cartridgeGroups[type];
    if (!cart) return;

    isReplacingCartridge = true;
    if (!isHatchOpen) toggleHatchDoor();

    const origY = cart.position.y;
    const origZ = cart.position.z;

    if (window.gsap) {
      const tl = gsap.timeline({
        onComplete: () => {
          isReplacingCartridge = false;
        }
      });

      tl.to(cart.position, { z: origZ - 18, duration: 0.5, ease: "power2.out" })
        .to(cart.position, { y: origY - 30, opacity: 0, duration: 0.5, ease: "power2.in" })
        .set(cart.position, { y: origY + 30 })
        .to(cart.position, { y: origY, duration: 0.5, ease: "power2.out" })
        .to(cart.position, { z: origZ, duration: 0.5, ease: "power2.out" });
    }
  }

  function onPointerMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const interactables = [];
    if (outerCaseGroup && outerCaseGroup.visible) interactables.push(outerCaseGroup);
    if (fullAssemblyGroup) interactables.push(fullAssemblyGroup);

    const intersects = raycaster.intersectObjects(interactables, true);

    if (intersects.length > 0) {
      let obj = intersects[0].object;
      while (obj && (!obj.userData || !obj.userData.name) && obj.parent && obj !== scene) {
        obj = obj.parent;
      }

      hoveredObject = obj;
      const data = obj.userData || {};

      tooltipTitle.textContent = data.name || "Microfluidic Subsystem";
      tooltipUse.textContent = data.use || "Engineered functional hardware component.";

      if (data.action) {
        tooltipAction.textContent = data.action;
        tooltipAction.classList.remove('hidden');
      } else {
        tooltipAction.classList.add('hidden');
      }

      partTooltip.style.left = \`\${event.clientX}px\`;
      partTooltip.style.top = \`\${event.clientY}px\`;
      partTooltip.classList.remove('hidden');
      document.body.style.cursor = data.action ? 'pointer' : 'default';
    } else {
      hoveredObject = null;
      partTooltip.classList.add('hidden');
      document.body.style.cursor = 'default';
    }
  }

  function onSceneDoubleClick(event) {
    toggleCase();
  }

  function onSceneClick(event) {
    if (!hoveredObject || !hoveredObject.userData) return;
    const data = hoveredObject.userData;

    if (data.type === 'hatch') {
      toggleHatchDoor();
    } else if (data.type === 'cartridge') {
      replaceCartridge(data.id);
    }
  }

  function initUI() {
    if (btnSolid) btnSolid.addEventListener('click', () => setMode('solid'));
    if (btnXray) btnXray.addEventListener('click', () => setMode('xray'));
    if (btnToggleCase) {
      btnToggleCase.classList.add('active');
      btnToggleCase.addEventListener('click', () => toggleCase());
    }
    if (btnToggleWires) {
      btnToggleWires.classList.add('active');
      btnToggleWires.addEventListener('click', () => toggleWires());
    }
    if (btnToggleSpread) btnToggleSpread.addEventListener('click', () => toggleSpreadParts());
  }

  function onWindowResize() {
    const w = container.clientWidth || window.innerWidth || 1920;
    const h = container.clientHeight || window.innerHeight || 1080;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    if (frameCount % 2 === 0) {
      drawAnalyticsScreen(time);
    }
    frameCount++;

    controls.update();
    renderer.render(scene, camera);
  }
});
`;

const finalAppCode = customHeader + '\n' + buildUnifiedBody + '\n' + additionalMethods;
fs.writeFileSync('app.js', finalAppCode);
console.log('SUCCESS: Generated unified app.js with size:', finalAppCode.length, 'bytes');
