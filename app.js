/**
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

  // Modular Sub-Groups for Full Independent Exploded CAD View
  let groupMouthpiece, groupSFM3300, groupSHT45, groupIntakeTube, groupStokesCone, groupStokesTrap;
  let groupUpwardChimney, groupSDP31, groupLogicHousing, groupSCD41, groupLuminOx;
  let groupBridgeChannel, groupAeroNozzles, groupAeroMembrane, groupFluidPins, groupPneumaticValves;
  let groupPumpSolvent, groupPumpAir, groupPumpClean;
  let groupCartridgeRack, groupCartridgeSolvent, groupCartridgeClean, groupCartridgeWaste;
  let groupDropPlumbing, groupSLF3S, groupHSC;
  let groupADG704, groupADuCM355, groupCM5;
  let fluidTubingGroup, ribbon1Group, ribbon2Group, wireHarnessGroup, clampGroup, outerCaseGroup;

  // Outer Case 6-Face Groups & Interactivity State
  let faceFront, faceBack, faceTop, faceBottom, faceLeft, faceRight, cartridgeHatchDoor;
  let isCaseOpen = false;
  let isPartsSpread = false;
  let isWiresVisible = true;
  let isHatchOpen = false;
  let currentSpreadFactor = 0.0;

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
  let outerCaseMat, screenBezelMat, screenFaceMat, kaptonMat, kaptonTraceMat;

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
  const btnToggleDemo = document.getElementById('btn-toggle-demo');
  const labelCase = document.getElementById('label-case');
  const labelWires = document.getElementById('label-wires');
  const labelSpread = document.getElementById('label-spread');
  const labelDemo = document.getElementById('label-demo');
  const sliderSpread = document.getElementById('slider-spread');
  const labelSpreadPct = document.getElementById('label-spread-pct');
  const partTooltip = document.getElementById('part-tooltip');
  const tooltipTitle = document.getElementById('tooltip-title');
  const tooltipUse = document.getElementById('tooltip-use');

  // Demo Flow HUD Elements
  const demoFlowHud = document.getElementById('demo-flow-hud');
  const demoStageIndicator = document.getElementById('demo-stage-indicator');
  const demoTitle = document.getElementById('demo-title');
  const demoDesc = document.getElementById('demo-desc');
  const demoProgressFill = document.getElementById('demo-progress-fill');
  const demoBtnPrev = document.getElementById('demo-btn-prev');
  const demoBtnPlay = document.getElementById('demo-btn-play');
  const demoBtnNext = document.getElementById('demo-btn-next');
  const demoBtnSpeed = document.getElementById('demo-btn-speed');
  const demoBtnClose = document.getElementById('demo-btn-close');
  const demoPlayIcon = document.getElementById('demo-play-icon');

  let demoFlowEngine;
  const clock = new THREE.Clock();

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
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const topLeftKey = new THREE.DirectionalLight(0xffffff, 0.85);
    topLeftKey.position.set(-30, 80, 80);
    scene.add(topLeftKey);

    const rightRim = new THREE.DirectionalLight(0xffffff, 0.55);
    rightRim.position.set(120, 40, -40);
    scene.add(rightRim);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.25);
    fillLight.position.set(30, -60, 50);
    scene.add(fillLight);

    initMaterials();
    initScreenTexture();
    buildUnifiedAssembly();
    buildOuterCase();

    demoFlowEngine = new DemoFlowEngine();
    scene.add(demoFlowEngine.group);

    setMode('xray');

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('dblclick', onSceneDoubleClick);
    window.addEventListener('click', onSceneClick);
  }

function buildUnifiedAssembly() {
    fullAssemblyGroup = new THREE.Group();
    fullAssemblyGroup.name = "Complete_Unified_NarcoBreathe_Assembly";

        // Initialize Modular Sub-Groups for Complete Individual Separation
    groupMouthpiece = new THREE.Group(); groupMouthpiece.name = "Group_Mouthpiece";
    groupSFM3300 = new THREE.Group(); groupSFM3300.name = "Group_SFM3300_Flow_Sensor";
    groupSHT45 = new THREE.Group(); groupSHT45.name = "Group_SHT45_Sensor";
    groupIntakeTube = new THREE.Group(); groupIntakeTube.name = "Group_Intake_Tube";
    groupStokesCone = new THREE.Group(); groupStokesCone.name = "Group_Stokes_Cone";
    groupStokesTrap = new THREE.Group(); groupStokesTrap.name = "Group_Stokes_Trap";

    groupUpwardChimney = new THREE.Group(); groupUpwardChimney.name = "Group_Upward_Chimney";
    groupSDP31 = new THREE.Group(); groupSDP31.name = "Group_SDP31_Sensor";
    groupLogicHousing = new THREE.Group(); groupLogicHousing.name = "Group_Logic_Housing";
    groupSCD41 = new THREE.Group(); groupSCD41.name = "Group_SCD41_Sensor";
    groupLuminOx = new THREE.Group(); groupLuminOx.name = "Group_LuminOx_Sensor";

    groupBridgeChannel = new THREE.Group(); groupBridgeChannel.name = "Group_Bridge_Channel";
    groupAeroNozzles = new THREE.Group(); groupAeroNozzles.name = "Group_AeroCapture_Nozzles";
    groupAeroMembrane = new THREE.Group(); groupAeroMembrane.name = "Group_Porous_Membrane";
    groupFluidPins = new THREE.Group(); groupFluidPins.name = "Group_Fluid_Pins";
    groupPneumaticValves = new THREE.Group(); groupPneumaticValves.name = "Group_Pneumatic_Valves";

    groupPumpSolvent = new THREE.Group(); groupPumpSolvent.name = "Group_Pump_Solvent";
    groupPumpAir = new THREE.Group(); groupPumpAir.name = "Group_Pump_Air";
    groupPumpClean = new THREE.Group(); groupPumpClean.name = "Group_Pump_Clean";

    groupCartridgeRack = new THREE.Group(); groupCartridgeRack.name = "Group_Cartridge_Rack";
    groupCartridgeSolvent = new THREE.Group(); groupCartridgeSolvent.name = "Group_Cartridge_Solvent";
    groupCartridgeClean = new THREE.Group(); groupCartridgeClean.name = "Group_Cartridge_Clean";
    groupCartridgeWaste = new THREE.Group(); groupCartridgeWaste.name = "Group_Cartridge_Waste";

    groupDropPlumbing = new THREE.Group(); groupDropPlumbing.name = "Group_Drop_Plumbing";
    groupSLF3S = new THREE.Group(); groupSLF3S.name = "Group_SLF3S_Sensor";
    groupHSC = new THREE.Group(); groupHSC.name = "Group_HSC_Sensor";

    groupADG704 = new THREE.Group(); groupADG704.name = "Group_Tier1_ADG704";
    groupADuCM355 = new THREE.Group(); groupADuCM355.name = "Group_Tier2_ADuCM355";
    groupCM5 = new THREE.Group(); groupCM5.name = "Group_Tier3_CM5";

    fluidTubingGroup = new THREE.Group(); fluidTubingGroup.name = "Group_Fluid_Tubing";
    wireHarnessGroup = new THREE.Group(); wireHarnessGroup.name = "Group_Wire_Harness";
    clampGroup = new THREE.Group(); clampGroup.name = "Group_Wire_Clamps";

    const r5 = 5.0;   // Outer pipe radius (10mm OD)
    const r5In = 4.0; // Inner pipe radius (8mm ID)

    // =========================================================================
    // PART 0: SENSIRION SFM3300-AW RESPIRATORY MASS FLOW SENSOR MOUTHPIECE
    // Spans X = -40.0 to X = 0.0 (Centered at Y = 17.0, Z = 0.0)
    // Connects seamlessly to the intake entrance at X = 0.0
    // =========================================================================
    const sfmGroup = new THREE.Group();
    sfmGroup.name = "Sensirion_SFM3300_Mouthpiece";
    sfmGroup.position.set(0, 17.0, 0);

    // 1. Outer Pneumatic Shell (Clear Tube: X = -40 to 0, R = 8mm, Center = -20)
    const sfmClearMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.0,
      opacity: 0.30,
      roughness: 0.05,
      metalness: 0.05,
      ior: 1.50,
      thickness: 1.5,
      transparent: true,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      side: THREE.DoubleSide
    });

    const sfmSmokedMat = new THREE.MeshPhysicalMaterial({
      color: 0x222222,
      opacity: 0.75,
      transmission: 0.0,
      roughness: 0.25,
      metalness: 0.10,
      ior: 1.48,
      transparent: true,
      side: THREE.DoubleSide
    });

    const sfmSaddleMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.90,
      metalness: 0.10
    });

    const sfmPcbMat = new THREE.MeshStandardMaterial({
      color: 0x8b9b42,
      roughness: 0.60,
      metalness: 0.20
    });

    const sfmGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.20
    });

    const sfmChipMat = new THREE.MeshStandardMaterial({
      color: 0x181818,
      roughness: 0.40,
      metalness: 0.30
    });

    const sfmSilverMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.15
    });

    const sfmTraceMat = new THREE.MeshStandardMaterial({
      color: 0xcaa225,
      metalness: 0.80,
      roughness: 0.30
    });

    // Outer clear cylinder (R = 8.0, Length = 44.0, X = -44.0 to 0.0)
    const sfmOuterShell = new THREE.Mesh(
      new THREE.CylinderGeometry(8.0, 8.0, 44.0, 48, 1, true),
      sfmClearMat
    );
    sfmOuterShell.rotation.z = Math.PI / 2;
    sfmOuterShell.position.set(-22.0, 0, 0);
    sfmGroup.add(sfmOuterShell);

    // Inlet Interface Collar Rim at X = -44.0 (mating with case wall aperture)
    const sfmLipRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.0, 0.7, 16, 48),
      sfmClearMat
    );
    sfmLipRing.rotation.y = Math.PI / 2;
    sfmLipRing.position.set(-44.0, 0, 0);
    sfmGroup.add(sfmLipRing);

    const sfmLipBand = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 8.6, 1.5, 48, 1, true),
      sfmClearMat
    );
    sfmLipBand.rotation.z = Math.PI / 2;
    sfmLipBand.position.set(-43.5, 0, 0);
    sfmGroup.add(sfmLipBand);

    // Downstream joint rim at X = 0
    const sfmJointRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.0, 0.4, 16, 48),
      sfmClearMat
    );
    sfmJointRing.rotation.y = Math.PI / 2;
    sfmJointRing.position.set(0.0, 0, 0);
    sfmGroup.add(sfmJointRing);

    // 2. Inner Flow Channel (Dark Suspended Core: X = -44.0 to 0.0, R = 4.5mm, Hollow)
    const sfmInnerCore = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.5, 44.0, 48, 1, true),
      sfmSmokedMat
    );
    sfmInnerCore.rotation.z = Math.PI / 2;
    sfmInnerCore.position.set(-22.0, 0, 0);
    sfmGroup.add(sfmInnerCore);

    // Centering spacers (between R=4.5 and R=8.0, leaving inner R=4.5 lumen 100% hollow)
    [-32.0, -8.0].forEach(sx => {
      [6.25, -6.25].forEach(pz => {
        const spacer = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 1.0, 3.5),
          sfmSmokedMat
        );
        spacer.position.set(sx, 0, pz);
        sfmGroup.add(spacer);
      });
    });

    // 3. Central Saddle (Hollowed-Out Black Housing: 16x12x14mm with R=4.5mm cylindrical lumen through middle)
    // Upper Saddle Bridge Block (Y = 4.5 to 12.0, height = 7.5mm, center Y = 8.25)
    const saddleBridge = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 7.5, 14.0),
      sfmSaddleMat
    );
    saddleBridge.position.set(-20.0, 8.25, 0);
    sfmGroup.add(saddleBridge);

    // Left and Right Flanking Legs (Z = ±5.75, Y = 0 to 4.5, height = 4.5mm, center Y = 2.25)
    const saddleLegL = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 4.5, 2.5),
      sfmSaddleMat
    );
    saddleLegL.position.set(-20.0, 2.25, -5.75);
    sfmGroup.add(saddleLegL);

    const saddleLegR = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 4.5, 2.5),
      sfmSaddleMat
    );
    saddleLegR.position.set(-20.0, 2.25, 5.75);
    sfmGroup.add(saddleLegR);

    // 4. PCB & Gold Contacts (On Top Face of Black Box at Y = 12.0)
    const sfmPcb = new THREE.Mesh(
      new THREE.BoxGeometry(12.0, 0.30, 10.0),
      sfmPcbMat
    );
    sfmPcb.position.set(-20.0, 12.15, 0);
    sfmGroup.add(sfmPcb);

    const sfmPcbBorder = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.08, 10.2),
      sfmTraceMat
    );
    sfmPcbBorder.position.set(-20.0, 12.20, 0);
    sfmGroup.add(sfmPcbBorder);

    // 5 Distinct Metallic Gold Contact Pads along top edge (Z = -3.6)
    [-4.0, -2.0, 0.0, 2.0, 4.0].forEach(gx => {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.12, 1.8),
        sfmGoldMat
      );
      pad.position.set(-20.0 + gx, 12.35, -3.6);
      sfmGroup.add(pad);
    });

    // Gold traces
    [-3.0, -1.0, 1.0, 3.0].forEach(tx => {
      const trace = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.04, 2.8),
        sfmTraceMat
      );
      trace.position.set(-20.0 + tx, 12.32, -1.2);
      sfmGroup.add(trace);
    });

    // Flow Sensor Microchip IC (3 x 2 x 1 mm) centered on the green plane
    const sfmChip = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 1.0, 2.0),
      sfmChipMat
    );
    sfmChip.position.set(-20.0, 12.8, 0.4);
    sfmGroup.add(sfmChip);

    // SMD component next to chip
    const sfmSmdCap = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.5, 0.8),
      sfmSilverMat
    );
    sfmSmdCap.position.set(-17.2, 12.5, 0.4);
    sfmGroup.add(sfmSmdCap);

    // Silver Glue / Epoxy Dots (Radius 0.5mm) on left and right edges
    const glueDot1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), sfmSilverMat);
    glueDot1.position.set(-26.8, 12.2, 0);
    sfmGroup.add(glueDot1);

    const glueDot2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), sfmSilverMat);
    glueDot2.position.set(-13.2, 12.2, 0);
    sfmGroup.add(glueDot2);

    tagObject(sfmGroup, "Sensirion SFM3300-AW", "Measures respiratory mass flow rate and total breath volume.");
    groupSFM3300.add(sfmGroup);

    // =========================================================================
    // DISPOSABLE SANITARY MOUTHPIECE (Detachable Single-Use Breath Intake Port)
    // Plugs into case port at X = -44.0, extends outward to X = -72.0 at Y = 17.0, Z = 0.0
    // Clicking on it slides it out and makes it disappear cleanly.
    // =========================================================================
    const mpClearMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2f1ff,
      transmission: 0.15,
      opacity: 0.70,
      transparent: true,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide
    });

    const mpGasketMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Medical blue silicone O-ring seal
      roughness: 0.50,
      metalness: 0.10
    });

    const mpFilterMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.90,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });

    const mpBiteGripMat = new THREE.MeshPhysicalMaterial({
      color: 0xcfe2fe,
      transmission: 0.20,
      opacity: 0.80,
      transparent: true,
      roughness: 0.25,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    // 1. Male Insertion Spigot (fits through case port X = -44.0 to -40.0)
    const mpSpigot = new THREE.Mesh(
      new THREE.CylinderGeometry(7.8, 7.8, 4.0, 32, 1, true),
      mpClearMat
    );
    mpSpigot.rotation.z = Math.PI / 2;
    mpSpigot.position.set(-42.0, 17.0, 0);
    groupMouthpiece.add(mpSpigot);

    // 2. Silicone O-Ring Sealing Gasket (at X = -44.5)
    const mpGasket = new THREE.Mesh(
      new THREE.TorusGeometry(8.1, 0.6, 16, 32),
      mpGasketMat
    );
    mpGasket.rotation.y = Math.PI / 2;
    mpGasket.position.set(-44.5, 17.0, 0);
    groupMouthpiece.add(mpGasket);

    // 3. Flanged Collar / Quick-Release Rim (at X = -46.0)
    const mpFlange = new THREE.Mesh(
      new THREE.CylinderGeometry(9.6, 9.6, 2.0, 32),
      mpClearMat
    );
    mpFlange.rotation.z = Math.PI / 2;
    mpFlange.position.set(-46.0, 17.0, 0);
    groupMouthpiece.add(mpFlange);

    const mpFlangeBevel = new THREE.Mesh(
      new THREE.TorusGeometry(9.6, 0.5, 16, 32),
      mpClearMat
    );
    mpFlangeBevel.rotation.y = Math.PI / 2;
    mpFlangeBevel.position.set(-46.0, 17.0, 0);
    groupMouthpiece.add(mpFlangeBevel);

    // 4. Hydrophobic Anti-Saliva Membrane Filter Disc (at X = -47.0 inside lumen)
    const mpFilter = new THREE.Mesh(
      new THREE.CircleGeometry(6.5, 24),
      mpFilterMat
    );
    mpFilter.rotation.y = Math.PI / 2;
    mpFilter.position.set(-47.0, 17.0, 0);
    groupMouthpiece.add(mpFilter);

    // 5. Conical Saliva Trap / Condensation Baffle Ring (at X = -51.0)
    const mpBaffle = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 7.2, 3.0, 24, 1, true),
      mpClearMat
    );
    mpBaffle.rotation.z = -Math.PI / 2;
    mpBaffle.position.set(-51.0, 17.0, 0);
    groupMouthpiece.add(mpBaffle);

    // 6. Main Tapered Barrel (from X = -47.0 to X = -60.0)
    const mpBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 7.5, 13.0, 32, 1, true),
      mpClearMat
    );
    mpBarrel.rotation.z = Math.PI / 2;
    mpBarrel.position.set(-53.5, 17.0, 0);
    groupMouthpiece.add(mpBarrel);

    // External Ergonomic Grip Ribs (4 radial ridges for finger grip)
    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(ang => {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(7.0, 0.6, 0.8),
        mpBiteGripMat
      );
      rib.position.set(-54.0, 17.0 + Math.cos(ang) * 8.6, Math.sin(ang) * 8.6);
      rib.rotation.x = ang;
      groupMouthpiece.add(rib);
    });

    // 7. Flared Ergonomic Bite Grip & Mouth Tip (from X = -60.0 to X = -72.0)
    const mpTipGeom = new THREE.CylinderGeometry(6.5, 8.6, 12.0, 32, 1, true);
    mpTipGeom.scale(1.35, 1.0, 0.70); // Oval cross-section: wide horizontally, thinner vertically
    const mpTip = new THREE.Mesh(mpTipGeom, mpBiteGripMat);
    mpTip.rotation.z = Math.PI / 2;
    mpTip.position.set(-66.0, 17.0, 0);
    groupMouthpiece.add(mpTip);

    // Ergonomic Bite Tabs on top and bottom of mouth tip
    const biteTabTop = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.9, 10.0),
      mpGasketMat
    );
    biteTabTop.position.set(-65.0, 17.0 + 5.2, 0);
    groupMouthpiece.add(biteTabTop);

    const biteTabBot = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.9, 10.0),
      mpGasketMat
    );
    biteTabBot.position.set(-65.0, 17.0 - 5.2, 0);
    groupMouthpiece.add(biteTabBot);

    // Smooth Flared Lip Bezel Rim at Tip (X = -72.0)
    const tipRingGeom = new THREE.TorusGeometry(6.5, 0.8, 16, 32);
    tipRingGeom.scale(1.35, 0.70, 1.0);
    const mpTipRing = new THREE.Mesh(tipRingGeom, mpBiteGripMat);
    mpTipRing.rotation.y = Math.PI / 2;
    mpTipRing.position.set(-72.0, 17.0, 0);
    groupMouthpiece.add(mpTipRing);

    tagObject(groupMouthpiece, "Disposable Sanitary Mouthpiece", "Single-use ergonomic breath intake port with integrated saliva trap.", null, "mouthpiece");

    // =========================================================================
    // PART 1: LOWER SALIVA & AEROSOL SEPARATOR & SAP TRAP (Y = 17)
    // =========================================================================

    // (A) Main Intake Tube ("blow in air ->"): 100% CLEAN, EMPTY & HOLLOW
    // Spans from X = 0.0 to X = 0.0 (Seamless connection from SFM3300 at X = 0)

    // (B) T-Junction Base Connector at [0, 17, 0]: Completely hollow, clean intersection (NO FLOATING SPHERE)

    // (C) Horizontal Pipe Continuation: from X = 0 to X = 40 (Length = 40)
    const horizContOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(r5, r5, 40.0, 32, 1, true),
      acrylicMat
    );
    horizContOuter.rotation.z = -Math.PI / 2;
    horizContOuter.position.set(20.0, 17.0, 0);
    groupIntakeTube.add(horizContOuter);

    const horizContInner = new THREE.Mesh(
      new THREE.CylinderGeometry(r5In, r5In, 40.0, 32, 1, true),
      acrylicMat
    );
    horizContInner.rotation.z = -Math.PI / 2;
    horizContInner.position.set(20.0, 17.0, 0);
    groupIntakeTube.add(horizContInner);

    // =========================================================================
    // SENSIRION SHT45: Microscopic Temperature & Humidity Sensor
    // Mounted flush into front outer wall of horizontal intake at [10.0, 17, 5.25]
    // =========================================================================
    const shtGroup = new THREE.Group();
    shtGroup.name = "Sensirion_SHT45_Sensor";
    shtGroup.position.set(10.0, 17.0, 5.25);

    const shtBodyMat = new THREE.MeshStandardMaterial({
      color: 0x2e2e2e,
      roughness: 0.70,
      metalness: 0.25
    });

    const shtGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.30
    });

    // 1. Main Square DFN Package (1.5 x 1.5 x 0.5 mm)
    const shtBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.5), shtBodyMat);
    shtGroup.add(shtBody);

    // 2. Circular Sensing Window Cavity & Gold Membrane in Center
    const shtCavity = new THREE.Mesh(
      new THREE.RingGeometry(0.26, 0.44, 24),
      new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.85 })
    );
    shtCavity.position.set(0, 0, 0.26);
    shtGroup.add(shtCavity);

    const shtMembrane = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), shtGoldMat);
    shtMembrane.position.set(0, 0, 0.24);
    shtGroup.add(shtMembrane);

    // 3. Gold Solder Pads (4 side pads)
    [-0.74, 0.74].forEach(px => {
      [-0.42, 0.42].forEach(py => {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.30, 0.48),
          new THREE.MeshStandardMaterial({ color: 0xe6c200, metalness: 0.95, roughness: 0.35 })
        );
        pad.position.set(px, py, 0);
        shtGroup.add(pad);
      });
    });

    // 4. Pin 1 Dot
    const shtPin1 = new THREE.Mesh(
      new THREE.CircleGeometry(0.08, 12),
      new THREE.MeshBasicMaterial({ color: 0x888888 })
    );
    shtPin1.position.set(0.52, 0.52, 0.26);
    shtGroup.add(shtPin1);

    tagObject(shtGroup, "Sensirion SHT45", "Monitors breath sample temperature and relative humidity.");
    groupSHT45.add(shtGroup);

    // (D) Arrowhead Saliva Funnel: from X = 40 to X = 50 (Length = 10, positioned directly before SAP box)
    const rArrowFlareOut = 9.0;
    const rArrowFlareIn = 7.8;
    const rOrificeOut = 2.0;
    const rOrificeIn = 1.0;
    const funnelLen = 10.0;

    // Rear Baffle Step Face at X = 40
    const arrowBackStep = new THREE.Mesh(new THREE.RingGeometry(r5, rArrowFlareOut, 32), acrylicMat);
    arrowBackStep.rotation.y = Math.PI / 2;
    arrowBackStep.position.set(40.0, 17.0, 0);
    groupStokesCone.add(arrowBackStep);

    // Tapering Funnel Cone
    const arrowConeOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeOut, rArrowFlareOut, funnelLen, 32, 1, true),
      acrylicMat
    );
    arrowConeOuter.rotation.z = -Math.PI / 2;
    arrowConeOuter.position.set(45.0, 17.0, 0); // X: 40 -> 50
    tagObject(arrowConeOuter, "Inertial Separation Cone", "Accelerates breath airflow to separate saliva droplets into the trap."); groupStokesCone.add(arrowConeOuter);

    const arrowConeInner = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeIn, rArrowFlareIn, funnelLen, 32, 1, true),
      acrylicMat
    );
    arrowConeInner.rotation.z = -Math.PI / 2;
    arrowConeInner.position.set(45.0, 17.0, 0);
    groupStokesCone.add(arrowConeInner);

    // (E) Narrow Orifice Throat (Anti-Splash Lock): from X = 50 to X = 54 (Length = 4)
    const throatOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeOut, rOrificeOut, 4.0, 24, 1, true),
      acrylicMat
    );
    throatOuter.rotation.z = -Math.PI / 2;
    throatOuter.position.set(52.0, 17.0, 0);
    tagObject(throatOuter, "Venturi Throat Channel", "Constricts flow to measure aerodynamic differential pressure."); groupStokesCone.add(throatOuter);

    const throatInner = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeIn, rOrificeIn, 4.0, 24, 1, true),
      acrylicMat
    );
    throatInner.rotation.z = -Math.PI / 2;
    throatInner.position.set(52.0, 17.0, 0);
    groupStokesCone.add(throatInner);

    // (F) Replaceable Rectangular Sealed Waste Chamber with SAP Lining: from X = 54 to X = 72 (Flush with device end)
    const wasteW = 18.0, wasteH = 15.0, wasteD = 15.0, wasteWall = 1.2;
    
    // Outer Transparent Chamber Box
    const wasteBoxOuter = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW, wasteH, wasteD),
      acrylicMat
    );
    wasteBoxOuter.position.set(63.0, 17.0, 0);
    tagObject(wasteBoxOuter, "Saliva & Condensation Trap", "Inertial moisture and saliva barrier protecting downstream sensors."); groupStokesTrap.add(wasteBoxOuter);

    // Inner Cavity
    const wasteBoxInner = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2, wasteH - wasteWall * 2, wasteD - wasteWall * 2),
      acrylicMat
    );
    wasteBoxInner.position.set(63.0, 17.0, 0);
    groupStokesTrap.add(wasteBoxInner);

    // Internal SAP Polymer Solidification Lining
    const sapThickness = 1.8;
    
    // Top & Bottom SAP Layer
    const sapTop = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, sapThickness, wasteD - wasteWall * 2 - 0.4),
      sapMat
    );
    sapTop.position.set(63.0, 17.0 + (wasteH / 2) - wasteWall - (sapThickness / 2), 0);
    groupStokesTrap.add(sapTop);

    const sapBottom = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, sapThickness, wasteD - wasteWall * 2 - 0.4),
      sapMat
    );
    sapBottom.position.set(63.0, 17.0 - (wasteH / 2) + wasteWall + (sapThickness / 2), 0);
    groupStokesTrap.add(sapBottom);

    // Rear SAP Layer
    const sapRear = new THREE.Mesh(
      new THREE.BoxGeometry(sapThickness, wasteH - wasteWall * 2 - sapThickness * 2, wasteD - wasteWall * 2 - 0.4),
      sapMat
    );
    sapRear.position.set(63.0 + (wasteW / 2) - wasteWall - (sapThickness / 2), 17.0, 0);
    groupStokesTrap.add(sapRear);

    // Side SAP Layers (+Z and -Z)
    const sapSide1 = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, wasteH - wasteWall * 2 - sapThickness * 2, sapThickness),
      sapMat
    );
    sapSide1.position.set(63.0, 17.0, (wasteD / 2) - wasteWall - (sapThickness / 2));
    groupStokesTrap.add(sapSide1);

    const sapSide2 = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, wasteH - wasteWall * 2 - sapThickness * 2, sapThickness),
      sapMat
    );
    sapSide2.position.set(63.0, 17.0, -(wasteD / 2) + wasteWall + (sapThickness / 2));
    groupStokesTrap.add(sapSide2);


    // =========================================================================
    // PART 2: UPPER SENSOR MANIFOLD & AEROCAPTURE ASSEMBLY (Y: 17 -> +67)
    // =========================================================================

    // (A) Upward Chimney: 100% CLEAN, UNOBSTRUCTED TRANSPARENT CYLINDER
    // from [20.0, 17, 0] up to [20.0, 55.0, 0] (Length = 38.0, Center = 36.0)
    // Connects seamlessly from intake pipe at Y = 17.0 into bottom floor of Logic Gate at Y = 55.0
    const vertIntakeOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(r5, r5, 38.0, 32, 1, true),
      acrylicMat
    );
    vertIntakeOuter.position.set(20.0, 36.0, 0);
    tagObject(vertIntakeOuter, "Vertical Capnography Duct", "Duct routing breath upward into capnography and oxygen sensors."); groupUpwardChimney.add(vertIntakeOuter);

    const vertIntakeInner = new THREE.Mesh(
      new THREE.CylinderGeometry(r5In, r5In, 38.0, 32, 1, true),
      acrylicMat
    );
    vertIntakeInner.position.set(20.0, 36.0, 0);
    groupUpwardChimney.add(vertIntakeInner);

    // =========================================================================
    // SENSIRION SDP31: Small Black Box (5x8x2mm) on outside front glass with 2 rear chimneys
    // Positioned at X = 20.0, Y = 36.0, Z = 6.0
    // =========================================================================
    const sdpGroup = new THREE.Group();
    sdpGroup.name = "Sensirion_SDP31_Sensor";
    sdpGroup.position.set(20.0, 36.0, 6.0);

    const sdpBodyMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.85,
      metalness: 0.15
    });

    const sdpChimneyMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.70,
      metalness: 0.20
    });

    // 1. Small Black Box (5 x 8 x 2 mm) flat against outside glass
    const sdpBody = new THREE.Mesh(new THREE.BoxGeometry(5.0, 8.0, 2.0), sdpBodyMat);
    sdpGroup.add(sdpBody);

    // Left Side 4-Pin Wire Connector Socket (at X = -2.5)
    const sdpSocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 3.8, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 })
    );
    sdpSocket.position.set(-2.5, 0, 0);
    sdpGroup.add(sdpSocket);

    // 2. Two Tiny Cylinders (Chimneys) protruding from back face, piercing backwards into glass
    [2.0, -2.0].forEach(py => {
      const chimney = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.9, 1.0, 24),
        sdpChimneyMat
      );
      chimney.rotation.x = Math.PI / 2;
      chimney.position.set(0, py, -1.5);
      sdpGroup.add(chimney);

      const orifice = new THREE.Mesh(
        new THREE.CircleGeometry(0.4, 16),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      );
      orifice.position.set(0, py, -2.01);
      sdpGroup.add(orifice);
    });

    groupSDP31.add(sdpGroup);

    // (Clean 90-degree pipe intersection - NO JUNCTION SPHERES)

    // (C) 1. COMPACT FORM-FITTING LOGIC GATE HOUSING: Form-fitted to snugly enclose SCD41 & LuminOx
    // Outer: 35.5 x 12.4 x 14.4mm (X: 14.0 -> 49.5, Y: 54.8 -> 67.2) | Inner: 33.1 x 10.0 x 12.0mm
    // Centered at [31.75, 61.0, 0] — perfectly covers Chimney inlet at X = 20 and connects to Bridge at X = 49.5
    const logicHousingOuter = new THREE.Mesh(
      new THREE.BoxGeometry(35.5, 12.4, 14.4),
      acrylicMat
    );
    logicHousingOuter.position.set(31.75, 61.0, 0);
    tagObject(logicHousingOuter, "Aerodynamic Logic Gate Housing", "Enclosure isolating alveolar breath gas sensors."); groupLogicHousing.add(logicHousingOuter);

    const logicHousingInner = new THREE.Mesh(
      new THREE.BoxGeometry(33.1, 10.0, 12.0),
      acrylicMat
    );
    logicHousingInner.position.set(31.75, 61.0, 0);
    groupLogicHousing.add(logicHousingInner);

    // 2. SENSIRION SCD41 CO2 SENSOR (Left side of housing: X = 28.0, Y = 56.0 floor, Z = 0)
    const scdGroup = new THREE.Group();
    scdGroup.name = "Sensirion_SCD41_Sensor";
    scdGroup.position.set(28.0, 56.0, 0); // Resting on interior floor

    const scdPcbMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.90,
      metalness: 0.15
    });

    const scdMetalMat = new THREE.MeshStandardMaterial({
      color: 0xe0e0e0,
      metalness: 0.90,
      roughness: 0.30
    });

    const scdMembraneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1.0,
      metalness: 0.0
    });

    // SCD41 PCB Base (10 x 0.5 x 10 mm)
    const scdPcb = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.5, 10.0), scdPcbMat);
    scdPcb.position.set(0, 0.25, 0);
    scdGroup.add(scdPcb);

    // Gold Pin 1 Dot
    const scdPin1 = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.2 })
    );
    scdPin1.rotation.x = -Math.PI / 2;
    scdPin1.position.set(-4.0, 0.51, 4.0);
    scdGroup.add(scdPin1);

    // 4 Rear Gold Solder Connection Pads for I2C Wiring Harness (VDD, GND, SCL, SDA)
    [-2.5, -0.8, 0.8, 2.5].forEach(px => {
      const pad = new THREE.Mesh(
        new THREE.CircleGeometry(0.4, 16),
        new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.2 })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(px, 0.51, -4.2);
      scdGroup.add(pad);
    });

    // Black Potting Collar
    const scdCollar = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.3, 8.6),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 })
    );
    scdCollar.position.set(0, 0.65, 0);
    scdGroup.add(scdCollar);

    // SCD41 Metallic Body (8 x 6 x 8 mm)
    const scdCan = new THREE.Mesh(new THREE.BoxGeometry(8.0, 6.0, 8.0), scdMetalMat);
    scdCan.position.set(0, 3.65, 0);
    scdGroup.add(scdCan);

    // White CO2 Diffusion Membrane (5 x 0.1 x 5 mm)
    const scdMembrane = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.1, 5.0), scdMembraneMat);
    scdMembrane.position.set(0, 6.72, 0);
    scdGroup.add(scdMembrane);

    // Laser Markings Decal
    const scdDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 1.8),
      new THREE.MeshBasicMaterial({ color: 0x333333 })
    );
    scdDecal.position.set(0, 3.6, 4.02);
    scdGroup.add(scdDecal);

    tagObject(scdGroup, "Sensirion SCD41", "NDIR sensor measuring real-time capnography CO2 levels.");
    groupSCD41.add(scdGroup);

    // 3. LUMINOX OPTICAL O2 SENSOR (Mounted flush on interior floor Y = 56.0 at X = 42.0)
    const luminGroup = new THREE.Group();
    luminGroup.name = "LuminOx_O2_Sensor";
    luminGroup.position.set(42.0, 56.0, 0); // Grounded on interior floor Y = 56.0

    const luminBlueMat = new THREE.MeshStandardMaterial({
      color: 0x1565c0, // Vibrant blue polymer
      roughness: 0.70,
      metalness: 0.15
    });

    const luminLabelMat = new THREE.MeshStandardMaterial({
      color: 0xf5f5f5,
      roughness: 0.85,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    // LuminOx Body (Radius = 5mm, Height = 8mm, Base resting flush on floor Y = 0)
    const luminBody = new THREE.Mesh(
      new THREE.CylinderGeometry(5.0, 5.0, 8.0, 48),
      luminBlueMat
    );
    luminBody.position.set(0, 4.0, 0);
    luminGroup.add(luminBody);

    // White Diffusion Membrane (Radius = 4.7mm, Height = 0.4mm at top Y = 8.0)
    const luminMembrane = new THREE.Mesh(
      new THREE.CylinderGeometry(4.7, 4.7, 0.4, 48),
      scdMembraneMat
    );
    luminMembrane.position.set(0, 8.0, 0);
    luminGroup.add(luminMembrane);

    // Wrap-around label (Radius = 5.1mm, Height = 4.5mm)
    const luminLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(5.1, 5.1, 4.5, 48, 1, true),
      luminLabelMat
    );
    luminLabel.position.set(0, 4.0, 0);
    luminGroup.add(luminLabel);

    // Gold Through-Hole Solder Pin Terminals resting on the floor
    [-2.5, 2.5].forEach(px => {
      [-2.5, 2.5].forEach(pz => {
        // Gold Pin Collar
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.35, 0.8, 16),
          new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.20 })
        );
        pin.position.set(px, 0.4, pz);
        luminGroup.add(pin);

        // Gold Contact Pad on floor
        const pad = new THREE.Mesh(
          new THREE.CircleGeometry(0.7, 16),
          new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.20 })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(px, 0.02, pz);
        luminGroup.add(pad);
      });
    });

    tagObject(luminGroup, "LuminOx LOX-02", "Optical fluorescence sensor measuring breath O2 concentration.");
    groupLuminOx.add(luminGroup);

    // (D & E) SMOOTH CURVED 90° BRIDGE-TO-DROP PIPE ELBOW (X: 49.5 -> 56.0, Y: 61.0 -> 52.0, Z = 0)
    // Seamlessly transitions from Logic Gate right wall, curves smoothly 90° downward, and merges flush into AeroCapture roof
    const bridgeCurve = new THREE.CurvePath();
    bridgeCurve.add(new THREE.LineCurve3(
      new THREE.Vector3(49.5, 61.0, 0),
      new THREE.Vector3(51.0, 61.0, 0)
    ));
    const bridgeArcSteps = 24;
    for (let i = 0; i < bridgeArcSteps; i++) {
      const a1 = Math.PI / 2 - (i / bridgeArcSteps) * (Math.PI / 2);
      const a2 = Math.PI / 2 - ((i + 1) / bridgeArcSteps) * (Math.PI / 2);
      bridgeCurve.add(new THREE.LineCurve3(
        new THREE.Vector3(51.0 + 5.0 * Math.cos(a1), 56.0 + 5.0 * Math.sin(a1), 0),
        new THREE.Vector3(51.0 + 5.0 * Math.cos(a2), 56.0 + 5.0 * Math.sin(a2), 0)
      ));
    }
    bridgeCurve.add(new THREE.LineCurve3(
      new THREE.Vector3(56.0, 56.0, 0),
      new THREE.Vector3(56.0, 52.0, 0)
    ));

    const bridgeOuter = new THREE.Mesh(
      new THREE.TubeGeometry(bridgeCurve, 64, r5, 32, false),
      acrylicMat
    );
    tagObject(bridgeOuter, "AeroCapture Upper Bridge Duct", "Horizontal bridge transporting concentrated breath aerosol into impaction chamber."); groupBridgeChannel.add(bridgeOuter);

    const bridgeInner = new THREE.Mesh(
      new THREE.TubeGeometry(bridgeCurve, 64, r5In, 32, false),
      acrylicMat
    );
    groupBridgeChannel.add(bridgeInner);

    // (F) AeroCapture Main Chamber: Centered at [56.0, 42.0, 0], Dims = [32, 20, 20] (X: 40->72, Y: 32->52)
    // Right wall at X = 72.0 aligns precisely and coincides with the SAP Chamber right edge at X = 72.0
    const chW = 32.0, chH = 20.0, chD = 20.0, wall = 1.5;

    const chOuter = new THREE.Mesh(new THREE.BoxGeometry(chW, chH, chD), acrylicMat);
    chOuter.position.set(56.0, 42.0, 0);
    tagObject(chOuter, "AeroCapture Impaction Chamber", "Impaction chamber housing 21-jet nozzle array and porous capture membrane.");
    groupAeroNozzles.add(chOuter);

    const chInner = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, chH - wall * 2, chD - wall * 2),
      acrylicMat
    );
    chInner.position.set(56.0, 42.0, 0);
    groupAeroNozzles.add(chInner);

    // 1. SOLID MULTI-NOZZLE MANIFOLD PLATE: Spans across chamber ceiling at Y = 47.5
    const nozzlePlate = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, 1.2, chD - wall * 2),
      nozzlePlateMat
    );
    nozzlePlate.position.set(56.0, 47.5, 0);
    tagObject(nozzlePlate, "Micro-Nozzle Impaction Array (21-Jet Manifold)", "Accelerates incoming breath airflow through 21 precision micro-nozzles to impact and capture aerosolized drug particles onto the collection membrane.");
    groupAeroNozzles.add(nozzlePlate);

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
        tagObject(openNozzleCone, "Aerodynamic Impaction Micro-Nozzle", "Accelerates incoming breath airflow through precision micro-nozzles to impact and capture aerosolized drug particles onto the collection membrane.");
        groupAeroNozzles.add(openNozzleCone);

        // Wide polished metallic chamfered intake bevel ring on plate top surface (R = 1.45 to 1.85mm)
        const wideBevelRing = new THREE.Mesh(
          new THREE.RingGeometry(1.45, 1.85, 32),
          nozzleBevelMat
        );
        wideBevelRing.rotation.x = -Math.PI / 2;
        wideBevelRing.position.set(nx, 48.11, nz);
        groupAeroNozzles.add(wideBevelRing);

        // Wide open dark through-hole intake bore mouth (Radius 1.45mm / Diameter 2.9mm wide upward opening)
        const wideThroughBore = new THREE.Mesh(
          new THREE.CircleGeometry(1.45, 32),
          boreDarkMat
        );
        wideThroughBore.rotation.x = -Math.PI / 2;
        wideThroughBore.position.set(nx, 48.12, nz);
        groupAeroNozzles.add(wideThroughBore);

        // Bottom open nozzle jet orifice tip ring (increased size to radius 0.55 to 0.82mm at Y = 43.5)
        const botOrificeRing = new THREE.Mesh(
          new THREE.RingGeometry(0.55, 0.82, 24),
          nozzleBevelMat
        );
        botOrificeRing.rotation.x = Math.PI / 2;
        botOrificeRing.position.set(nx, 43.5, nz);
        groupAeroNozzles.add(botOrificeRing);
      });
    });

    // 3. Porous Collection Membrane — Elevated to Y = 41.0 (in dedicated groupAeroMembrane)
    const membrane = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, 1.0, chD - wall * 2),
      membraneMat
    );
    membrane.position.set(56.0, 41.0, 0);
    membrane.name = "porous_membrane";
    tagObject(membrane, "Porous Collection Membrane", "Porous micro-filtration substrate that traps and concentrates impacted drug aerosol particles from the breath stream for chemical solvent elution.");
    groupAeroMembrane.add(membrane);

    // Porous grid mesh pattern on top of membrane
    const membraneGrid = new THREE.GridHelper(17.0, 17, 0x0284c7, 0x94a3b8);
    membraneGrid.position.set(56.0, 41.52, 0);
    tagObject(membraneGrid, "Porous Collection Membrane Grid", "Micro-mesh structural grid supporting the porous capture membrane.");
    groupAeroMembrane.add(membraneGrid);

    // =========================================================================
    // (G) LATERAL PUMPS ON LEFT WALL (X = 40.0) — BOTH OUTLETS AT THE SAME LEVEL (Y = 44.0)
    // =========================================================================
    // 1. Solvent Pump: Centered at [34.0, 44.0, -4.8], Dims = [6, 5, 6] (Above Membrane Y = 41.0)
    const solventPump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.0, 6.0), pumpMat);
    tagObject(solventPump, "Precision Solvent Elution Pump", "Micro-piezoelectric pump metering microliter volumes of solvent to dissolve captured narcotics from the membrane.");
    solventPump.position.set(34.0, 44.0, -4.8);
    groupPumpSolvent.add(solventPump);

    // Terminal pin ports for Solvent Pump (Red + / Black -) on bottom face Y = 41.2
    const termRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.8, roughness: 0.2 });
    const termBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.2 });

    const solventPinRed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termRedMat);
    solventPinRed.position.set(32.5, 41.2, -5.4);
    groupPumpSolvent.add(solventPinRed);

    const solventPinBlack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termBlackMat);
    solventPinBlack.position.set(32.5, 41.2, -4.2);
    groupPumpSolvent.add(solventPinBlack);

    // Open Connector spanning from X = 37.0 to X = 40.0 at Y = 44.0
    const solventConnOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 3.0, 16, 1, true),
      acrylicMat
    );
    solventConnOuter.rotation.z = Math.PI / 2;
    solventConnOuter.position.set(38.5, 44.0, -4.8);
    groupPumpSolvent.add(solventConnOuter);

    const solventConnInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 3.0, 16, 1, true),
      acrylicMat
    );
    solventConnInner.rotation.z = Math.PI / 2;
    solventConnInner.position.set(38.5, 44.0, -4.8);
    groupPumpSolvent.add(solventConnInner);

    // 2. Air Pump: Centered at [34.0, 44.0, 4.8], Dims = [6, 5, 6] (Above Membrane Y = 41.0)
    const airPump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.0, 6.0), pumpMat);
    tagObject(airPump, "Pneumatic Air Purge Pump", "Generates controlled air pressure pulses to purge sample channels and clear residual vapor.");
    airPump.position.set(34.0, 44.0, 4.8);
    groupPumpAir.add(airPump);

    // Terminal pin ports for Air Pump (Red + / Black -) on bottom face Y = 41.2
    const airPinRed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termRedMat);
    airPinRed.position.set(32.5, 41.2, 5.4);
    groupPumpAir.add(airPinRed);

    const airPinBlack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termBlackMat);
    airPinBlack.position.set(32.5, 41.2, 4.2);
    groupPumpAir.add(airPinBlack);

    // Open Connector spanning from X = 37.0 to X = 40.0 at Y = 44.0 (SAME LEVEL)
    const airConnOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 3.0, 16, 1, true),
      acrylicMat
    );
    airConnOuter.rotation.z = Math.PI / 2;
    airConnOuter.position.set(38.5, 44.0, 4.8);
    groupPumpAir.add(airConnOuter);

    const airConnInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 3.0, 16, 1, true),
      acrylicMat
    );
    airConnInner.rotation.z = Math.PI / 2;
    airConnInner.position.set(38.5, 44.0, 4.8);
    groupPumpAir.add(airConnInner);

    // 3. Cleaning / Flush Pump: Centered at [48.0, 44.0, -15.5], Dims = [6, 5, 6] (Connected to AeroCapture behind it, SAME LEVEL Y = 44.0)
    const cleanPump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.0, 6.0), pumpMat);
    tagObject(cleanPump, "Microfluidic Cleaning Flush Pump", "Flushes automated decontamination wash buffer through internal channels to prevent sample cross-contamination.");
    cleanPump.position.set(48.0, 44.0, -15.5);
    
groupPumpClean.add(cleanPump);

    // Terminal pin ports for Cleaning Pump (Red + / Black -) on bottom face Y = 41.2
    const cleanPinRed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termRedMat);
    cleanPinRed.position.set(46.5, 41.2, -15.5);
    groupPumpClean.add(cleanPinRed);

    const cleanPinBlack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termBlackMat);
    cleanPinBlack.position.set(49.5, 41.2, -15.5);
    groupPumpClean.add(cleanPinBlack);

    // Open Connector spanning from Z = -12.5 to Z = -10.0 (rear wall) at Y = 44.0, X = 48.0
    const cleanConnOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 2.5, 16, 1, true),
      acrylicMat
    );
    cleanConnOuter.rotation.x = Math.PI / 2;
    cleanConnOuter.position.set(48.0, 44.0, -11.25);
    groupPumpClean.add(cleanConnOuter);

    const cleanConnInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 2.5, 16, 1, true),
      acrylicMat
    );
    cleanConnInner.rotation.x = Math.PI / 2;
    cleanConnInner.position.set(48.0, 44.0, -11.25);
    groupPumpClean.add(cleanConnInner);

    // =========================================================================
    // (H) PORTS, REAR CAPILLARY LINE & DROP PLUMBING (Situated Below Membrane at Y = 36.5)
    // =========================================================================
    
    // 1. REAR EXIT & SMOOTH CURVED CAPILLARY ELBOW INTO SLF3S (Situated ABOVE Membrane at Y = 43.5, Z: -10.0 -> -22.0)
    const capRearCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(56.0, 43.5, -10.0), // Exit port from AeroCapture rear wall situated above porous membrane
      new THREE.Vector3(56.0, 43.5, -16.0), // Horizontal rear run
      new THREE.Vector3(56.0, 41.5, -19.5), // Smooth 90-degree downward bend
      new THREE.Vector3(56.0, 36.5, -21.8), // Vertical drop transition
      new THREE.Vector3(56.0, 32.75, -22.0) // Top entrance of Sensirion SLF3S
    ]);

    const capTubeRearOuter = new THREE.Mesh(
      new THREE.TubeGeometry(capRearCurve, 48, 1.0, 24, false),
      acrylicMat
    );
    tagObject(capTubeRearOuter, "Eluted Sample Capillary Line", "Precision micro-bore tubing transferring dissolved drug analyte directly from collection membrane to sensor flow cell.");
    groupDropPlumbing.add(capTubeRearOuter);

    const capTubeRearInner = new THREE.Mesh(
      new THREE.TubeGeometry(capRearCurve, 48, 0.75, 24, false),
      acrylicMat
    );
    groupDropPlumbing.add(capTubeRearInner);

    // [VALVE 1] Sensor Capillary Microfluidic Solenoid Delivery Valve (at Rear Exit [56.0, 43.5, -10.0])
    const capValveBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 1.5, 24),
      valveMat
    );
    capValveBody.rotation.x = Math.PI / 2;
    capValveBody.position.set(56.0, 43.5, -10.0);
    tagObject(capValveBody, "Capillary Solenoid Delivery Valve", "Precision gating valve regulating the transfer of dissolved drug sample from the collection chamber into the sensor channel.");
    groupPneumaticValves.add(capValveBody);

    const capValveActuator = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.5, 1.8),
      valveMat
    );
    capValveActuator.position.set(56.0, 45.3, -10.0);
    capValveActuatorRef = capValveActuator;
    tagObject(capValveActuator, "Capillary Valve Actuator", "Electromagnetic solenoid actuator driving micro-plunger flow gating.");
    groupPneumaticValves.add(capValveActuator);

    // (C) Middle Bridge Tube Segment: Drops from SLF3S outlet neck (Y = 19.25) down to Honeywell HSC port (Y = 12.0)
    const capTubeDrop2 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 7.25, 24, 1, true),
      acrylicMat
    );
    capTubeDrop2.position.set(56.0, 15.625, -22.0);
    tagObject(capTubeDrop2, "Sensor Interconnect Conduit", "Intermediate micro-channel connecting the SLF3S flow sensor to the HSC pressure transducer.");
    groupDropPlumbing.add(capTubeDrop2);

    const capTubeDrop2Inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 7.25, 24, 1, true),
      acrylicMat
    );
    capTubeDrop2Inner.position.set(56.0, 15.625, -22.0);
    groupDropPlumbing.add(capTubeDrop2Inner);

    // (D) Lower Drop Tube Segment: Drops from Honeywell HSC (Y = 12.0) down into ADG704 Well (Y = -1.0)
    const capTubeDrop3 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 13.0, 24, 1, true),
      acrylicMat
    );
    capTubeDrop3.position.set(56.0, 5.5, -22.0);
    tagObject(capTubeDrop3, "NanoMIP Delivery Conduit", "Direct delivery tube delivering eluted drug solution into the 8-well NanoMIP sensor array.");
    groupDropPlumbing.add(capTubeDrop3);

    const capTubeDrop3Inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 13.0, 24, 1, true),
      acrylicMat
    );
    capTubeDrop3Inner.position.set(56.0, 5.5, -22.0);
    groupDropPlumbing.add(capTubeDrop3Inner);

    // =========================================================================
    // SENSIRION SLF3S-0600F MICRO-LIQUID FLOW SENSOR (Mounted vertically at [56.0, 26.0, -22.0])
    // Fluid line passes PRECISELY through X = 56.0, Z = -22.0 between Y = 32.75 and Y = 19.25
    // =========================================================================
    const slfGroup = new THREE.Group();
    slfGroup.name = "Sensirion_SLF3S_Sensor";
    slfGroup.position.set(56.0, 26.0, -22.0);
    slfGroup.rotation.z = -Math.PI / 2;

    const slfBodyMat = new THREE.MeshStandardMaterial({
      color: 0x888888, // Matte medium-grey plastic
      roughness: 0.70,
      metalness: 0.15
    });

    const slfHexMat = new THREE.MeshStandardMaterial({
      color: 0x787878,
      roughness: 0.65,
      metalness: 0.20
    });

    const slfWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf0f0f0,
      roughness: 0.40,
      metalness: 0.05
    });

    const slfTopShell = new THREE.Mesh(new THREE.BoxGeometry(12.0, 2.0, 4.0), slfBodyMat);
    slfTopShell.position.set(0, 2.0, 0);
    slfGroup.add(slfTopShell);

    const slfBotShell = new THREE.Mesh(new THREE.BoxGeometry(12.0, 2.0, 4.0), slfBodyMat);
    slfBotShell.position.set(0, -2.0, 0);
    slfGroup.add(slfBotShell);

    const slfFrontShell = new THREE.Mesh(new THREE.BoxGeometry(12.0, 2.0, 1.0), slfBodyMat);
    slfFrontShell.position.set(0, 0, 1.5);
    slfGroup.add(slfFrontShell);

    const slfBackShell = new THREE.Mesh(new THREE.BoxGeometry(12.0, 2.0, 1.0), slfBodyMat);
    slfBackShell.position.set(0, 0, -1.5);
    slfGroup.add(slfBackShell);

    const slfGrip1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4.0, 16), slfBodyMat);
    slfGrip1.rotation.x = Math.PI / 2;
    slfGrip1.position.set(-2.5, -3.05, 0);
    slfGroup.add(slfGrip1);

    const slfGrip2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4.0, 16), slfBodyMat);
    slfGrip2.rotation.x = Math.PI / 2;
    slfGrip2.position.set(2.5, -3.05, 0);
    slfGroup.add(slfGrip2);

    const slfLeftNeck = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.5, 24, 1, true), slfBodyMat);
    slfLeftNeck.rotation.z = Math.PI / 2;
    slfLeftNeck.position.set(-6.75, 0, 0);
    slfGroup.add(slfLeftNeck);

    const slfLeftHex = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3.0, 6, 1, true), slfHexMat);
    slfLeftHex.rotation.z = Math.PI / 2;
    slfLeftHex.position.set(-7.5, 0, 0);
    slfGroup.add(slfLeftHex);

    const slfLeftBezel = new THREE.Mesh(new THREE.RingGeometry(1.05, 2.45, 6), slfHexMat);
    slfLeftBezel.rotation.y = Math.PI / 2;
    slfLeftBezel.position.set(-9.0, 0, 0);
    slfGroup.add(slfLeftBezel);

    const slfRightNeck = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.5, 24, 1, true), slfBodyMat);
    slfRightNeck.rotation.z = Math.PI / 2;
    slfRightNeck.position.set(6.75, 0, 0);
    slfGroup.add(slfRightNeck);

    const slfRightHex = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3.0, 6, 1, true), slfHexMat);
    slfRightHex.rotation.z = Math.PI / 2;
    slfRightHex.position.set(7.5, 0, 0);
    slfGroup.add(slfRightHex);

    const slfRightBezel = new THREE.Mesh(new THREE.RingGeometry(1.05, 2.45, 6), slfHexMat);
    slfRightBezel.rotation.y = Math.PI / 2;
    slfRightBezel.position.set(9.0, 0, 0);
    slfGroup.add(slfRightBezel);

    const slfConnGroup = new THREE.Group();
    slfConnGroup.position.set(-2.0, 2.5, 1.6);

    const slfConnHousing = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.0, 1.0), slfWhiteMat);
    slfConnGroup.add(slfConnHousing);

    const slfConnCavity = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.4, 0.5),
      new THREE.MeshBasicMaterial({ color: 0xd6d6d6 })
    );
    slfConnCavity.position.set(0, 0, 0.3);
    slfConnGroup.add(slfConnCavity);

    [-1.2, -0.4, 0.4, 1.2].forEach(px => {
      const pin = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.0, 0.18),
        new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.20 })
      );
      pin.position.set(px, 0, 0.35);
      slfConnGroup.add(pin);
    });
    slfGroup.add(slfConnGroup);

    tagObject(slfGroup, "Sensirion SLF3S Flow Sensor", "Monitors micro-liquid elution flow rate with nanoliter precision.");
groupSLF3S.add(slfGroup);

    // =========================================================================
    // HONEYWELL TRUSTABILITY HSC LIQUID PRESSURE SENSOR (Inline below at [51.0, 12.0, -22.0])
    // T-tapped into downward drop line at X = 56.0
    // =========================================================================
    const hscGroup = new THREE.Group();
    hscGroup.name = "Honeywell_HSC_Pressure_Sensor";
    hscGroup.position.set(51.0, 12.0, -22.0);
    hscGroup.rotation.z = Math.PI / 2;

    const hscBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.90,
      metalness: 0.10
    });

    const hscDiaphragmMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.80,
      metalness: 0.15
    });

    const hscPinMat = new THREE.MeshStandardMaterial({
      color: 0xe0e0e0,
      metalness: 1.0,
      roughness: 0.20
    });

    const hscBody = new THREE.Mesh(new THREE.BoxGeometry(8.0, 5.0, 7.0), hscBodyMat);
    hscGroup.add(hscBody);

    const hscDiaphragm = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.5, 32), hscDiaphragmMat);
    hscDiaphragm.position.set(0, 2.75, 0);
    hscGroup.add(hscDiaphragm);

    const hscBezel = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.0, 32), hscBodyMat);
    hscBezel.rotation.x = -Math.PI / 2;
    hscBezel.position.set(0, 3.01, 0);
    hscGroup.add(hscBezel);

    // Liquid Port tapping horizontally into the drop tube at X = 56.0
    const hscPort = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 5.0, 24), hscBodyMat);
    hscPort.position.set(0, -4.5, 0);
    hscGroup.add(hscPort);

    [-3.0, -1.0, 1.0, 3.0].forEach(px => {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 4.0), hscPinMat);
      pin.position.set(px, 0, 5.5);
      hscGroup.add(pin);
    });

    tagObject(hscGroup, "Honeywell HSC Pressure", "Monitors pneumatic pressure during air purge cycle.");
groupHSC.add(hscGroup);

    // 2. Lower Waste & Exhaust Outlet Pipe (Exits from AeroCapture X = 72.0 to Case Wall X = 100.0 at Y = 36.5)
    // Situated directly below porous membrane Y = 41.0
    const lowerOutletOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(2.0, 2.0, 28.0, 24, 1, true),
      acrylicMat
    );
    lowerOutletOuter.rotation.z = -Math.PI / 2;
    lowerOutletOuter.position.set(86.0, 36.5, 0);
    tagObject(lowerOutletOuter, "Exhaust & Purge Channel", "Exhaust conduit routing filtered air and cleaning effluent to the exhaust outlet port.");
    groupPneumaticValves.add(lowerOutletOuter);

    const lowerOutletInner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 28.0, 24, 1, true),
      acrylicMat
    );
    lowerOutletInner.rotation.z = -Math.PI / 2;
    lowerOutletInner.position.set(86.0, 36.5, 0);
    groupPneumaticValves.add(lowerOutletInner);

    // [VALVE 2] Lower Waste Drain / Purge Control Valve (at X = 73.5, Y = 36.5)
    const outletValveBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.5, 2.0, 24),
      valveMat
    );
    outletValveBody.rotation.z = -Math.PI / 2;
    outletValveBody.position.set(73.5, 36.5, 0);
    tagObject(outletValveBody, "Waste / Exhaust Purge Valve", "Controls the expulsion of exhaust breath air and decontamination flush buffer to the waste reservoir.");
    groupPneumaticValves.add(outletValveBody);

    const outletValveActuator = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.0, 2.6),
      valveMat
    );
    outletValveActuator.position.set(73.5, 39.0, 0);
    outletValveActuatorRef = outletValveActuator;
    tagObject(outletValveActuator, "Waste Valve Actuator", "High-speed actuator switching between measurement and flush/waste modes.");
    groupPneumaticValves.add(outletValveActuator);

    // =========================================================================
    // (I) ANALOG DEVICES ADG704 MULTIPLEXER PCB & NANOMIP DETECTION WELL
    // Situated horizontally below the drop tube at [56.0, -3.0, -22.0]
    // =========================================================================
    const adgGroup = new THREE.Group();
    adgGroup.name = "ADG704_Multiplexer_PCB";
    adgGroup.position.set(56.0, -3.0, -22.0);

    const pcbGreenMat = new THREE.MeshStandardMaterial({
      color: 0x006400,
      roughness: 0.80,
      metalness: 0.15
    });

    const pcbTraceMat = new THREE.MeshStandardMaterial({
      color: 0x004d00,
      roughness: 0.85,
      metalness: 0.20
    });

    const wellWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf0f0f0,
      roughness: 0.35,
      metalness: 0.05
    });

    const smaGoldMat = new THREE.MeshStandardMaterial({
      color: 0xb5a642,
      metalness: 1.0,
      roughness: 0.30
    });

    const icBlackMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.85,
      metalness: 0.15
    });

    const pinSilverMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.95,
      roughness: 0.20
    });

    // 1. Main Green PCB Base (20 x 1 x 25 mm)
    const pcbBase = new THREE.Mesh(new THREE.BoxGeometry(20.0, 1.0, 25.0), pcbGreenMat);
    adgGroup.add(pcbBase);

    const pcbTraces = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.02, 24.2), pcbTraceMat);
    pcbTraces.position.set(0, 0.51, 0);
    adgGroup.add(pcbTraces);

    // 2. NanoMIP Detection Well (6 x 3 x 6 mm at Center Y = 2.0 -> Global Y = -1.0)
    const wellGroup = new THREE.Group();
    wellGroup.position.set(0, 2.0, 0);

    const wellHousing = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.0, 6.0), wellWhiteMat);
    wellGroup.add(wellHousing);

    const wellCavity = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.8, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
    );
    wellCavity.position.set(0, 0.65, 0);
    wellCavity.name = "nanomip_well_cavity";
    wellGroup.add(wellCavity);

    // Gold Sensing Electrode at bottom of well
    const wellElectrode = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.1, 3.8),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1.0, roughness: 0.25 })
    );
    wellElectrode.position.set(0, -0.22, 0);
    wellGroup.add(wellElectrode);

    // Top Intake Port Hole receiving the vertical drop tube
    const wellPort = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 16),
      new THREE.MeshBasicMaterial({ color: 0x0a0a0a })
    );
    wellPort.rotation.x = -Math.PI / 2;
    wellPort.position.set(0, 1.51, 0);
    wellGroup.add(wellPort);

    adgGroup.add(wellGroup);

    // 3. Two ADG704 Multiplexer Chips
    const chip1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.0, 4.0), icBlackMat);
    chip1.position.set(-5.0, 1.0, 5.0);
    adgGroup.add(chip1);

    const chip2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.0, 4.0), icBlackMat);
    chip2.position.set(5.0, 1.0, -5.0);
    adgGroup.add(chip2);

    // 4. Gold SMA Connectors at 4 Corners
    [
      { x: -7.5, z: 9.5 },
      { x: 7.5, z: 9.5 },
      { x: -7.5, z: -9.5 },
      { x: 7.5, z: -9.5 }
    ].forEach((sma) => {
      const smaBarrel = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 4.0, 24), smaGoldMat);
      smaBarrel.position.set(sma.x, 2.5, sma.z);
      adgGroup.add(smaBarrel);

      const smaBase = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.0, 6), smaGoldMat);
      smaBase.position.set(sma.x, 1.0, sma.z);
      adgGroup.add(smaBase);

      const smaCoax = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
      smaCoax.rotation.x = -Math.PI / 2;
      smaCoax.position.set(sma.x, 4.52, sma.z);
      adgGroup.add(smaCoax);
    });

    // 5. Jumpers & Test Points
    [-7.2, 7.2].forEach(jx => {
      [-6.0, -3.0, 0.0, 3.0, 6.0].forEach(jz => {
        const jmp = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.8, 1.8),
          new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
        );
        jmp.position.set(jx, 0.8, jz);
        adgGroup.add(jmp);
      });
    });

    [-3.0, 3.0].forEach(tx => {
      [-6.0, -3.0, 0.0, 3.0, 6.0].forEach(tz => {
        const tp = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
        );
        tp.position.set(tx, 0.7, tz);
        adgGroup.add(tp);
      });
    });

    // 8 Sensing Zones inside well for emerald detection glow
    sensorSpotMeshes = [];
    const zoneColors = [0x00e699, 0xff4757, 0xffaa00, 0xff3838, 0xa855f7, 0x3b82f6, 0x06b6d4, 0xeab308];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const zx = -1.5 + c * 1.0;
        const zz = -1.0 + r * 2.0;

        const spotMat = new THREE.MeshStandardMaterial({
          color: zoneColors[r * 4 + c],
          emissive: zoneColors[r * 4 + c],
          emissiveIntensity: 0.2,
          roughness: 0.2
        });

        const spot = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), spotMat);
        spot.rotation.x = -Math.PI / 2;
        spot.position.set(zx, 2.78, zz);
        sensorSpotMeshes.push(spot);
        wellGroup.add(spot);
      }
    }

    tagObject(groupPneumaticValves, "Microfluidic Directional Control Valves", "High-precision solenoid valves controlling sample isolation, chemical elution routing, and waste purging.");
    tagObject(adgGroup, "ADG704 Multiplexer & NanoMIP Array", "High-speed 8-channel routing board switching between NanoMIP sensor electrodes (Cannabinoids, Opioids, Amphetamines, Cocaine).");
    groupADG704.add(adgGroup);

    // =========================================================================
    // (J) 3-CARTRIDGE REAGENT RESERVOIR BAY & INTERCONNECTING FLUIDIC LINES (Below Intake Tube)
    // 1. Fresh Solvent Reservoir -> Connected to Solvent Pump
    // 2. Used Solvent / Effluent Waste Reservoir -> Connected to NanoMIP post-sense drain
    // 3. Cleaning Liquid Reservoir -> Connected to Cleaning Pump
    // =========================================================================

    const rackMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.25
    });

    const capPurpleMat = new THREE.MeshStandardMaterial({
      color: 0x7e22ce, // Pure solvent anodized vibrant purple
      roughness: 0.35,
      metalness: 0.80
    });

    const capTealMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488, // Cleaning liquid emerald/teal
      roughness: 0.35,
      metalness: 0.80
    });

    const capWasteMat = new THREE.MeshStandardMaterial({
      color: 0x4a1d48, // Dirty used waste solvent cap
      roughness: 0.40,
      metalness: 0.70
    });

    const luerFittingMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.95,
      roughness: 0.20
    });

    // Pure Vibrant Purple Fresh Solvent Fluid Material
    const fluidSolventMat = new THREE.MeshStandardMaterial({
      color: 0x9333ea, // Vibrant purple solvent
      transparent: true,
      opacity: 0.80,
      roughness: 0.1
    });

    const fluidCleanMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.75,
      roughness: 0.1
    });

    // Dirty Turbid Murky Purple Used Waste Solvent Material
    const fluidWasteMat = new THREE.MeshStandardMaterial({
      color: 0x4c1d54, // Dirty murky dark purple
      transparent: true,
      opacity: 0.88,
      roughness: 0.25
    });

    // Mounting Base Cradle aligned with Motherboard Base at Y = -27.5 (Z = -26.0)
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(36.0, 2.0, 16.0), rackMat);
    rackBase.position.set(-19.0, -27.5, -26.0);
    groupCartridgeRack.add(rackBase);

    // 3 Recessed Circular Mounting Collars
    [-30.0, -19.0, -8.0].forEach(rx => {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(5.8, 6.2, 3.0, 32),
        rackMat
      );
      collar.position.set(rx, -25.5, -26.0);
      groupCartridgeRack.add(collar);
    });

    // Dedicated Transparent Cartridge Vial Glass Material (Stays transparent in all modes)
    const cartridgeGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transmission: 0.0,
      transparent: true,
      opacity: 0.45,
      roughness: 0.12,
      ior: 1.45,
      depthWrite: false
    });

    // Helper to create a Precision Cartridge Container (Base aligned with Motherboard Base at Y = -26.5)
    function createCartridgeBottle(posX, capMat, fluidMat, fluidHeight) {
      const bGroup = new THREE.Group();
      bGroup.position.set(posX, -16.5, -26.0);

      // Transparent Outer Glass / Acrylic Shell (Radius = 5.2mm, Height = 20.0mm)
      const bottleOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(5.2, 5.2, 20.0, 32, 1, true),
        cartridgeGlassMat
      );
      bGroup.add(bottleOuter);

      const bottleBottom = new THREE.Mesh(
        new THREE.CircleGeometry(5.2, 32),
        cartridgeGlassMat
      );
      bottleBottom.rotation.x = Math.PI / 2;
      bottleBottom.position.set(0, -10.0, 0);
      bGroup.add(bottleBottom);

      // Reagent Fluid Volume inside
      const fluidMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(4.7, 4.7, fluidHeight, 32),
        fluidMat
      );
      fluidMesh.position.set(0, -10.0 + fluidHeight / 2, 0);
      fluidMesh.name = "cartridge_fluid";
      bGroup.add(fluidMesh);

      // Graduated Measurement Lines (White rings on glass front)
      [-5.0, -2.0, 1.0, 4.0, 7.0].forEach(gy => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(5.22, 5.30, 24),
          new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, gy, 0);
        bGroup.add(ring);
      });

      // Anodized Aluminum Top Threaded Cap (Radius = 5.4mm, Height = 3.5mm)
      const capMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(5.4, 5.4, 3.5, 32),
        capMat
      );
      capMesh.position.set(0, 11.5, 0);
      bGroup.add(capMesh);

      // Knurled grip band on cap
      const knurl = new THREE.Mesh(
        new THREE.CylinderGeometry(5.5, 5.5, 1.5, 24, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
      );
      knurl.position.set(0, 11.5, 0);
      bGroup.add(knurl);

      // Stainless Luer Lock Fluid Connector Port at Top (Y = 14.25 -> World Y = -2.25)
      const luerPort = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 2.5, 24),
        luerFittingMat
      );
      luerPort.position.set(0, 14.25, 0);
      bGroup.add(luerPort);

      // Internal Stainless Pickup Dip Tube (down to bottom of bottle)
      const dipTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 22.0, 16),
        luerFittingMat
      );
      dipTube.position.set(0, 3.0, 0);
      bGroup.add(dipTube);

      return bGroup;
    }

    // 1. CONTAINER 1: Fresh Pure Purple Solvent Reservoir Cartridge at X = -30.0, Z = -26.0
    const solventCartridge = createCartridgeBottle(-30.0, capPurpleMat, fluidSolventMat, 15.0);
    groupCartridgeSolvent.add(solventCartridge);

    // 2. CONTAINER 3: Cleaning / Flush Liquid Reservoir Cartridge at X = -19.0, Z = -26.0
    const cleaningCartridge = createCartridgeBottle(-19.0, capTealMat, fluidCleanMat, 16.0);
    groupCartridgeClean.add(cleaningCartridge);

    // 3. CONTAINER 2: Used Waste Dirty Purple Solvent Reservoir Cartridge at X = -8.0, Z = -26.0
    const wasteCartridge = createCartridgeBottle(-8.0, capWasteMat, fluidWasteMat, 8.0);
    groupCartridgeWaste.add(wasteCartridge);

    // reservoirRackGroup added in final assembly section

    // =========================================================================
    // FLUIDIC TUBING NETWORK CONNECTING THE 3 CONTAINERS TO PUMPS & SENSOR:
    // =========================================================================
    function createFluidTube(pts, radius = 0.65, color = 0xe2e8f0) {
      const vectors = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
      const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.15);
      const geom = new THREE.TubeGeometry(curve, Math.max(36, pts.length * 8), radius, 16, false);
      const mat = new THREE.MeshPhysicalMaterial({
        color: color,
        transmission: 0.0,
        opacity: 0.85,
        transparent: true,
        roughness: 0.15,
        metalness: 0.1
      });
      return new THREE.Mesh(geom, mat);
    }

    // (A) Feed Line 1: Fresh Purple Solvent Container (-30.0, -1.0, -26.0) -> Solvent Pump [31.0, 44.0, -4.8]
    const tubeFeed1 = createFluidTube([
      [-30.0, -1.0, -26.0],
      [-30.0, 15.0, -26.0],
      [-20.0, 25.0, -18.0],
      [5.0, 38.0, -8.0],
      [31.0, 44.0, -4.8]
    ], 0.65, 0x9333ea);
    tagObject(tubeFeed1, "Solvent Feed Conduit", "Precision FEP tubing feeding pure extraction solvent to the elution pump.");
    fluidTubingGroup.add(tubeFeed1);

    // (B) Feed Line 3: Cleaning Liquid Container (-19.0, -1.0, -26.0) -> Cleaning Pump [45.0, 44.0, -15.5]
    const tubeFeed3 = createFluidTube([
      [-19.0, -1.0, -26.0],
      [-19.0, 15.0, -26.0],
      [0.0, 25.0, -20.0],
      [25.0, 38.0, -17.0],
      [45.0, 44.0, -15.5]
    ], 0.65, 0x34d399);
    tagObject(tubeFeed3, "Decontamination Flush Line", "Micro-bore conduit delivering cleaning buffer from cartridge to wash pump.");
    fluidTubingGroup.add(tubeFeed3);

    // (C) Waste Drain Line 2: Sensor Effluent Drain [56.0, 0.5, -22.0] -> Waste Container Top Port [-8.0, -1.0, -26.0]
    // Routes cleanly above ADG704/ADuCM355 PCB without penetrating board, curves 90° into top luer port of cartridge
    const tubeWaste = createFluidTube([
      [56.0, 0.5, -22.0],
      [50.0, 3.5, -22.0],
      [38.0, 4.0, -24.0],
      [20.0, 4.0, -26.0],
      [5.0, 4.0, -26.0],
      [-8.0, 4.0, -26.0],
      [-8.0, 1.5, -26.0],
      [-8.0, -1.0, -26.0]
    ], 0.65, 0x4c1d54);
    tagObject(tubeWaste, "Effluent Waste Drain Conduit", "Drainage tube carrying used solvent and dissolved narcotics into the sealed waste cartridge.");
    fluidTubingGroup.add(tubeWaste);

    // =========================================================================
    // (K) ANALOG DEVICES ADuCM355 EVALUATION MOTHERBOARD (EVAL-ADUCM355QSPZ)
    // Positioned below multiplexer at [56.0, -15.0, -22.0] (12mm clearance)
    // =========================================================================
    const mcuGroup = new THREE.Group();
    mcuGroup.name = "ADuCM355_Evaluation_Motherboard";
    mcuGroup.position.set(56.0, -15.0, -22.0);

    const mcuPcbMat = new THREE.MeshStandardMaterial({
      color: 0x005f3c,
      roughness: 0.90,
      metalness: 0.10
    });

    const mcuTraceMat = new THREE.MeshStandardMaterial({
      color: 0x004229,
      roughness: 0.85,
      metalness: 0.15
    });

    const mcuChipMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.85,
      metalness: 0.20
    });

    const mcuCapMat = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      metalness: 0.85,
      roughness: 0.25
    });

    const mcuHeaderMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.85
    });

    const mcuPinMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.95,
      roughness: 0.15
    });

    const mcuPcb = new THREE.Mesh(new THREE.BoxGeometry(45.0, 1.5, 35.0), mcuPcbMat);
    mcuGroup.add(mcuPcb);

    const mcuRelief = new THREE.Mesh(new THREE.BoxGeometry(43.8, 0.02, 33.8), mcuTraceMat);
    mcuRelief.position.set(0, 0.76, 0);
    mcuGroup.add(mcuRelief);

    [-20.0, 20.0].forEach(mx => {
      [-15.0, 15.0].forEach(mz => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.8, 16), mcuPinMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(mx, 0.78, mz);
        mcuGroup.add(ring);
      });
    });

    const mcuChip = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.5, 8.0), mcuChipMat);
    mcuChip.position.set(0, 1.5, 0);
    mcuGroup.add(mcuChip);

    const mcuDot = new THREE.Mesh(new THREE.CircleGeometry(0.3, 12), new THREE.MeshBasicMaterial({ color: 0xcccccc }));
    mcuDot.rotation.x = -Math.PI / 2;
    mcuDot.position.set(-3.2, 2.26, 3.2);
    mcuGroup.add(mcuDot);

    [-3.0, -1.0, 1.0, 3.0].forEach(lp => {
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.8), mcuPinMat);
      l1.position.set(lp, 1.1, 4.4);
      mcuGroup.add(l1);

      const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.8), mcuPinMat);
      l2.position.set(lp, 1.1, -4.4);
      mcuGroup.add(l2);

      const l3 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.4), mcuPinMat);
      l3.position.set(4.4, 1.1, lp);
      mcuGroup.add(l3);

      const l4 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.4), mcuPinMat);
      l4.position.set(-4.4, 1.1, lp);
      mcuGroup.add(l4);
    });

    [8.0, -8.0].forEach(cz => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.0, 4.0, 32), mcuCapMat);
      cap.position.set(-19.0, 2.75, cz);
      mcuGroup.add(cap);

      const capTop = new THREE.Mesh(
        new THREE.CircleGeometry(3.8, 32),
        new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.4, metalness: 0.6 })
      );
      capTop.rotation.x = -Math.PI / 2;
      capTop.position.set(-19.0, 4.76, cz);
      mcuGroup.add(capTop);
    });

    const mcuHeader = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.0, 25.0), mcuHeaderMat);
    mcuHeader.position.set(19.0, 2.25, 0);
    mcuGroup.add(mcuHeader);

    [-0.6, 0.6].forEach(px => {
      [-10.0, -8.0, -6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0, 8.0, 10.0].forEach(pz => {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.6, 0.3), mcuPinMat);
        pin.position.set(19.0 + px, 4.25, pz);
        mcuGroup.add(pin);
      });
    });

    [-4.0, 4.0].forEach(bx => {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.0, 2.5), mcuHeaderMat);
      btn.position.set(bx, 1.2, 13.0);
      mcuGroup.add(btn);
      const plunger = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.7, 0.4, 16),
        new THREE.MeshStandardMaterial({ color: 0xa1a1aa, metalness: 0.9, roughness: 0.2 })
      );
      plunger.position.set(bx, 1.8, 13.0);
      mcuGroup.add(plunger);
    });

    const ledG = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.6, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.8, roughness: 0.2 })
    );
    ledG.position.set(-8.0, 1.0, 13.0);
    mcuGroup.add(ledG);

    const ledA = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.6, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.6, roughness: 0.2 })
    );
    ledA.position.set(-10.0, 1.0, 13.0);
    mcuGroup.add(ledA);

    const usb = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 4.0), mcuPinMat);
    usb.position.set(-10.0, 1.1, -17.0);
    mcuGroup.add(usb);

    tagObject(mcuGroup, "ADuCM355 Potentiostat (Chemistry Brain)", "Electrochemical microcontroller translating micro-ampere signals into chemical impedance data.");
    groupADuCM355.add(mcuGroup);

    // =========================================================================
    // (K) RASPBERRY PI COMPUTE MODULE 5 (CM5) - MASTER COMPUTING TIER
    // Base tier positioned at [56.0, -26.0, -22.0] (11mm clearance below ADuCM355)
    // =========================================================================
    const cm5Group = new THREE.Group();
    cm5Group.name = "Raspberry_Pi_CM5_Compute_Module";
    cm5Group.position.set(56.0, -26.0, -22.0);

    const cm5PcbMat = new THREE.MeshStandardMaterial({
      color: 0x2e8b57,
      roughness: 0.70,
      metalness: 0.15
    });

    const cm5TraceMat = new THREE.MeshStandardMaterial({
      color: 0x216d42,
      roughness: 0.80,
      metalness: 0.20
    });

    const cm5GoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.30
    });

    const cm5AluMat = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      metalness: 0.80,
      roughness: 0.40
    });

    const cm5SocMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.85,
      metalness: 0.20
    });

    const cm5MemMat = new THREE.MeshStandardMaterial({
      color: 0x141414,
      roughness: 0.90,
      metalness: 0.15
    });

    const kaptonMat = new THREE.MeshStandardMaterial({
      color: 0xffb347, // Bright orange/gold flexible Kapton polyimide tape
      roughness: 0.30,
      metalness: 0.15,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide
    });

    const kaptonTraceMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.40,
      metalness: 0.60
    });

    const cm5Pcb = new THREE.Mesh(new THREE.BoxGeometry(55.0, 1.5, 40.0), cm5PcbMat);
    cm5Group.add(cm5Pcb);

    const cm5Traces = new THREE.Mesh(new THREE.BoxGeometry(53.6, 0.02, 38.6), cm5TraceMat);
    cm5Traces.position.set(0, 0.76, 0);
    cm5Group.add(cm5Traces);

    [-24.0, 24.0].forEach(mx => {
      [-16.5, 16.5].forEach(mz => {
        const ringTop = new THREE.Mesh(new THREE.RingGeometry(1.0, 2.0, 24), cm5GoldMat);
        ringTop.rotation.x = -Math.PI / 2;
        ringTop.position.set(mx, 0.77, mz);
        cm5Group.add(ringTop);

        const ringBot = new THREE.Mesh(new THREE.RingGeometry(1.0, 2.0, 24), cm5GoldMat);
        ringBot.rotation.x = Math.PI / 2;
        ringBot.position.set(mx, -0.77, mz);
        cm5Group.add(ringBot);

        const hole = new THREE.Mesh(
          new THREE.CylinderGeometry(1.0, 1.0, 1.6, 24),
          new THREE.MeshBasicMaterial({ color: 0x050505 })
        );
        hole.position.set(mx, 0, mz);
        cm5Group.add(hole);
      });
    });

    const heatSpreader = new THREE.Mesh(new THREE.BoxGeometry(15.0, 2.0, 15.0), cm5AluMat);
    heatSpreader.position.set(-2.0, 1.75, 0);
    cm5Group.add(heatSpreader);

    const heatBezel = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.05, 13.8), cm5AluMat);
    heatBezel.position.set(-2.0, 2.76, 0);
    cm5Group.add(heatBezel);

    const rfShield = new THREE.Mesh(new THREE.BoxGeometry(10.0, 2.0, 12.0), cm5AluMat);
    rfShield.position.set(-20.0, 1.75, 12.0);
    cm5Group.add(rfShield);

    const soc = new THREE.Mesh(new THREE.BoxGeometry(12.0, 1.5, 12.0), cm5SocMat);
    soc.position.set(15.0, 1.5, -10.0);
    cm5Group.add(soc);

    const piWhiteDecal = new THREE.Mesh(
      new THREE.CircleGeometry(2.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.85, transparent: true })
    );
    piWhiteDecal.rotation.x = -Math.PI / 2;
    piWhiteDecal.position.set(15.0, 2.26, -8.5);
    cm5Group.add(piWhiteDecal);

    const piRedDecal = new THREE.Mesh(
      new THREE.CircleGeometry(1.8, 32),
      new THREE.MeshBasicMaterial({ color: 0xc51a4a })
    );
    piRedDecal.rotation.x = -Math.PI / 2;
    piRedDecal.position.set(15.0, 2.27, -8.5);
    cm5Group.add(piRedDecal);

    const mem1 = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.0, 10.0), cm5MemMat);
    mem1.position.set(8.0, 1.25, 5.0);
    cm5Group.add(mem1);

    const mem2 = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.0, 10.0), cm5MemMat);
    mem2.position.set(-10.0, 1.25, -8.0);
    cm5Group.add(mem2);

    const pmic = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.8, 5.0), cm5MemMat);
    pmic.position.set(-10.0, 1.15, 6.0);
    cm5Group.add(pmic);

    [-12.0, 12.0].forEach(cx => {
      const conn = new THREE.Mesh(
        new THREE.BoxGeometry(12.0, 0.8, 2.5),
        new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
      );
      conn.position.set(cx, 1.1, 15.0);
      cm5Group.add(conn);

      const connPins = new THREE.Mesh(
        new THREE.BoxGeometry(11.0, 0.15, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.95, roughness: 0.20 })
      );
      connPins.position.set(cx, 1.55, 15.0);
      cm5Group.add(connPins);
    });

    tagObject(cm5Group, "Raspberry Pi CM5 (Master Computer)", "Runs system OS, drives touch display, validates sensor logic, and encrypts telemetry.");
    groupCM5.add(cm5Group);

    // =========================================================================
    // (L) THE 2 FLEXIBLE ORANGE KAPTON RIBBON CABLES (Sensor Stack Interconnects)
    // =========================================================================
    // LINK 1: Flexible Orange Kapton Ribbon connecting ADG704 (Y = -3.0) down to ADuCM355 (Y = -14.25)
    const ribbon1Group = new THREE.Group();
    ribbon1Group.position.set(62.0, -8.625, -22.0);

    const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 11.25, 15.0), kaptonMat);
    ribbon1Group.add(ribbon1);

    [-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0].forEach(tz => {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 11.25, 0.8), kaptonTraceMat);
      trace.position.set(0.26, 0, tz);
      ribbon1Group.add(trace);
    });

    const conn1Top = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.0, 16.0),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    conn1Top.position.set(0, 5.625, 0);
    ribbon1Group.add(conn1Top);

    const conn1Bot = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.0, 16.0),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    conn1Bot.position.set(0, -5.625, 0);
    ribbon1Group.add(conn1Bot);

    wireHarnessGroup.add(ribbon1Group);

    // LINK 2: Flexible Orange Kapton Ribbon connecting ADuCM355 (Y = -15.0) down to CM5 (Y = -25.25)
    // Cleanly inset on PCB at Z = -28.0 well away from corner mounting holes
    const ribbon2Group = new THREE.Group();
    ribbon2Group.position.set(56.0, -20.125, -28.0);

    const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(15.0, 10.25, 0.5), kaptonMat);
    ribbon2Group.add(ribbon2);

    [-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0].forEach(tx => {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(0.8, 10.25, 0.05), kaptonTraceMat);
      trace.position.set(tx, 0, 0.26);
      ribbon2Group.add(trace);
    });

    const conn2Top = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 1.0, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    conn2Top.position.set(0, 5.125, 0);
    ribbon2Group.add(conn2Top);

    const conn2Bot = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 1.0, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    conn2Bot.position.set(0, -5.125, 0);
    ribbon2Group.add(conn2Bot);

    wireHarnessGroup.add(ribbon2Group);

    // =========================================================================
    // =========================================================================
    // (N) ZERO-PENETRATION PRECISION SENSOR WIRING HARNESS NETWORK
    // Every single pin, pad, and terminal has exact individual wire connections
    // with strain-relief boots, multi-pin sockets, and zero component penetration.
    // =========================================================================
    function createWireHarness(pts, radius, color, roughness = 0.5, metalness = 0.2) {
      const vectors = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
      const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.12);
      const geom = new THREE.TubeGeometry(curve, Math.max(36, pts.length * 8), radius, 8, false);
      const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      return new THREE.Mesh(geom, mat);
    }

    // Structural Cable Clamps / Zip-Ties (Anchoring conduit spine to chassis framework)
    function createCableClamp(pos, rot = [0, 0, 0], radius = 2.4, length = 1.2) {
      const clampMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.2 });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 16), clampMat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.set(rot[0], rot[1], rot[2]);
      return mesh;
    }

    // clampGroup initialized at top
    clampGroup.add(createCableClamp([-6.0, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([8.5, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([32.0, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([56.0, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([75.0, 35.0, -28.0], [0, 0, 0]));
    clampGroup.add(createCableClamp([75.0, -8.0, -28.0], [0, 0, 0], 3.2, 1.8));
    // clampGroup handled separately

    // -------------------------------------------------------------------------
    // 1. SENSIRION SFM3300-AW: 4 INDIVIDUAL WIRES SOLDERED TO THE 4 GOLD PADS
    // Pads are at X = -24.0 (VDD), -22.0 (GND), -20.0 (SDA), -18.0 (SCL) at Y = 29.35, Z = -3.6
    // -------------------------------------------------------------------------
    const sfmWireColors = [0xef4444, 0x111827, 0x3b82f6, 0xeab308];
    const sfmPadX = [-24.0, -22.0, -20.0, -18.0];
    
    // Molded silicone cable entry strain-relief boot at edge of PCB
    const sfmBoot = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 1.6, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    sfmBoot.position.set(-21.0, 29.45, -5.6);
    wireHarnessGroup.add(sfmBoot);

    // Individual fanout leads from each gold pad through boot into conduit
    sfmPadX.forEach((px, i) => {
      // Solder fillet blob on the pad
      const solderDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.15 })
      );
      solderDot.position.set(px, 29.45, -3.6);
      wireHarnessGroup.add(solderDot);

      // Front entry grommet collar on boot
      const frontGrommet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.4, 12),
        new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.7 })
      );
      frontGrommet.rotation.x = Math.PI / 2;
      frontGrommet.position.set(px, 29.45, -4.0);
      wireHarnessGroup.add(frontGrommet);

      // Dedicated lead wire: enters boot horizontally, emerges from rear, then routes into conduit spine
      const oz = (i - 1.5) * 0.35;
      wireHarnessGroup.add(createWireHarness([
        [px, 29.45, -3.6],
        [px, 29.45, -4.0],
        [px, 29.45, -7.2],
        [-21.0 + (i - 1.5) * 0.6, 35.0, -14.0],
        [-10.0, 35.0, -20.0 + oz],
        [-6.0, 35.0, -28.0 + oz],
        [10.0, 35.0, -28.0 + oz],
        [35.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [75.0, 35.0, -28.0 + oz],
        [75.0, 15.0, -28.0 + oz],
        [75.0, -8.0, -28.0 + oz],
        [75.0, -10.5, -31.0 + (i - 1.5) * 0.4],
        [75.0, -11.0, -31.0 + (i - 1.5) * 0.4]
      ], 0.20, sfmWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 2. SENSIRION SDP31 DIFFERENTIAL PRESSURE SENSOR: 4-PIN CONNECTOR HARNESS
    // Emerges from left side of sensor socket (X = 17.5) and drops down along side of column
    // -------------------------------------------------------------------------
    const sdpWireColors = [0x10b981, 0x6366f1, 0xf97316, 0x1e293b];
    [1.2, 0.4, -0.4, -1.2].forEach((pyOff, i) => {
      const oz = (i - 1.5) * 0.35;
      wireHarnessGroup.add(createWireHarness([
        [17.1, 36.0 + pyOff, 6.0],
        [14.5, 36.0 + pyOff, 4.8 + oz * 0.4],
        [13.2, 36.0 + pyOff, 0.0 + oz],
        [13.2, 35.0, 0.0 + oz],
        [13.2, 35.0, -28.0 + oz],
        [35.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [75.0, 35.0, -28.0 + oz],
        [75.0, 15.0, -28.0 + oz],
        [75.0, -8.0, -28.0 + oz],
        [75.0, -10.5, -28.5 + (i - 1.5) * 0.4],
        [75.0, -11.0, -28.5 + (i - 1.5) * 0.4]
      ], 0.18, sdpWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 3. SENSIRION SHT45 TEMPERATURE & HUMIDITY SENSOR: DUAL LEAD HARNESS
    // -------------------------------------------------------------------------
    wireHarnessGroup.add(createWireHarness([
      [10.0, 16.5, 5.0],
      [10.0, 35.0, 5.0],
      [10.0, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [75.0, 35.0, -28.0],
      [75.0, 15.0, -28.0],
      [75.0, -8.0, -28.0],
      [75.0, -10.5, -26.0],
      [75.0, -11.0, -26.0]
    ], 0.22, 0x06b6d4));

    // -------------------------------------------------------------------------
    // 4. TOP LOGIC GATE SENSOR HARNESS (LUMINOX 4 FLOOR PADS & SCD41 4-WIRE LEADS)
    // -------------------------------------------------------------------------
    // (A) LuminOx Optical O2 Sensor: 4 flexible wires solder directly onto floor base pins
    const luminWireColors = [0xef4444, 0x111827, 0x06b6d4, 0xa855f7];
    const luminPinCoords = [
      { x: 39.5, z: -2.5 },
      { x: 44.5, z: -2.5 },
      { x: 39.5, z: 2.5 },
      { x: 44.5, z: 2.5 }
    ];

    luminPinCoords.forEach((pin, i) => {
      // Solder joint bead at the pin base on floor
      const solderJoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.15 })
      );
      solderJoint.position.set(pin.x, 56.15, pin.z);
      wireHarnessGroup.add(solderJoint);

      const oz = (i - 1.5) * 0.35;
      wireHarnessGroup.add(createWireHarness([
        [pin.x, 56.15, pin.z],
        [pin.x, 56.15, -11.0],
        [pin.x, 56.15, -16.0],
        [pin.x, 52.0, -28.0 + oz],
        [42.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [75.0, 35.0, -28.0 + oz],
        [75.0, 15.0, -28.0 + oz],
        [75.0, -8.0, -28.0 + oz],
        [75.0, -10.5, -23.5 + (i - 1.5) * 0.4],
        [75.0, -11.0, -23.5 + (i - 1.5) * 0.4]
      ], 0.20, luminWireColors[i]));
    });

    // (B) Sensirion SCD41 CO2 Sensor: 4 individual I2C wires soldered to PCB rear pads
    // Pads are at X = 25.5 (VDD), 27.2 (GND), 28.8 (SCL), 30.5 (SDA) at Y = 56.51, Z = -4.2
    const scdWireColors = [0xef4444, 0x111827, 0xeab308, 0x3b82f6];
    const scdPadPositions = [25.5, 27.2, 28.8, 30.5];

    scdPadPositions.forEach((px, i) => {
      // Solder fillet bead on the PCB pad
      const solderBead = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.15 })
      );
      solderBead.position.set(px, 56.51, -4.2);
      wireHarnessGroup.add(solderBead);

      const oz = (i - 1.5) * 0.35;
      wireHarnessGroup.add(createWireHarness([
        [px, 56.51, -4.2],
        [px, 56.25, -6.5],
        [px, 56.25, -11.0],
        [px, 52.0, -28.0 + oz],
        [28.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [75.0, 35.0, -28.0 + oz],
        [75.0, 15.0, -28.0 + oz],
        [75.0, -8.0, -28.0 + oz],
        [75.0, -10.5, -25.0 + (i - 1.5) * 0.4],
        [75.0, -11.0, -25.0 + (i - 1.5) * 0.4]
      ], 0.20, scdWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 5. SENSIRION SLF3S MICRO-LIQUID FLOW SENSOR (4-PIN PLUG CONNECTOR HARNESS)
    // 4 individual wires connect directly to the connector pins inside the socket at [58.5, 28.0 - px, -20.05]
    // -------------------------------------------------------------------------
    // Wire colors top-to-bottom: Yellow, Cyan, Dark Blue, Pink
    const slfWireColors = [0xf59e0b, 0x06b6d4, 0x1d4ed8, 0xf43f5e];
    const slfPinOffsets = [-1.2, -0.4, 0.4, 1.2]; // Global Y = 28.0 - px -> [29.2, 28.4, 27.6, 26.8]

    // White connector plug head inserted into the socket
    const slfPlugHead = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 3.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    slfPlugHead.position.set(58.8, 28.0, -20.05);
    wireHarnessGroup.add(slfPlugHead);

    slfPinOffsets.forEach((px, i) => {
      const py = 28.0 - px;
      const oz = (i - 1.5) * 0.35;

      // Solder / terminal contact sleeve on pin
      const pinTerminal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.6, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.15 })
      );
      pinTerminal.rotation.z = Math.PI / 2;
      pinTerminal.position.set(58.8, py, -20.05);
      wireHarnessGroup.add(pinTerminal);

      wireHarnessGroup.add(createWireHarness([
        [58.5, py, -20.05],
        [59.6, py, -20.05],
        [62.0, py, -22.5 + oz],
        [62.0, 22.0, -28.0 + oz],
        [75.0, 15.0, -28.0 + oz],
        [75.0, -8.0, -28.0 + oz],
        [75.0, -10.5, -21.0 + (i - 1.5) * 0.4],
        [75.0, -11.0, -21.0 + (i - 1.5) * 0.4]
      ], 0.18, slfWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 6. HONEYWELL HSC PRESSURE SENSOR: 4-PIN SIP CONNECTOR SOCKET & FRONT-SIDE WIRES
    // -------------------------------------------------------------------------
    const hscWireColors = [0xec4899, 0x1e1e1e, 0x38bdf8, 0x84cc16];
    const hscPinY = [15.0, 13.0, 11.0, 9.0];

    // Black 4-pin female SIP connector socket block plugged onto all 4 pins
    const hscConnectorSocket = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 8.5, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 })
    );
    hscConnectorSocket.position.set(51.0, 12.0, -14.0);
    wireHarnessGroup.add(hscConnectorSocket);

    hscPinY.forEach((py, i) => {
      // Solder sleeve collar on pin tip entering socket
      const pinCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.2 })
      );
      pinCollar.rotation.x = Math.PI / 2;
      pinCollar.position.set(51.0, py, -14.5);
      wireHarnessGroup.add(pinCollar);

      // All 4 wires emerge from socket, route directly to the right (+X) towards rear conduit spine at Z = -28.0,
      // completely avoiding crossing the sensor body, and drop down at X = 75.0 into header
      const oz = (i - 1.5) * 0.35;
      wireHarnessGroup.add(createWireHarness([
        [51.0, py, -13.5],
        [56.0, py, -13.5],
        [62.0, py, -28.0 + oz],
        [75.0, py, -28.0 + oz],
        [75.0, -8.0, -28.0 + oz],
        [75.0, -10.5, -18.5 + (i - 1.5) * 0.4],
        [75.0, -11.0, -18.5 + (i - 1.5) * 0.4]
      ], 0.18, hscWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 7. LATERAL SOLVENT PUMP DC POWER PAIR (+12V Red & GND Black)
    // Connects directly to (+) and (-) terminal ports on pump underside (Y = 41.2)
    // Drops straight into elevated conduit spine (Y = 35.0) safely above all pipes
    // -------------------------------------------------------------------------
    wireHarnessGroup.add(createWireHarness([
      [32.5, 41.2, -5.4],
      [32.5, 35.0, -5.4],
      [32.5, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [75.0, 35.0, -28.0],
      [75.0, 15.0, -28.0],
      [75.0, -8.0, -28.0],
      [75.0, -10.5, -16.2],
      [75.0, -11.0, -16.2]
    ], 0.28, 0xdc2626));
    wireHarnessGroup.add(createWireHarness([
      [32.5, 41.2, -4.2],
      [32.5, 34.5, -4.2],
      [32.5, 34.5, -27.5],
      [56.0, 34.5, -27.5],
      [75.0, 34.5, -27.5],
      [75.0, 15.0, -27.5],
      [75.0, -8.0, -27.5],
      [75.0, -10.5, -15.8],
      [75.0, -11.0, -15.8]
    ], 0.28, 0x111827));

    // -------------------------------------------------------------------------
    // 8. LATERAL AIR PUMP DC POWER PAIR (+12V Red & GND Black)
    // Connects directly to (+) and (-) terminal ports on pump underside (Y = 41.2)
    // Drops straight into elevated conduit spine (Y = 35.0) safely above all pipes
    // -------------------------------------------------------------------------
    wireHarnessGroup.add(createWireHarness([
      [32.5, 41.2, 5.4],
      [32.5, 35.0, 5.4],
      [32.5, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [75.0, 35.0, -28.0],
      [75.0, 15.0, -28.0],
      [75.0, -8.0, -28.0],
      [75.0, -10.5, -13.7],
      [75.0, -11.0, -13.7]
    ], 0.28, 0xdc2626));
    wireHarnessGroup.add(createWireHarness([
      [32.5, 41.2, 4.2],
      [32.5, 34.5, 4.2],
      [32.5, 34.5, -27.5],
      [56.0, 34.5, -27.5],
      [75.0, 34.5, -27.5],
      [75.0, 15.0, -27.5],
      [75.0, -8.0, -27.5],
      [75.0, -10.5, -13.3],
      [75.0, -11.0, -13.3]
    ], 0.28, 0x111827));

    // -------------------------------------------------------------------------
    // 8B. LATERAL CLEANING PUMP DC POWER PAIR (+12V Red & GND Black)
    // Connects directly to (+) and (-) terminal ports on cleaning pump underside (Y = 41.2, Z = -15.5)
    // Drops straight into elevated conduit spine (Y = 35.0, Z = -28.0)
    // -------------------------------------------------------------------------
    wireHarnessGroup.add(createWireHarness([
      [46.5, 41.2, -15.5],
      [46.5, 35.0, -15.5],
      [46.5, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [75.0, 35.0, -28.0],
      [75.0, 15.0, -28.0],
      [75.0, -8.0, -28.0],
      [75.0, -10.5, -14.8],
      [75.0, -11.0, -14.8]
    ], 0.28, 0xdc2626));
    wireHarnessGroup.add(createWireHarness([
      [49.5, 41.2, -15.5],
      [49.5, 34.5, -15.5],
      [49.5, 34.5, -27.5],
      [56.0, 34.5, -27.5],
      [75.0, 34.5, -27.5],
      [75.0, 15.0, -27.5],
      [75.0, -8.0, -27.5],
      [75.0, -10.5, -14.4],
      [75.0, -11.0, -14.4]
    ], 0.28, 0x111827));

    // -------------------------------------------------------------------------
    // 9. SOLENOID ACTUATOR VALVES CONTROL HARNESSES
    // -------------------------------------------------------------------------
    // Valve 1 (Rear Capillary Valve Solenoid Actuator at [56.0, 45.3, -10.0])
    const capValveTerminal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.5, 12),
      new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5 })
    );
    capValveTerminal.position.set(56.0, 46.55, -10.0);
    wireHarnessGroup.add(capValveTerminal);

    // Offsets laterally to X = 60.5 to bypass the drop tube with zero collision
    wireHarnessGroup.add(createWireHarness([
      [56.0, 46.55, -10.0],
      [56.0, 47.5, -10.0],
      [60.5, 47.5, -12.0],
      [60.5, 40.0, -28.0],
      [68.0, 25.0, -28.0],
      [75.0, 15.0, -28.0],
      [75.0, -8.0, -28.0],
      [75.0, -10.5, -11.5],
      [75.0, -11.0, -11.0]
    ], 0.25, 0xeab308));

    // Valve 2 (Lower Waste Drain Valve at [73.5, 36.5, 0.0])
    wireHarnessGroup.add(createWireHarness([
      [73.5, 40.5, 0.0],
      [73.5, 40.5, -16.0],
      [73.5, 30.0, -28.0],
      [75.0, 15.0, -28.0],
      [75.0, -8.0, -28.0],
      [75.0, -10.5, -10.5],
      [75.0, -11.0, -10.5]
    ], 0.25, 0x3b82f6));


    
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

    // Add all 22 granular subassemblies to full assembly
    fullAssemblyGroup.add(groupMouthpiece);
    fullAssemblyGroup.add(groupSFM3300);
    fullAssemblyGroup.add(groupSHT45);
    fullAssemblyGroup.add(groupIntakeTube);
    fullAssemblyGroup.add(groupStokesCone);
    fullAssemblyGroup.add(groupStokesTrap);

    fullAssemblyGroup.add(groupUpwardChimney);
    fullAssemblyGroup.add(groupSDP31);
    fullAssemblyGroup.add(groupLogicHousing);
    fullAssemblyGroup.add(groupSCD41);
    fullAssemblyGroup.add(groupLuminOx);

    fullAssemblyGroup.add(groupBridgeChannel);
    fullAssemblyGroup.add(groupAeroNozzles);
    fullAssemblyGroup.add(groupAeroMembrane);
    fullAssemblyGroup.add(groupFluidPins);
    fullAssemblyGroup.add(groupPneumaticValves);

    fullAssemblyGroup.add(groupPumpSolvent);
    fullAssemblyGroup.add(groupPumpAir);
    fullAssemblyGroup.add(groupPumpClean);

    fullAssemblyGroup.add(groupCartridgeRack);
    fullAssemblyGroup.add(groupCartridgeSolvent);
    fullAssemblyGroup.add(groupCartridgeClean);
    fullAssemblyGroup.add(groupCartridgeWaste);

    fullAssemblyGroup.add(groupDropPlumbing);
    fullAssemblyGroup.add(groupSLF3S);
    fullAssemblyGroup.add(groupHSC);

    fullAssemblyGroup.add(groupADG704);
    fullAssemblyGroup.add(groupADuCM355);
    fullAssemblyGroup.add(groupCM5);

    fullAssemblyGroup.add(fluidTubingGroup);
    fullAssemblyGroup.add(ribbon1Group);
    fullAssemblyGroup.add(ribbon2Group);
    fullAssemblyGroup.add(wireHarnessGroup);
    fullAssemblyGroup.add(clampGroup);

    scene.add(fullAssemblyGroup);
  }

  function initMaterials() {
    acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      transmission: 0.0,
      opacity: 0.25,
      transparent: true,
      roughness: 0.15,
      metalness: 0.10,
      clearcoat: 0.2,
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
      color: 0x090d16,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.06,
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

    kaptonMat = new THREE.MeshStandardMaterial({
      color: 0xffb347, // Bright orange/gold flexible Kapton polyimide tape
      roughness: 0.30,
      metalness: 0.15,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide
    });

    kaptonTraceMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.40,
      metalness: 0.60
    });
  }

  // =========================================================================
  // DEMO WORKING FLOW SIMULATION ENGINE (7-STAGE COMPLETE OPERATIONAL CYCLE)
  // =========================================================================
  const DEMO_STAGES = [
    {
      id: 1,
      title: "1. Breath Intake & Saliva Chamber Inertial Separation",
      desc: "User exhales: Blue Air, Red Aerosols, and Yellow Saliva particles flow into the Saliva Collection Chamber. Yellow saliva droplets deposit into the trap; after 1s separation, Blue Air + Red Aerosols deflect upwards.",
      duration: 2.3,
      cameraPos: { x: -35, y: 32, z: 85 },
      cameraTarget: { x: 5, y: 17, z: 0 },
      flowRate: 29.8,
      co2: 1.2,
      o2: 19.5,
      sht_rh: 95,
      sht_temp: 35.1,
      sdp: 1.2,
      slf: 0.0,
      hsc: 0,
      scanPct: 0
    },
    {
      id: 2,
      title: "2. Upward Flow & Alveolar Capnography Validation",
      desc: "Blue Air + Red Aerosols move UPWARDS through the vertical chimney duct into capnography housing. SCD41 (CO2) and LuminOx (O2) validate deep alveolar breath air.",
      duration: 4.5,
      cameraPos: { x: 30, y: 65, z: 65 },
      cameraTarget: { x: 35, y: 55, z: 0 },
      flowRate: 30.2,
      co2: 4.5,
      o2: 14.8,
      sht_rh: 98,
      sht_temp: 36.5,
      sdp: 1.85,
      slf: 0.0,
      hsc: 0,
      scanPct: 20
    },
    {
      id: 3,
      title: "3. 21-Nozzle Impaction & Membrane Capture",
      desc: "Blue Air + Red Aerosol particles accelerate through 21 micro-nozzles onto the porous membrane. Red aerosol particles stick to the membrane while Blue air moves out through the exhaust.",
      duration: 4.5,
      cameraPos: { x: 62, y: 52, z: 42 },
      cameraTarget: { x: 56, y: 44, z: 0 },
      flowRate: 30.5,
      co2: 4.8,
      o2: 14.2,
      sht_rh: 98,
      sht_temp: 36.5,
      sdp: 1.85,
      slf: 0.0,
      hsc: 0,
      scanPct: 40
    },
    {
      id: 4,
      title: "4. Solvent Extraction & Aerosol Dissolution (Rear View)",
      desc: "Pure Purple extraction solvent is pumped from Cartridge 1 across the porous membrane, dissolving the stuck Red narcotic aerosol particles into a liquid solution.",
      duration: 4.5,
      cameraPos: { x: 30, y: 35, z: -70 },
      cameraTarget: { x: 35, y: 30, z: -15 },
      flowRate: 0.0,
      co2: 0.05,
      o2: 20.9,
      sht_rh: 45,
      sht_temp: 24.0,
      sdp: 0.0,
      slf: 1.5,
      hsc: 8,
      scanPct: 60
    },
    {
      id: 5,
      title: "5. Purple + Red Solvent Flow Past Flow & Pressure Sensors (Rear View)",
      desc: "Purple solvent carrying dissolved Red aerosols flows down the rear conduit past Sensirion SLF3S and Honeywell HSC sensors into the NanoMIP-8 detection well.",
      duration: 4.5,
      cameraPos: { x: 56, y: 18, z: -68 },
      cameraTarget: { x: 56, y: 16, z: -22 },
      flowRate: 0.0,
      co2: 0.05,
      o2: 20.9,
      sht_rh: 45,
      sht_temp: 24.0,
      sdp: 0.0,
      slf: 1.5,
      hsc: 15,
      scanPct: 80
    },
    {
      id: 6,
      title: "6. NanoMIP-8 Multiplexed Voltammetry Detection (Rear View)",
      desc: "The Purple + Red analyte in the NanoMIP well undergoes 8-channel electrochemical scanning via ADuCM355 potentiostat. Positive binding detected for THC and Methamphetamine.",
      duration: 5.0,
      cameraPos: { x: 56, y: 10, z: -52 },
      cameraTarget: { x: 56, y: -0.35, z: -22 },
      flowRate: 0.0,
      co2: 0.05,
      o2: 20.9,
      sht_rh: 45,
      sht_temp: 24.0,
      sdp: 0.0,
      slf: 0.0,
      hsc: 0,
      scanPct: 100
    },
    {
      id: 7,
      title: "7. Decontamination Flush & Dark Purple Waste Collection (Rear View)",
      desc: "Wash pump flushes Blue water/cleaning liquid from Cartridge 3. The resulting Dirty Dark Purple waste solvent flows through the waste conduit and collects inside Cartridge 2 (Waste Bottle).",
      duration: 4.5,
      cameraPos: { x: 20, y: 25, z: -75 },
      cameraTarget: { x: 15, y: 10, z: -24 },
      flowRate: 0.0,
      co2: 0.05,
      o2: 20.9,
      sht_rh: 40,
      sht_temp: 23.5,
      sdp: 0.0,
      slf: 0.0,
      hsc: 25,
      scanPct: 100
    }
  ];

  class DemoFlowEngine {
    constructor() {
      this.isActive = false;
      this.isPlaying = true;
      this.speedMultiplier = 1.0;
      this.currentStageIndex = 0;
      this.stageTimer = 0;
      this.dummy = new THREE.Object3D();
      this.group = new THREE.Group();
      this.group.name = "Demo_Flow_System_Group";
      this.group.visible = false;

      // 1. Precise Spline Curves for Microfluidic Pathways
      // (A) Breath Intake Straight Line into Saliva Collection Chamber (SAP Trap at X = 63.0)
      this.curveIntakeToSaliva = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-72.0, 17.0, 0.0), // Mouthpiece tip
        new THREE.Vector3(-55.0, 17.0, 0.0), // Mouthpiece barrel
        new THREE.Vector3(-20.0, 17.0, 0.0), // SFM3300 mass flow sensor lumen
        new THREE.Vector3(0.0, 17.0, 0.0),   // Intake pipe entrance
        new THREE.Vector3(10.0, 17.0, 0.0),  // SHT45 port
        new THREE.Vector3(20.0, 17.0, 0.0),  // Chimney junction
        new THREE.Vector3(30.0, 17.0, 0.0),  // Intake pipe continuation
        new THREE.Vector3(40.0, 17.0, 0.0),  // Stokes cone flare
        new THREE.Vector3(52.0, 17.0, 0.0),  // Venturi throat
        new THREE.Vector3(63.0, 17.0, 0.0)   // Saliva Collection Chamber (SAP trap box)
      ]);

      // (B) Upward Flow: Air + Aerosols return/deflect from junction and move UP into chimney & gas logic
      this.curveChimneyUp = new THREE.CatmullRomCurve3([
        new THREE.Vector3(20.0, 17.0, 0.0),  // Junction floor
        new THREE.Vector3(20.0, 18.0, 0.0),  // Upward turn into chimney
        new THREE.Vector3(20.0, 25.0, 0.0),  // Vertical chimney lower duct
        new THREE.Vector3(20.0, 36.0, 0.0),  // Vertical chimney center (SDP31 port)
        new THREE.Vector3(20.0, 48.0, 0.0),  // Vertical chimney upper duct
        new THREE.Vector3(20.0, 56.5, 0.0),  // Logic Gate inlet floor
        new THREE.Vector3(24.0, 61.0, 0.0),  // Entering horizontal logic housing
        new THREE.Vector3(28.0, 61.0, 0.0),  // Passing SCD41 CO2 sensor
        new THREE.Vector3(36.0, 61.0, 0.0),  // Mid-channel
        new THREE.Vector3(42.0, 61.0, 0.0),  // Passing LuminOx O2 sensor
        new THREE.Vector3(49.5, 61.0, 0.0)   // Logic Gate exit
      ]);

      // (C) Upper Bridge to AeroCapture 21-Nozzle Upper Plenum
      this.curveBridgeToPlenum = new THREE.CatmullRomCurve3([
        new THREE.Vector3(49.5, 61.0, 0.0),  // Logic Gate exit
        new THREE.Vector3(51.0, 61.0, 0.0),  // Upper Bridge start
        new THREE.Vector3(54.0, 59.5, 0.0),  // Upper Bridge 90-degree elbow arc
        new THREE.Vector3(56.0, 56.0, 0.0),  // Turning down into AeroCapture
        new THREE.Vector3(56.0, 52.0, 0.0),  // AeroCapture ceiling entrance
        new THREE.Vector3(56.0, 48.5, 0.0)   // Upper Plenum above 21 micro-nozzles
      ]);

      // (D) Blue Air Carrier Exhaust Venting (Air moves through membrane and out through exhaust port)
      this.curveAirExhaust = new THREE.CatmullRomCurve3([
        new THREE.Vector3(56.0, 48.5, 0.0), // Upper plenum
        new THREE.Vector3(56.0, 41.5, 0.0), // Passing through porous membrane
        new THREE.Vector3(56.0, 36.5, 0.0), // Lower exhaust intake
        new THREE.Vector3(72.0, 36.5, 0.0), // Exhaust pipe inlet
        new THREE.Vector3(86.0, 36.5, 0.0), // Mid exhaust pipe
        new THREE.Vector3(100.0, 36.5, 0.0) // Case outlet port (venting out)
      ]);

      // 21 Precision Micro-Nozzle Jet Coordinates
      this.nozzles = [];
      const nozzleRowsZ = [-5.0, 0.0, 5.0];
      const nozzleColsX = [44.0, 48.0, 52.0, 56.0, 60.0, 64.0, 68.0];
      nozzleRowsZ.forEach(nz => {
        nozzleColsX.forEach(nx => {
          this.nozzles.push({ x: nx, z: nz });
        });
      });

      // (E) Pure Purple Solvent Feed Line from Cartridge 1 [-30.0, -1.0, -26.0] -> tubeFeed1 -> Solvent Pump [31.0, 44.0, -4.8]
      this.curveSolventFeed = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-30.0, -1.0, -26.0), // Top luer port of Solvent Cartridge 1
        new THREE.Vector3(-30.0, 15.0, -26.0), // Vertical feed riser
        new THREE.Vector3(-20.0, 25.0, -18.0), // Diagonal tube route
        new THREE.Vector3(5.0, 38.0, -8.0),    // Approach pump inlet
        new THREE.Vector3(31.0, 44.0, -4.8)    // Solvent Pump inlet
      ]);

      // (F) Pure Purple Solvent Spraying from Solvent Pump across Membrane at [56.0, 41.5, 0.0]
      this.curveSolventSpray = new THREE.CatmullRomCurve3([
        new THREE.Vector3(31.0, 44.0, -4.8),  // Solvent pump outlet
        new THREE.Vector3(38.0, 44.0, -3.5),  // Delivery pipe
        new THREE.Vector3(46.0, 43.0, -1.5),  // Manifold nozzle
        new THREE.Vector3(56.0, 41.5, 0.0)    // Porous membrane surface
      ]);

      // (G) Purple + Red Solvent Transport from Above Membrane past Rear Sensors into NanoMIP Well
      this.curveAnalyte = new THREE.CatmullRomCurve3([
        new THREE.Vector3(56.0, 42.0, 0.0),   // Just above porous membrane top surface
        new THREE.Vector3(56.0, 43.5, -10.0), // Rear exit above membrane
        new THREE.Vector3(56.0, 43.5, -16.0), // Rear horizontal conduit
        new THREE.Vector3(56.0, 41.5, -19.5), // Smooth 90-degree downward bend
        new THREE.Vector3(56.0, 36.5, -21.8), // Vertical drop transition
        new THREE.Vector3(56.0, 32.75, -22.0),// Entering Sensirion SLF3S flow sensor
        new THREE.Vector3(56.0, 26.0, -22.0), // Sensirion SLF3S center measurement lumen
        new THREE.Vector3(56.0, 19.25, -22.0),// Exiting SLF3S
        new THREE.Vector3(56.0, 12.0, -22.0), // Honeywell HSC liquid pressure sensor tap
        new THREE.Vector3(56.0, 5.5, -22.0),  // Lower drop delivery tube
        new THREE.Vector3(56.0, 0.5, -22.0),  // NanoMIP well top intake port
        new THREE.Vector3(56.0, -0.35, -22.0) // NanoMIP-8 detection well sensing cavity & gold electrode
      ]);

      // (H) Cleaning Liquid Feed Line from Cartridge 3 [-19.0, -1.0, -26.0] -> tubeFeed3 -> Clean Pump [45.0, 44.0, -15.5]
      this.curveCleanFeed = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-19.0, -1.0, -26.0), // Top luer port of Cleaning Cartridge 3
        new THREE.Vector3(-19.0, 15.0, -26.0), // Vertical riser
        new THREE.Vector3(0.0, 25.0, -20.0),   // Mid conduit route
        new THREE.Vector3(25.0, 38.0, -17.0),  // Upper conduit route
        new THREE.Vector3(45.0, 44.0, -15.5)   // Cleaning Pump inlet
      ]);

      // (I) Cleaning Buffer Flush through AeroCapture and Rear Sensor Down-Tube
      this.curveCleanFlush = new THREE.CatmullRomCurve3([
        new THREE.Vector3(45.0, 44.0, -15.5),  // Cleaning pump outlet
        new THREE.Vector3(51.0, 44.0, -8.0),   // Wash delivery conduit
        new THREE.Vector3(56.0, 43.5, 0.0),    // AeroCapture wash distributor above membrane
        new THREE.Vector3(56.0, 43.5, -10.0),  // Rear drain above membrane
        new THREE.Vector3(56.0, 43.5, -16.0),  // Rear horizontal conduit
        new THREE.Vector3(56.0, 41.5, -19.5),  // Downward bend
        new THREE.Vector3(56.0, 32.75, -22.0), // Into SLF3S
        new THREE.Vector3(56.0, 26.0, -22.0),  // Through SLF3S
        new THREE.Vector3(56.0, 12.0, -22.0),  // Through HSC
        new THREE.Vector3(56.0, 0.5, -22.0)    // Bottom junction
      ]);

      // (J) Dirty Dark Purple Waste Drain Line strictly following tubeWaste into Waste Cartridge 2 [-8.0, -1.0, -26.0]
      this.curveWasteDrain = new THREE.CatmullRomCurve3([
        new THREE.Vector3(56.0, 0.5, -22.0),  // NanoMIP well top drain port
        new THREE.Vector3(50.0, 3.5, -22.0),  // Rising curve above ADG704
        new THREE.Vector3(38.0, 4.0, -24.0),  // Transitioning toward Cartridge Z plane
        new THREE.Vector3(20.0, 4.0, -26.0),  // Clear manifold conduit above motherboard
        new THREE.Vector3(5.0, 4.0, -26.0),   // Straight run
        new THREE.Vector3(-8.0, 4.0, -26.0),  // Directly above Waste Bottle cap
        new THREE.Vector3(-8.0, 1.5, -26.0),  // Entering Luer connector fitting
        new THREE.Vector3(-8.0, -1.0, -26.0), // Passing through top cap
        new THREE.Vector3(-8.0, -10.0, -26.0) // Internal dip tube down into waste liquid
      ]);

      this.initParticles();
    }

    initParticles() {
      // 1. White Breath Air Particles (90 instances - non-glowing standard matte material)
      this.numBreath = 90;
      const breathGeom = new THREE.SphereGeometry(0.65, 8, 8);
      const breathMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.90 });
      this.meshBreath = new THREE.InstancedMesh(breathGeom, breathMat, this.numBreath);
      this.breathData = [];
      for (let i = 0; i < this.numBreath; i++) {
        this.breathData.push({
          t: Math.random(),
          speed: 0.42 + Math.random() * 0.12,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8)
        });
      }
      this.group.add(this.meshBreath);

      // 2. Yellow Saliva Particles (45 instances - collect into Saliva Chamber in Stage 1)
      this.numSaliva = 45;
      const salivaGeom = new THREE.SphereGeometry(0.85, 8, 8);
      const salivaMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshSaliva = new THREE.InstancedMesh(salivaGeom, salivaMat, this.numSaliva);
      this.salivaData = [];
      for (let i = 0; i < this.numSaliva; i++) {
        this.salivaData.push({
          t: Math.random(),
          speed: 0.44 + Math.random() * 0.10,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6)
        });
      }
      this.group.add(this.meshSaliva);

      // 3. Red Exhaled Aerosol Particles (80 instances)
      this.numAerosols = 80;
      const aerosolGeom = new THREE.SphereGeometry(0.55, 8, 8);
      const aerosolMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshAerosols = new THREE.InstancedMesh(aerosolGeom, aerosolMat, this.numAerosols);
      this.aerosolData = [];
      for (let i = 0; i < this.numAerosols; i++) {
        this.aerosolData.push({
          t: Math.random(),
          speed: 0.42 + Math.random() * 0.12,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7)
        });
      }
      this.group.add(this.meshAerosols);

      // 4A. Red 21-Jet Micro-Nozzle Impaction Jets (84 instances = 4 per nozzle)
      this.numNozzles = this.nozzles.length * 4;
      const nozzleGeom = new THREE.SphereGeometry(0.48, 8, 8);
      const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshNozzles = new THREE.InstancedMesh(nozzleGeom, nozzleMat, this.numNozzles);
      this.nozzleData = [];
      for (let i = 0; i < this.nozzles.length; i++) {
        const noz = this.nozzles[i];
        for (let j = 0; j < 4; j++) {
          this.nozzleData.push({
            nozX: noz.x,
            nozZ: noz.z,
            t: (j / 4) + Math.random() * 0.2,
            speed: 0.45 + Math.random() * 0.15
          });
        }
      }
      this.group.add(this.meshNozzles);

      // 4B. White Air 21-Jet Micro-Nozzle Jets (84 instances = 4 per nozzle, moving along with red particles)
      const nozzleAirGeom = new THREE.SphereGeometry(0.52, 8, 8);
      const nozzleAirMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.85 });
      this.meshNozzlesAir = new THREE.InstancedMesh(nozzleAirGeom, nozzleAirMat, this.numNozzles);
      this.nozzleAirData = [];
      for (let i = 0; i < this.nozzles.length; i++) {
        const noz = this.nozzles[i];
        for (let j = 0; j < 4; j++) {
          this.nozzleAirData.push({
            nozX: noz.x,
            nozZ: noz.z,
            t: ((j + 0.5) / 4) + Math.random() * 0.2,
            speed: 0.48 + Math.random() * 0.15
          });
        }
      }
      this.group.add(this.meshNozzlesAir);

      // 5. White Air Moving Out Through Exhaust (45 instances)
      this.numExhaust = 45;
      const exhaustGeom = new THREE.SphereGeometry(0.55, 8, 8);
      const exhaustMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.75 });
      this.meshExhaust = new THREE.InstancedMesh(exhaustGeom, exhaustMat, this.numExhaust);
      this.exhaustData = [];
      for (let i = 0; i < this.numExhaust; i++) {
        this.exhaustData.push({
          t: Math.random(),
          speed: 0.30 + Math.random() * 0.1,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7)
        });
      }
      this.group.add(this.meshExhaust);

      // 6A. Pure Purple Solvent Feed Line (45 instances from Cartridge 1 to Solvent Pump)
      this.numSolventFeed = 45;
      const solventFeedGeom = new THREE.SphereGeometry(0.60, 8, 8);
      const solventFeedMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshSolventFeed = new THREE.InstancedMesh(solventFeedGeom, solventFeedMat, this.numSolventFeed);
      this.solventFeedData = [];
      for (let i = 0; i < this.numSolventFeed; i++) {
        this.solventFeedData.push({
          t: Math.random(),
          speed: 0.24 + Math.random() * 0.08,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4)
        });
      }
      this.group.add(this.meshSolventFeed);

      // 6B. Pure Purple Solvent Spraying onto Porous Membrane (35 instances)
      this.numSolventSpray = 35;
      const solventSprayGeom = new THREE.SphereGeometry(0.65, 8, 8);
      const solventSprayMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshSolventSpray = new THREE.InstancedMesh(solventSprayGeom, solventSprayMat, this.numSolventSpray);
      this.solventSprayData = [];
      for (let i = 0; i < this.numSolventSpray; i++) {
        this.solventSprayData.push({
          t: Math.random(),
          speed: 0.30 + Math.random() * 0.10,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5)
        });
      }
      this.group.add(this.meshSolventSpray);

      // 7A. Purple Solvent Liquid Carrier Stream (50 instances through SLF3S & HSC down to NanoMIP)
      this.numAnalyteLiquid = 50;
      const analyteGeom = new THREE.SphereGeometry(0.65, 8, 8);
      const analyteMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshAnalyteLiquid = new THREE.InstancedMesh(analyteGeom, analyteMat, this.numAnalyteLiquid);
      this.analyteLiquidData = [];
      for (let i = 0; i < this.numAnalyteLiquid; i++) {
        this.analyteLiquidData.push({
          t: Math.random(),
          speed: 0.22 + Math.random() * 0.07,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4)
        });
      }
      this.group.add(this.meshAnalyteLiquid);

      // 7B. Red Dissolved Narcotic Aerosol Nanoparticles carried in Purple Solvent (40 instances)
      this.numAnalyteAerosols = 40;
      const redAerosolGeom = new THREE.SphereGeometry(0.46, 8, 8);
      const redAerosolMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.95 });
      this.meshAnalyteAerosols = new THREE.InstancedMesh(redAerosolGeom, redAerosolMat, this.numAnalyteAerosols);
      this.analyteAerosolData = [];
      for (let i = 0; i < this.numAnalyteAerosols; i++) {
        this.analyteAerosolData.push({
          t: Math.random(),
          speed: 0.22 + Math.random() * 0.07,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35)
        });
      }
      this.group.add(this.meshAnalyteAerosols);

      // 8A. Blue Water / Cleaning Liquid Feed Line (45 instances from Cartridge 3 to Clean Wash Pump)
      this.numCleanFeed = 45;
      const cleanFeedGeom = new THREE.SphereGeometry(0.60, 8, 8);
      const cleanFeedMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshCleanFeed = new THREE.InstancedMesh(cleanFeedGeom, cleanFeedMat, this.numCleanFeed);
      this.cleanFeedData = [];
      for (let i = 0; i < this.numCleanFeed; i++) {
        this.cleanFeedData.push({
          t: Math.random(),
          speed: 0.25 + Math.random() * 0.08,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4)
        });
      }
      this.group.add(this.meshCleanFeed);

      // 8B. Blue Water / Cleaning Liquid Flush Stream (50 instances flushing AeroCapture & Rear Sensor down-tube)
      this.numCleanFlush = 50;
      const cleanFlushGeom = new THREE.SphereGeometry(0.65, 8, 8);
      const cleanFlushMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.50, metalness: 0.05, transparent: true, opacity: 0.92 });
      this.meshCleanFlush = new THREE.InstancedMesh(cleanFlushGeom, cleanFlushMat, this.numCleanFlush);
      this.cleanFlushData = [];
      for (let i = 0; i < this.numCleanFlush; i++) {
        this.cleanFlushData.push({
          t: Math.random(),
          speed: 0.28 + Math.random() * 0.09,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.45)
        });
      }
      this.group.add(this.meshCleanFlush);

      // 9. Dirty Dark Purple Waste Solvent Drainage (65 instances through tubeWaste into Cartridge 2)
      this.numWasteDrain = 65;
      const wasteDrainGeom = new THREE.SphereGeometry(0.65, 8, 8);
      const wasteDrainMat = new THREE.MeshStandardMaterial({ color: 0x4a044e, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.95 });
      this.meshWasteDrain = new THREE.InstancedMesh(wasteDrainGeom, wasteDrainMat, this.numWasteDrain);
      this.wasteDrainData = [];
      for (let i = 0; i < this.numWasteDrain; i++) {
        this.wasteDrainData.push({
          t: Math.random(),
          speed: 0.26 + Math.random() * 0.08,
          offset: new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4)
        });
      }
      this.group.add(this.meshWasteDrain);

      // 10. Actuator Visual Feedback Meshes
      // SCD41 Optical LED Glow
      this.scdGlow = new THREE.Mesh(
        new THREE.SphereGeometry(1.6, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0 })
      );
      this.scdGlow.position.set(28.0, 61.0, 0.0);
      this.group.add(this.scdGlow);

      // Porous Membrane Captured Red Narcotic Sample Spot (Red particles stuck on membrane)
      this.membraneSpot = new THREE.Mesh(
        new THREE.PlaneGeometry(16.0, 12.0),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
      );
      this.membraneSpot.rotation.x = -Math.PI / 2;
      this.membraneSpot.position.set(56.0, 41.55, 0.0);
      this.group.add(this.membraneSpot);

      // NanoMIP Well Array Channel Electrodes Interrogation Glow Rings (Positioned inside well at [56.0, -0.35, -22.0])
      this.nanoMipGlowGroup = new THREE.Group();
      this.nanoMipGlowGroup.position.set(56.0, -0.35, -22.0);
      this.nanoMipRings = [];
      for (let ch = 0; ch < 8; ch++) {
        const angle = (ch / 8) * Math.PI * 2;
        const rx = Math.cos(angle) * 1.4;
        const rz = Math.sin(angle) * 1.4;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.2, 0.45, 16),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(rx, 0, rz);
        this.nanoMipGlowGroup.add(ring);
        this.nanoMipRings.push(ring);
      }
      this.group.add(this.nanoMipGlowGroup);
    }

    start() {
      this.isActive = true;
      this.isPlaying = true;
      this.group.visible = true;

      // During the demo, remove the screen and outer case completely
      if (outerCaseGroup) outerCaseGroup.visible = false;

      this.setStage(0, true);

      if (btnToggleDemo) btnToggleDemo.classList.add('active');
      if (demoFlowHud) demoFlowHud.classList.remove('hidden');
      this.updatePlayIcon();
    }

    stop() {
      this.isActive = false;
      this.group.visible = false;
      this.resetActuators();
      this.updateComponentVisibilityForStage(1);

      // Restore outer case and screen if they were previously active
      if (outerCaseGroup) outerCaseGroup.visible = !isCaseOpen && !isPartsSpread;

      if (btnToggleDemo) btnToggleDemo.classList.remove('active');
      if (demoFlowHud) demoFlowHud.classList.add('hidden');

      // Return camera smoothly to default CAD perspective
      if (window.gsap) {
        gsap.to(camera.position, { x: 12, y: 28, z: 205, duration: 1.0, ease: "power2.out" });
        gsap.to(controls.target, { x: 12, y: 26, z: 0, duration: 1.0, ease: "power2.out" });
      }
    }

    updatePlayIcon() {
      if (demoBtnPlay) {
        const iconName = this.isPlaying ? 'pause' : 'play';
        demoBtnPlay.innerHTML = `<i data-lucide="${iconName}"></i>`;
        if (window.lucide) window.lucide.createIcons();
      }
    }

    updateComponentVisibilityForStage(stageId) {
      // During active demo, outer case & front screen are ALWAYS removed
      if (this.isActive && outerCaseGroup) {
        outerCaseGroup.visible = false;
      }

      // For stages 4, 5, 6, and 7: display the back part only
      const isBackStage = (stageId === 4 || stageId === 5 || stageId === 6 || stageId === 7);

      const frontComponents = [
        groupMouthpiece, groupSFM3300, groupSHT45, groupIntakeTube, groupStokesCone, groupStokesTrap,
        groupUpwardChimney, groupSDP31, groupLogicHousing, groupSCD41, groupLuminOx,
        groupBridgeChannel, groupFluidPins, groupPneumaticValves,
        groupPumpAir,
        wireHarnessGroup, clampGroup, ribbon1Group, ribbon2Group
      ];

      const behindComponents = [
        groupAeroNozzles, groupAeroMembrane, groupDropPlumbing, groupSLF3S, groupHSC,
        groupPumpSolvent, groupPumpClean,
        groupCartridgeRack, groupCartridgeSolvent, groupCartridgeClean, groupCartridgeWaste,
        groupADG704, groupADuCM355, groupCM5, fluidTubingGroup
      ];

      if (isBackStage) {
        // In stages 4, 5, 6, 7: isolate and display ONLY the behind/back part of the device
        frontComponents.forEach(grp => {
          if (grp) grp.visible = false;
        });
        behindComponents.forEach(grp => {
          if (grp) grp.visible = true;
        });
      } else {
        // In non-back stages: restore visibility
        frontComponents.forEach(grp => {
          if (grp && (grp !== groupMouthpiece || !isMouthpieceEjected)) {
            grp.visible = true;
          }
        });
        behindComponents.forEach(grp => {
          if (grp) grp.visible = true;
        });
        if (wireHarnessGroup) wireHarnessGroup.visible = isWiresVisible;
        if (clampGroup) clampGroup.visible = isWiresVisible;
        if (fluidTubingGroup) fluidTubingGroup.visible = true;
        if (ribbon1Group) ribbon1Group.visible = isWiresVisible;
        if (ribbon2Group) ribbon2Group.visible = isWiresVisible;
      }
    }

    toggle() {
      if (this.isActive) {
        this.stop();
      } else {
        this.start();
      }
    }

    togglePlay() {
      this.isPlaying = !this.isPlaying;
      this.updatePlayIcon();
    }

    toggleSpeed() {
      if (this.speedMultiplier === 1.0) this.speedMultiplier = 1.5;
      else if (this.speedMultiplier === 1.5) this.speedMultiplier = 2.0;
      else this.speedMultiplier = 1.0;

      if (demoBtnSpeed) demoBtnSpeed.textContent = `${this.speedMultiplier}x`;
    }

    setStage(index, smoothCam = true) {
      this.currentStageIndex = THREE.MathUtils.clamp(index, 0, DEMO_STAGES.length - 1);
      this.stageTimer = 0;

      const stage = DEMO_STAGES[this.currentStageIndex];
      this.updateComponentVisibilityForStage(stage.id);

      if (demoStageIndicator) demoStageIndicator.textContent = `STAGE ${stage.id} / 7`;
      if (demoTitle) demoTitle.textContent = stage.title;
      if (demoDesc) demoDesc.textContent = stage.desc;
      if (demoProgressFill) demoProgressFill.style.width = '0%';

      if (smoothCam && window.gsap) {
        gsap.to(camera.position, {
          x: stage.cameraPos.x,
          y: stage.cameraPos.y,
          z: stage.cameraPos.z,
          duration: 1.2,
          ease: "power2.out"
        });
        gsap.to(controls.target, {
          x: stage.cameraTarget.x,
          y: stage.cameraTarget.y,
          z: stage.cameraTarget.z,
          duration: 1.2,
          ease: "power2.out"
        });
      }
    }

    nextStage() {
      if (this.currentStageIndex < DEMO_STAGES.length - 1) {
        this.setStage(this.currentStageIndex + 1, true);
      }
    }

    prevStage() {
      if (this.currentStageIndex > 0) {
        this.setStage(this.currentStageIndex - 1, true);
      }
    }

    getCurrentStageData() {
      return DEMO_STAGES[this.currentStageIndex];
    }

    resetActuators() {
      if (this.scdGlow) this.scdGlow.material.opacity = 0;
      if (this.membraneSpot) this.membraneSpot.material.opacity = 0;
      if (this.nanoMipRings) {
        this.nanoMipRings.forEach(r => { r.material.opacity = 0; });
      }
    }

    update(delta, time) {
      if (!this.isActive) return;

      const stage = DEMO_STAGES[this.currentStageIndex];

      if (this.isPlaying) {
        this.stageTimer += delta * this.speedMultiplier;
        const progress = Math.min(1.0, this.stageTimer / stage.duration);
        if (demoProgressFill) {
          demoProgressFill.style.width = `${(progress * 100).toFixed(1)}%`;
        }

        // Show demo only ONCE when clicked - automatically close demo when completed!
        if (this.stageTimer >= stage.duration) {
          if (this.currentStageIndex < DEMO_STAGES.length - 1) {
            this.nextStage();
          } else {
            // Completed 1 full run — automatically close the demo
            this.stop();
            return;
          }
        }
      }

      const stageId = stage.id;

      // -----------------------------------------------------------------------
      // 1. Blue Breath Air Stream (Active in Stages 1, 2, 3)
      // -----------------------------------------------------------------------
      const breathActive = stageId === 1 || stageId === 2 || stageId === 3;
      for (let i = 0; i < this.numBreath; i++) {
        const p = this.breathData[i];
        if (breathActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (breathActive) {
          let pt;
          if (stageId === 1) {
            // Reaches saliva separator in ~1.2s; after 1s (stageTimer >= 1.2s), air begins deflecting upwards into chimney
            if (this.stageTimer >= 1.2 && i % 2 === 0) {
              pt = this.curveChimneyUp.getPointAt(p.t);
            } else {
              pt = this.curveIntakeToSaliva.getPointAt(p.t);
            }
          } else if (stageId === 2) {
            pt = this.curveChimneyUp.getPointAt(p.t);
          } else {
            pt = this.curveBridgeToPlenum.getPointAt(p.t);
          }
          this.dummy.position.set(pt.x + p.offset.x * 0.25, pt.y + p.offset.y * 0.25, pt.z + p.offset.z * 0.25);
          const s = Math.sin(p.t * Math.PI) * 1.05;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshBreath.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshBreath.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 2. Yellow Saliva Particles (Active in Stage 1: flow into Saliva Chamber and deposit)
      // -----------------------------------------------------------------------
      const salivaActive = stageId === 1;
      for (let i = 0; i < this.numSaliva; i++) {
        const p = this.salivaData[i];
        if (salivaActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (salivaActive) {
          const pt = this.curveIntakeToSaliva.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.2, pt.y + p.offset.y * 0.2, pt.z + p.offset.z * 0.2);
          const s = Math.sin(p.t * Math.PI) * 1.15;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshSaliva.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshSaliva.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 3. Red Exhaled Aerosol Particles (Active in Stages 1, 2, 3)
      // -----------------------------------------------------------------------
      const aerosolActive = stageId === 1 || stageId === 2 || stageId === 3;
      for (let i = 0; i < this.numAerosols; i++) {
        const p = this.aerosolData[i];
        if (aerosolActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (aerosolActive) {
          let pt;
          if (stageId === 1) {
            // In Stage 1: Enters intake tube into saliva separator; after 1s (stageTimer >= 1.2s), aerosols deflect upwards
            if (this.stageTimer >= 1.2 && i % 2 === 0) {
              pt = this.curveChimneyUp.getPointAt(p.t);
            } else {
              pt = this.curveIntakeToSaliva.getPointAt(p.t);
            }
          } else if (stageId === 2) {
            // In Stage 2: Returns/deflects and moves UPWARDS through chimney & capnography
            pt = this.curveChimneyUp.getPointAt(p.t);
          } else {
            // In Stage 3: Across bridge into nozzle plenum
            pt = this.curveBridgeToPlenum.getPointAt(p.t);
          }
          this.dummy.position.set(pt.x + p.offset.x * 0.2, pt.y + p.offset.y * 0.2, pt.z + p.offset.z * 0.2);
          const s = Math.sin(p.t * Math.PI) * 1.0;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshAerosols.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshAerosols.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 4A. Red 21-Jet Micro-Nozzle Impaction Jets (Active in Stage 3: Red particles pumped onto membrane)
      // -----------------------------------------------------------------------
      const nozzleActive = stageId === 3;
      for (let i = 0; i < this.numNozzles; i++) {
        const p = this.nozzleData[i];
        if (nozzleActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (nozzleActive) {
          const ny = 48.5 - p.t * 7.3; // Accelerates down directly onto membrane surface
          this.dummy.position.set(p.nozX, ny, p.nozZ);
          const s = (1.0 - p.t * 0.35);
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshNozzles.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshNozzles.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 4B. Blue Air Particles Moving Through Nozzles with Red Particles (Active in Stage 3)
      // -----------------------------------------------------------------------
      for (let i = 0; i < this.numNozzles; i++) {
        const p = this.nozzleAirData[i];
        if (nozzleActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (nozzleActive) {
          const ny = 48.5 - p.t * 7.5; // Accelerates down through nozzle and through membrane
          this.dummy.position.set(p.nozX, ny, p.nozZ);
          const s = Math.sin(p.t * Math.PI) * 0.95;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshNozzlesAir.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshNozzlesAir.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 5. Blue Air Moving OUT Through Exhaust (Active in Stage 3: Blue air vents out)
      // -----------------------------------------------------------------------
      const exhaustActive = stageId === 3 || stageId === 7;
      for (let i = 0; i < this.numExhaust; i++) {
        const p = this.exhaustData[i];
        if (exhaustActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (exhaustActive) {
          const pt = this.curveAirExhaust.getPointAt(p.t);
          this.dummy.position.set(pt.x, pt.y + p.offset.y * 0.2, pt.z + p.offset.z * 0.2);
          const s = Math.sin(p.t * Math.PI) * 0.9;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshExhaust.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshExhaust.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 6A. Pure Purple Solvent Feed Line Flow (Active in Stage 4) - From Cartridge 1 to Pump
      // -----------------------------------------------------------------------
      const solventFeedActive = stageId === 4;
      for (let i = 0; i < this.numSolventFeed; i++) {
        const p = this.solventFeedData[i];
        if (solventFeedActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (solventFeedActive) {
          const pt = this.curveSolventFeed.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.18, pt.y + p.offset.y * 0.18, pt.z + p.offset.z * 0.18);
          const s = Math.sin(p.t * Math.PI) * 1.0;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshSolventFeed.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshSolventFeed.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 6B. Pure Purple Solvent Spray onto Membrane (Active in Stage 4) - From Pump to Membrane
      // -----------------------------------------------------------------------
      const solventSprayActive = stageId === 4;
      for (let i = 0; i < this.numSolventSpray; i++) {
        const p = this.solventSprayData[i];
        if (solventSprayActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (solventSprayActive) {
          const pt = this.curveSolventSpray.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.22, pt.y + p.offset.y * 0.22, pt.z + p.offset.z * 0.22);
          const s = Math.sin(p.t * Math.PI) * 1.05;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshSolventSpray.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshSolventSpray.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 7A. Purple Solvent Liquid Carrier (Active in Stage 5) - Past Rear Sensors into NanoMIP Well
      // -----------------------------------------------------------------------
      const analyteActive = stageId === 5;
      for (let i = 0; i < this.numAnalyteLiquid; i++) {
        const p = this.analyteLiquidData[i];
        if (analyteActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (analyteActive) {
          const pt = this.curveAnalyte.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.15, pt.y + p.offset.y * 0.15, pt.z + p.offset.z * 0.15);
          const s = Math.sin(p.t * Math.PI) * 1.0;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshAnalyteLiquid.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshAnalyteLiquid.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 7B. Red Dissolved Narcotic Aerosol Nanoparticles carried in Purple Solvent (Active in Stage 5)
      // -----------------------------------------------------------------------
      const redDissolvedActive = stageId === 5;
      for (let i = 0; i < this.numAnalyteAerosols; i++) {
        const p = this.analyteAerosolData[i];
        if (redDissolvedActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (redDissolvedActive) {
          const pt = this.curveAnalyte.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.12, pt.y + p.offset.y * 0.12, pt.z + p.offset.z * 0.12);
          const s = Math.sin(p.t * Math.PI) * 0.95;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshAnalyteAerosols.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshAnalyteAerosols.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 8A. Cleaning Liquid Feed Line (Active in Stage 7) - From Cartridge 3 to Clean Pump
      // -----------------------------------------------------------------------
      const cleanFeedActive = stageId === 7;
      for (let i = 0; i < this.numCleanFeed; i++) {
        const p = this.cleanFeedData[i];
        if (cleanFeedActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (cleanFeedActive) {
          const pt = this.curveCleanFeed.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.18, pt.y + p.offset.y * 0.18, pt.z + p.offset.z * 0.18);
          const s = Math.sin(p.t * Math.PI) * 1.0;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshCleanFeed.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshCleanFeed.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 8B. Cleaning Liquid Flush Stream (Active in Stage 7) - Flushes Chamber & Sensor Line
      // -----------------------------------------------------------------------
      const cleanFlushActive = stageId === 7;
      for (let i = 0; i < this.numCleanFlush; i++) {
        const p = this.cleanFlushData[i];
        if (cleanFlushActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (cleanFlushActive) {
          const pt = this.curveCleanFlush.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.2, pt.y + p.offset.y * 0.2, pt.z + p.offset.z * 0.2);
          const s = Math.sin(p.t * Math.PI) * 1.05;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshCleanFlush.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshCleanFlush.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 9. Dirty Dark Purple Waste Solvent Drainage (Active in Stage 7) - Collected in Waste Cartridge 2
      // -----------------------------------------------------------------------
      const wasteDrainActive = stageId === 7;
      for (let i = 0; i < this.numWasteDrain; i++) {
        const p = this.wasteDrainData[i];
        if (wasteDrainActive && this.isPlaying) {
          p.t = (p.t + delta * p.speed * this.speedMultiplier) % 1.0;
        }
        if (wasteDrainActive) {
          const pt = this.curveWasteDrain.getPointAt(p.t);
          this.dummy.position.set(pt.x + p.offset.x * 0.18, pt.y + p.offset.y * 0.18, pt.z + p.offset.z * 0.18);
          const s = Math.sin(p.t * Math.PI) * 1.05;
          this.dummy.scale.set(s, s, s);
        } else {
          this.dummy.scale.set(0, 0, 0);
        }
        this.dummy.updateMatrix();
        this.meshWasteDrain.setMatrixAt(i, this.dummy.matrix);
      }
      this.meshWasteDrain.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // Actuator Glow & Membrane Capture Spot Animations
      // -----------------------------------------------------------------------
      // SCD41 NDIR pulse in Stage 2
      if (this.scdGlow) {
        if (stageId === 2) {
          const pulse = (Math.sin(time * 8.0) + 1.0) / 2.0;
          this.scdGlow.material.opacity = 0.4 + pulse * 0.55;
        } else {
          this.scdGlow.material.opacity = 0;
        }
      }

      // Porous Membrane captured spot: Red aerosols stick in Stage 3, dissolves into Purple in Stage 4
      if (this.membraneSpot) {
        if (stageId === 3) {
          const grow = Math.min(1.0, this.stageTimer / (stage.duration * 0.7));
          this.membraneSpot.material.opacity = grow * 0.90;
        } else if (stageId === 4) {
          const shrink = Math.max(0.0, 1.0 - (this.stageTimer / (stage.duration * 0.8)));
          this.membraneSpot.material.opacity = shrink * 0.90;
        } else {
          this.membraneSpot.material.opacity = 0;
        }
      }

      // NanoMIP Array interrogation scan in Stage 6 & 7
      if (this.nanoMipRings) {
        if (stageId === 6) {
          const activeCh = Math.floor((time * 4.0) % 8);
          this.nanoMipRings.forEach((ring, idx) => {
            if (idx === activeCh || idx === 0 || idx === 4) {
              ring.material.opacity = 0.90;
              ring.material.color.setHex((idx === 0 || idx === 4) ? 0x22c55e : 0x38bdf8);
            } else {
              ring.material.opacity = 0.15;
              ring.material.color.setHex(0x38bdf8);
            }
          });
        } else if (stageId === 7) {
          this.nanoMipRings.forEach((ring, idx) => {
            ring.material.opacity = (idx === 0 || idx === 4) ? 0.75 : 0.0;
          });
        } else {
          this.nanoMipRings.forEach(ring => { ring.material.opacity = 0; });
        }
      }
    }
  }

  function initScreenTexture() {
    screenCanvas = document.createElement('canvas');
    screenCanvas.width = 2048;
    screenCanvas.height = 1600;
    screenCtx = screenCanvas.getContext('2d');

    screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.anisotropy = 8;
    screenTexture.minFilter = THREE.LinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;
    screenTexture.generateMipmaps = true;
    drawAnalyticsScreen(0);
  }

  function drawRoundRect(ctx, x, y, w, h, r, fill = null, stroke = null, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function drawAnalyticsScreen(time) {
    if (!screenCtx) return;

    const ctx = screenCtx;
    const w = screenCanvas.width;
    const h = screenCanvas.height;

    // Reset Shadow & State
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // 1. Pure Solid Black Background (#000000)
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Subtle Minimal Technical Grid
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const isDemo = demoFlowEngine && demoFlowEngine.isActive;
    const stageData = isDemo ? demoFlowEngine.getCurrentStageData() : null;

    // =========================================================================
    // TOP HEADER BAR (Y: 28 to 110)
    // =========================================================================
    drawRoundRect(ctx, 32, 28, 1984, 82, 8, '#09090b', '#27272a', 1.5);

    // Title (Crisp White)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NARCOBREATHE-X1', 56, 78);

    // Subtitle
    ctx.fillStyle = isDemo ? '#38bdf8' : '#a1a1aa';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    const subText = isDemo 
      ? `DEMO WORKING FLOW — STAGE ${stageData.id}/7: ${stageData.title.toUpperCase()}`
      : 'RESPIRATORY SCREENING SYSTEM';
    ctx.fillText(subText, 380, 78);

    // Status Indicator
    const pulse = (Math.sin(time * 3) + 1) / 2;
    ctx.fillStyle = isDemo ? '#38bdf8' : '#ffffff';
    ctx.beginPath();
    ctx.arc(1860, 69, 5 + pulse * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText(isDemo ? 'SIM' : 'LIVE', 1880, 75);

    // =========================================================================
    // PANEL CONTAINERS (Y: 126 to 1572)
    // =========================================================================
    const leftX = 32, leftW = 1170, panelH = 1446;
    const rightX = 1222, rightW = 794;

    // 1. LEFT PANEL: PATIENT DASHBOARD (60% width)
    drawRoundRect(ctx, leftX, 126, leftW, panelH, 12, '#050505', '#27272a', 1.2);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('PATIENT DASHBOARD', leftX + 32, 168);

    // -------------------------------------------------------------------------
    // (A) BREATH FLOW RATE: MINIMAL CIRCULAR RING GAUGE
    // -------------------------------------------------------------------------
    const coachCenterX = leftX + leftW / 2;
    const coachCenterY = 380;
    const coachRadius = 145;

    // Outer Track Ring
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(coachCenterX, coachCenterY, coachRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Active White Arc
    const startAngle = -Math.PI * 0.75;
    const flowActive = isDemo ? (stageData.flowRate > 0) : true;
    const arcSpan = flowActive 
      ? Math.PI * 1.5 * (0.85 + Math.sin(time * 2.5) * 0.05)
      : Math.PI * 1.5 * 0.04;

    ctx.strokeStyle = isDemo ? (flowActive ? '#38bdf8' : '#52525b') : '#ffffff';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(coachCenterX, coachCenterY, coachRadius, startAngle, startAngle + arcSpan);
    ctx.stroke();

    // Center Large Numeric Readout
    const liveFlow = isDemo 
      ? (stageData.flowRate > 0 ? (stageData.flowRate + Math.sin(time * 3.0) * 0.3).toFixed(1) : '0.0')
      : (29.8 + Math.sin(time * 3.0) * 0.4).toFixed(1);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`FLOW: ${liveFlow} m/s`, coachCenterX, coachCenterY - 8);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(flowActive ? 'TARGET: 30 m/s' : 'STANDBY IDLE', coachCenterX, coachCenterY + 36);
    ctx.restore();

    // -------------------------------------------------------------------------
    // (B) ALVEOLAR VALIDATION: CLEAN STATUS BADGE
    // -------------------------------------------------------------------------
    const badgeX = leftX + 32;
    const badgeY = 570;
    const badgeW = leftW - 64;
    const badgeH = 80;

    const isAlveolarValid = isDemo ? (stageData.co2 >= 4.0) : true;
    const badgeBg = isAlveolarValid ? '#0a0a0a' : '#070707';
    const badgeBorder = isAlveolarValid ? '#3f3f46' : '#27272a';

    drawRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 10, badgeBg, badgeBorder, 1.5);

    // Checkmark Circle
    ctx.fillStyle = isAlveolarValid ? '#ffffff' : '#27272a';
    ctx.beginPath();
    ctx.arc(badgeX + 46, badgeY + 40, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isAlveolarValid ? '#000000' : '#71717a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAlveolarValid ? '✔' : '⋯', badgeX + 46, badgeY + 48);

    // Badge Title
    ctx.fillStyle = isAlveolarValid ? '#ffffff' : '#71717a';
    ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(isAlveolarValid ? 'DEEP LUNG AIR CAPTURED (CO2 > 4%)' : 'WAITING FOR ALVEOLAR CAPTURE (CO2 < 4%)', badgeX + 84, badgeY + 48);

    // -------------------------------------------------------------------------
    // (C) BIOMARKER MATRIX (4x2 GRID OF NANOMIP CHANNELS)
    // -------------------------------------------------------------------------
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('NANOMIP-8 BIOMARKERS', leftX + 32, 690);

    const isDetectionStage = isDemo ? (stageData.id >= 6) : true;

    const channels = [
      { name: 'THC', status: isDetectionStage ? 'DETECTED' : 'READY', val: isDetectionStage ? '0.42 µg/L' : '<0.01 µg/L', level: isDetectionStage ? 0.78 : 0.08, det: isDetectionStage },
      { name: 'COC', status: 'CLEAR', val: '<0.01 µg/L', level: 0.12, det: false },
      { name: 'OPI', status: 'CLEAR', val: '<0.01 µg/L', level: 0.15, det: false },
      { name: 'AMP', status: 'CLEAR', val: '<0.01 µg/L', level: 0.18, det: false },
      { name: 'MTH', status: isDetectionStage ? 'DETECTED' : 'READY', val: isDetectionStage ? '0.28 µg/L' : '<0.01 µg/L', level: isDetectionStage ? 0.65 : 0.08, det: isDetectionStage },
      { name: 'KTM', status: 'CLEAR', val: '<0.01 µg/L', level: 0.10, det: false },
      { name: 'BZO', status: 'CLEAR', val: '<0.01 µg/L', level: 0.14, det: false },
      { name: 'REF', status: 'CLEAR', val: '100.0%', level: 0.95, det: false }
    ];

    const gridStartX = leftX + 32;
    const gridStartY = 712;
    const cardW = 260;
    const cardH = 415;
    const gapX = 22;
    const gapY = 20;

    channels.forEach((ch, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const cx = gridStartX + col * (cardW + gapX);
      const cy = gridStartY + row * (cardH + gapY);

      const isDet = ch.det;
      const bgCard = isDet ? '#141414' : '#080808';
      const borderColor = isDet ? (isDemo ? '#38bdf8' : '#ffffff') : '#27272a';

      drawRoundRect(ctx, cx, cy, cardW, cardH, 8, bgCard, borderColor, isDet ? 1.5 : 1.0);

      // Channel Header (Bold White)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.fillText(ch.name, cx + 16, cy + 36);

      ctx.fillStyle = '#a1a1aa';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(`CH-0${idx + 1}`, cx + cardW - 64, cy + 36);

      // Minimal Sparkline
      const graphX = cx + 16;
      const graphY = cy + 54;
      const graphW = cardW - 32;
      const graphH = 280;

      drawRoundRect(ctx, graphX, graphY, graphW, graphH, 4, '#000000', '#1f1f23', 1.0);

      ctx.save();
      ctx.beginPath();
      const waveFreq = 0.04 + idx * 0.01;
      const waveSpeed = 2.2 + idx * 0.3;
      for (let px = 0; px <= graphW; px += 4) {
        const xPos = graphX + px;
        const baseSin = Math.sin(px * waveFreq + time * waveSpeed);
        const noise = Math.cos(px * 0.12 - time * 1.5) * 4;
        let yAmp = isDet ? 48 : 14;
        let yBase = graphY + graphH - 40 - ch.level * 140;
        let yPos = yBase + baseSin * yAmp + noise;
        yPos = Math.max(graphY + 10, Math.min(graphY + graphH - 10, yPos));

        if (px === 0) ctx.moveTo(xPos, yPos);
        else ctx.lineTo(xPos, yPos);
      }

      ctx.strokeStyle = isDet ? (isDemo ? '#38bdf8' : '#ffffff') : '#ffffff';
      ctx.lineWidth = isDet ? 2.5 : 1.8;
      ctx.stroke();
      ctx.restore();

      // Status Pill at Bottom
      const badgeTagY = cy + cardH - 52;
      const badgeTagH = 36;

      if (isDet) {
        drawRoundRect(ctx, cx + 16, badgeTagY, cardW - 32, badgeTagH, 6, '#ffffff', '#ffffff', 1.0);
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DETECTED', cx + cardW / 2, badgeTagY + 24);
        ctx.textAlign = 'left';
      } else {
        drawRoundRect(ctx, cx + 16, badgeTagY, cardW - 32, badgeTagH, 6, '#09090b', '#27272a', 1.0);
        ctx.fillStyle = '#a1a1aa';
        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ch.status, cx + cardW / 2, badgeTagY + 23);
        ctx.textAlign = 'left';
      }
    });

    // =========================================================================
    // 2. RIGHT PANEL: ENGINEERING TELEMETRY (40% width)
    // =========================================================================
    drawRoundRect(ctx, rightX, 126, rightW, panelH, 12, '#050505', '#27272a', 1.2);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('ENGINEERING TELEMETRY', rightX + 32, 168);

    // -------------------------------------------------------------------------
    // HARDWARE DATA ITEMS (Clean Monospace White)
    // -------------------------------------------------------------------------
    const telemetryItems = isDemo ? [
      { tag: '[SHT45]', text: `T: ${stageData.sht_temp}°C | RH: ${stageData.sht_rh}%` },
      { tag: '[SDP31]', text: `ΔP: ${stageData.sdp} kPa` },
      { tag: '[SCD41]', text: `CO2: ${(stageData.co2 * 1000).toFixed(0)} ppm` },
      { tag: '[LuminOx]', text: `O2: ${stageData.o2}%` },
      { tag: '[SLF3S]', text: `Flow: ${stageData.slf} µL/min` },
      { tag: '[HSC]', text: `Press: ${stageData.hsc} mbar` }
    ] : [
      { tag: '[SHT45]', text: 'T: 35.1°C | RH: 95%' },
      { tag: '[SDP31]', text: 'ΔP: 1.2 kPa' },
      { tag: '[SCD41]', text: 'CO2: 4500 ppm' },
      { tag: '[LuminOx]', text: 'O2: 14.8%' },
      { tag: '[SLF3S]', text: 'Flow: 1.5 µL/min' },
      { tag: '[HSC]', text: 'Press: 15 mbar' }
    ];

    const teleCardX = rightX + 32;
    const teleCardW = rightW - 64;
    const teleCardH = 145;
    const teleStartY = 200;
    const teleGapY = 16;

    telemetryItems.forEach((item, idx) => {
      const ty = teleStartY + idx * (teleCardH + teleGapY);

      drawRoundRect(ctx, teleCardX, ty, teleCardW, teleCardH, 8, '#09090b', '#27272a', 1.0);

      // Main Hardware Label (Bold White)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px "JetBrains Mono", monospace';
      ctx.fillText(`${item.tag} ${item.text}`, teleCardX + 24, ty + 84);
    });

    // -------------------------------------------------------------------------
    // (D) BOTTOM PROGRESS BAR
    // -------------------------------------------------------------------------
    const progCardY = teleStartY + 6 * (teleCardH + teleGapY) + 12;
    const progCardH = 220;

    drawRoundRect(ctx, teleCardX, progCardY, teleCardW, progCardH, 8, '#09090b', '#27272a', 1.2);

    const scanPct = isDemo ? stageData.scanPct : 78;

    // Header Label (Crisp White)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(`ADuCM355 SCAN: ${scanPct}%`, teleCardX + 24, progCardY + 68);

    // Progress Bar Track
    const barX = teleCardX + 24;
    const barY = progCardY + 104;
    const barW = teleCardW - 48;
    const barH = 34;

    drawRoundRect(ctx, barX, barY, barW, barH, 6, '#000000', '#27272a', 1.0);

    // Solid White Progress Fill
    const fillPercent = scanPct / 100;
    const fillWidth = barW * fillPercent;
    drawRoundRect(ctx, barX + 3, barY + 3, fillWidth - 6, barH - 6, 4, '#ffffff', null, 0);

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
      acrylicMat.metalness = 0.15;
      acrylicMat.clearcoat = 0.0;
      acrylicMat.color.setHex(0x334155);
      acrylicMat.depthWrite = true;
      acrylicMat.needsUpdate = true;

      sfmClearBodyMat.transparent = false;
      sfmClearBodyMat.opacity = 1.0;
      sfmClearBodyMat.roughness = 0.65;
      sfmClearBodyMat.color.setHex(0x334155);
      sfmClearBodyMat.depthWrite = true;
      sfmClearBodyMat.needsUpdate = true;

      siliconeTubeMat.transparent = false;
      siliconeTubeMat.opacity = 1.0;
      siliconeTubeMat.roughness = 0.55;
      siliconeTubeMat.color.setHex(0x1e293b);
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
      nozzlePlateMat.color.setHex(0x334155);
      nozzlePlateMat.metalness = 0.85;
      nozzlePlateMat.roughness = 0.35;
      nozzlePlateMat.depthWrite = true;
      nozzlePlateMat.needsUpdate = true;

      nozzleConeMat.transparent = false;
      nozzleConeMat.opacity = 1.0;
      nozzleConeMat.color.setHex(0x475569);
      nozzleConeMat.metalness = 0.85;
      nozzleConeMat.roughness = 0.35;
      nozzleConeMat.depthWrite = true;
      nozzleConeMat.needsUpdate = true;

      nozzleBevelMat.transparent = false;
      nozzleBevelMat.opacity = 1.0;
      nozzleBevelMat.color.setHex(0x94a3b8);
      nozzleBevelMat.metalness = 0.90;
      nozzleBevelMat.roughness = 0.25;
      nozzleBevelMat.depthWrite = true;
      nozzleBevelMat.needsUpdate = true;
    } else {
      acrylicMat.transparent = true;
      acrylicMat.opacity = 0.22;
      acrylicMat.roughness = 0.15;
      acrylicMat.metalness = 0.10;
      acrylicMat.clearcoat = 0.2;
      acrylicMat.color.setHex(0x334155);
      acrylicMat.depthWrite = false;
      acrylicMat.needsUpdate = true;

      sfmClearBodyMat.transparent = true;
      sfmClearBodyMat.opacity = 0.18;
      sfmClearBodyMat.roughness = 0.15;
      sfmClearBodyMat.color.setHex(0x334155);
      sfmClearBodyMat.depthWrite = false;
      sfmClearBodyMat.needsUpdate = true;

      siliconeTubeMat.transparent = true;
      siliconeTubeMat.opacity = 0.28;
      siliconeTubeMat.roughness = 0.20;
      siliconeTubeMat.color.setHex(0x0284c7);
      siliconeTubeMat.depthWrite = false;
      siliconeTubeMat.needsUpdate = true;

      flapMat.transparent = true;
      flapMat.opacity = 0.92;
      flapMat.depthWrite = false;
      flapMat.needsUpdate = true;

      if (!isCaseOpen) {
        outerCaseMat.transparent = true;
        outerCaseMat.opacity = 0.06;
        outerCaseMat.roughness = 0.15;
        outerCaseMat.metalness = 0.1;
        outerCaseMat.clearcoat = 0.0;
        outerCaseMat.color.setHex(0x090d16);
        outerCaseMat.depthWrite = false;
        outerCaseMat.needsUpdate = true;
      }

      nozzlePlateMat.transparent = true;
      nozzlePlateMat.opacity = 0.35;
      nozzlePlateMat.color.setHex(0x475569);
      nozzlePlateMat.metalness = 0.40;
      nozzlePlateMat.roughness = 0.25;
      nozzlePlateMat.depthWrite = false;
      nozzlePlateMat.needsUpdate = true;

      nozzleConeMat.transparent = true;
      nozzleConeMat.opacity = 0.35;
      nozzleConeMat.color.setHex(0x64748b);
      nozzleConeMat.metalness = 0.30;
      nozzleConeMat.roughness = 0.20;
      nozzleConeMat.depthWrite = false;
      nozzleConeMat.needsUpdate = true;

      nozzleBevelMat.transparent = true;
      nozzleBevelMat.opacity = 0.45;
      nozzleBevelMat.color.setHex(0x94a3b8);
      nozzleBevelMat.metalness = 0.70;
      nozzleBevelMat.roughness = 0.25;
      nozzleBevelMat.depthWrite = false;
      nozzleBevelMat.needsUpdate = true;
    }
  }

  function tagObject(obj, name, use, action = null, type = 'part', id = null) {
    if (!obj) return;
    obj.userData = { name, use, action, type, id };
    obj.traverse((child) => {
      child.userData = { name, use, action, type, id };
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
    const cy = 20.0;
    const cz = -14.0;
    const W = 144.0;
    const H = 104.0;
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

    tagObject(faceTop, "Outer Case (Top Panel & Solar Array)", "Protective enclosure with integrated solar harvesting.");
    outerCaseGroup.add(faceTop);

    // 2. BOTTOM FACE (Y = -Bottom)
    faceBottom = new THREE.Group();
    faceBottom.name = "Case_Face_Bottom";
    faceBottom.position.set(cx, cy - H / 2, cz);
    const botPlate = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), outerCaseMat);
    faceBottom.add(botPlate);
    tagObject(faceBottom, "Outer Case (Bottom Panel)", "Protective structural bottom enclosure.");
    outerCaseGroup.add(faceBottom);

    // 3. LEFT FACE (X = -Left) — Breath Intake Port & Through-Hole
    faceLeft = new THREE.Group();
    faceLeft.name = "Case_Face_Left";
    faceLeft.position.set(cx - W / 2, cy, cz);
    const leftPlate = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerCaseMat);
    faceLeft.add(leftPlate);

    // Breath Intake Port Collar & Through-Hole leading directly into SFM3300 pipe
    const inletPortGroup = new THREE.Group();
    inletPortGroup.position.set(0, 17.0 - cy, 14.0);

    const rimLeft = new THREE.Mesh(new THREE.TorusGeometry(9.6, 1.2, 16, 32), caseBezelMat);
    rimLeft.rotation.y = Math.PI / 2;
    inletPortGroup.add(rimLeft);

    const inletCollar = new THREE.Mesh(new THREE.CylinderGeometry(9.0, 9.0, 3.2, 32, 1, true), caseBezelMat);
    inletCollar.rotation.z = Math.PI / 2;
    inletPortGroup.add(inletCollar);

    const inletBore = new THREE.Mesh(new THREE.CylinderGeometry(8.0, 8.0, 3.4, 32, 1, true), boreDarkMat);
    inletBore.rotation.z = Math.PI / 2;
    inletPortGroup.add(inletBore);

    const inletFlangeRing = new THREE.Mesh(new THREE.RingGeometry(8.0, 9.6, 32), caseBezelMat);
    inletFlangeRing.rotation.y = Math.PI / 2;
    inletFlangeRing.position.set(-1.6, 0, 0);
    inletPortGroup.add(inletFlangeRing);

    tagObject(inletPortGroup, "Breath Intake Port", "Hermetically sealed port receiving breath airflow into internal flow channel.");
    faceLeft.add(inletPortGroup);

    tagObject(faceLeft, "Outer Case (Left Panel & Breath Intake Port)", "Sealed chassis panel with breath intake port.");
    outerCaseGroup.add(faceLeft);

    // 4. RIGHT FACE (X = +Right) — Exhaust & Waste Purge Outlet Port
    faceRight = new THREE.Group();
    faceRight.name = "Case_Face_Right";
    faceRight.position.set(cx + W / 2, cy, cz);
    const rightPlate = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerCaseMat);
    faceRight.add(rightPlate);

    // Exhaust & Purge Outlet Port leading directly from AeroCapture & waste lines
    const outletPortGroup = new THREE.Group();
    outletPortGroup.position.set(0, 36.5 - cy, 14.0);

    const rimRight = new THREE.Mesh(new THREE.TorusGeometry(5.0, 1.0, 16, 32), caseBezelMat);
    rimRight.rotation.y = Math.PI / 2;
    outletPortGroup.add(rimRight);

    const outletCollar = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 3.2, 32, 1, true), caseBezelMat);
    outletCollar.rotation.z = Math.PI / 2;
    outletPortGroup.add(outletCollar);

    const outletBore = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 3.4, 32, 1, true), boreDarkMat);
    outletBore.rotation.z = Math.PI / 2;
    outletPortGroup.add(outletBore);

    const outletGrille = new THREE.Mesh(new THREE.CircleGeometry(3.5, 16), new THREE.MeshStandardMaterial({
      color: 0x52525b,
      metalness: 0.9,
      roughness: 0.3,
      wireframe: true
    }));
    outletGrille.rotation.y = Math.PI / 2;
    outletGrille.position.set(1.6, 0, 0);
    outletPortGroup.add(outletGrille);

    tagObject(outletPortGroup, "Exhaust & Purge Outlet Port", "Vents filtered breath air and waste purge effluent.");
    faceRight.add(outletPortGroup);

    tagObject(faceRight, "Outer Case (Right Panel & Exhaust Outlet)", "Sealed chassis panel with exhaust purge outlet.");
    outerCaseGroup.add(faceRight);

    // 5. BACK FACE (Z = -Back) — Clean Solid Rear Protective Panel
    faceBack = new THREE.Group();
    faceBack.name = "Case_Face_Back";
    faceBack.position.set(cx, cy, cz - D / 2);

    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), outerCaseMat);
    faceBack.add(backPlate);

    tagObject(faceBack, "Outer Case (Rear Panel)", "Reinforced protective rear enclosure.");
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

    // Rear Touch Display Driver Circuit & Straight DSI Ribbon Interconnect
    // (Integrated into faceFront: hides seamlessly whenever case is toggled off)
    const driverMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.70,
      metalness: 0.20
    });

    const driverBoard = new THREE.Mesh(new THREE.BoxGeometry(42.0, 26.0, 3.0), driverMat);
    driverBoard.position.set(28.0, -11.0, -4.0);
    tagObject(driverBoard, "Display Driver Controller Board", "Drives front high-resolution touch UI and connects straight to CM5 motherboard.");
    faceFront.add(driverBoard);

    const driverIc = new THREE.Mesh(
      new THREE.BoxGeometry(14.0, 14.0, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 })
    );
    driverIc.position.set(28.0, -11.0, -2.4);
    faceFront.add(driverIc);

    const fpcConn = new THREE.Mesh(
      new THREE.BoxGeometry(20.0, 4.0, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.80 })
    );
    fpcConn.position.set(28.0, -23.0, -2.4);
    faceFront.add(fpcConn);

    // Straight DSI Ribbon Cable from Screen Driver Board down to CM5 Motherboard
    const ribbon3Group = new THREE.Group();
    const ribbon3Spine = [
      new THREE.Vector3(28.0, -23.0, -2.4),
      new THREE.Vector3(28.0, -28.0, -4.0),
      new THREE.Vector3(28.0, -34.5, -9.5),
      new THREE.Vector3(28.0, -40.5, -16.5),
      new THREE.Vector3(28.0, -45.25, -22.5)
    ];
    const ribbon3Curve = new THREE.CatmullRomCurve3(ribbon3Spine);
    const ribbon3Samples = ribbon3Curve.getPoints(32);

    const ribbon3Geom = new THREE.BufferGeometry();
    const r3Pos = [];
    const r3Indices = [];
    const rWidth = 7.5;

    ribbon3Samples.forEach((pt, i) => {
      r3Pos.push(pt.x - rWidth, pt.y, pt.z);
      r3Pos.push(pt.x + rWidth, pt.y, pt.z);

      if (i < ribbon3Samples.length - 1) {
        const base = i * 2;
        r3Indices.push(base, base + 1, base + 2);
        r3Indices.push(base + 1, base + 3, base + 2);
      }
    });

    ribbon3Geom.setAttribute('position', new THREE.Float32BufferAttribute(r3Pos, 3));
    ribbon3Geom.setIndex(r3Indices);
    ribbon3Geom.computeVertexNormals();

    const ribbon3Mesh = new THREE.Mesh(ribbon3Geom, kaptonMat);
    ribbon3Group.add(ribbon3Mesh);

    [-5.0, -3.0, -1.0, 1.0, 3.0, 5.0].forEach(txOff => {
      const tracePts = ribbon3Samples.map(pt => new THREE.Vector3(pt.x + txOff, pt.y, pt.z + 0.15));
      const traceCurve = new THREE.CatmullRomCurve3(tracePts);
      const traceTube = new THREE.TubeGeometry(traceCurve, 32, 0.12, 6, false);
      ribbon3Group.add(new THREE.Mesh(traceTube, kaptonTraceMat));
    });

    const fpcTerm1 = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 1.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 })
    );
    fpcTerm1.position.set(28.0, -23.0, -2.4);
    ribbon3Group.add(fpcTerm1);

    const fpcTerm2 = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 1.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 })
    );
    fpcTerm2.position.set(28.0, -45.25, -22.5);
    ribbon3Group.add(fpcTerm2);

    faceFront.add(ribbon3Group);

    tagObject(faceFront, "Front Analytics Dashboard", "Real-time tactical breath telemetry and sensor readout.");
    outerCaseGroup.add(faceFront);

    scene.add(outerCaseGroup);
  }

  function toggleCase(forceState = null) {
    const targetOpen = forceState !== null ? forceState : !isCaseOpen;
    if (targetOpen === isCaseOpen) return;
    isCaseOpen = targetOpen;

    const cx = 28.0;
    const cy = 20.0;
    const cz = -14.0;
    const W = 144.0;
    const H = 104.0;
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

  // =========================================================================
  // DYNAMIC SPREAD & EXPLODED VIEW ENGINE (CONTINUOUS 0-100% SCALE)
  // =========================================================================
  currentSpreadFactor = 0;
  let spreadTween = null;

  // Modular 3D spread offsets for all individual parts (0 touching parts, complete exploded CAD view)
  const spreadVectors = {
    mouthpiece:         { x: -170, y: 0,   z: 0 },
    sfm3300:            { x: -120, y: 15,  z: 25 },
    sht45:              { x: -85,  y: 45,  z: 30 },
    intakeTube:         { x: -80,  y: 0,   z: 0 },
    stokesCone:         { x: -45,  y: -18, z: -10 },
    stokesTrap:         { x: -75,  y: -60, z: -35 },

    upwardChimney:      { x: -40,  y: 52,  z: 0 },
    sdp31:              { x: -70,  y: 80,  z: 30 },
    logicHousing:       { x: -25,  y: 98,  z: 0 },
    scd41:              { x: -60,  y: 130, z: 20 },
    luminOx:            { x: 15,   y: 130, z: 20 },

    bridgeChannel:      { x: 45,   y: 85,  z: 0 },
    aeroNozzles:        { x: 45,   y: 135, z: 25 },
    aeroMembrane:       { x: 45,   y: 110, z: 25 },
    fluidPins:          { x: 20,   y: 105, z: 35 },
    pneumaticValves:    { x: 85,   y: 105, z: 15 },

    pumpSolvent:        { x: -20,  y: 55,  z: -80 },
    pumpAir:            { x: 15,   y: 55,  z: -80 },
    pumpClean:          { x: 50,   y: 55,  z: -80 },

    cartridgeRack:      { x: -55,  y: -95, z: 45 },
    cartridgeSolvent:   { x: -90,  y: -60, z: 65 },
    cartridgeClean:     { x: -55,  y: -60, z: 65 },
    cartridgeWaste:     { x: -20,  y: -60, z: 65 },

    dropPlumbing:       { x: 70,   y: 35,  z: -50 },
    slf3s:              { x: 70,   y: 0,   z: -60 },
    hsc:                { x: 70,   y: -40, z: -60 },

    adg704:             { x: 115,  y: 38,  z: -15 },
    aducm355:           { x: 115,  y: -18, z: -15 },
    cm5:                { x: 115,  y: -75, z: -25 }
  };

  function applySpreadFactor(t) {
    currentSpreadFactor = THREE.MathUtils.clamp(t, 0, 1);
    isPartsSpread = currentSpreadFactor > 0.02;

    const pct = Math.round(currentSpreadFactor * 100);
    if (labelSpreadPct) labelSpreadPct.textContent = `${pct}%`;
    if (sliderSpread && Math.abs(parseFloat(sliderSpread.value) - pct) > 0.5) {
      sliderSpread.value = pct;
    }

    if (btnToggleSpread && labelSpread) {
      if (currentSpreadFactor > 0.02) {
        labelSpread.textContent = "Reassemble Parts";
        btnToggleSpread.classList.add('active');
      } else {
        labelSpread.textContent = "Exploded View";
        btnToggleSpread.classList.remove('active');
      }
    }

    // When slidebar is moved (increased > 0%), case and wires automatically disappear
    const isSpreadActive = currentSpreadFactor > 0.005;
    if (outerCaseGroup) {
      outerCaseGroup.visible = isSpreadActive ? false : !isCaseOpen;
    }
    if (wireHarnessGroup) {
      wireHarnessGroup.visible = isSpreadActive ? false : isWiresVisible;
    }
    if (clampGroup) {
      clampGroup.visible = isSpreadActive ? false : isWiresVisible;
    }
    if (ribbon1Group) {
      ribbon1Group.visible = isSpreadActive ? false : isWiresVisible;
    }
    if (ribbon2Group) {
      ribbon2Group.visible = isSpreadActive ? false : isWiresVisible;
    }

    // Helper to position any group smoothly
    const setPos = (grp, vec) => {
      if (grp && vec) {
        grp.position.set(
          vec.x * currentSpreadFactor,
          vec.y * currentSpreadFactor,
          vec.z * currentSpreadFactor
        );
      }
    };

    // 1. Intake
    if (groupMouthpiece && !isMouthpieceEjected) setPos(groupMouthpiece, spreadVectors.mouthpiece);
    setPos(groupSFM3300, spreadVectors.sfm3300);
    setPos(groupSHT45, spreadVectors.sht45);
    setPos(groupIntakeTube, spreadVectors.intakeTube);
    setPos(groupStokesCone, spreadVectors.stokesCone);
    setPos(groupStokesTrap, spreadVectors.stokesTrap);

    // 2. Logic Gate & Sensors
    setPos(groupUpwardChimney, spreadVectors.upwardChimney);
    setPos(groupSDP31, spreadVectors.sdp31);
    setPos(groupLogicHousing, spreadVectors.logicHousing);
    setPos(groupSCD41, spreadVectors.scd41);
    setPos(groupLuminOx, spreadVectors.luminOx);

    // 3. AeroCapture & Nozzles
    setPos(groupBridgeChannel, spreadVectors.bridgeChannel);
    setPos(groupAeroNozzles, spreadVectors.aeroNozzles);
    setPos(groupAeroMembrane, spreadVectors.aeroMembrane);
    setPos(groupFluidPins, spreadVectors.fluidPins);
    setPos(groupPneumaticValves, spreadVectors.pneumaticValves);

    // 4. Pumps
    setPos(groupPumpSolvent, spreadVectors.pumpSolvent);
    setPos(groupPumpAir, spreadVectors.pumpAir);
    setPos(groupPumpClean, spreadVectors.pumpClean);

    // 5. Cartridges & Dock
    setPos(groupCartridgeRack, spreadVectors.cartridgeRack);
    setPos(groupCartridgeSolvent, spreadVectors.cartridgeSolvent);
    setPos(groupCartridgeClean, spreadVectors.cartridgeClean);
    setPos(groupCartridgeWaste, spreadVectors.cartridgeWaste);

    // 6. Sensor Plumbing & Transducers
    setPos(groupDropPlumbing, spreadVectors.dropPlumbing);
    setPos(groupSLF3S, spreadVectors.slf3s);
    setPos(groupHSC, spreadVectors.hsc);

    // 7. Electronics Stack
    setPos(groupADG704, spreadVectors.adg704);
    setPos(groupADuCM355, spreadVectors.aducm355);
    setPos(groupCM5, spreadVectors.cm5);
  }

  function animateSpreadTo(targetT) {
    if (spreadTween) spreadTween.kill();
    const animObj = { t: currentSpreadFactor };
    spreadTween = gsap.to(animObj, {
      t: targetT,
      duration: 0.85,
      ease: "power2.out",
      onUpdate: () => applySpreadFactor(animObj.t)
    });
  }

  function toggleSpreadParts() {
    isPartsSpread = !isPartsSpread;

    if (window.gsap) {
      if (isPartsSpread) {
        // In Exploded View: Hide outer case completely, keep components, wiring, and fluid tubes visible
        outerCaseGroup.visible = false;
        wireHarnessGroup.visible = isWiresVisible;
        clampGroup.visible = isWiresVisible;
        if (fluidTubingGroup) fluidTubingGroup.visible = true;
        if (ribbon1Group) ribbon1Group.visible = isWiresVisible;
        if (ribbon2Group) ribbon2Group.visible = isWiresVisible;

        // 1. Pneumatic Intake Train
        if (!isMouthpieceEjected) gsap.to(groupMouthpiece.position, { x: -170, y: 0, z: 0, duration: 1.1, ease: "power2.out" });
        gsap.to(groupSFM3300.position, { x: -120, y: 15, z: 25, duration: 1.1, ease: "power2.out" });
        gsap.to(groupSHT45.position, { x: -85, y: 45, z: 30, duration: 1.1, ease: "power2.out" });
        gsap.to(groupIntakeTube.position, { x: -80, y: 0, z: 0, duration: 1.1, ease: "power2.out" });
        gsap.to(groupStokesCone.position, { x: -45, y: -18, z: -10, duration: 1.1, ease: "power2.out" });
        gsap.to(groupStokesTrap.position, { x: -75, y: -60, z: -35, duration: 1.1, ease: "power2.out" });

        // 2. Gas Logic & Capnography Manifold
        gsap.to(groupUpwardChimney.position, { x: -40, y: 52, z: 0, duration: 1.1, ease: "power2.out" });
        gsap.to(groupSDP31.position, { x: -70, y: 80, z: 30, duration: 1.1, ease: "power2.out" });
        gsap.to(groupLogicHousing.position, { x: -25, y: 98, z: 0, duration: 1.1, ease: "power2.out" });
        gsap.to(groupSCD41.position, { x: -60, y: 130, z: 20, duration: 1.1, ease: "power2.out" });
        gsap.to(groupLuminOx.position, { x: 15, y: 130, z: 20, duration: 1.1, ease: "power2.out" });

        // 3. AeroCapture Nozzles, Membrane & Valves
        gsap.to(groupBridgeChannel.position, { x: 45, y: 85, z: 0, duration: 1.1, ease: "power2.out" });
        gsap.to(groupAeroNozzles.position, { x: 45, y: 135, z: 25, duration: 1.1, ease: "power2.out" });
        gsap.to(groupAeroMembrane.position, { x: 45, y: 110, z: 25, duration: 1.1, ease: "power2.out" });
        gsap.to(groupFluidPins.position, { x: 20, y: 105, z: 35, duration: 1.1, ease: "power2.out" });
        gsap.to(groupPneumaticValves.position, { x: 85, y: 105, z: 15, duration: 1.1, ease: "power2.out" });

        // 4. Microfluidic Pumps
        gsap.to(groupPumpSolvent.position, { x: -20, y: 55, z: -80, duration: 1.1, ease: "power2.out" });
        gsap.to(groupPumpAir.position, { x: 15, y: 55, z: -80, duration: 1.1, ease: "power2.out" });
        gsap.to(groupPumpClean.position, { x: 50, y: 55, z: -80, duration: 1.1, ease: "power2.out" });

        // 5. Reagent Bay & 3 Individual Cartridges
        gsap.to(groupCartridgeRack.position, { x: -55, y: -95, z: 45, duration: 1.1, ease: "power2.out" });
        gsap.to(groupCartridgeSolvent.position, { x: -90, y: -60, z: 65, duration: 1.1, ease: "power2.out" });
        gsap.to(groupCartridgeClean.position, { x: -55, y: -60, z: 65, duration: 1.1, ease: "power2.out" });
        gsap.to(groupCartridgeWaste.position, { x: -20, y: -60, z: 65, duration: 1.1, ease: "power2.out" });

        // 6. Fluid Plumbing & Liquid Sensors
        gsap.to(groupDropPlumbing.position, { x: 70, y: 35, z: -50, duration: 1.1, ease: "power2.out" });
        gsap.to(groupSLF3S.position, { x: 70, y: 0, z: -60, duration: 1.1, ease: "power2.out" });
        gsap.to(groupHSC.position, { x: 70, y: -40, z: -60, duration: 1.1, ease: "power2.out" });

        // 7. 3-Tier Electronics Stack
        gsap.to(groupADG704.position, { x: 115, y: 38, z: -15, duration: 1.1, ease: "power2.out" });
        gsap.to(groupADuCM355.position, { x: 115, y: -18, z: -15, duration: 1.1, ease: "power2.out" });
        gsap.to(groupCM5.position, { x: 115, y: -75, z: -25, duration: 1.1, ease: "power2.out" });

        // Smooth camera track for panoramic exploded CAD perspective
        gsap.to(camera.position, { x: 55, y: 60, z: 300, duration: 1.2, ease: "power2.out" });
        gsap.to(controls.target, { x: 20, y: 15, z: -5, duration: 1.2, ease: "power2.out" });

        if (labelSpread) labelSpread.textContent = "Reassemble View";
        if (btnToggleSpread) btnToggleSpread.classList.add("active");
      } else {
        // Restore all components to unified resting positions
        const allGroups = [
          groupMouthpiece, groupSFM3300, groupSHT45, groupIntakeTube, groupStokesCone, groupStokesTrap,
          groupUpwardChimney, groupSDP31, groupLogicHousing, groupSCD41, groupLuminOx,
          groupBridgeChannel, groupAeroNozzles, groupAeroMembrane, groupFluidPins, groupPneumaticValves,
          groupPumpSolvent, groupPumpAir, groupPumpClean,
          groupCartridgeRack, groupCartridgeSolvent, groupCartridgeClean, groupCartridgeWaste,
          groupDropPlumbing, groupSLF3S, groupHSC,
          groupADG704, groupADuCM355, groupCM5
        ];

        allGroups.forEach(grp => {
          if (grp && (grp !== groupMouthpiece || !isMouthpieceEjected)) {
            gsap.to(grp.position, { x: 0, y: 0, z: 0, duration: 0.9, ease: "power2.out" });
          }
        });

        // Restore normal camera perspective
        gsap.to(camera.position, { x: 12, y: 28, z: 205, duration: 1.0, ease: "power2.out" });
        gsap.to(controls.target, { x: 12, y: 26, z: 0, duration: 1.0, ease: "power2.out", onComplete: () => {
          // Restore case visibility if it was on
          if (!isCaseOpen) {
            outerCaseGroup.visible = true;
          }
          if (isWiresVisible) {
            wireHarnessGroup.visible = true;
            clampGroup.visible = true;
            if (fluidTubingGroup) fluidTubingGroup.visible = true;
            if (ribbon1Group) ribbon1Group.visible = true;
            if (ribbon2Group) ribbon2Group.visible = true;
          }
        }});

        if (labelSpread) labelSpread.textContent = "Exploded View";
        if (btnToggleSpread) btnToggleSpread.classList.remove("active");
      }
    }
  }

  function toggleWires() {
    isWiresVisible = !isWiresVisible;
    wireHarnessGroup.visible = isWiresVisible;
    clampGroup.visible = isWiresVisible;
    if (ribbon1Group) ribbon1Group.visible = isWiresVisible;
    if (ribbon2Group) ribbon2Group.visible = isWiresVisible;

    labelWires.textContent = isWiresVisible ? "Wires: Visible" : "Wires: Hidden";
    btnToggleWires.classList.toggle('active', isWiresVisible);
  }

  let isMouthpieceEjected = false;

  function ejectMouthpiece() {
    if (!groupMouthpiece || isMouthpieceEjected) return;
    isMouthpieceEjected = true;

    if (window.gsap) {
      // Eject animation: slide outward (-X) and fade out smoothly to disappear
      gsap.to(groupMouthpiece.position, {
        x: -90,
        duration: 0.85,
        ease: "power2.in"
      });

      groupMouthpiece.traverse((child) => {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(m => {
            m.transparent = true;
            gsap.to(m, {
              opacity: 0.0,
              duration: 0.75,
              ease: "power2.in"
            });
          });
        }
      });

      gsap.to({}, {
        duration: 0.90,
        onComplete: () => {
          groupMouthpiece.visible = false;
          if (hoveredObject && hoveredObject.userData && hoveredObject.userData.type === 'mouthpiece') {
            hoveredObject = null;
            partTooltip.classList.add('hidden');
          }
        }
      });
    } else {
      groupMouthpiece.visible = false;
    }
  }

  function onPointerMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const interactables = [];
    if (groupMouthpiece && groupMouthpiece.visible) interactables.push(groupMouthpiece);
    // Outer case is ONLY interactable when NOT in exploded view and case is visible
    if (outerCaseGroup && outerCaseGroup.visible && !isPartsSpread) interactables.push(outerCaseGroup);
    if (fullAssemblyGroup && fullAssemblyGroup.visible) interactables.push(fullAssemblyGroup);

    const intersects = raycaster.intersectObjects(interactables, true);

    for (let i = 0; i < intersects.length; i++) {
      let hit = intersects[i].object;
      if (!hit || hit.visible === false) continue;

      // Find nearest tagged ancestor
      let curr = hit;
      let data = null;
      while (curr && curr !== scene && curr !== fullAssemblyGroup && curr !== outerCaseGroup) {
        if (curr.userData && curr.userData.name) {
          data = curr.userData;
          break;
        }
        curr = curr.parent;
      }

      if (data && data.name) {
        hoveredObject = curr || hit;
        tooltipTitle.textContent = data.name;
        tooltipUse.textContent = data.use || "";

        partTooltip.style.left = `${event.clientX}px`;
        partTooltip.style.top = `${event.clientY}px`;
        partTooltip.classList.remove("hidden");

        if (data.type === "mouthpiece") {
          document.body.style.cursor = "pointer";
        } else {
          document.body.style.cursor = "default";
        }
        return;
      }
    }

    hoveredObject = null;
    partTooltip.classList.add("hidden");
    document.body.style.cursor = "default";
  }

  function onSceneDoubleClick(event) {
    toggleCase();
  }

  function onSceneClick(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const interactables = [];
    if (groupMouthpiece && groupMouthpiece.visible) interactables.push(groupMouthpiece);
    if (outerCaseGroup && outerCaseGroup.visible) interactables.push(outerCaseGroup);
    if (fullAssemblyGroup) interactables.push(fullAssemblyGroup);

    const intersects = raycaster.intersectObjects(interactables, true);
    if (intersects.length > 0) {
      let obj = intersects[0].object;
      while (obj && (!obj.userData || !obj.userData.type) && obj.parent && obj !== scene) {
        obj = obj.parent;
      }
      const data = (obj && obj.userData) ? obj.userData : {};

      if (data.type === 'mouthpiece') {
        ejectMouthpiece();
      }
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

    if (btnToggleDemo) {
      btnToggleDemo.addEventListener('click', () => {
        if (demoFlowEngine) demoFlowEngine.toggle();
      });
    }

    if (demoBtnPrev) {
      demoBtnPrev.addEventListener('click', () => {
        if (demoFlowEngine) demoFlowEngine.prevStage();
      });
    }

    if (demoBtnPlay) {
      demoBtnPlay.addEventListener('click', () => {
        if (demoFlowEngine) demoFlowEngine.togglePlay();
      });
    }

    if (demoBtnNext) {
      demoBtnNext.addEventListener('click', () => {
        if (demoFlowEngine) demoFlowEngine.nextStage();
      });
    }

    if (demoBtnClose) {
      demoBtnClose.addEventListener('click', () => {
        if (demoFlowEngine) demoFlowEngine.stop();
      });
    }

    if (sliderSpread) {
      sliderSpread.addEventListener('input', (e) => {
        if (spreadTween) spreadTween.kill();
        const t = parseFloat(e.target.value) / 100;
        applySpreadFactor(t);
      });
    }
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
    const delta = Math.min(0.1, clock.getDelta());

    if (demoFlowEngine) {
      demoFlowEngine.update(delta, time);
    }

    if (frameCount % 2 === 0) {
      drawAnalyticsScreen(time);
    }
    frameCount++;

    controls.update();
    renderer.render(scene, camera);
  }

  // Safe startup after all classes and functions are declared
  initThree();
  initUI();
  animate();

  if (window.lucide) {
    window.lucide.createIcons();
  }
});
