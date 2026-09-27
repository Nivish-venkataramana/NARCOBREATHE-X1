/**
 * NARCOBREATHE X1 — Unified Complete Microfluidic 3D Hardware Assembly
 * Combines BOTH Lower Separator/SAP Trap AND Upper Sensor Manifold / AeroCapture / NanoMIP-8 Array
 * 
 * 1. LOWER PART (Saliva & Aerosol Separator & SAP Trap):
 *    - Main Intake Tube: from [-35, -15, 0] to [0, -15, 0] (Radius = 5, ID = 4)
 *    - Flap Valve: at X = -20 (10mm disc, hinged at top)
 *    - 90° Upward Junction at [0, -15, 0] leading UP into vertical chimney
 *    - Arrowhead Baffled Funnel: from [0, -15, 0] to [18, -15, 0] (flares to R=8 -> tapers to R=1)
 *    - Narrow Orifice: from [18, -15, 0] to [22, -15, 0] (Radius = 1)
 *    - Sealed SAP Waste Chamber: from [22, -15, 0] to [48, -15, 0] (Radius = 7) + 2mm SAP lining
 * 
 * 2. UPPER PART (Logic Gate, AeroCapture Engine, Pumps, Exhausts, NanoMIP-8):
 *    - Upward Chimney: from [0, -15, 0] up to [0, 15, 0] (Radius = 5)
 *    - Horizontal Feed: from [0, 15, 0] to [20, 15, 0] (Radius = 5)
 *    - Logic Gate Box: Centered at [30, 15, 0], Dims = [20, 15, 15] (X: 20 -> 40)
 *    - Bridge Pipe: from [40, 15, 0] to [65, 15, 0] (Radius = 5)
 *    - Downward Drop Pipe: from [65, 15, 0] to [65, 5, 0] (Radius = 5, touches chamber roof at Y=5)
 *    - AeroCapture Chamber: Centered at [65, -5, 0], Dims = [40, 20, 20] (X: 45->85, Y: -15->5, Z: -10->10)
 *      • Micro-Nozzle Array: Inside at Y = 2 (Plate + 7 downward cones)
 *      • Collection Membrane: Inside at Y = -2 (1mm plane)
 *    - Lateral Pumps on Left Wall (X = 45):
 *      • Solvent Pump: [40, 1, 0], Dims = [10, 6, 10] + 2mm inlet
 *      • Air Pump: [40, -7, 0], Dims = [10, 6, 10] + 2mm inlet
 *    - Exhausts & Delivery on Right Wall (X = 85):
 *      • Upper Air Exhaust: [85, 2, 0] to [95, 2, 0] (Radius 3 + Red Valve)
 *      • Lower Waste Exhaust: [85, -10, 0] to [95, -10, 0] (Radius 3 + Red Valve)
 *      • Capillary Tube: [85, -2, 0] to [105, -2, 0] (Radius 1)
 *    - NanoMIP-8 Array Box: Centered at [115, -2, 0], Dims = [20, 10, 15] (X: 105 -> 125)
 */

document.addEventListener('DOMContentLoaded', () => {
  let scene, camera, renderer, controls;
  let fullAssemblyGroup, flapDiscGroup;
  let currentMode = 'xray';

  // Materials
  let acrylicMat, sapMat, logicGateMat, pumpMat, membraneMat, nanoMipMat, valveMat, goldMat, flapMat, chassisMat, accentMat;
  let solarCellMat, solarBusbarMat, solarFrameMat, solarGlassMat;
  let solventFluidMat, solventDropletMat, airWaveMat, detectionGlowMat;

  // Animation State Machine Variables
  const clock = new THREE.Clock();
  let yellowSalivaMesh, cyanAerosolMesh;
  let impactedClusterMesh, solventDropletsMesh, airWaveMesh;
  let sensorSpotMeshes = [];
  let capValveActuatorRef, outletValveActuatorRef, flapDiscMeshRef;
  const SALIVA_COUNT = 45;
  const AEROSOL_COUNT = 70;
  const SOLVENT_DROPLET_COUNT = 160;
  let solventParticlesData = [];
  const dummy = new THREE.Object3D();

  let isPlaying = true;
  let simulationTime = 0.0;

  // DOM Elements
  const container = document.getElementById('canvas-container');
  const btnSolid = document.getElementById('btn-mode-solid');
  const btnXray = document.getElementById('btn-mode-xray');
  const btnFlowToggle = document.getElementById('btn-flow-toggle');
  const flowLabel = document.getElementById('flow-label');
  const flowIcon = document.getElementById('flow-icon');

  initThree();
  initUI();
  animate();

  if (window.lucide) {
    window.lucide.createIcons();
  }

  function initThree() {
    scene = new THREE.Scene();

    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 1000);
    camera.position.set(12, 28, 205);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxDistance = 500;
    controls.minDistance = 15.0;
    controls.target.set(12, 26, 0); // Center of unified hardware body including SFM3300 mouthpiece

    // Studio Lighting - Balanced to eliminate over-exposure and blinding specular reflections
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const topLeftKey = new THREE.DirectionalLight(0xffffff, 1.6);
    topLeftKey.position.set(-30, 80, 80);
    scene.add(topLeftKey);

    const rightRim = new THREE.DirectionalLight(0x00d2ff, 1.4);
    rightRim.position.set(120, 40, -40);
    scene.add(rightRim);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.6);
    fillLight.position.set(30, -60, 50);
    scene.add(fillLight);

    // Floor Grid
    const grid = new THREE.GridHelper(260, 52, 0x00d2ff, 0x112238);
    grid.position.set(26, -62, 0);
    grid.material.opacity = 0.15;
    grid.material.transparent = true;
    scene.add(grid);

    initMaterials();
    buildUnifiedAssembly();
    // buildAnimationSystems(); // Preserved for when demo simulation is requested

    setMode('xray');

    window.addEventListener('resize', onWindowResize);
  }

  function initMaterials() {
    // 1. Transparent Glass/Acrylic Polycarbonate
    acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0e5ec,
      transmission: 0.90,
      opacity: 1.0,
      transparent: true,
      roughness: 0.10,
      metalness: 0.02,
      ior: 1.45,
      thickness: 1.5,
      clearcoat: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    // 2. Matte Translucent White SAP Polymer Lining
    sapMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3, // Soft pale yellow-white gel
      roughness: 0.85,
      metalness: 0.0,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });

    // 3. Matte Solid Blue (Logic Gate & Lateral Pumps)
    logicGateMat = new THREE.MeshStandardMaterial({
      color: 0x4a90e2,
      roughness: 0.65,
      metalness: 0.05
    });

    pumpMat = new THREE.MeshStandardMaterial({
      color: 0x4a90e2,
      roughness: 0.65,
      metalness: 0.05
    });

    // 4. Matte Solid White Collection Membrane
    membraneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide
    });

    // 5. Metallic Gray NanoMIP Box
    nanoMipMat = new THREE.MeshStandardMaterial({
      color: 0x999999,
      metalness: 0.80,
      roughness: 0.30
    });

    // 6. Satin Black Mechanical & Solenoid Valves
    valveMat = new THREE.MeshStandardMaterial({
      color: 0x111827, // Matte / Satin Black
      roughness: 0.35,
      metalness: 0.65,
      side: THREE.DoubleSide
    });

    // 7. Gold Sensing Electrodes
    goldMat = new THREE.MeshStandardMaterial({
      color: 0xf5c010,
      roughness: 0.1,
      metalness: 0.95
    });

    // 8. Black Silicone Check Flap Valve Disc
    flapMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181b, // Black silicone
      transmission: 0.25,
      transparent: true,
      opacity: 0.92,
      roughness: 0.35,
      ior: 1.4,
      side: THREE.DoubleSide
    });

    // 9. Outer Rectangular Enclosure Chassis Material
    chassisMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.15,
      metalness: 0.1,
      transmission: 0.85,
      transparent: true,
      opacity: 0.22,
      ior: 1.48,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    // 10. Accent Bezel Material
    accentMat = new THREE.MeshStandardMaterial({
      color: 0x00d2ff,
      roughness: 0.25,
      metalness: 0.85
    });

    // 11. Monocrystalline Photovoltaic Solar Panel Materials
    solarCellMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a1c38, // Deep monocrystalline photovoltaic blue
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.95,
      side: THREE.DoubleSide
    });

    solarBusbarMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // Silver metallic conductor grid lines
      metalness: 0.95,
      roughness: 0.2
    });

    solarFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Anodized dark aluminum chassis frame
      metalness: 0.85,
      roughness: 0.35
    });

    solarGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.90,
      transparent: true,
      opacity: 0.88,
      roughness: 0.08,
      ior: 1.5,
      thickness: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    // 12. Highly Visible Dark Purple Fluid Solvent Particle Material
    solventDropletMat = new THREE.MeshStandardMaterial({
      color: 0x581c87, // Deep saturated dark royal purple
      emissive: 0x9333ea, // Glowing vivid violet-purple
      emissiveIntensity: 0.95,
      roughness: 0.20,
      metalness: 0.35,
      side: THREE.DoubleSide
    });

    airWaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      wireframe: true
    });

    detectionGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00ff88,
      emissive: 0x00ff88,
      emissiveIntensity: 0.0,
      roughness: 0.1,
      metalness: 0.8
    });

    // 13. Sensirion Sensor Materials (SFM3300-AW & SDP31)
    sensirionPcbMat = new THREE.MeshStandardMaterial({
      color: 0x166534, // Sensirion Industrial Green FR4 PCB
      roughness: 0.35,
      metalness: 0.15
    });

    sensirionChipMat = new THREE.MeshStandardMaterial({
      color: 0x18181b, // Matte Black Epoxy IC Molded Package
      roughness: 0.45,
      metalness: 0.35
    });

    sensorPinMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // Silver Solder Pins & Leads
      roughness: 0.15,
      metalness: 0.95
    });

    siliconeTubeMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd, // Micro-differential pneumatic pressure tubing
      transmission: 0.75,
      transparent: true,
      opacity: 0.70,
      roughness: 0.30,
      ior: 1.42,
      side: THREE.DoubleSide
    });

    sfmClearBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe, // Medical Grade Transparent Polycarbonate (Sensor 1 Mouthpiece)
      transmission: 0.88,
      transparent: true,
      opacity: 0.85,
      roughness: 0.12,
      ior: 1.48,
      thickness: 1.2,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    sfmBlackBodyMat = new THREE.MeshStandardMaterial({
      color: 0x14171c, // Industrial Satin/Glossy Black Polymer Tube (Sensor 2 in Red Box)
      roughness: 0.30,
      metalness: 0.22,
      side: THREE.DoubleSide
    });

    cableJacketMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e24, // Shielded Flexible Black PVC/Rubber Cable
      roughness: 0.55,
      metalness: 0.15
    });

    cableNutMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db, // Anodized / Chrome Metallic Coupling Collar Nut
      roughness: 0.20,
      metalness: 0.92
    });

    cableInsertMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // High-visibility Orange/Copper 4-Pin Dielectric Core
      roughness: 0.45,
      metalness: 0.10
    });
  }

  function setMode(mode) {
    currentMode = mode;
    btnSolid.classList.toggle('active', mode === 'solid');
    btnXray.classList.toggle('active', mode === 'xray');

    if (mode === 'solid') {
      // Soft, non-glare, architectural matte slate-grey with zero clearcoat to prevent blinding reflections
      acrylicMat.transmission = 0.0;
      acrylicMat.transparent = false;
      acrylicMat.opacity = 1.0;
      acrylicMat.roughness = 0.65;
      acrylicMat.metalness = 0.05;
      acrylicMat.clearcoat = 0.0;
      acrylicMat.color.setHex(0x94a3b8);
      acrylicMat.depthWrite = true;
      acrylicMat.needsUpdate = true;

      sfmClearBodyMat.transmission = 0.0;
      sfmClearBodyMat.transparent = false;
      sfmClearBodyMat.opacity = 1.0;
      sfmClearBodyMat.roughness = 0.65;
      sfmClearBodyMat.color.setHex(0x64748b);
      sfmClearBodyMat.depthWrite = true;
      sfmClearBodyMat.needsUpdate = true;

      siliconeTubeMat.transmission = 0.0;
      siliconeTubeMat.transparent = false;
      siliconeTubeMat.opacity = 1.0;
      siliconeTubeMat.roughness = 0.55;
      siliconeTubeMat.color.setHex(0x475569);
      siliconeTubeMat.depthWrite = true;
      siliconeTubeMat.needsUpdate = true;

      chassisMat.transmission = 0.0;
      chassisMat.transparent = false;
      chassisMat.opacity = 0.95;
      chassisMat.roughness = 0.50;
      chassisMat.metalness = 0.20;
      chassisMat.color.setHex(0x1e293b);
      chassisMat.depthWrite = true;
      chassisMat.needsUpdate = true;
    } else {
      acrylicMat.transmission = 0.90;
      acrylicMat.transparent = true;
      acrylicMat.opacity = 1.0;
      acrylicMat.roughness = 0.12;
      acrylicMat.metalness = 0.02;
      acrylicMat.clearcoat = 0.15;
      acrylicMat.color.setHex(0xe2e8f0);
      acrylicMat.depthWrite = false;
      acrylicMat.needsUpdate = true;

      sfmClearBodyMat.transmission = 0.88;
      sfmClearBodyMat.transparent = true;
      sfmClearBodyMat.opacity = 0.85;
      sfmClearBodyMat.roughness = 0.12;
      sfmClearBodyMat.color.setHex(0xdbeafe);
      sfmClearBodyMat.depthWrite = false;
      sfmClearBodyMat.needsUpdate = true;

      siliconeTubeMat.transmission = 0.75;
      siliconeTubeMat.transparent = true;
      siliconeTubeMat.opacity = 0.70;
      siliconeTubeMat.roughness = 0.30;
      siliconeTubeMat.color.setHex(0x93c5fd);
      siliconeTubeMat.depthWrite = false;
      siliconeTubeMat.needsUpdate = true;

      chassisMat.transmission = 0.85;
      chassisMat.transparent = true;
      chassisMat.opacity = 0.22;
      chassisMat.roughness = 0.15;
      chassisMat.metalness = 0.1;
      chassisMat.color.setHex(0x38bdf8);
      chassisMat.depthWrite = false;
      chassisMat.needsUpdate = true;
    }
  }

  // --- Construct Complete Unified Assembly ---
  function buildUnifiedAssembly() {
    fullAssemblyGroup = new THREE.Group();
    fullAssemblyGroup.name = "Complete_Unified_NarcoBreathe_Assembly";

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
      transmission: 0.90,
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
      transmission: 0.50,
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

    // Outer clear cylinder (R = 8.0, Length = 40.0)
    const sfmOuterShell = new THREE.Mesh(
      new THREE.CylinderGeometry(8.0, 8.0, 40.0, 48, 1, true),
      sfmClearMat
    );
    sfmOuterShell.rotation.z = Math.PI / 2;
    sfmOuterShell.position.set(-20.0, 0, 0);
    sfmGroup.add(sfmOuterShell);

    // Mouthpiece Lip Rim at X = -40
    const sfmLipRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.0, 0.7, 16, 48),
      sfmClearMat
    );
    sfmLipRing.rotation.y = Math.PI / 2;
    sfmLipRing.position.set(-40.0, 0, 0);
    sfmGroup.add(sfmLipRing);

    const sfmLipBand = new THREE.Mesh(
      new THREE.CylinderGeometry(8.6, 8.6, 1.5, 48, 1, true),
      sfmClearMat
    );
    sfmLipBand.rotation.z = Math.PI / 2;
    sfmLipBand.position.set(-39.5, 0, 0);
    sfmGroup.add(sfmLipBand);

    // Downstream joint rim at X = 0
    const sfmJointRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.0, 0.4, 16, 48),
      sfmClearMat
    );
    sfmJointRing.rotation.y = Math.PI / 2;
    sfmJointRing.position.set(0.0, 0, 0);
    sfmGroup.add(sfmJointRing);

    // 2. Inner Flow Channel (Dark Suspended Core: X = -40 to 0, R = 4.5mm, Hollow)
    const sfmInnerCore = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.5, 40.0, 48, 1, true),
      sfmSmokedMat
    );
    sfmInnerCore.rotation.z = Math.PI / 2;
    sfmInnerCore.position.set(-20.0, 0, 0);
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

    fullAssemblyGroup.add(sfmGroup);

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
    fullAssemblyGroup.add(horizContOuter);

    const horizContInner = new THREE.Mesh(
      new THREE.CylinderGeometry(r5In, r5In, 40.0, 32, 1, true),
      acrylicMat
    );
    horizContInner.rotation.z = -Math.PI / 2;
    horizContInner.position.set(20.0, 17.0, 0);
    fullAssemblyGroup.add(horizContInner);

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

    fullAssemblyGroup.add(shtGroup);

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
    fullAssemblyGroup.add(arrowBackStep);

    // Tapering Funnel Cone
    const arrowConeOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeOut, rArrowFlareOut, funnelLen, 32, 1, true),
      acrylicMat
    );
    arrowConeOuter.rotation.z = -Math.PI / 2;
    arrowConeOuter.position.set(45.0, 17.0, 0); // X: 40 -> 50
    fullAssemblyGroup.add(arrowConeOuter);

    const arrowConeInner = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeIn, rArrowFlareIn, funnelLen, 32, 1, true),
      acrylicMat
    );
    arrowConeInner.rotation.z = -Math.PI / 2;
    arrowConeInner.position.set(45.0, 17.0, 0);
    fullAssemblyGroup.add(arrowConeInner);

    // (E) Narrow Orifice Throat (Anti-Splash Lock): from X = 50 to X = 54 (Length = 4)
    const throatOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeOut, rOrificeOut, 4.0, 24, 1, true),
      acrylicMat
    );
    throatOuter.rotation.z = -Math.PI / 2;
    throatOuter.position.set(52.0, 17.0, 0);
    fullAssemblyGroup.add(throatOuter);

    const throatInner = new THREE.Mesh(
      new THREE.CylinderGeometry(rOrificeIn, rOrificeIn, 4.0, 24, 1, true),
      acrylicMat
    );
    throatInner.rotation.z = -Math.PI / 2;
    throatInner.position.set(52.0, 17.0, 0);
    fullAssemblyGroup.add(throatInner);

    // (F) Replaceable Rectangular Sealed Waste Chamber with SAP Lining: from X = 54 to X = 72 (Flush with device end)
    const wasteW = 18.0, wasteH = 15.0, wasteD = 15.0, wasteWall = 1.2;
    
    // Outer Transparent Chamber Box
    const wasteBoxOuter = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW, wasteH, wasteD),
      acrylicMat
    );
    wasteBoxOuter.position.set(63.0, 17.0, 0);
    fullAssemblyGroup.add(wasteBoxOuter);

    // Inner Cavity
    const wasteBoxInner = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2, wasteH - wasteWall * 2, wasteD - wasteWall * 2),
      acrylicMat
    );
    wasteBoxInner.position.set(63.0, 17.0, 0);
    fullAssemblyGroup.add(wasteBoxInner);

    // Internal SAP Polymer Solidification Lining
    const sapThickness = 1.8;
    
    // Top & Bottom SAP Layer
    const sapTop = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, sapThickness, wasteD - wasteWall * 2 - 0.4),
      sapMat
    );
    sapTop.position.set(63.0, 17.0 + (wasteH / 2) - wasteWall - (sapThickness / 2), 0);
    fullAssemblyGroup.add(sapTop);

    const sapBottom = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, sapThickness, wasteD - wasteWall * 2 - 0.4),
      sapMat
    );
    sapBottom.position.set(63.0, 17.0 - (wasteH / 2) + wasteWall + (sapThickness / 2), 0);
    fullAssemblyGroup.add(sapBottom);

    // Rear SAP Layer
    const sapRear = new THREE.Mesh(
      new THREE.BoxGeometry(sapThickness, wasteH - wasteWall * 2 - sapThickness * 2, wasteD - wasteWall * 2 - 0.4),
      sapMat
    );
    sapRear.position.set(63.0 + (wasteW / 2) - wasteWall - (sapThickness / 2), 17.0, 0);
    fullAssemblyGroup.add(sapRear);

    // Side SAP Layers (+Z and -Z)
    const sapSide1 = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, wasteH - wasteWall * 2 - sapThickness * 2, sapThickness),
      sapMat
    );
    sapSide1.position.set(63.0, 17.0, (wasteD / 2) - wasteWall - (sapThickness / 2));
    fullAssemblyGroup.add(sapSide1);

    const sapSide2 = new THREE.Mesh(
      new THREE.BoxGeometry(wasteW - wasteWall * 2 - 0.4, wasteH - wasteWall * 2 - sapThickness * 2, sapThickness),
      sapMat
    );
    sapSide2.position.set(63.0, 17.0, -(wasteD / 2) + wasteWall + (sapThickness / 2));
    fullAssemblyGroup.add(sapSide2);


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
    fullAssemblyGroup.add(vertIntakeOuter);

    const vertIntakeInner = new THREE.Mesh(
      new THREE.CylinderGeometry(r5In, r5In, 38.0, 32, 1, true),
      acrylicMat
    );
    vertIntakeInner.position.set(20.0, 36.0, 0);
    fullAssemblyGroup.add(vertIntakeInner);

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

    fullAssemblyGroup.add(sdpGroup);

    // (Clean 90-degree pipe intersection - NO JUNCTION SPHERES)

    // (C) 1. COMPACT FORM-FITTING LOGIC GATE HOUSING: Form-fitted to snugly enclose SCD41 & LuminOx
    // Outer: 35.5 x 12.4 x 14.4mm (X: 14.0 -> 49.5, Y: 54.8 -> 67.2) | Inner: 33.1 x 10.0 x 12.0mm
    // Centered at [31.75, 61.0, 0] — perfectly covers Chimney inlet at X = 20 and connects to Bridge at X = 49.5
    const logicHousingOuter = new THREE.Mesh(
      new THREE.BoxGeometry(35.5, 12.4, 14.4),
      acrylicMat
    );
    logicHousingOuter.position.set(31.75, 61.0, 0);
    fullAssemblyGroup.add(logicHousingOuter);

    const logicHousingInner = new THREE.Mesh(
      new THREE.BoxGeometry(33.1, 10.0, 12.0),
      acrylicMat
    );
    logicHousingInner.position.set(31.75, 61.0, 0);
    fullAssemblyGroup.add(logicHousingInner);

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

    fullAssemblyGroup.add(scdGroup);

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

    fullAssemblyGroup.add(luminGroup);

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
    fullAssemblyGroup.add(bridgeOuter);

    const bridgeInner = new THREE.Mesh(
      new THREE.TubeGeometry(bridgeCurve, 64, r5In, 32, false),
      acrylicMat
    );
    fullAssemblyGroup.add(bridgeInner);

    // (F) AeroCapture Main Chamber: Centered at [56.0, 42.0, 0], Dims = [32, 20, 20] (X: 40->72, Y: 32->52)
    // Right wall at X = 72.0 aligns precisely and coincides with the SAP Chamber right edge at X = 72.0
    const chW = 32.0, chH = 20.0, chD = 20.0, wall = 1.5;

    const chOuter = new THREE.Mesh(new THREE.BoxGeometry(chW, chH, chD), acrylicMat);
    chOuter.position.set(56.0, 42.0, 0);
    fullAssemblyGroup.add(chOuter);

    const chInner = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, chH - wall * 2, chD - wall * 2),
      acrylicMat
    );
    chInner.position.set(56.0, 42.0, 0);
    fullAssemblyGroup.add(chInner);

    // 1. SOLID MULTI-NOZZLE MANIFOLD PLATE: Spans across chamber ceiling at Y = 49.0
    const nozzlePlateMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.85,
      roughness: 0.25,
      side: THREE.DoubleSide
    });
    const nozzlePlate = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, 1.2, chD - wall * 2),
      nozzlePlateMat
    );
    nozzlePlate.position.set(56.0, 49.0, 0);
    fullAssemblyGroup.add(nozzlePlate);

    // 2. MULTI-LAYER 2D GRID OF OPEN-ENDED PRECISION MICRO-NOZZLES (3 Rows x 7 Columns = 21 Nozzles)
    // Wide upward funnel mouth (Diameter 3.0mm) tapering down to narrow open jet orifice tip (Diameter 0.8mm)
    const nozzleRowsZ = [-5.0, 0.0, 5.0];
    const nozzleColsX = [44.0, 48.0, 52.0, 56.0, 60.0, 64.0, 68.0];

    const bevelMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.95,
      roughness: 0.15,
      side: THREE.DoubleSide
    });

    const boreDarkMat = new THREE.MeshBasicMaterial({
      color: 0x030712,
      side: THREE.DoubleSide
    });

    const nozzleConeMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.85,
      roughness: 0.25,
      side: THREE.DoubleSide
    });

    nozzleRowsZ.forEach((nz) => {
      nozzleColsX.forEach((nx) => {
        // Hollow, open-ended tapered micro-nozzle cone (wide top 1.50mm radius / 3.0mm diameter, narrow bottom 0.40mm radius / 0.80mm diameter)
        const openNozzleCone = new THREE.Mesh(
          new THREE.CylinderGeometry(1.50, 0.40, 3.4, 24, 1, true),
          nozzleConeMat
        );
        openNozzleCone.position.set(nx, 46.7, nz);
        fullAssemblyGroup.add(openNozzleCone);

        // Wide polished metallic chamfered intake bevel ring on plate top surface (R = 1.45 to 1.85mm)
        const wideBevelRing = new THREE.Mesh(
          new THREE.RingGeometry(1.45, 1.85, 32),
          bevelMat
        );
        wideBevelRing.rotation.x = -Math.PI / 2;
        wideBevelRing.position.set(nx, 49.61, nz);
        fullAssemblyGroup.add(wideBevelRing);

        // Wide open dark through-hole intake bore mouth (Radius 1.45mm / Diameter 2.9mm wide upward opening)
        const wideThroughBore = new THREE.Mesh(
          new THREE.CircleGeometry(1.45, 32),
          boreDarkMat
        );
        wideThroughBore.rotation.x = -Math.PI / 2;
        wideThroughBore.position.set(nx, 49.62, nz);
        fullAssemblyGroup.add(wideThroughBore);

        // Bottom open nozzle jet orifice tip ring (Y = 45.0)
        const botOrificeRing = new THREE.Mesh(
          new THREE.RingGeometry(0.25, 0.42, 24),
          bevelMat
        );
        botOrificeRing.rotation.x = Math.PI / 2;
        botOrificeRing.position.set(nx, 45.0, nz);
        fullAssemblyGroup.add(botOrificeRing);
      });
    });

    // 3. Porous Collection Membrane — Elevated to Y = 41.0 (Directly between upper pumps Y=44.0 and lower outlets Y=36.5)
    const membrane = new THREE.Mesh(
      new THREE.BoxGeometry(chW - wall * 2, 1.0, chD - wall * 2),
      membraneMat
    );
    membrane.position.set(56.0, 41.0, 0);
    fullAssemblyGroup.add(membrane);

    // Porous grid mesh pattern on top of membrane
    const membraneGrid = new THREE.GridHelper(17.0, 17, 0x0284c7, 0x94a3b8);
    membraneGrid.position.set(56.0, 41.52, 0);
    fullAssemblyGroup.add(membraneGrid);

    // =========================================================================
    // (G) LATERAL PUMPS ON LEFT WALL (X = 40.0) — BOTH OUTLETS AT THE SAME LEVEL (Y = 44.0)
    // =========================================================================
    // 1. Solvent Pump: Centered at [34.0, 44.0, -4.8], Dims = [6, 5, 6] (Above Membrane Y = 41.0)
    const solventPump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.0, 6.0), pumpMat);
    solventPump.position.set(34.0, 44.0, -4.8);
    fullAssemblyGroup.add(solventPump);

    // Terminal pin ports for Solvent Pump (Red + / Black -) on bottom face Y = 41.2
    const termRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.8, roughness: 0.2 });
    const termBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.2 });

    const solventPinRed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termRedMat);
    solventPinRed.position.set(32.5, 41.2, -5.4);
    fullAssemblyGroup.add(solventPinRed);

    const solventPinBlack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termBlackMat);
    solventPinBlack.position.set(32.5, 41.2, -4.2);
    fullAssemblyGroup.add(solventPinBlack);

    // Open Connector spanning from X = 37.0 to X = 40.0 at Y = 44.0
    const solventConnOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 3.0, 16, 1, true),
      acrylicMat
    );
    solventConnOuter.rotation.z = Math.PI / 2;
    solventConnOuter.position.set(38.5, 44.0, -4.8);
    fullAssemblyGroup.add(solventConnOuter);

    const solventConnInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 3.0, 16, 1, true),
      acrylicMat
    );
    solventConnInner.rotation.z = Math.PI / 2;
    solventConnInner.position.set(38.5, 44.0, -4.8);
    fullAssemblyGroup.add(solventConnInner);

    // 2. Air Pump: Centered at [34.0, 44.0, 4.8], Dims = [6, 5, 6] (Above Membrane Y = 41.0)
    const airPump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.0, 6.0), pumpMat);
    airPump.position.set(34.0, 44.0, 4.8);
    fullAssemblyGroup.add(airPump);

    // Terminal pin ports for Air Pump (Red + / Black -) on bottom face Y = 41.2
    const airPinRed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termRedMat);
    airPinRed.position.set(32.5, 41.2, 5.4);
    fullAssemblyGroup.add(airPinRed);

    const airPinBlack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termBlackMat);
    airPinBlack.position.set(32.5, 41.2, 4.2);
    fullAssemblyGroup.add(airPinBlack);

    // Open Connector spanning from X = 37.0 to X = 40.0 at Y = 44.0 (SAME LEVEL)
    const airConnOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 3.0, 16, 1, true),
      acrylicMat
    );
    airConnOuter.rotation.z = Math.PI / 2;
    airConnOuter.position.set(38.5, 44.0, 4.8);
    fullAssemblyGroup.add(airConnOuter);

    const airConnInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 3.0, 16, 1, true),
      acrylicMat
    );
    airConnInner.rotation.z = Math.PI / 2;
    airConnInner.position.set(38.5, 44.0, 4.8);
    fullAssemblyGroup.add(airConnInner);

    // 3. Cleaning / Flush Pump: Centered at [48.0, 44.0, -15.5], Dims = [6, 5, 6] (Connected to AeroCapture behind it, SAME LEVEL Y = 44.0)
    const cleanPump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.0, 6.0), pumpMat);
    cleanPump.position.set(48.0, 44.0, -15.5);
    fullAssemblyGroup.add(cleanPump);

    // Terminal pin ports for Cleaning Pump (Red + / Black -) on bottom face Y = 41.2
    const cleanPinRed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termRedMat);
    cleanPinRed.position.set(46.5, 41.2, -15.5);
    fullAssemblyGroup.add(cleanPinRed);

    const cleanPinBlack = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), termBlackMat);
    cleanPinBlack.position.set(49.5, 41.2, -15.5);
    fullAssemblyGroup.add(cleanPinBlack);

    // Open Connector spanning from Z = -12.5 to Z = -10.0 (rear wall) at Y = 44.0, X = 48.0
    const cleanConnOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 2.5, 16, 1, true),
      acrylicMat
    );
    cleanConnOuter.rotation.x = Math.PI / 2;
    cleanConnOuter.position.set(48.0, 44.0, -11.25);
    fullAssemblyGroup.add(cleanConnOuter);

    const cleanConnInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.9, 2.5, 16, 1, true),
      acrylicMat
    );
    cleanConnInner.rotation.x = Math.PI / 2;
    cleanConnInner.position.set(48.0, 44.0, -11.25);
    fullAssemblyGroup.add(cleanConnInner);

    // =========================================================================
    // (H) PORTS, REAR CAPILLARY LINE & DROP PLUMBING (Situated Below Membrane at Y = 36.5)
    // =========================================================================
    
    // 1. REAR EXIT & SMOOTH CURVED CAPILLARY ELBOW INTO SLF3S (Z: -10.0 -> -22.0, Y: 36.5 -> 32.75)
    const capRearCurve = new THREE.CurvePath();
    capRearCurve.add(new THREE.LineCurve3(
      new THREE.Vector3(56.0, 36.5, -10.0),
      new THREE.Vector3(56.0, 36.5, -18.25)
    ));
    const capArcSteps = 24;
    for (let i = 0; i < capArcSteps; i++) {
      const a1 = Math.PI / 2 + (i / capArcSteps) * (Math.PI / 2);
      const a2 = Math.PI / 2 + ((i + 1) / capArcSteps) * (Math.PI / 2);
      capRearCurve.add(new THREE.LineCurve3(
        new THREE.Vector3(56.0, 32.75 + 3.75 * Math.sin(a1), -18.25 + 3.75 * Math.cos(a1)),
        new THREE.Vector3(56.0, 32.75 + 3.75 * Math.sin(a2), -18.25 + 3.75 * Math.cos(a2))
      ));
    }

    const capTubeRearOuter = new THREE.Mesh(
      new THREE.TubeGeometry(capRearCurve, 48, 1.0, 24, false),
      acrylicMat
    );
    fullAssemblyGroup.add(capTubeRearOuter);

    const capTubeRearInner = new THREE.Mesh(
      new THREE.TubeGeometry(capRearCurve, 48, 0.75, 24, false),
      acrylicMat
    );
    fullAssemblyGroup.add(capTubeRearInner);

    // [VALVE 1] Sensor Capillary Microfluidic Solenoid Delivery Valve (at Rear Exit [56.0, 36.5, -10.0])
    const capValveBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 1.5, 24),
      valveMat
    );
    capValveBody.rotation.x = Math.PI / 2;
    capValveBody.position.set(56.0, 36.5, -10.0);
    fullAssemblyGroup.add(capValveBody);

    const capValveActuator = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.5, 1.8),
      valveMat
    );
    capValveActuator.position.set(56.0, 38.3, -10.0);
    capValveActuatorRef = capValveActuator;
    fullAssemblyGroup.add(capValveActuator);

    // (C) Middle Bridge Tube Segment: Drops from SLF3S outlet neck (Y = 19.25) down to Honeywell HSC port (Y = 12.0)
    const capTubeDrop2 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 7.25, 24, 1, true),
      acrylicMat
    );
    capTubeDrop2.position.set(56.0, 15.625, -22.0);
    fullAssemblyGroup.add(capTubeDrop2);

    const capTubeDrop2Inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 7.25, 24, 1, true),
      acrylicMat
    );
    capTubeDrop2Inner.position.set(56.0, 15.625, -22.0);
    fullAssemblyGroup.add(capTubeDrop2Inner);

    // (D) Lower Drop Tube Segment: Drops from Honeywell HSC (Y = 12.0) down into ADG704 Well (Y = -1.0)
    const capTubeDrop3 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 13.0, 24, 1, true),
      acrylicMat
    );
    capTubeDrop3.position.set(56.0, 5.5, -22.0);
    fullAssemblyGroup.add(capTubeDrop3);

    const capTubeDrop3Inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 13.0, 24, 1, true),
      acrylicMat
    );
    capTubeDrop3Inner.position.set(56.0, 5.5, -22.0);
    fullAssemblyGroup.add(capTubeDrop3Inner);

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

    fullAssemblyGroup.add(slfGroup);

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

    fullAssemblyGroup.add(hscGroup);

    // 2. Lower Waste Outlet Pipe (Exits through Right Chamber Wall at X = 72.0, Y = 36.5)
    // Situated directly below porous membrane Y = 41.0
    const lowerOutletOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(2.0, 2.0, 23.5, 24, 1, true),
      acrylicMat
    );
    lowerOutletOuter.rotation.z = -Math.PI / 2;
    lowerOutletOuter.position.set(82.25, 36.5, 0);
    fullAssemblyGroup.add(lowerOutletOuter);

    const lowerOutletInner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 23.5, 24, 1, true),
      acrylicMat
    );
    lowerOutletInner.rotation.z = -Math.PI / 2;
    lowerOutletInner.position.set(82.25, 36.5, 0);
    fullAssemblyGroup.add(lowerOutletInner);

    // [VALVE 2] Lower Waste Drain / Purge Control Valve (at X = 73.5, Y = 36.5)
    const outletValveBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.5, 2.0, 24),
      valveMat
    );
    outletValveBody.rotation.z = -Math.PI / 2;
    outletValveBody.position.set(73.5, 36.5, 0);
    fullAssemblyGroup.add(outletValveBody);

    const outletValveActuator = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.0, 2.6),
      valveMat
    );
    outletValveActuator.position.set(73.5, 39.0, 0);
    outletValveActuatorRef = outletValveActuator;
    fullAssemblyGroup.add(outletValveActuator);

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

    fullAssemblyGroup.add(adgGroup);

    // =========================================================================
    // (J) 3-CARTRIDGE REAGENT RESERVOIR BAY & INTERCONNECTING FLUIDIC LINES (Below Intake Tube)
    // 1. Fresh Solvent Reservoir -> Connected to Solvent Pump
    // 2. Used Solvent / Effluent Waste Reservoir -> Connected to NanoMIP post-sense drain
    // 3. Cleaning Liquid Reservoir -> Connected to Cleaning Pump
    // =========================================================================
    const reservoirRackGroup = new THREE.Group();
    reservoirRackGroup.name = "Reagent_Reservoirs_Bay";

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

    // Mounting Base Cradle at Y = -45.0 on the back-bottom side (Z = -26.0)
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(36.0, 2.0, 16.0), rackMat);
    rackBase.position.set(-19.0, -45.0, -26.0);
    reservoirRackGroup.add(rackBase);

    // 3 Recessed Circular Mounting Collars
    [-30.0, -19.0, -8.0].forEach(rx => {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(5.8, 6.2, 3.0, 32),
        rackMat
      );
      collar.position.set(rx, -43.0, -26.0);
      reservoirRackGroup.add(collar);
    });

    // Dedicated Transparent Cartridge Vial Glass Material (Stays transparent in all modes)
    const cartridgeGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transmission: 0.88,
      transparent: true,
      opacity: 0.45,
      roughness: 0.12,
      ior: 1.45,
      depthWrite: false
    });

    // Helper to create a Precision Cartridge Container at back-bottom side
    function createCartridgeBottle(posX, capMat, fluidMat, fluidHeight) {
      const bGroup = new THREE.Group();
      bGroup.position.set(posX, -34.0, -26.0);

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

      // Stainless Luer Lock Fluid Connector Port at Top (Y = 14.25 -> World Y = -19.75)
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
    reservoirRackGroup.add(solventCartridge);

    // 2. CONTAINER 3: Cleaning / Flush Liquid Reservoir Cartridge at X = -19.0, Z = -26.0
    const cleaningCartridge = createCartridgeBottle(-19.0, capTealMat, fluidCleanMat, 16.0);
    reservoirRackGroup.add(cleaningCartridge);

    // 3. CONTAINER 2: Used Waste Dirty Purple Solvent Reservoir Cartridge at X = -8.0, Z = -26.0
    const wasteCartridge = createCartridgeBottle(-8.0, capWasteMat, fluidWasteMat, 8.0);
    reservoirRackGroup.add(wasteCartridge);

    fullAssemblyGroup.add(reservoirRackGroup);

    // =========================================================================
    // FLUIDIC TUBING NETWORK CONNECTING THE 3 CONTAINERS TO PUMPS & SENSOR:
    // =========================================================================
    function createFluidTube(pts, radius = 0.65, color = 0xe2e8f0) {
      const vectors = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
      const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.15);
      const geom = new THREE.TubeGeometry(curve, Math.max(36, pts.length * 8), radius, 16, false);
      const mat = new THREE.MeshPhysicalMaterial({
        color: color,
        transmission: 0.85,
        opacity: 0.85,
        transparent: true,
        roughness: 0.15,
        metalness: 0.1
      });
      return new THREE.Mesh(geom, mat);
    }

    // (A) Feed Line 1: Fresh Purple Solvent Container (-30.0, -34.0, -26.0) -> Solvent Pump [31.0, 44.0, -4.8]
    fullAssemblyGroup.add(createFluidTube([
      [-30.0, -19.5, -26.0],
      [-30.0, 5.0, -26.0],
      [-20.0, 25.0, -18.0],
      [5.0, 38.0, -8.0],
      [31.0, 44.0, -4.8]
    ], 0.65, 0x9333ea));

    // (B) Feed Line 3: Cleaning Liquid Container (-19.0, -34.0, -26.0) -> Cleaning Pump [45.0, 44.0, -15.5]
    fullAssemblyGroup.add(createFluidTube([
      [-19.0, -19.5, -26.0],
      [-19.0, 5.0, -26.0],
      [0.0, 25.0, -20.0],
      [25.0, 38.0, -17.0],
      [45.0, 44.0, -15.5]
    ], 0.65, 0x34d399));

    // (C) Waste Drain Line 2: Sensor Effluent Drain [56.0, -1.0, -22.0] -> Waste Container [-8.0, -34.0, -26.0]
    fullAssemblyGroup.add(createFluidTube([
      [56.0, -1.0, -22.0],
      [40.0, -6.0, -24.0],
      [20.0, -12.0, -26.0],
      [5.0, -15.0, -26.0],
      [-8.0, -15.0, -26.0],
      [-8.0, -19.5, -26.0]
    ], 0.65, 0x4c1d54));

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

    fullAssemblyGroup.add(mcuGroup);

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

    fullAssemblyGroup.add(cm5Group);

    // =========================================================================
    // (L) RASPBERRY PI TOUCH DISPLAY - FRONT-FACING DASHBOARD UI
    // Mounted in front at [56.0, -20.0, 15.0] tilted -25 deg (-Math.PI / 7)
    // =========================================================================
    const displayGroup = new THREE.Group();
    displayGroup.name = "Raspberry_Pi_Touch_Display";
    displayGroup.position.set(56.0, -20.0, 15.0);
    displayGroup.rotation.x = -Math.PI / 7;

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 0.08,
      metalness: 0.85
    });

    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.35
    });

    const driverMat = new THREE.MeshStandardMaterial({
      color: 0x2e8b57,
      roughness: 0.70,
      metalness: 0.15
    });

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(60.0, 40.0, 2.0), bezelMat);
    displayGroup.add(bezel);

    const bezelBevel = new THREE.Mesh(
      new THREE.BoxGeometry(52.0, 32.0, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    bezelBevel.position.set(0, 0, 1.01);
    displayGroup.add(bezelBevel);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(50.0, 30.0), screenMat);
    screen.position.set(0, 0, 1.03);
    displayGroup.add(screen);

    const uiHeader = new THREE.Mesh(
      new THREE.PlaneGeometry(48.0, 3.5),
      new THREE.MeshBasicMaterial({ color: 0x0369a1 })
    );
    uiHeader.position.set(0, 12.5, 1.04);
    displayGroup.add(uiHeader);

    const chartGrid = new THREE.Mesh(
      new THREE.PlaneGeometry(46.0, 12.0),
      new THREE.MeshBasicMaterial({ color: 0x031c38 })
    );
    chartGrid.position.set(0, -4.5, 1.035);
    displayGroup.add(chartGrid);

    const wavePts = [];
    for (let i = 0; i <= 30; i++) {
      const wx = -20 + (i / 30) * 40;
      const wy = Math.sin(i * 0.45) * 3.2 + Math.sin(i * 0.9) * 1.5 - 4.5;
      wavePts.push(new THREE.Vector3(wx, wy, 1.04));
    }
    const waveGeom = new THREE.BufferGeometry().setFromPoints(wavePts);
    const waveLine = new THREE.Line(waveGeom, new THREE.LineBasicMaterial({ color: 0x00ffcc, linewidth: 2 }));
    displayGroup.add(waveLine);

    const dotColors = [0x00e699, 0x00e699, 0x00e699, 0x00e699, 0x00e699, 0x00e699, 0xf59e0b, 0x38bdf8];
    [-18, -13, -8, -3, 2, 7, 12, 17].forEach((chX, ci) => {
      const dot = new THREE.Mesh(
        new THREE.CircleGeometry(1.1, 16),
        new THREE.MeshBasicMaterial({ color: dotColors[ci] })
      );
      dot.position.set(chX, 3.2, 1.04);
      displayGroup.add(dot);
    });

    const driverBoard = new THREE.Mesh(new THREE.BoxGeometry(25.0, 15.0, 4.0), driverMat);
    driverBoard.position.set(0, 0, -3.0);
    displayGroup.add(driverBoard);

    const driverIc = new THREE.Mesh(
      new THREE.BoxGeometry(8.0, 8.0, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 })
    );
    driverIc.position.set(0, 0, -5.1);
    displayGroup.add(driverIc);

    const fpcConn = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 2.5, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.80 })
    );
    fpcConn.position.set(0, -5.5, -5.2);
    displayGroup.add(fpcConn);

    fullAssemblyGroup.add(displayGroup);

    // =========================================================================
    // =========================================================================
    // (M) THE 3 FLEXIBLE ORANGE KAPTON RIBBON CABLES (System Interconnects)
    // =========================================================================
    // LINK 1: Flexible Orange Kapton Ribbon connecting ADG704 (Y = -3.0) down to ADuCM355 (Y = -14.25)
    const ribbon1Group = new THREE.Group();
    ribbon1Group.position.set(65.0, -8.625, -22.0);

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

    fullAssemblyGroup.add(ribbon1Group);

    // LINK 2: Flexible Orange Kapton Ribbon connecting ADuCM355 (Y = -15.0) down to CM5 (Y = -25.25)
    const ribbon2Group = new THREE.Group();
    ribbon2Group.position.set(56.0, -20.125, -35.0);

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

    fullAssemblyGroup.add(ribbon2Group);

    // LINK 3: Procedural Smooth Curved DSI Ribbon Cable from Touchscreen Connector to CM5
    const ribbon3Group = new THREE.Group();
    const ribbon3Spine = [
      new THREE.Vector3(56.0, -27.0, 12.5),
      new THREE.Vector3(56.0, -28.2, 8.5),
      new THREE.Vector3(56.0, -28.5, 3.5),
      new THREE.Vector3(56.0, -26.8, -0.5),
      new THREE.Vector3(56.0, -25.25, -2.5)
    ];
    const ribbon3Curve = new THREE.CatmullRomCurve3(ribbon3Spine);
    const ribbon3Samples = ribbon3Curve.getPoints(24);

    // Build curved flat ribbon mesh (15mm wide along X)
    const ribbon3Geom = new THREE.BufferGeometry();
    const r3Pos = [];
    const r3Indices = [];
    const rWidth = 7.5; // Half width (total width 15mm)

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

    // Gold Signal Traces along the curved ribbon
    [-5.5, -3.5, -1.5, 0.5, 2.5, 4.5].forEach(txOff => {
      const tracePts = ribbon3Samples.map(pt => new THREE.Vector3(pt.x + txOff, pt.y + 0.08, pt.z));
      const traceCurve = new THREE.CatmullRomCurve3(tracePts);
      const traceTube = new THREE.TubeGeometry(traceCurve, 24, 0.15, 6, false);
      ribbon3Group.add(new THREE.Mesh(traceTube, kaptonTraceMat));
    });

    // FPC Locking Connector Heads at both ends
    const fpcTerm1 = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 1.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 })
    );
    fpcTerm1.position.set(56.0, -27.0, 12.5);
    ribbon3Group.add(fpcTerm1);

    const fpcTerm2 = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 1.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 })
    );
    fpcTerm2.position.set(56.0, -25.25, -2.5);
    ribbon3Group.add(fpcTerm2);

    fullAssemblyGroup.add(ribbon3Group);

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

    const clampGroup = new THREE.Group();
    clampGroup.add(createCableClamp([-6.0, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([8.5, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([32.0, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([56.0, 35.0, -28.0], [0, 0, Math.PI / 2]));
    clampGroup.add(createCableClamp([80.0, 35.0, -28.0], [0, 0, 0]));
    clampGroup.add(createCableClamp([80.0, -8.0, -28.0], [0, 0, 0], 3.2, 1.8));
    fullAssemblyGroup.add(clampGroup);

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
    fullAssemblyGroup.add(sfmBoot);

    // Individual fanout leads from each gold pad through boot into conduit
    sfmPadX.forEach((px, i) => {
      // Solder fillet blob on the pad
      const solderDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.15 })
      );
      solderDot.position.set(px, 29.45, -3.6);
      fullAssemblyGroup.add(solderDot);

      // Front entry grommet collar on boot
      const frontGrommet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.4, 12),
        new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.7 })
      );
      frontGrommet.rotation.x = Math.PI / 2;
      frontGrommet.position.set(px, 29.45, -4.0);
      fullAssemblyGroup.add(frontGrommet);

      // Dedicated lead wire: enters boot horizontally, emerges from rear, then routes into conduit spine
      const oz = (i - 1.5) * 0.35;
      fullAssemblyGroup.add(createWireHarness([
        [px, 29.45, -3.6],
        [px, 29.45, -4.0],
        [px, 29.45, -7.2],
        [-21.0 + (i - 1.5) * 0.6, 35.0, -14.0],
        [-10.0, 35.0, -20.0 + oz],
        [-6.0, 35.0, -28.0 + oz],
        [10.0, 35.0, -28.0 + oz],
        [35.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [80.0, 35.0, -28.0 + oz],
        [80.0, 15.0, -28.0 + oz],
        [80.0, -8.0, -28.0 + oz],
        [77.5, -10.5, -31.0 + (i - 1.5) * 0.4],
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
      fullAssemblyGroup.add(createWireHarness([
        [17.1, 36.0 + pyOff, 6.0],
        [14.5, 36.0 + pyOff, 4.8 + oz * 0.4],
        [13.2, 36.0 + pyOff, 0.0 + oz],
        [13.2, 35.0, 0.0 + oz],
        [13.2, 35.0, -28.0 + oz],
        [35.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [80.0, 35.0, -28.0 + oz],
        [80.0, 15.0, -28.0 + oz],
        [80.0, -8.0, -28.0 + oz],
        [77.5, -10.5, -28.5 + (i - 1.5) * 0.4],
        [75.0, -11.0, -28.5 + (i - 1.5) * 0.4]
      ], 0.18, sdpWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 3. SENSIRION SHT45 TEMPERATURE & HUMIDITY SENSOR: DUAL LEAD HARNESS
    // -------------------------------------------------------------------------
    fullAssemblyGroup.add(createWireHarness([
      [10.0, 16.5, 5.0],
      [10.0, 35.0, 5.0],
      [10.0, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [80.0, 35.0, -28.0],
      [80.0, 15.0, -28.0],
      [80.0, -8.0, -28.0],
      [77.5, -10.5, -26.0],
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
      fullAssemblyGroup.add(solderJoint);

      const oz = (i - 1.5) * 0.35;
      fullAssemblyGroup.add(createWireHarness([
        [pin.x, 56.15, pin.z],
        [pin.x, 56.15, -11.0],
        [pin.x, 56.15, -16.0],
        [pin.x, 52.0, -28.0 + oz],
        [42.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [80.0, 35.0, -28.0 + oz],
        [80.0, 15.0, -28.0 + oz],
        [80.0, -8.0, -28.0 + oz],
        [77.5, -10.5, -23.5 + (i - 1.5) * 0.4],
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
      fullAssemblyGroup.add(solderBead);

      const oz = (i - 1.5) * 0.35;
      fullAssemblyGroup.add(createWireHarness([
        [px, 56.51, -4.2],
        [px, 56.25, -6.5],
        [px, 56.25, -11.0],
        [px, 52.0, -28.0 + oz],
        [28.0, 35.0, -28.0 + oz],
        [56.0, 35.0, -28.0 + oz],
        [80.0, 35.0, -28.0 + oz],
        [80.0, 15.0, -28.0 + oz],
        [80.0, -8.0, -28.0 + oz],
        [77.5, -10.5, -25.0 + (i - 1.5) * 0.4],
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
    fullAssemblyGroup.add(slfPlugHead);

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
      fullAssemblyGroup.add(pinTerminal);

      fullAssemblyGroup.add(createWireHarness([
        [58.5, py, -20.05],
        [59.6, py, -20.05],
        [62.0, py, -22.5 + oz],
        [62.0, 22.0, -28.0 + oz],
        [80.0, 15.0, -28.0 + oz],
        [80.0, -8.0, -28.0 + oz],
        [77.5, -10.5, -21.0 + (i - 1.5) * 0.4],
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
    fullAssemblyGroup.add(hscConnectorSocket);

    hscPinY.forEach((py, i) => {
      // Solder sleeve collar on pin tip entering socket
      const pinCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12),
        new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.2 })
      );
      pinCollar.rotation.x = Math.PI / 2;
      pinCollar.position.set(51.0, py, -14.5);
      fullAssemblyGroup.add(pinCollar);

      // All 4 wires emerge from socket, route directly to the right (+X) towards rear conduit spine at Z = -28.0,
      // completely avoiding crossing the sensor body, and drop down at X = 80.0 into header
      const oz = (i - 1.5) * 0.35;
      fullAssemblyGroup.add(createWireHarness([
        [51.0, py, -13.5],
        [56.0, py, -13.5],
        [62.0, py, -28.0 + oz],
        [80.0, py, -28.0 + oz],
        [80.0, -8.0, -28.0 + oz],
        [77.5, -10.5, -18.5 + (i - 1.5) * 0.4],
        [75.0, -11.0, -18.5 + (i - 1.5) * 0.4]
      ], 0.18, hscWireColors[i]));
    });

    // -------------------------------------------------------------------------
    // 7. LATERAL SOLVENT PUMP DC POWER PAIR (+12V Red & GND Black)
    // Connects directly to (+) and (-) terminal ports on pump underside (Y = 41.2)
    // Drops straight into elevated conduit spine (Y = 35.0) safely above all pipes
    // -------------------------------------------------------------------------
    fullAssemblyGroup.add(createWireHarness([
      [32.5, 41.2, -5.4],
      [32.5, 35.0, -5.4],
      [32.5, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [80.0, 35.0, -28.0],
      [80.0, 15.0, -28.0],
      [80.0, -8.0, -28.0],
      [77.5, -10.5, -16.2],
      [75.0, -11.0, -16.2]
    ], 0.28, 0xdc2626));
    fullAssemblyGroup.add(createWireHarness([
      [32.5, 41.2, -4.2],
      [32.5, 34.5, -4.2],
      [32.5, 34.5, -27.5],
      [56.0, 34.5, -27.5],
      [80.0, 34.5, -27.5],
      [80.0, 15.0, -27.5],
      [80.0, -8.0, -27.5],
      [77.5, -10.5, -15.8],
      [75.0, -11.0, -15.8]
    ], 0.28, 0x111827));

    // -------------------------------------------------------------------------
    // 8. LATERAL AIR PUMP DC POWER PAIR (+12V Red & GND Black)
    // Connects directly to (+) and (-) terminal ports on pump underside (Y = 41.2)
    // Drops straight into elevated conduit spine (Y = 35.0) safely above all pipes
    // -------------------------------------------------------------------------
    fullAssemblyGroup.add(createWireHarness([
      [32.5, 41.2, 5.4],
      [32.5, 35.0, 5.4],
      [32.5, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [80.0, 35.0, -28.0],
      [80.0, 15.0, -28.0],
      [80.0, -8.0, -28.0],
      [77.5, -10.5, -13.7],
      [75.0, -11.0, -13.7]
    ], 0.28, 0xdc2626));
    fullAssemblyGroup.add(createWireHarness([
      [32.5, 41.2, 4.2],
      [32.5, 34.5, 4.2],
      [32.5, 34.5, -27.5],
      [56.0, 34.5, -27.5],
      [80.0, 34.5, -27.5],
      [80.0, 15.0, -27.5],
      [80.0, -8.0, -27.5],
      [77.5, -10.5, -13.3],
      [75.0, -11.0, -13.3]
    ], 0.28, 0x111827));

    // -------------------------------------------------------------------------
    // 8B. LATERAL CLEANING PUMP DC POWER PAIR (+12V Red & GND Black)
    // Connects directly to (+) and (-) terminal ports on cleaning pump underside (Y = 41.2, Z = -15.5)
    // Drops straight into elevated conduit spine (Y = 35.0, Z = -28.0)
    // -------------------------------------------------------------------------
    fullAssemblyGroup.add(createWireHarness([
      [46.5, 41.2, -15.5],
      [46.5, 35.0, -15.5],
      [46.5, 35.0, -28.0],
      [56.0, 35.0, -28.0],
      [80.0, 35.0, -28.0],
      [80.0, 15.0, -28.0],
      [80.0, -8.0, -28.0],
      [77.5, -10.5, -14.8],
      [75.0, -11.0, -14.8]
    ], 0.28, 0xdc2626));
    fullAssemblyGroup.add(createWireHarness([
      [49.5, 41.2, -15.5],
      [49.5, 34.5, -15.5],
      [49.5, 34.5, -27.5],
      [56.0, 34.5, -27.5],
      [80.0, 34.5, -27.5],
      [80.0, 15.0, -27.5],
      [80.0, -8.0, -27.5],
      [77.5, -10.5, -14.4],
      [75.0, -11.0, -14.4]
    ], 0.28, 0x111827));

    // -------------------------------------------------------------------------
    // 9. SOLENOID ACTUATOR VALVES CONTROL HARNESSES
    // -------------------------------------------------------------------------
    // Valve 1 (Rear Capillary Valve at [56.0, 36.5, -10.0])
    // Offsets laterally to X = 60.5 to bypass the drop tube at [56.0, -22.0] with zero collision
    fullAssemblyGroup.add(createWireHarness([
      [56.0, 39.5, -10.0],
      [60.5, 40.0, -12.0],
      [60.5, 40.0, -28.0],
      [68.0, 25.0, -28.0],
      [80.0, 15.0, -28.0],
      [80.0, -8.0, -28.0],
      [77.5, -10.5, -11.5],
      [75.0, -11.0, -11.0]
    ], 0.25, 0xeab308));

    // Valve 2 (Lower Waste Drain Valve at [73.5, 36.5, 0.0])
    fullAssemblyGroup.add(createWireHarness([
      [73.5, 40.5, 0.0],
      [73.5, 40.5, -16.0],
      [73.5, 30.0, -28.0],
      [80.0, 15.0, -28.0],
      [80.0, -8.0, -28.0],
      [77.5, -10.5, -10.5],
      [75.0, -11.0, -10.5]
    ], 0.25, 0x3b82f6));

    // -------------------------------------------------------------------------
    // 10. RASPBERRY PI CM5 MASTER POWER & GROUND HEAVY-GAUGE LOOM
    // -------------------------------------------------------------------------
    fullAssemblyGroup.add(createWireHarness([
      [-15.0, -26.0, -22.0],
      [0.0, -26.0, -22.0],
      [8.0, -25.5, -22.0]
    ], 0.50, 0xb91c1c));
    fullAssemblyGroup.add(createWireHarness([
      [-15.0, -26.0, -20.5],
      [0.0, -26.0, -20.5],
      [8.0, -25.5, -20.5]
    ], 0.50, 0x020617));

    scene.add(fullAssemblyGroup);
  }

  // =========================================================================
  // ANIMATION SYSTEMS: Instanced Particles, Solvent Mesh, Detection Waves
  // =========================================================================
  function buildAnimationSystems() {
    // 1. Saliva Droplets (Yellow Instanced Particles)
    const salivaGeo = new THREE.SphereGeometry(0.55, 14, 14);
    const salivaMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.4,
      roughness: 0.2
    });
    yellowSalivaMesh = new THREE.InstancedMesh(salivaGeo, salivaMat, SALIVA_COUNT);
    yellowSalivaMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(yellowSalivaMesh);

    // 2. Aerosol Particles (Cyan Instanced Particles)
    const aerosolGeo = new THREE.SphereGeometry(0.42, 14, 14);
    const aerosolMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00a8cc,
      emissiveIntensity: 0.6,
      roughness: 0.1
    });
    cyanAerosolMesh = new THREE.InstancedMesh(aerosolGeo, aerosolMat, AEROSOL_COUNT);
    cyanAerosolMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(cyanAerosolMesh);

    // 3. Impacted Drug Analyte Cluster on Membrane (Phase 2 -> 4)
    impactedClusterMesh = new THREE.Group();
    for (let i = 0; i < 35; i++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.35 + Math.random() * 0.25, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0x00f0ff,
          emissive: 0x00d2ff,
          emissiveIntensity: 0.8,
          transparent: true,
          opacity: 0.0
        })
      );
      dot.position.set(
        22.0 + Math.random() * 20.0,
        39.6,
        (Math.random() - 0.5) * 12.0
      );
      impactedClusterMesh.add(dot);
    }
    scene.add(impactedClusterMesh);

    // 4. Dark Purple Fluid Solvent Particle System (160 Dynamic Fluid Droplets)
    solventParticlesData = [];
    for (let i = 0; i < SOLVENT_DROPLET_COUNT; i++) {
      solventParticlesData.push({
        spreadTargetX: 18.0 + (i / SOLVENT_DROPLET_COUNT) * 28.0 + (Math.random() - 0.5) * 2.0,
        spreadTargetZ: (Math.random() - 0.5) * 12.0,
        speedJitter: 0.85 + Math.random() * 0.35,
        delay: (i / SOLVENT_DROPLET_COUNT) * 0.85,
        radialPos: Math.random(), // 0 = centerline (fastest), 1 = wall boundary
        capillaryY: (Math.random() - 0.5) * 0.9,
        capillaryZ: (Math.random() - 0.5) * 0.9,
        scale: 0.55 + Math.random() * 0.25,
        phaseOffset: Math.random() * Math.PI * 2
      });
    }

    // Instanced Mesh for 160 High-Visibility Dark Purple Fluid Particles
    const dropletGeo = new THREE.SphereGeometry(0.65, 14, 14);
    solventDropletsMesh = new THREE.InstancedMesh(dropletGeo, solventDropletMat, SOLVENT_DROPLET_COUNT);
    solventDropletsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(solventDropletsMesh);

    // 5. Air Purge Pulse Wave (Phase 5)
    const airGeo = new THREE.CylinderGeometry(2.2, 2.2, 1.0, 20);
    airWaveMesh = new THREE.Mesh(airGeo, airWaveMat);
    airWaveMesh.rotation.z = -Math.PI / 2;
    airWaveMesh.position.set(17.5, 41.7, 0);
    airWaveMesh.visible = false;
    scene.add(airWaveMesh);
  }

  // =========================================================================
  // 10-SECOND RECURRING ANIMATION STATE MACHINE
  // =========================================================================
  function updateSimulationState(time) {
    const t = time % 10.0;

    // -----------------------------------------------------------------------
    // PHASE 1: Saliva Separation & Aerosol Routing (0.0s to 3.0s)
    // -----------------------------------------------------------------------
    if (t < 3.0) {
      // Flap valve is OPEN
      if (flapDiscMeshRef) flapDiscMeshRef.rotation.y = -Math.PI / 2 + 0.32;
      if (capValveActuatorRef) capValveActuatorRef.position.y = 43.8;
      if (outletValveActuatorRef) outletValveActuatorRef.position.y = 37.6;

      // Hide solvent & detection waves
      hideSolventFluids();
      if (airWaveMesh) airWaveMesh.visible = false;
      setImpactedClusterOpacity(0.0);
      setSensorSpotGlow(0.0);

      // (A) Animate Yellow Saliva Particles (0.0s to 3.0s)
      // Spawns at X = -45 through SFM3300 inner core to SAP chamber
      for (let i = 0; i < SALIVA_COUNT; i++) {
        const offset = (i / SALIVA_COUNT) * 2.2;
        const particleTime = (t - offset + 10.0) % 10.0;

        if (particleTime >= 0.0 && particleTime <= 2.2) {
          const p = particleTime / 2.2; // 0 to 1
          const px = -45.0 + p * 109.0; // from X = -45 to X = 64 (inside SAP chamber)
          const py = 17.0 + Math.sin(i * 3.7 + t * 4) * 0.4;
          const pz = Math.cos(i * 5.1 + t * 4) * 1.4 * (1.0 - p * 0.5);

          dummy.position.set(px, py, pz);
          const s = (p > 0.85 ? (1.0 - (p - 0.85) / 0.15) : 1.0) * 1.0;
          dummy.scale.set(s, s, s);
        } else {
          dummy.scale.set(0, 0, 0);
        }
        dummy.updateMatrix();
        yellowSalivaMesh.setMatrixAt(i, dummy.matrix);
      }
      yellowSalivaMesh.instanceMatrix.needsUpdate = true;

      // (B) Animate Cyan Aerosol Particles (Phase 1 trajectory: -45 -> 0 -> Chimney -> Bridge -> Drop)
      for (let j = 0; j < AEROSOL_COUNT; j++) {
        const offset = (j / AEROSOL_COUNT) * 2.4;
        const particleTime = (t - offset + 10.0) % 10.0;

        if (particleTime >= 0.0 && particleTime <= 2.8) {
          const p = particleTime / 2.8;
          let px = 0, py = 17.0, pz = (Math.sin(j * 2.1) * 1.0);

          if (p < 0.28) {
            // SFM3300 and Intake tube: X = -40 -> 20, Y = 17
            const sub = p / 0.28;
            px = -40.0 + sub * 60.0;
            py = 17.0;
          } else if (p < 0.60) {
            // Upward Chimney: X = 20, Y = 17 -> 61
            const sub = (p - 0.28) / 0.32;
            px = 20.0;
            py = 17.0 + sub * 44.0;
          } else if (p < 0.80) {
            // Horizontal Bridge through Logic Gate: X = 20 -> 51, Y = 61
            const sub = (p - 0.60) / 0.20;
            px = 20.0 + sub * 31.0;
            py = 61.0;
          } else if (p < 0.90) {
            // 90-degree Smooth Curved Elbow: from (51, 61) to (56, 56)
            const sub = (p - 0.80) / 0.10;
            const ang = Math.PI / 2 - sub * (Math.PI / 2);
            px = 51.0 + 5.0 * Math.cos(ang);
            py = 56.0 + 5.0 * Math.sin(ang);
          } else {
            // Vertical Drop into AeroCapture: X = 56, Y = 56 -> 52
            const sub = (p - 0.90) / 0.10;
            px = 56.0;
            py = 56.0 - sub * 4.0;
          }

          dummy.position.set(px, py, pz);
          dummy.scale.set(1.0, 1.0, 1.0);
        } else {
          dummy.scale.set(0, 0, 0);
        }
        dummy.updateMatrix();
        cyanAerosolMesh.setMatrixAt(j, dummy.matrix);
      }
      cyanAerosolMesh.instanceMatrix.needsUpdate = true;
    }

    // -----------------------------------------------------------------------
    // PHASE 2: AeroCapture Micro-Nozzle Impaction (3.0s to 5.0s)
    // -----------------------------------------------------------------------
    else if (t < 5.0) {
      if (hudPhaseName) hudPhaseName.textContent = "PHASE 2: AEROCAPTURE IMPACTION (3s - 5s)";
      if (hudDescription) hudDescription.textContent = "Drug aerosols accelerate through the 21 micro-nozzles and impact permanently onto the porous collection membrane.";

      hideSalivaParticles();
      hideSolventFluids();

      // Aerosol particles accelerating through nozzles onto membrane (Y = 50.5 -> 39.5)
      const p2 = (t - 3.0) / 2.0;
      setImpactedClusterOpacity(p2);

      for (let j = 0; j < AEROSOL_COUNT; j++) {
        const offset = (j / AEROSOL_COUNT) * 1.6;
        const particleTime = (t - 3.0 - offset + 10.0) % 10.0;

        if (particleTime >= 0.0 && particleTime <= 1.2) {
          const p = particleTime / 1.2;
          const targetCol = j % 7;
          const targetRow = j % 3;
          const nx = 20.0 + targetCol * 4.0;
          const nz = -5.0 + targetRow * 5.0;

          const px = THREE.MathUtils.lerp(32.0, nx, p);
          const py = THREE.MathUtils.lerp(50.5, 39.5, p);
          const pz = THREE.MathUtils.lerp(0.0, nz, p);

          dummy.position.set(px, py, pz);
          dummy.scale.set(1.0 - p * 0.3, 1.0 - p * 0.3, 1.0 - p * 0.3);
        } else {
          dummy.scale.set(0, 0, 0);
        }
        dummy.updateMatrix();
        cyanAerosolMesh.setMatrixAt(j, dummy.matrix);
      }
      cyanAerosolMesh.instanceMatrix.needsUpdate = true;
    }

    // -----------------------------------------------------------------------
    // PHASE 3: Microfluidic Valve Lockdown (5.0s to 6.0s)
    // -----------------------------------------------------------------------
    else if (t < 6.0) {
      hideSalivaParticles();
      hideAerosolParticles();
      hideSolventFluids();
      setImpactedClusterOpacity(1.0);

      // Actuate valves to closed position
      const p3 = (t - 5.0) / 1.0;
      if (flapDiscMeshRef) flapDiscMeshRef.rotation.y = -Math.PI / 2 + 0.32 * (1.0 - p3);
      if (capValveActuatorRef) capValveActuatorRef.position.y = 43.8 - p3 * 0.8;
      if (outletValveActuatorRef) outletValveActuatorRef.position.y = 37.6 - p3 * 0.8;
    }

    // -----------------------------------------------------------------------
    // PHASE 4: Active Solvent Elution (6.0s to 8.0s)
    // -----------------------------------------------------------------------
    else if (t < 8.0) {
      hideSalivaParticles();
      hideAerosolParticles();

      const p4 = (t - 6.0) / 2.0; // 0 to 1

      // 160 Dynamic Dark Purple Fluid Particles (Jetting, Surface Wetting & Capillary Ripples)
      if (solventDropletsMesh) {
        for (let k = 0; k < SOLVENT_DROPLET_COUNT; k++) {
          const pData = solventParticlesData[k];
          if (p4 < pData.delay) {
            dummy.scale.set(0, 0, 0);
          } else {
            const dp = Math.min(1.0, (p4 - pData.delay) / 0.55);
            let px, py, pz;
            if (dp < 0.22) {
              // Jetting from pump nozzle [17.5, 41.5, 0] down to membrane [19.0, 39.6, 0]
              const sub = dp / 0.22;
              px = 17.5 + sub * (pData.spreadTargetX - 17.5) * 0.25;
              py = 41.5 - sub * 1.9;
              pz = pData.spreadTargetZ * sub * 0.25;
            } else {
              // Wetting and spreading across membrane with capillary wave ripples
              const sub = (dp - 0.22) / 0.78;
              px = 18.0 + sub * (pData.spreadTargetX - 18.0);
              // Capillary wave equation with sinusoidal ripples
              py = 39.65 + 0.30 * Math.sin(px * 0.75 + t * 15.0 + pData.phaseOffset) * Math.cos(pData.spreadTargetZ * 0.4);
              pz = pData.spreadTargetZ * sub;
            }

            dummy.position.set(px, py, pz);
            const dropletScale = pData.scale * Math.min(1.0, dp * 3.5);
            dummy.scale.set(dropletScale, dropletScale * 0.8, dropletScale);
          }
          dummy.updateMatrix();
          solventDropletsMesh.setMatrixAt(k, dummy.matrix);
        }
        solventDropletsMesh.instanceMatrix.needsUpdate = true;
      }

      // Dissolve cyan impacted particles as solvent washes across
      setImpactedClusterOpacity(Math.max(0.0, 1.0 - p4 * 1.35));
      setSensorSpotGlow(0.0);
    }

    // -----------------------------------------------------------------------
    // PHASE 5: Pneumatic Purge & Positive Detection (8.0s to 10.0s)
    // -----------------------------------------------------------------------
    else {
      hideSalivaParticles();
      hideAerosolParticles();
      setImpactedClusterOpacity(0.0);

      const p5 = (t - 8.0) / 2.0; // 0 to 1

      // Air Pump pneumatic pressure pulse (at X = 17.5, Y = 43.0)
      if (airWaveMesh) {
        airWaveMesh.visible = true;
        const waveScale = 1.0 + p5 * 3.0;
        airWaveMesh.scale.set(waveScale, 1.0, waveScale);
        airWaveMesh.material.opacity = Math.max(0.0, 0.8 - p5 * 0.8);
      }

      // Hydrodynamic Poiseuille Particle Stream through Rear Exit & Downward Drop Tube
      if (p5 < 0.75) {
        const sub = p5 / 0.75;
        if (solventDropletsMesh) {
          for (let k = 0; k < SOLVENT_DROPLET_COUNT; k++) {
            const pData = solventParticlesData[k];
            const vFactor = 1.35 - 0.65 * (pData.radialPos * pData.radialPos);
            const particleP = Math.min(1.0, sub * vFactor * pData.speedJitter);
            
            let px = 32.0 + pData.capillaryY * 0.5;
            let py = 39.0;
            let pz = 0.0;

            if (particleP < 0.35) {
              // 1. Horizontal flow from membrane to rear elbow: Z = 0 -> -22 at Y = 39
              const segP = particleP / 0.35;
              py = 39.0 + pData.capillaryY * 0.4;
              pz = -segP * 22.0;
            } else {
              // 2. Downward vertical drop: Y = 39 -> -1.0 at Z = -22 through SLF3S & Honeywell
              const segP = (particleP - 0.35) / 0.65;
              py = 39.0 - segP * 40.0;
              pz = -22.0 + pData.capillaryZ * 0.4;
            }

            dummy.position.set(px, py, pz);
            const ds = pData.scale * (1.0 - particleP * 0.25);
            dummy.scale.set(ds, ds, ds);
            dummy.updateMatrix();
            solventDropletsMesh.setMatrixAt(k, dummy.matrix);
          }
          solventDropletsMesh.instanceMatrix.needsUpdate = true;
        }
      } else {
        // Absorbed smoothly into ADG704 reaction well at [32.0, -1.0, -22.0]
        const sub = (p5 - 0.75) / 0.25;
        if (solventDropletsMesh) {
          for (let k = 0; k < SOLVENT_DROPLET_COUNT; k++) {
            const pData = solventParticlesData[k];
            const px = 32.0 + (Math.sin(k * 1.5) * 1.5) * (1.0 - sub);
            const py = -1.0 + (Math.sin(k) * 0.4) * sub;
            const pz = -22.0 + (Math.cos(k * 2.0) * 1.5) * (1.0 - sub);

            dummy.position.set(px, py, pz);
            const ds = Math.max(0.0, pData.scale * (1.0 - sub * 1.2));
            dummy.scale.set(ds, ds, ds);
            dummy.updateMatrix();
            solventDropletsMesh.setMatrixAt(k, dummy.matrix);
          }
          solventDropletsMesh.instanceMatrix.needsUpdate = true;
        }
      }

      // ADG704 NanoMIP-8 Sensing Electrodes & Spots Glow Bright Emerald Green!
      const detectionGlow = Math.sin(p5 * Math.PI) * 2.2;
      setSensorSpotGlow(detectionGlow);
    }
  }

  function hideSolventFluids() {
    if (solventDropletsMesh) {
      for (let k = 0; k < SOLVENT_DROPLET_COUNT; k++) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        solventDropletsMesh.setMatrixAt(k, dummy.matrix);
      }
      solventDropletsMesh.instanceMatrix.needsUpdate = true;
    }
  }

  function hideSalivaParticles() {
    if (!yellowSalivaMesh) return;
    for (let i = 0; i < SALIVA_COUNT; i++) {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      yellowSalivaMesh.setMatrixAt(i, dummy.matrix);
    }
    yellowSalivaMesh.instanceMatrix.needsUpdate = true;
  }

  function hideAerosolParticles() {
    if (!cyanAerosolMesh) return;
    for (let j = 0; j < AEROSOL_COUNT; j++) {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      cyanAerosolMesh.setMatrixAt(j, dummy.matrix);
    }
    cyanAerosolMesh.instanceMatrix.needsUpdate = true;
  }

  function setImpactedClusterOpacity(opacity) {
    if (!impactedClusterMesh) return;
    impactedClusterMesh.children.forEach(dot => {
      dot.material.opacity = THREE.MathUtils.clamp(opacity, 0.0, 1.0);
    });
  }

  function setSensorSpotGlow(intensity) {
    sensorSpotMeshes.forEach(spot => {
      if (spot.material) {
        spot.material.emissiveIntensity = THREE.MathUtils.clamp(intensity * 1.5, 0.2, 3.0);
        if (intensity > 0.5) {
          spot.material.emissive.setHex(0x00ff88);
        } else {
          spot.material.emissive.copy(spot.material.color);
        }
      }
    });
  }

  // --- UI Event Listeners ---
  function initUI() {
    if (btnSolid) btnSolid.addEventListener('click', () => setMode('solid'));
    if (btnXray) btnXray.addEventListener('click', () => setMode('xray'));
  }

  function onWindowResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  // --- Animation Loop ---
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
});
