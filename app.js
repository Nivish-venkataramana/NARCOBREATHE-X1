/**
 * NARCOBREATHE X1 — Core 3D CAD Engine, Interaction & Engineering Workstation Logic
 * Configured with Live Physical Process & Output Dynamic Visualizations
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global State
  const state = {
    explodedRatio: 0.0,
    activeView: 1,
    cutawayMode: false,
    wireframeMode: false,
    particleSimActive: true,
    autoOrbitExpand: false,
    orbitAngle: 0.0,
    tourActive: false,
    tourPhase: 'none', // 'orbit' | 'steps' | 'done'
    tourStepIndex: 0,
    tourPaused: false,
    tourOrbitTraversed: 0.0,
    tourStepStartTime: 0,
    selectedPartId: 'part_16', // Default to NanoMIP-8
    activeResultState: 'positive'
  };

  // DOM Elements
  const container = document.getElementById('canvas-container');
  const explodedSlider = document.getElementById('exploded-slider');
  const explodedVal = document.getElementById('exploded-val');
  const sectionNavButtons = document.querySelectorAll('.section-tab-btn');
  const topHighlights = document.querySelectorAll('.highlight-item');
  const workflowSteps = document.querySelectorAll('.wf-step');
  const btnFlowParticles = document.getElementById('btn-flow-particles');
  const btnCadWireframe = document.getElementById('btn-cad-wireframe');
  const btnResetCam = document.getElementById('btn-reset-cam');
  const btnAutoRotateExplode = document.getElementById('btn-auto-rotate-explode');
  const btnOrbitExpandPreset = document.getElementById('btn-orbit-expand-preset');
  const menuToggleRotateExpand = document.getElementById('menu-toggle-rotate-expand');
  const orbitBtnLabel = document.getElementById('orbit-btn-label');

  // Tour Banner Elements
  const tourBanner = document.getElementById('tour-controller-banner');
  const tourPhaseLabel = document.getElementById('tour-phase-label');
  const tourStepTitle = document.getElementById('tour-step-title');
  const tourProgressFill = document.getElementById('tour-progress-fill');
  const btnTourPrev = document.getElementById('btn-tour-prev');
  const btnTourPause = document.getElementById('btn-tour-pause');
  const btnTourNext = document.getElementById('btn-tour-next');
  const btnTourExit = document.getElementById('btn-tour-exit');
  const tourPauseIcon = document.getElementById('tour-pause-icon');

  // Process & Output Matrix Modal Elements
  const matrixModal = document.getElementById('process-matrix-modal');
  const btnOpenMatrix = document.getElementById('btn-open-matrix');
  const btnCloseMatrix = document.getElementById('btn-close-matrix');

  // Key Innovations Modal Elements (4-Page PDF Specifications)
  const innovationsModal = document.getElementById('innovations-modal');
  const btnOpenInnovations = document.getElementById('btn-open-innovations');
  const btnCloseInnovations = document.getElementById('btn-close-innovations');
  const menuOpenInnovationsItem = document.getElementById('menu-open-innovations-item');

  // --- Three.js Setup ---
  let scene, camera, renderer, controls;
  const partsMap = new Map();
  const alignmentLines = [];
  let particleSystem = null;
  let selectionBox = null;
  const materials = window.createCADMaterials();

  function initThree() {
    scene = new THREE.Scene();
    scene.fog = null; // Removed heavy fog to keep internal parts super crisp and bright

    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 1000);
    camera.position.set(0, 10, 36);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.55;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxDistance = 90;
    controls.minDistance = 3.0;
    controls.target.set(0, 0, 0);

    // High-Intensity Multi-Source Studio Lighting for Realistic CAD Rendering
    const ambientLight = new THREE.AmbientLight(0xf0f6ff, 1.8);
    scene.add(ambientLight);

    const mainKeyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    mainKeyLight.position.set(22, 32, 28);
    mainKeyLight.castShadow = true;
    mainKeyLight.shadow.mapSize.width = 2048;
    mainKeyLight.shadow.mapSize.height = 2048;
    mainKeyLight.shadow.camera.near = 0.5;
    mainKeyLight.shadow.camera.far = 100;
    mainKeyLight.shadow.bias = -0.0004;
    scene.add(mainKeyLight);

    const cyanRimLight = new THREE.DirectionalLight(0x00d2ff, 2.0);
    cyanRimLight.position.set(-25, 18, -15);
    scene.add(cyanRimLight);

    const tealRimLight = new THREE.DirectionalLight(0x00e699, 1.6);
    tealRimLight.position.set(25, -12, -20);
    scene.add(tealRimLight);

    const bottomFillLight = new THREE.DirectionalLight(0xffffff, 1.3);
    bottomFillLight.position.set(0, -25, 20);
    scene.add(bottomFillLight);

    const topBackLight = new THREE.DirectionalLight(0x70a5ff, 1.5);
    topBackLight.position.set(0, 30, -30);
    scene.add(topBackLight);

    // CAD Grid
    const grid = new THREE.GridHelper(80, 80, 0x00d2ff, 0x112238);
    grid.position.y = -12.0;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    // Build 3D CAD Geometry matching poster parts
    buildCADModel();
    setupParticleSimulation();

    // Window Resize
    window.addEventListener('resize', onWindowResize);
  }

  // --- Construct 3D Parametric CAD Assemblies ---
  function buildCADModel() {
    const rootAssembly = new THREE.Group();
    rootAssembly.name = 'NARCOBREATHE_X1_ROOT';

    window.BOM_DATA.forEach(part => {
      const partGroup = new THREE.Group();
      partGroup.name = part.id;
      partGroup.userData = { ...part, basePos: new THREE.Vector3(0, 0, 0) };

      const mesh = createDetailedPartMesh(part.id);
      partGroup.add(mesh);
      rootAssembly.add(partGroup);
      partsMap.set(part.id, partGroup);
    });

    scene.add(rootAssembly);
    buildAlignmentGuideLines();
  }

  function createDetailedPartMesh(partId) {
    const g = new THREE.Group();

    switch (partId) {
      // 1. Mouthpiece
      case 'part_01': {
        const oval = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 3.4, 32, 1, false), materials.clearPolycarbonate);
        oval.scale.set(1.4, 1.0, 0.75);
        oval.rotation.z = Math.PI / 2;
        oval.position.set(-3.8, 1.2, 0);
        g.add(oval);

        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 16, 32), materials.clearPolycarbonate);
        lip.scale.set(1.3, 0.8, 1.0);
        lip.rotation.y = Math.PI / 2;
        lip.position.set(-5.4, 1.2, 0);
        g.add(lip);

        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.6, 24), materials.clearPolycarbonate);
        collar.rotation.z = Math.PI / 2;
        collar.position.set(-2.2, 1.2, 0);
        g.add(collar);
        break;
      }

      // 2. One-Way Valve
      case 'part_02': {
        const duck = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.3, 4), materials.duckbillSilicone);
        duck.scale.set(1.2, 1.0, 0.25);
        duck.rotation.z = -Math.PI / 2;
        duck.position.set(-3.2, 1.2, 0);
        g.add(duck);

        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.85, 0.02), materials.glowTeal);
        slit.position.set(-2.55, 1.2, 0);
        g.add(slit);
        break;
      }

      // 3. 90° Gravitational Separator with 1.0–5.0 µm PTFE/PVDF Membrane & SAP Trap
      case 'part_03': {
        // Horizontal Intake Conduit (carrying raw blown breath)
        const intakeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 24), materials.clearPolycarbonate);
        intakeTube.rotation.z = Math.PI / 2;
        intakeTube.position.set(-2.8, 1.2, 0);
        g.add(intakeTube);

        // Internal One-Way Anti-Backflow Check Flap
        const checkValveFlap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.65), materials.glowAmber);
        checkValveFlap.position.set(-3.4, 1.2, 0);
        checkValveFlap.rotation.z = 0.25; // angled flapper
        g.add(checkValveFlap);

        // 1.0–5.0 µm Hydrophobic PTFE (Teflon) / PVDF Membrane Barrier (positioned across 90° upward entrance)
        const membraneRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), materials.titanium);
        membraneRing.position.set(-2.6, 1.45, 0);
        g.add(membraneRing);

        const hydroMembrane = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 24), materials.glowTeal);
        hydroMembrane.position.set(-2.6, 1.45, 0);
        g.add(hydroMembrane);

        // 90° Upward Outlet Chimney (for Aerosol + Air climbing through membrane against gravity)
        const upwardChimney = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.6, 24), materials.clearPolycarbonate);
        upwardChimney.position.set(-2.6, 2.0, 0);
        g.add(upwardChimney);

        // Glowing 90° Upward Aerosol Stream Core (filtered sub-micron drug aerosol flow)
        const aerosolStream = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.4, 16), materials.glowCyan);
        aerosolStream.position.set(-2.6, 2.0, 0);
        g.add(aerosolStream);

        // 90° Elbow Connection Torus (smooth airflow turn)
        const elbowTor = new THREE.Mesh(
          new THREE.TorusGeometry(0.36, 0.18, 16, 24, Math.PI / 2),
          materials.glowCyan
        );
        elbowTor.position.set(-2.6, 1.2, 0);
        elbowTor.rotation.y = Math.PI / 2;
        g.add(elbowTor);

        // Conical Saliva Collection Funnel (converging horizontally towards narrow throat)
        const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.16, 1.0, 24), materials.clearPolycarbonate);
        funnel.rotation.z = -Math.PI / 2;
        funnel.position.set(-2.0, 1.2, 0);
        g.add(funnel);

        // Narrow Restriction Throat (Fallback Safe Plan to prevent saliva backflow)
        const narrowThroat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 24), materials.darkAnodized);
        narrowThroat.rotation.z = -Math.PI / 2;
        narrowThroat.position.set(-1.3, 1.2, 0);
        g.add(narrowThroat);

        // Superabsorbent Polymer (SAP) Instant Solidification Reservoir Housing
        const sapChamber = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 1.3), materials.clearPolycarbonate);
        sapChamber.position.set(-0.35, 1.2, 0);
        g.add(sapChamber);

        // Superabsorbent Polymer (SAP) Active Micro-Porous Lining (Lined on all inner walls)
        const sapLining = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.26, 1.16), materials.glowTeal);
        sapLining.position.set(-0.35, 1.2, 0);
        g.add(sapLining);

        // Solidified Saliva Gel Matrix Core (Locked liquid that cannot slosh or leak)
        const gelCore = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.75), materials.aluminaCeramic || materials.glowCyan);
        gelCore.position.set(-0.35, 1.2, 0);
        g.add(gelCore);
        break;
      }

      // 4. Front Housing + Display
      case 'part_27': {
        const shell = new THREE.Mesh(new THREE.BoxGeometry(10.6, 22.2, 2.6), materials.outerPolymer);
        shell.position.set(0, 0, 2.2);
        g.add(shell);

        const glass = new THREE.Mesh(new THREE.BoxGeometry(7.6, 12.8, 0.15), materials.glassDisplay);
        glass.position.set(0, 2.2, 3.52);
        g.add(glass);

        const oled = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 12.4), materials.oledScreenOn);
        oled.position.set(0, 2.2, 3.61);
        g.add(oled);

        const startBtn = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 0.35), materials.glowCyan);
        startBtn.position.set(-2.0, -5.6, 3.55);
        g.add(startBtn);

        const cancelBtn = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 0.35), materials.glowRed);
        cancelBtn.position.set(2.0, -5.6, 3.55);
        g.add(cancelBtn);

        const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 16, 24), materials.glowCyan);
        ledRing.position.set(0, -5.6, 3.58);
        g.add(ledRing);
        break;
      }

      // 5. Pneumatic Manifold (with bright blue conduits)
      case 'part_10': {
        const block = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.2, 1.8), materials.aluminumCNC);
        block.position.set(-1.6, 0.8, 0);
        g.add(block);

        const tube1 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 4.4, 16), materials.pneumaticTubeBlue);
        tube1.position.set(-1.6, 0.8, 0.4);
        g.add(tube1);

        const barb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.6, 16), materials.brassInsert);
        barb1.rotation.z = Math.PI / 2;
        barb1.position.set(-3.2, 2.4, 0.4);
        g.add(barb1);
        break;
      }

      // 6. Flow Sensor (MEMS)
      case 'part_05': {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.2), materials.pcbGreen);
        pcb.position.set(-1.2, 2.8, 0.2);
        g.add(pcb);
        const die = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.1), materials.siliconIC);
        die.position.set(-1.2, 2.8, 0.32);
        g.add(die);
        break;
      }

      // 7. CO2 Sensor (NDIR)
      case 'part_07': {
        const cavity = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.9), materials.goldElectrode);
        cavity.position.set(-0.8, 2.8, 0.2);
        g.add(cavity);
        const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 16), materials.rfShield);
        emitter.position.set(-1.4, 2.8, 0.7);
        g.add(emitter);
        const detector = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 16), materials.stainlessFastener);
        detector.position.set(-0.2, 2.8, 0.7);
        g.add(detector);
        break;
      }

      // 8. Pressure Sensor
      case 'part_06': {
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.3), materials.pcbGreen);
        body.position.set(-0.4, 2.8, 0.2);
        g.add(body);
        const port1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4), materials.brassInsert);
        port1.position.set(-0.6, 2.8, 0.45);
        g.add(port1);
        const port2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4), materials.brassInsert);
        port2.position.set(-0.2, 2.8, 0.45);
        g.add(port2);
        break;
      }

      // 9. RH/T Sensor
      case 'part_08': {
        const sht = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.15), materials.pcbGreen);
        sht.position.set(0.0, 2.8, 0.2);
        g.add(sht);
        break;
      }

      // 10. Aerosol Optical Sensor
      case 'part_09': {
        const nephelometer = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 0.8), materials.darkAnodized);
        nephelometer.position.set(0.4, 2.8, 0.2);
        g.add(nephelometer);
        const laser = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.6, 16), materials.brassInsert);
        laser.rotation.x = Math.PI / 2;
        laser.position.set(0.4, 2.8, 0.6);
        g.add(laser);
        break;
      }

      // 11. AeroCapture Engine (Multi-Nozzle Acceleration Array & Inlet/Outlet Valves)
      case 'part_11': {
        // Main Transparent AeroCapture Chamber Body
        const impactorBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 2.0), materials.clearCartridge);
        impactorBody.position.set(0.8, 0.4, 0);
        g.add(impactorBody);

        // Qualified Air Inlet Port & Inlet Isolation Valve
        const inletPort = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.6, 16), materials.darkAnodized);
        inletPort.position.set(0.2, 1.8, 0);
        g.add(inletPort);

        const inletValveFlap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 0.35), materials.glowAmber);
        inletValveFlap.position.set(0.2, 1.55, 0);
        g.add(inletValveFlap);

        // Multi-Nozzle Acceleration Manifold Rail (Distributes flow to eliminate high backpressure)
        const nozzleRail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.8), materials.aluminumCNC);
        nozzleRail.position.set(0.8, 1.3, 0);
        g.add(nozzleRail);

        // Bank of 6 Parallel Micro-Nozzles (Accelerating stream from 1–5 m/s to 20–30 m/s)
        for (let i = 0; i < 6; i++) {
          const nx = -0.2 + i * 0.4;
          const microNozzle = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 12), materials.laserGold);
          microNozzle.rotation.x = Math.PI;
          microNozzle.position.set(nx, 1.0, 0);
          g.add(microNozzle);

          // High-velocity micro-jet line
          const jetBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), materials.glowCyan);
          jetBeam.position.set(nx, 0.65, 0);
          g.add(jetBeam);
        }

        // Clean Air Outlet Port & Outlet Exhaust Valve
        const outletPort = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 16), materials.darkAnodized);
        outletPort.rotation.z = Math.PI / 2;
        outletPort.position.set(2.4, -0.6, 0);
        g.add(outletPort);

        const outletValveFlap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.32), materials.glowAmber);
        outletValveFlap.position.set(2.15, -0.6, 0);
        g.add(outletValveFlap);

        // Solvent Pump Module (Mounted on left chamber wall)
        const solventPump = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.5), materials.darkAnodized);
        solventPump.position.set(-0.9, 0.9, 0.4);
        g.add(solventPump);

        const solventLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 12), materials.glowTeal);
        solventLabel.position.set(-0.9, 0.9, 0.7);
        g.add(solventLabel);

        // Air Pump Module (Mounted on left chamber wall below solvent pump)
        const airPump = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.5), materials.darkAnodized);
        airPump.position.set(-0.9, -0.1, 0.4);
        g.add(airPump);

        const airLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 12), materials.glowCyan);
        airLabel.position.set(-0.9, -0.1, 0.7);
        g.add(airLabel);
        break;
      }

      // 12. Porous Trapping Membrane (Micro-Fibrous Sponge Depth Matrix)
      case 'part_12': {
        // Porous Sponge-Like Capture Membrane (Absorbs solvent like a sponge without leaking)
        const membraneSponge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.32, 1.2), materials.glowTeal);
        membraneSponge.position.set(0.8, 0.35, 0);
        g.add(membraneSponge);

        // Micro-fibrous substrate support grid
        const supportGrid = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 1.3), materials.titanium);
        supportGrid.position.set(0.8, 0.15, 0);
        g.add(supportGrid);
        break;
      }

      // 13. Solvent & Air Micro-Pumps Module
      case 'part_15': {
        const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.8), materials.aluminaCeramic);
        pumpBody.position.set(-0.9, 0.4, 0.5);
        g.add(pumpBody);

        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.15, 16), materials.brassInsert);
        p1.rotation.x = Math.PI / 2;
        p1.position.set(-0.9, 0.9, 0.95);
        g.add(p1);

        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.15, 16), materials.brassInsert);
        p2.rotation.x = Math.PI / 2;
        p2.position.set(-0.9, -0.1, 0.95);
        g.add(p2);
        break;
      }

      // 14. Micro-Elution & Sensor Tube Delivery Channel
      case 'part_13': {
        // Sensor Delivery Tube (Transports air-pumped solvent plug to NanoMIP-8 array)
        const sensorTube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 16), materials.blueFluidicTubing);
        sensorTube.rotation.z = Math.PI / 2;
        sensorTube.position.set(1.6, -0.2, 0);
        g.add(sensorTube);

        // Sensor Tube Delivery Isolation Valve
        const sensorTubeValve = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), materials.glowAmber);
        sensorTubeValve.position.set(1.0, -0.2, 0);
        g.add(sensorTubeValve);

        // Solvent plug traveling inside tube
        const solventPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 12), materials.glowTeal);
        solventPlug.rotation.z = Math.PI / 2;
        solventPlug.position.set(1.8, -0.2, 0);
        g.add(solventPlug);
        break;
      }

      // 15. Microfluidic Channels
      case 'part_14': {
        const chip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.25), materials.clearPolycarbonate);
        chip.position.set(2.0, 0.4, 0);
        g.add(chip);

        for (let i = 0; i < 4; i++) {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), materials.fluidReagent);
          ch.position.set(2.0, 0.8 - i * 0.3, 0.15);
          g.add(ch);
        }
        break;
      }

      // 16. NanoMIP-8 Sensor
      case 'part_16': {
        const sub = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.85, 0.14), materials.aluminumCNC);
        sub.position.set(2.4, -0.2, 0);
        g.add(sub);

        const zoneColors = [0x00e699, 0xff4757, 0xffaa00, 0xff3838, 0xa855f7, 0x3b82f6, 0x06b6d4, 0xeab308];
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 4; c++) {
            const zx = 1.7 + c * 0.46;
            const zy = 0.2 - r * 0.55;

            const we = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.03), materials.goldElectrode);
            we.position.set(zx, zy, 0.1);
            g.add(we);

            const zMat = new THREE.MeshBasicMaterial({ color: zoneColors[r * 4 + c] });
            const zDot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), zMat);
            zDot.position.set(zx, zy, 0.12);
            g.add(zDot);
          }
        }
        break;
      }

      // 17. Confirmation Archive Collector
      case 'part_17': {
        const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 3.6, 24), materials.clearPolycarbonate);
        vial.position.set(2.6, 0.4, 0);
        g.add(vial);

        const redCap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.6, 24), materials.redTamperSeal);
        redCap.position.set(2.6, 2.1, 0);
        g.add(redCap);
        break;
      }

      // 18. Electrochemical AFE PCB
      case 'part_18': {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.0, 0.16), materials.pcbGreen);
        pcb.position.set(3.0, -0.2, 0);
        g.add(pcb);

        for (let i = 0; i < 4; i++) {
          const ic = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.14), materials.siliconIC);
          ic.position.set(2.0 + (i % 2) * 2.0, 0.8 - Math.floor(i / 2) * 1.8, 0.12);
          g.add(ic);
        }
        break;
      }

      // 19. Main MCU PCB (STM32U5)
      case 'part_19': {
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.0, 0.18), materials.pcbBlack);
        pcb.position.set(3.4, -0.2, 0);
        g.add(pcb);

        const mcu = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 0.18), materials.siliconIC);
        mcu.position.set(3.4, -0.2, 0.15);
        g.add(mcu);
        break;
      }

      // 20. Power Management
      case 'part_24': {
        const pmic = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 0.16), materials.pcbGreen);
        pmic.position.set(3.7, -0.8, 0);
        g.add(pmic);
        break;
      }

      // 21. Secure Element
      case 'part_20': {
        const sec = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.16), materials.siliconIC);
        sec.position.set(4.0, -0.2, 0);
        g.add(sec);
        break;
      }

      // 22. Thermal Management
      case 'part_25': {
        const cu = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.14), materials.copperSpreader);
        cu.position.set(4.3, -0.2, 0);
        g.add(cu);
        break;
      }

      // 23. Wireless Module
      case 'part_21': {
        const rf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 0.35), materials.rfShield);
        rf.position.set(4.6, -0.2, 0);
        g.add(rf);
        break;
      }

      // 24. Battery (Blue Pack)
      case 'part_23': {
        const cell1 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6.5, 24), materials.batteryCellBlue);
        cell1.rotation.z = Math.PI / 2;
        cell1.position.set(5.0, -0.5, 0.8);
        g.add(cell1);

        const cell2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6.5, 24), materials.batteryCellBlue);
        cell2.rotation.z = Math.PI / 2;
        cell2.position.set(5.0, -0.5, -0.8);
        g.add(cell2);
        break;
      }

      // 25. Internal Frame (Aluminum)
      case 'part_26': {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(8.6, 18.0, 3.4), materials.aluminumCNC);
        frame.position.set(5.4, 0, 0);
        g.add(frame);
        break;
      }

      // 26. Rear Housing
      case 'part_28': {
        const rear = new THREE.Mesh(new THREE.BoxGeometry(10.6, 21.6, 3.2), materials.outerPolymer);
        rear.position.set(5.9, 0, -1.2);
        g.add(rear);
        break;
      }

      // 27. Ultrasonic Acoustic Concentrator (Acoustophoresis Cell)
      case 'part_29': {
        const pztHousing = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.0), materials.darkAnodized);
        pztHousing.position.set(0.5, 0.8, 0);
        g.add(pztHousing);

        const piezoPlate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 0.8), materials.glowCyan);
        piezoPlate.position.set(0.5, 1.45, 0);
        g.add(piezoPlate);

        const waveCavity = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.6, 16), materials.clearPolycarbonate);
        waveCavity.rotation.z = Math.PI / 2;
        waveCavity.position.set(0.5, 0.8, 0);
        g.add(waveCavity);
        break;
      }

      // 28. Dual-Modal LSPR-Electrochemical Optical Engine
      case 'part_30': {
        const optBlock = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 0.8), materials.darkAnodized);
        optBlock.position.set(2.3, -0.8, 0);
        g.add(optBlock);

        const vcsel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.4, 16), materials.laserGold);
        vcsel.rotation.z = Math.PI / 2;
        vcsel.position.set(1.4, -0.8, 0);
        g.add(vcsel);

        const lsprBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 8), materials.glowTeal);
        lsprBeam.rotation.z = Math.PI / 2;
        lsprBeam.position.set(2.3, -0.8, 0);
        g.add(lsprBeam);
        break;
      }

      // 29. Active Micro-Peltier Specimen Quencher (TEC Module)
      case 'part_31': {
        const tecBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 0.45), materials.aluminaCeramic);
        tecBase.position.set(2.6, -0.8, 0);
        g.add(tecBase);

        const tecCouples = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 0.25), materials.copperSpreader);
        tecCouples.position.set(2.6, -0.8, 0.3);
        g.add(tecCouples);

        const coldPlate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 0.15), materials.aluminumCNC);
        coldPlate.position.set(2.6, -0.8, 0.5);
        g.add(coldPlate);
        break;
      }

      // 30. Piezoelectric Micro-Diaphragm Metering Pump
      case 'part_32': {
        const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.45, 24), materials.darkAnodized);
        pumpBody.rotation.x = Math.PI / 2;
        pumpBody.position.set(1.7, -0.8, 0);
        g.add(pumpBody);

        const piezoDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 24), materials.brassInsert);
        piezoDisc.rotation.x = Math.PI / 2;
        piezoDisc.position.set(1.7, -0.8, 0.25);
        g.add(piezoDisc);

        const portIn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 12), materials.blueFluidicTubing);
        portIn.position.set(1.3, -0.8, 0);
        g.add(portIn);
        break;
      }

      // 31. Qi Inductive Fast-Charging Coil & Dock Port
      case 'part_33': {
        const ferriteShield = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 0.12), materials.siliconIC);
        ferriteShield.position.set(5.2, 0, -1.0);
        g.add(ferriteShield);

        const litzCoil = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.2, 16, 32), materials.copperSpreader);
        litzCoil.position.set(5.2, 0, -0.9);
        g.add(litzCoil);

        const innerCoil = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.18, 16, 32), materials.copperSpreader);
        innerCoil.position.set(5.2, 0, -0.9);
        g.add(innerCoil);

        const pogoPins = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 8), materials.goldElectrode);
        pogoPins.rotation.x = Math.PI / 2;
        pogoPins.position.set(5.2, -1.6, -0.9);
        g.add(pogoPins);
        break;
      }
    }

    return g;
  }

  // Draw Horizontal Longitudinal Assembly Laser Axis Line
  function buildAlignmentGuideLines() {
    const lineMat = new THREE.LineDashedMaterial({
      color: 0x00d2ff,
      dashSize: 0.6,
      gapSize: 0.3,
      opacity: 0.45,
      transparent: true
    });

    const axisPoints = [
      new THREE.Vector3(-14, 1.2, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(18, -0.5, 0)
    ];
    const geom = new THREE.BufferGeometry().setFromPoints(axisPoints);
    const line = new THREE.Line(geom, lineMat);
    line.computeLineDistances();
    scene.add(line);
    alignmentLines.push(line);
  }

  // --- Real Breath Blow Simulator & AeroSorb Absorption Engine ---
  const blowState = {
    isBlowing: false,
    blowIntensity: 0.0,
    breathDuration: 0.0,
    accumulatedYield: 0.0,
    currentFlow: 0.0,
    currentCO2: 0.0,
    micEnabled: false
  };

  let audioCtx = null;
  let audioAnalyser = null;
  let micDataArray = null;
  let micStream = null;

  function initMicDetection() {
    if (blowState.micEnabled) {
      if (micStream) {
        micStream.getTracks().forEach(t => t.stop());
        micStream = null;
      }
      if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
      }
      blowState.micEnabled = false;
      updateMicUI(false);
      return;
    }

    try {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtxClass();
      audioAnalyser = audioCtx.createAnalyser();
      audioAnalyser.fftSize = 512;
      audioAnalyser.smoothingTimeConstant = 0.4;
      micDataArray = new Uint8Array(audioAnalyser.frequencyBinCount);

      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
        micStream = stream;
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(audioAnalyser);
        blowState.micEnabled = true;
        updateMicUI(true);
      }).catch(err => {
        console.warn('Microphone access unavailable or denied:', err);
        alert('Microphone access was denied or not supported on this device. You can hold the "HOLD TO BLOW BREATH" button or hold Spacebar to test!');
        blowState.micEnabled = false;
        updateMicUI(false);
      });
    } catch(e) {
      console.warn('AudioContext error:', e);
      blowState.micEnabled = false;
      updateMicUI(false);
    }
  }

  function updateMicUI(enabled) {
    const micBtn = document.getElementById('btn-toggle-mic');
    const micIcon = document.getElementById('mic-status-icon');
    const micLabel = document.getElementById('mic-btn-label');
    const micDot = document.getElementById('mic-indicator-dot');

    if (micBtn) micBtn.classList.toggle('active', enabled);
    if (micLabel) micLabel.textContent = enabled ? 'Mic Active' : 'Enable Mic';
    if (micIcon) micIcon.setAttribute('data-lucide', enabled ? 'mic' : 'mic-off');
    if (micDot) micDot.classList.toggle('active-mic', enabled);
    if (window.lucide) lucide.createIcons();
  }

  function checkMicBlowing() {
    if (!blowState.micEnabled || !audioAnalyser || !micDataArray) return 0.0;
    audioAnalyser.getByteFrequencyData(micDataArray);

    // Breath exhalation produces high energy in the lower 80Hz - 450Hz frequencies
    let lowEnergy = 0;
    const bins = Math.min(20, micDataArray.length);
    for (let i = 1; i < bins; i++) {
      lowEnergy += micDataArray[i];
    }
    const avgLow = lowEnergy / bins;

    // Threshold for breath blowing noise vs background room silence
    if (avgLow > 38) {
      return Math.min(1.0, (avgLow - 38) / 80);
    }
    return 0.0;
  }

  // --- Active Breath Particle Simulation ---
  function setupParticleSimulation() {
    const particleCount = 450;
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = -5.5 + (i / particleCount) * 12.0;
      positions[i * 3 + 1] = 1.2 + (Math.random() - 0.5) * 0.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.4;

      colors[i * 3] = 0.0;
      colors[i * 3 + 1] = 0.85 + Math.random() * 0.15;
      colors[i * 3 + 2] = 1.0;
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.32,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });

    particleSystem = new THREE.Points(geom, pMat);
    scene.add(particleSystem);
  }

  function updateParticlesAndBlowing() {
    // 1. Check if user is blowing via microphone or holding manual blow button
    const micIntensity = checkMicBlowing();
    if (micIntensity > 0.05) {
      blowState.isBlowing = true;
      blowState.blowIntensity = micIntensity;
    } else if (!blowState.manualHold) {
      blowState.isBlowing = false;
      blowState.blowIntensity = 0.0;
    }

    const blowDock = document.getElementById('live-blow-dock');
    const btnBlow = document.getElementById('btn-blow-trigger');
    if (blowDock) blowDock.classList.toggle('active-blowing', blowState.isBlowing);
    if (btnBlow) btnBlow.classList.toggle('active-hold', blowState.isBlowing);

    // 2. Dynamics & Meter updates
    if (blowState.isBlowing) {
      blowState.breathDuration += 0.035;
      const targetFlow = 18.5 + blowState.blowIntensity * 5.5 + (Math.random() - 0.5) * 1.5;
      blowState.currentFlow += (targetFlow - blowState.currentFlow) * 0.2;

      // Capnography curve building up to alveolar plateau (>4.5%)
      const targetCO2 = Math.min(5.2, blowState.breathDuration * 1.1);
      blowState.currentCO2 += (targetCO2 - blowState.currentCO2) * 0.15;

      // Aerosol accumulation onto 3D AeroSorb Electret Matrix (99.9% trapping yield)
      blowState.accumulatedYield += (blowState.currentFlow / 20.0) * 0.022;

      // Sync with Handheld Device Screen
      const liveFlowTxt = document.getElementById('live-flow-text');
      const liveFlowFill = document.getElementById('live-flow-fill');
      const liveTimerTxt = document.getElementById('live-timer-text');
      if (liveFlowTxt) liveFlowTxt.textContent = `${blowState.currentFlow.toFixed(1)} L/min`;
      if (liveFlowFill) liveFlowFill.style.width = `${Math.min(100, (blowState.currentFlow / 25) * 100)}%`;
      if (liveTimerTxt) liveTimerTxt.textContent = `00:0${Math.min(6.0, blowState.breathDuration).toFixed(1)} / 00:06.0`;

      // Auto-finish screening if sustained for 5 seconds
      if (blowState.breathDuration >= 5.0) {
        const scrTesting = document.getElementById('scr-testing');
        const scrResult = document.getElementById('scr-result');
        if (scrTesting && scrResult) {
          scrTesting.classList.remove('active');
          scrResult.classList.add('active');
        }
      }
    } else {
      blowState.currentFlow += (0.0 - blowState.currentFlow) * 0.1;
      blowState.currentCO2 += (0.0 - blowState.currentCO2) * 0.08;
    }

    // Update Live Blow Meters DOM
    const mFlowVal = document.getElementById('m-flow-val');
    const mFlowBar = document.getElementById('m-flow-bar');
    const mCo2Val = document.getElementById('m-co2-val');
    const mCo2Bar = document.getElementById('m-co2-bar');
    const mYieldVal = document.getElementById('m-yield-val');
    const mYieldBar = document.getElementById('m-yield-bar');

    if (mFlowVal) mFlowVal.textContent = `${blowState.currentFlow.toFixed(1)} L/min`;
    if (mFlowBar) mFlowBar.style.width = `${Math.min(100, (blowState.currentFlow / 25) * 100)}%`;
    if (mCo2Val) mCo2Val.textContent = `${blowState.currentCO2.toFixed(1)} %`;
    if (mCo2Bar) mCo2Bar.style.width = `${Math.min(100, (blowState.currentCO2 / 6.0) * 100)}%`;
    if (mYieldVal) mYieldVal.textContent = `${blowState.accumulatedYield.toFixed(1)} ng (99.9%)`;
    if (mYieldBar) mYieldBar.style.width = `${Math.min(100, (blowState.accumulatedYield / 4.0) * 100)}%`;

    // 3. Three.js Particle System Animation
    if (!particleSystem || !state.particleSimActive) {
      if (particleSystem) particleSystem.visible = false;
      return;
    }
    particleSystem.visible = true;

    // Velocity increases from 0.08 (idle) up to 0.40 when user blows
    const speed = 0.08 + (blowState.currentFlow / 25.0) * 0.35;
    const positions = particleSystem.geometry.attributes.position.array;
    const colors = particleSystem.geometry.attributes.color.array;

    for (let i = 0; i < positions.length / 3; i++) {
      positions[i * 3] += speed;

      // Particle focus towards AeroSorb Matrix (x = 1.1)
      if (positions[i * 3] > 0.4 && positions[i * 3] < 1.4) {
        positions[i * 3 + 1] += (0.4 - positions[i * 3 + 1]) * 0.15; // funnel into matrix
        positions[i * 3 + 2] += (0.0 - positions[i * 3 + 2]) * 0.15;
        colors[i * 3] = 0.0;
        colors[i * 3 + 1] = 0.95; // bright emerald green absorption
        colors[i * 3 + 2] = 0.6;
      } else {
        colors[i * 3] = 0.0;
        colors[i * 3 + 1] = 0.8;
        colors[i * 3 + 2] = 1.0;
      }

      // Reset particles at intake
      if (positions[i * 3] > 6.0) {
        positions[i * 3] = -5.5 + Math.random() * 0.4;
        positions[i * 3 + 1] = 1.2 + (Math.random() - 0.5) * 0.3;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
      }
    }

    particleSystem.geometry.attributes.position.needsUpdate = true;
    particleSystem.geometry.attributes.color.needsUpdate = true;
  }

  // --- Exploded Assembly Translation Logic ---
  function updateExplodedPositions(ratio) {
    state.explodedRatio = ratio;
    const factor = ratio * 4.2;

    partsMap.forEach((group, id) => {
      const part = window.BOM_DATA.find(p => p.id === id);
      if (part && part.explosionAxis) {
        group.position.x = part.explosionAxis.x * factor;
        group.position.y = part.explosionAxis.y * factor;
        group.position.z = part.explosionAxis.z * factor;
      }
    });

    alignmentLines.forEach(l => {
      l.material.opacity = 0.2 + ratio * 0.55;
    });
  }

  // --- Section Tab View Presets matching poster ---
  function applyViewPreset(viewId) {
    if (state.autoOrbitExpand) {
      toggleOrbitAndExpand(false);
    }
    state.activeView = viewId;

    sectionNavButtons.forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.view) === viewId);
    });

    materials.outerPolymer.transparent = false;
    materials.outerPolymer.opacity = 1.0;
    materials.aluminumCNC.transparent = false;
    materials.aluminumCNC.opacity = 1.0;

    switch (viewId) {
      case 1: // 1. EXPLODED VIEW (COMPLETE DEVICE)
        animateCamera({ x: 0, y: 10, z: 36 }, { x: 0, y: 0, z: 0 });
        setExplodedSlider(75);
        selectComponent('part_16');
        break;

      case 3: // 2. INTERNAL CUTAWAY VIEW (ASSEMBLED)
        animateCamera({ x: -2, y: 4, z: 26 }, { x: 0, y: 0, z: 0 });
        setExplodedSlider(0);
        materials.outerPolymer.transparent = true;
        materials.outerPolymer.opacity = 0.16;
        materials.aluminumCNC.transparent = true;
        materials.aluminumCNC.opacity = 0.32;
        selectComponent('part_10');
        break;

      case 4: // 3. ANALYTICAL CARTRIDGE (EXPLODED)
        animateCamera({ x: 3, y: 2, z: 16 }, { x: 1.8, y: 0.4, z: 0 });
        setExplodedSlider(40);
        selectComponent('part_11');
        break;

      case 6: // 4. AEROCAPTURE (CROSS-SECTION)
        animateCamera({ x: 1.0, y: 2.0, z: 10 }, { x: 0.8, y: 0.4, z: 0 });
        setExplodedSlider(20);
        selectComponent('part_11');
        break;

      case 7: // 5. MICRO-ELUTION (CROSS-SECTION)
        animateCamera({ x: 1.8, y: 1.5, z: 9 }, { x: 1.7, y: 0.4, z: 0 });
        setExplodedSlider(20);
        selectComponent('part_13');
        break;

      case 5: // 6 & 7. NanoMIP-8 SENSOR ARCHITECTURE
        animateCamera({ x: 2.4, y: 1.2, z: 8 }, { x: 2.3, y: 0.4, z: 0 });
        setExplodedSlider(15);
        selectComponent('part_16');
        break;
    }
  }

  function setExplodedSlider(val) {
    explodedSlider.value = val;
    explodedVal.textContent = `${Math.round(val)}%`;
    updateExplodedPositions(val / 100);
  }

  // --- Guided Tour 10-Step Architecture Definition ---
  const GUIDED_TOUR_STEPS = [
    {
      partId: 'part_01',
      num: '1',
      title: 'Mouthpiece & One-Way Anti-Backflow Valve',
      subsystem: 'Sample Intake',
      why: 'Guarantees sterile one-way exhalation intake and completely prevents breath backflow contamination into donor mouth.',
      how: 'Elastomeric flapper/slit opens under forward exhalation pressure and snaps closed (<10ms) when breath ceases.',
      camPos: { x: -3.8, y: 3.5, z: 12 },
      targetLook: { x: -3.8, y: 1.2, z: 0 },
      dwell: 5000
    },
    {
      partId: 'part_03',
      num: '2',
      title: '90° Gravitational Separator with PTFE/PVDF Membrane & SAP Trap',
      subsystem: 'Sample Conditioning & Saliva Extraction',
      why: 'Blocks 100% of liquid saliva using a 1.0–5.0 µm hydrophobic PTFE/PVDF membrane & 90° turn while instantly solidifying trapped saliva in SAP.',
      how: 'Blown breath passes a one-way valve; 1.0–5.0 µm hydrophobic PTFE (Teflon)/PVDF membrane permits sub-micron drug aerosols upward while repelling saliva into an anti-reflux nozzle and SAP solidifying matrix.',
      camPos: { x: -2.0, y: 3.2, z: 11 },
      targetLook: { x: -2.6, y: 1.2, z: 0 },
      dwell: 5400
    },
    {
      partId: 'part_05',
      num: '3',
      title: 'Breath Authentication Logic Gate (Pressure, Vol, 4–5% CO2, Temp & Thermal Heating)',
      subsystem: 'Breath Verification QC & Anti-Condensation',
      why: 'Verifies human exhalation criteria (4–5% CO2, pressure/volume) and heats device to breath temperature to prevent moisture condensation from clogging filters.',
      how: 'MEMS anemometer checks flow volume (re-blow if insufficient), NDIR confirms 4–5% CO2, and closed-loop PTC heater matches device temperature to breath temperature to eliminate water condensation.',
      camPos: { x: -0.6, y: 3.8, z: 10 },
      targetLook: { x: -1.2, y: 2.8, z: 0.2 },
      dwell: 5400
    },
    {
      partId: 'part_11',
      num: '4',
      title: 'AeroCapture Engine (Inlet/Outlet Valves & Multi-Nozzle Acceleration Array)',
      subsystem: 'AeroCapture Aerodynamic Impaction',
      why: 'Accelerates air stream from 1–5 m/s to 20–30 m/s across multiple parallel micro-nozzles to eliminate high backpressure so donor blowing remains effortless.',
      how: 'Qualified air enters Inlet Valve; parallel nozzle array accelerates jet to 20–30 m/s so high-velocity drug aerosols cannot follow curved air streamlines and impact the porous membrane below.',
      camPos: { x: 0.8, y: 2.6, z: 10 },
      targetLook: { x: 0.8, y: 0.4, z: 0 },
      dwell: 5400
    },
    {
      partId: 'part_12',
      num: '5',
      title: 'Porous Trapping Membrane (Micro-Fibrous Sponge Depth Matrix)',
      subsystem: 'Sample Collection & Sponge Absorption',
      why: 'Captures accelerated drug aerosols via inertial impaction/diffusion (>99.9% yield) and absorbs elution solvent like a sponge without leaking.',
      how: 'High-speed aerosol particles collide into micro-fibrous depth structure during blow; absorbs solvent released by solvent pump like a sponge during post-blow elution.',
      camPos: { x: 1.5, y: 2.4, z: 9 },
      targetLook: { x: 1.1, y: 0.4, z: 0 },
      dwell: 5200
    },
    {
      partId: 'part_15',
      num: '6',
      title: 'Micro-Elution (Solvent Pump, Sponge Diffusion, Air Pump & Sensor Tube)',
      subsystem: 'Micro-Fluidics & Pneumatic Drive',
      why: 'Extracts trapped drug molecules into a concentrated liquid plug and pneumatically drives it down the Sensor Tube without manual handling.',
      how: 'Inlet/Outlet valves close; Solvent Pump dispenses 40 µL buffer onto membrane sponge; Air Pump pumps air behind solvent plug pushing it down Sensor Tube to sensor array.',
      camPos: { x: 2.0, y: 2.0, z: 8 },
      targetLook: { x: 1.6, y: 0.0, z: 0 },
      dwell: 5400
    },
    {
      partId: 'part_16',
      num: '7',
      title: 'NanoMIP-8 Multi-Target Electrochemical Sensor Array',
      subsystem: 'Biosensing & Quantification',
      why: 'Selectively recognizes 8 drug classes (THC, Cocaine, Opioids, Meth, Amphetamines, Benzodiazepines) from the air-pumped solvent plug.',
      how: 'Synthetic molecularly imprinted polymers selectively bind target molecules, modulating redox electron transfer kinetics on graphene-FET electrodes.',
      camPos: { x: 2.8, y: 1.8, z: 8 },
      targetLook: { x: 2.3, y: 0.4, z: 0 },
      dwell: 5400
    },
    {
      partId: 'part_30',
      num: '8',
      title: 'Dual-Modal LSPR Surface Plasmon Engine',
      subsystem: 'Optical Verification',
      why: 'Cross-verifies electrochemical readings with optical localized surface plasmon resonance to eliminate false positives.',
      how: '650 nm and 850 nm dual-wavelength LEDs measure refractive index nanometer shifts upon drug binding.',
      camPos: { x: 3.2, y: 1.8, z: 8 },
      targetLook: { x: 2.6, y: 0.2, z: 0 },
      dwell: 5000
    },
    {
      partId: 'part_31',
      num: '9',
      title: 'Micro-Peltier 4°C Quencher Cold Trap',
      subsystem: 'Sample Preservation',
      why: 'Prevents thermal degradation of labile drug metabolites during roadside temperature extremes.',
      how: 'Rapid solid-state thermoelectric cooling chills the microfluidic channel to 4°C in <8 seconds.',
      camPos: { x: 3.6, y: 1.5, z: 8 },
      targetLook: { x: 2.9, y: 0.0, z: 0 },
      dwell: 4800
    },
    {
      partId: 'part_19',
      num: '10',
      title: 'Edge ML MCU Board & ATECC608B Crypto Element',
      subsystem: 'Diagnostics & Security',
      why: 'Executes real-time AI drug classification and cryptographically signs tamper-proof forensic court records.',
      how: '480 MHz Cortex-M7 runs quantized neural network classifier while ATECC608B hardware signs ECDSA P-256 digital certificate.',
      camPos: { x: 4.4, y: 1.2, z: 9 },
      targetLook: { x: 3.5, y: -0.2, z: 0 },
      dwell: 5200
    }
  ];

  // --- 3D 360 Intro Orbit + Sequential Guided Tour Engine ---
  function toggleOrbitAndExpand(forcedVal) {
    if (state.tourActive) {
      exitTour();
      return;
    }
    startGuidedTour();
  }

  function startGuidedTour() {
    state.tourActive = true;
    state.tourPhase = 'orbit';
    state.tourStepIndex = 0;
    state.tourPaused = false;
    state.tourOrbitTraversed = 0.0;
    state.orbitAngle = Math.atan2(camera.position.x, camera.position.z);
    state.tourStepStartTime = performance.now();

    if (btnAutoRotateExplode) btnAutoRotateExplode.classList.add('active');
    if (btnOrbitExpandPreset) btnOrbitExpandPreset.classList.add('active');
    if (menuToggleRotateExpand) menuToggleRotateExpand.classList.add('active');
    if (orbitBtnLabel) orbitBtnLabel.textContent = 'Tour Active (Stop)';

    if (tourBanner) tourBanner.classList.add('active');
    if (tourPhaseLabel) tourPhaseLabel.textContent = 'PHASE 1: 360° OVERVIEW ORBIT';
    if (tourStepTitle) tourStepTitle.textContent = 'Opening & Revolving Full 33-Part Architecture';
    if (tourProgressFill) tourProgressFill.style.width = '0%';
  }

  function executeTourStep(index) {
    if (index < 0 || index >= GUIDED_TOUR_STEPS.length) {
      finishTour();
      return;
    }

    state.tourPhase = 'steps';
    state.tourStepIndex = index;
    state.tourStepStartTime = performance.now();
    const step = GUIDED_TOUR_STEPS[index];

    if (tourPhaseLabel) tourPhaseLabel.textContent = `STEP ${index + 1} OF 10: ${step.subsystem.toUpperCase()}`;
    if (tourStepTitle) tourStepTitle.textContent = `${step.num}. ${step.title}`;
    if (tourProgressFill) tourProgressFill.style.width = '0%';

    selectComponent(step.partId);

    animateCamera(step.camPos, step.targetLook, 750);
  }

  function nextTourStep() {
    if (state.tourPhase === 'orbit') {
      state.tourOrbitTraversed = Math.PI * 2;
      executeTourStep(0);
      return;
    }
    executeTourStep(state.tourStepIndex + 1);
  }

  function prevTourStep() {
    if (state.tourPhase === 'steps') {
      if (state.tourStepIndex > 0) {
        executeTourStep(state.tourStepIndex - 1);
      } else {
        startGuidedTour();
      }
    }
  }

  function togglePauseTour() {
    state.tourPaused = !state.tourPaused;
    if (tourPauseIcon) {
      tourPauseIcon.setAttribute('data-lucide', state.tourPaused ? 'play' : 'pause');
      if (window.lucide) lucide.createIcons();
    }
  }

  function finishTour() {
    state.tourPhase = 'done';
    if (tourPhaseLabel) tourPhaseLabel.textContent = '✅ GUIDED TOUR COMPLETE';
    if (tourStepTitle) tourStepTitle.textContent = 'All 10 Subsystems Inspected • Explore Freely';
    if (tourProgressFill) tourProgressFill.style.width = '100%';

    setTimeout(() => {
      if (state.tourPhase === 'done') {
        exitTour();
      }
    }, 3500);
  }

  function exitTour() {
    state.tourActive = false;
    state.tourPhase = 'none';
    state.autoOrbitExpand = false;

    if (btnAutoRotateExplode) btnAutoRotateExplode.classList.remove('active');
    if (btnOrbitExpandPreset) btnOrbitExpandPreset.classList.remove('active');
    if (menuToggleRotateExpand) menuToggleRotateExpand.classList.remove('active');
    if (orbitBtnLabel) orbitBtnLabel.textContent = '3D Orbit & Open Up';

    if (tourBanner) tourBanner.classList.remove('active');
  }

  function updateTourInRenderLoop(now) {
    if (!state.tourActive || state.tourPaused) return;

    if (state.tourPhase === 'orbit') {
      const speed = 0.014;
      state.orbitAngle += speed;
      state.tourOrbitTraversed += speed;

      const orbitRadius = 36.0;
      camera.position.x = Math.sin(state.orbitAngle) * orbitRadius;
      camera.position.z = Math.cos(state.orbitAngle) * orbitRadius;
      camera.position.y = 8.5 + Math.sin(state.orbitAngle * 0.5) * 4.0;
      controls.target.set(0, 0, 0);
      camera.lookAt(0, 0, 0);

      // Smoothly expand from 0% -> 80% during the 360 degree spin
      const progress360 = Math.min(1.0, state.tourOrbitTraversed / (Math.PI * 2));
      const targetPercent = 10 + progress360 * 75; // 10% to 85%
      setExplodedSlider(targetPercent);

      if (tourProgressFill) {
        tourProgressFill.style.width = `${progress360 * 100}%`;
      }

      // Once full 360 rotation is complete, start step 1
      if (state.tourOrbitTraversed >= Math.PI * 2) {
        executeTourStep(0);
      }
    } else if (state.tourPhase === 'steps') {
      const step = GUIDED_TOUR_STEPS[state.tourStepIndex];
      if (!step) return;

      const elapsed = now - state.tourStepStartTime;
      const progress = Math.min(1.0, elapsed / step.dwell);

      if (tourProgressFill) {
        tourProgressFill.style.width = `${progress * 100}%`;
      }

      if (elapsed >= step.dwell) {
        executeTourStep(state.tourStepIndex + 1);
      }
    }
  }

  // Smooth Camera Animation
  function animateCamera(targetPos, targetLookAt, duration = 750) {
    const startPos = { ...camera.position };
    const startTarget = { ...controls.target };
    const startTime = performance.now();

    function updateCam(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = easeOutCubic(progress);

      camera.position.x = startPos.x + (targetPos.x - startPos.x) * ease;
      camera.position.y = startPos.y + (targetPos.y - startPos.y) * ease;
      camera.position.z = startPos.z + (targetPos.z - startPos.z) * ease;

      controls.target.x = startTarget.x + (targetLookAt.x - startTarget.x) * ease;
      controls.target.y = startTarget.y + (targetLookAt.y - startTarget.y) * ease;
      controls.target.z = startTarget.z + (targetLookAt.z - startTarget.z) * ease;
      controls.update();

      if (progress < 1) {
        requestAnimationFrame(updateCam);
      }
    }
    requestAnimationFrame(updateCam);
  }

  function easeOutCubic(t) {
    return --t * t * t + 1;
  }

  // --- Select & Inspect Component with Live Process, Output & Innovation Update ---
  function selectComponent(partId) {
    state.selectedPartId = partId;
    const part = window.BOM_DATA.find(p => p.id === partId);
    if (!part) return;

    // Right Panel Specs & Telemetry
    const tagEl = document.getElementById('comp-subsystem-tag');
    const nameEl = document.getElementById('comp-name');
    const refEl = document.getElementById('comp-ref');
    const matEl = document.getElementById('comp-material');
    const dimEl = document.getElementById('comp-dims');
    const tolEl = document.getElementById('comp-tolerance');
    const priEl = document.getElementById('comp-principle');
    const diagInno = document.getElementById('diag-inno-text');

    if (tagEl) tagEl.textContent = `Subsystem: ${part.subsystem}`;
    if (nameEl) nameEl.textContent = part.name;
    if (refEl) refEl.textContent = `PART ID: ${part.id.toUpperCase()} • REV C • ISO 13485`;
    if (matEl) matEl.textContent = part.material;
    if (dimEl) dimEl.textContent = part.dims;
    if (tolEl) tolEl.textContent = part.tolerance;
    if (priEl) priEl.textContent = part.principle;
    if (diagInno && part.innovation) diagInno.textContent = part.innovation;

    // Side-Docked Inspection Card (Unobtrusive & Keeps 3D Center Completely Visible)
    const dockCard = document.getElementById('part-inspection-dock');
    const dockPartNum = document.getElementById('dock-part-num');
    const dockPartName = document.getElementById('dock-part-name');
    const dockSubsystemTag = document.getElementById('dock-subsystem-tag');
    const dockWhyText = document.getElementById('dock-why-text');
    const dockHowText = document.getElementById('dock-how-text');
    const dockInnoText = document.getElementById('dock-inno-text');
    const dockInnoRow = document.getElementById('dock-inno-row');

    if (dockCard) {
      const hotspotItem = KEY_HOTSPOTS.find(h => h.id === partId);
      const partIndex = hotspotItem ? hotspotItem.num : (part.id.replace('part_', '') || '•');

      if (dockPartNum) dockPartNum.textContent = partIndex;
      if (dockPartName) dockPartName.textContent = part.name;
      if (dockSubsystemTag) dockSubsystemTag.textContent = part.subsystem;

      if (dockWhyText) {
        dockWhyText.textContent = part.desc || part.principle;
      }
      if (dockHowText) {
        dockHowText.textContent = (part.processData && part.processData.details) ? part.processData.details : part.principle;
      }
      if (dockInnoText && dockInnoRow) {
        if (part.innovation) {
          dockInnoRow.style.display = 'flex';
          dockInnoText.textContent = part.innovation;
        } else {
          dockInnoRow.style.display = 'none';
        }
      }

      dockCard.classList.add('active');
    }

    // Right Diagnostics Process I/O Box
    const diagIn = document.getElementById('diag-in-text');
    const diagProc = document.getElementById('diag-proc-text');
    const diagOut = document.getElementById('diag-out-text');

    if (diagIn && part.inputData) {
      diagIn.textContent = `${part.inputData.type}: ${part.inputData.params}`;
      diagProc.textContent = part.processData.details;
      diagOut.textContent = `${part.outputData.type} (${part.outputData.form})`;
    }

    // Highlight Active 3D Hotspot Pin
    document.querySelectorAll('.hotspot-pin').forEach(pin => {
      pin.classList.toggle('active', pin.dataset.partId === partId);
    });

    // 3D Visual Pointer: Bounding Highlight Box around exact physical CAD mesh
    const group = partsMap.get(partId);
    if (group && scene) {
      if (!selectionBox) {
        selectionBox = new THREE.BoxHelper(group, 0x00d2ff);
        selectionBox.material.depthTest = false;
        selectionBox.material.transparent = true;
        selectionBox.material.opacity = 0.9;
        scene.add(selectionBox);
      } else {
        selectionBox.setFromObject(group);
        selectionBox.visible = true;
      }

      // Smoothly point and glide camera to focus on this part
      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);
      animateCamera(
        { x: worldPos.x + 2.5, y: worldPos.y + 4.5, z: worldPos.z + 14 },
        { x: worldPos.x, y: worldPos.y, z: worldPos.z },
        650
      );
    }
  }

  // --- Handheld Device UI Simulator Logic ---
  function setupDeviceUISimulator() {
    const btnStart = document.getElementById('btn-scr-start');
    const btnReset = document.getElementById('btn-scr-reset');
    const hwStart = document.getElementById('hw-btn-start');
    const hwCancel = document.getElementById('hw-btn-cancel');
    const scrReady = document.getElementById('scr-ready');
    const scrTesting = document.getElementById('scr-testing');
    const scrResult = document.getElementById('scr-result');
    const liveTimer = document.getElementById('live-timer-text');
    const flowFill = document.getElementById('live-flow-fill');
    const flowText = document.getElementById('live-flow-text');

    function startTest() {
      scrReady.classList.remove('active');
      scrResult.classList.remove('active');
      scrTesting.classList.add('active');

      let elapsed = 0;
      const interval = setInterval(() => {
        elapsed += 0.2;
        const rem = Math.min(elapsed, 6.0);
        liveTimer.textContent = `00:0${rem.toFixed(1)} / 00:06.0`;

        const flow = 18.2 + Math.sin(elapsed * 2) * 2.2;
        flowText.textContent = `${flow.toFixed(1)} L/min`;
        flowFill.style.width = `${(flow / 25) * 100}%`;

        if (elapsed >= 6.0) {
          clearInterval(interval);
          scrTesting.classList.remove('active');
          scrResult.classList.add('active');
        }
      }, 200);
    }

    function resetTest() {
      scrTesting.classList.remove('active');
      scrResult.classList.remove('active');
      scrReady.classList.add('active');
    }

    if (btnStart) btnStart.addEventListener('click', startTest);
    if (hwStart) hwStart.addEventListener('click', startTest);
    if (btnReset) btnReset.addEventListener('click', resetTest);
    if (hwCancel) hwCancel.addEventListener('click', resetTest);

    document.querySelectorAll('.p-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.p-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const res = btn.dataset.res;
        const resTitle = document.getElementById('res-badge-title');
        const hwLed = document.getElementById('hw-status-led');

        if (res === 'positive') {
          resTitle.textContent = 'PRESUMPTIVE POSITIVE';
          resTitle.style.background = '#ef4444';
          hwLed.style.background = '#ef4444';
          hwLed.style.boxShadow = '0 0 10px #ef4444';
        } else if (res === 'negative') {
          resTitle.textContent = 'SCREEN NEGATIVE';
          resTitle.style.background = '#10b981';
          hwLed.style.background = '#10b981';
          hwLed.style.boxShadow = '0 0 10px #10b981';
        } else if (res === 'inconclusive') {
          resTitle.textContent = 'INCONCLUSIVE';
          resTitle.style.background = '#f59e0b';
          hwLed.style.background = '#f59e0b';
          hwLed.style.boxShadow = '0 0 10px #f59e0b';
        } else {
          resTitle.textContent = 'INVALID SAMPLE';
          resTitle.style.background = '#64748b';
          hwLed.style.background = '#64748b';
          hwLed.style.boxShadow = '0 0 10px #64748b';
        }
      });
    });
  }

  // --- Event Listeners Setup ---
  function setupEventListeners() {
    // Side Inspection Dock Close Button
    const btnCloseInspection = document.getElementById('btn-close-inspection');
    const partInspectionDock = document.getElementById('part-inspection-dock');

    if (btnCloseInspection && partInspectionDock) {
      btnCloseInspection.addEventListener('click', (e) => {
        e.stopPropagation();
        partInspectionDock.classList.remove('active');
        if (selectionBox) selectionBox.visible = false;
        document.querySelectorAll('.hotspot-pin').forEach(pin => pin.classList.remove('active'));
      });
    }

    explodedSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      explodedVal.textContent = `${Math.round(val)}%`;
      updateExplodedPositions(val / 100);
    });

    document.getElementById('btn-collapse').addEventListener('click', () => {
      if (state.autoOrbitExpand) toggleOrbitAndExpand(false);
      setExplodedSlider(0);
    });
    document.getElementById('btn-explode-50').addEventListener('click', () => {
      if (state.autoOrbitExpand) toggleOrbitAndExpand(false);
      setExplodedSlider(50);
    });
    document.getElementById('btn-explode-100').addEventListener('click', () => {
      if (state.autoOrbitExpand) toggleOrbitAndExpand(false);
      setExplodedSlider(100);
    });

    if (btnAutoRotateExplode) {
      btnAutoRotateExplode.addEventListener('click', () => toggleOrbitAndExpand());
    }
    if (btnOrbitExpandPreset) {
      btnOrbitExpandPreset.addEventListener('click', () => toggleOrbitAndExpand());
    }
    if (menuToggleRotateExpand) {
      menuToggleRotateExpand.addEventListener('click', () => {
        toggleOrbitAndExpand();
        closeAllPopovers();
      });
    }

    // Tour Controller Buttons
    if (btnTourPrev) btnTourPrev.addEventListener('click', prevTourStep);
    if (btnTourPause) btnTourPause.addEventListener('click', togglePauseTour);
    if (btnTourNext) btnTourNext.addEventListener('click', nextTourStep);
    if (btnTourExit) btnTourExit.addEventListener('click', exitTour);

    sectionNavButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        applyViewPreset(parseInt(btn.dataset.view));
      });
    });

    topHighlights.forEach(hl => {
      hl.addEventListener('click', () => {
        const v = parseInt(hl.dataset.view);
        if (v) applyViewPreset(v);
      });
    });

    btnFlowParticles.addEventListener('click', () => {
      state.particleSimActive = !state.particleSimActive;
      btnFlowParticles.classList.toggle('active', state.particleSimActive);
    });

    btnCadWireframe.addEventListener('click', () => {
      state.wireframeMode = !state.wireframeMode;
      btnCadWireframe.classList.toggle('active', state.wireframeMode);
      scene.traverse(child => {
        if (child.isMesh && child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.wireframe = state.wireframeMode);
          } else {
            child.material.wireframe = state.wireframeMode;
          }
        }
      });
    });

    btnResetCam.addEventListener('click', () => {
      applyViewPreset(1);
    });

    // 10-Step Workflow Interactive Controller
    workflowSteps.forEach(step => {
      step.addEventListener('click', () => {
        workflowSteps.forEach(s => s.classList.remove('active'));
        step.classList.add('active');
        const num = parseInt(step.dataset.step);

        switch (num) {
          case 1:
            selectComponent('part_01');
            animateCamera({ x: -4, y: 3, z: 12 }, { x: -3.8, y: 1.2, z: 0 });
            break;
          case 2:
            selectComponent('part_07');
            animateCamera({ x: -1, y: 4, z: 10 }, { x: -0.8, y: 2.8, z: 0.2 });
            break;
          case 3:
            selectComponent('part_05');
            animateCamera({ x: -1.5, y: 4, z: 10 }, { x: -1.2, y: 2.8, z: 0.2 });
            break;
          case 4:
            selectComponent('part_11');
            animateCamera({ x: 1.0, y: 2.0, z: 10 }, { x: 0.8, y: 0.4, z: 0 });
            break;
          case 5:
            selectComponent('part_13');
            animateCamera({ x: 1.8, y: 1.5, z: 9 }, { x: 1.7, y: 0.4, z: 0 });
            break;
          case 6:
            selectComponent('part_16');
            animateCamera({ x: 2.4, y: 1.2, z: 8 }, { x: 2.3, y: 0.4, z: 0 });
            break;
          case 7:
            selectComponent('part_19');
            animateCamera({ x: 3.5, y: 1.0, z: 10 }, { x: 3.4, y: -0.2, z: 0 });
            break;
          case 8:
            selectComponent('part_27');
            animateCamera({ x: 0, y: 2, z: 14 }, { x: 0, y: 0, z: 2.2 });
            break;
          case 9:
            selectComponent('part_20');
            animateCamera({ x: 4.0, y: 0.5, z: 8 }, { x: 4.0, y: -0.2, z: 0 });
            break;
          case 10:
            selectComponent('part_17');
            animateCamera({ x: 3.0, y: 1.5, z: 9 }, { x: 2.6, y: 0.4, z: 0 });
            break;
        }
      });
    });

    document.querySelectorAll('.z-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.z-item').forEach(z => z.classList.remove('active'));
        item.classList.add('active');
        selectComponent('part_16');
      });
    });

    // Left & Right Slide-Out Drawers Controllers
    const leftDrawer = document.getElementById('left-drawer');
    const rightDrawer = document.getElementById('right-drawer');
    const btnCloseLeft = document.getElementById('btn-close-left');
    const btnCloseRight = document.getElementById('btn-close-right');
    const btnEdgeLeft = document.getElementById('btn-edge-left');
    const btnEdgeRight = document.getElementById('btn-edge-right');

    if (btnEdgeLeft && leftDrawer) {
      btnEdgeLeft.addEventListener('click', () => {
        leftDrawer.classList.toggle('closed');
      });
    }

    if (btnEdgeRight && rightDrawer) {
      btnEdgeRight.addEventListener('click', () => {
        rightDrawer.classList.toggle('closed');
      });
    }

    if (btnCloseLeft && leftDrawer) {
      btnCloseLeft.addEventListener('click', () => {
        leftDrawer.classList.add('closed');
      });
    }

    if (btnCloseRight && rightDrawer) {
      btnCloseRight.addEventListener('click', () => {
        rightDrawer.classList.add('closed');
      });
    }

    // --- Dropdown Popovers Management ---
    const btnLeftMenu = document.getElementById('btn-left-menu');
    const leftPopover = document.getElementById('left-popover');
    const btnViewMenu = document.getElementById('btn-view-menu');
    const viewPopover = document.getElementById('view-popover');
    const btnRightMenu = document.getElementById('btn-right-menu');
    const rightPopover = document.getElementById('right-popover');
    const activeViewLabel = document.getElementById('active-view-label');

    function closeAllPopovers() {
      if (leftPopover) leftPopover.classList.remove('active');
      if (btnLeftMenu) btnLeftMenu.classList.remove('active');
      if (viewPopover) viewPopover.classList.remove('active');
      if (btnViewMenu) btnViewMenu.classList.remove('active');
      if (rightPopover) rightPopover.classList.remove('active');
      if (btnRightMenu) btnRightMenu.classList.remove('active');
    }

    if (btnLeftMenu && leftPopover) {
      btnLeftMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = leftPopover.classList.contains('active');
        closeAllPopovers();
        if (!isOpen) {
          leftPopover.classList.add('active');
          btnLeftMenu.classList.add('active');
        }
      });
    }

    if (btnViewMenu && viewPopover) {
      btnViewMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = viewPopover.classList.contains('active');
        closeAllPopovers();
        if (!isOpen) {
          viewPopover.classList.add('active');
          btnViewMenu.classList.add('active');
        }
      });
    }

    if (btnRightMenu && rightPopover) {
      btnRightMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = rightPopover.classList.contains('active');
        closeAllPopovers();
        if (!isOpen) {
          rightPopover.classList.add('active');
          btnRightMenu.classList.add('active');
        }
      });
    }

    // Close popovers on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown-wrap')) {
        closeAllPopovers();
      }
    });

    // Left Dropdown Items
    const menuOpenOled = document.getElementById('menu-open-oled');
    if (menuOpenOled && leftDrawer) {
      menuOpenOled.addEventListener('click', () => {
        leftDrawer.classList.remove('closed');
        closeAllPopovers();
      });
    }

    document.querySelectorAll('[data-action^="res-"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action.replace('res-', '');
        const pickerBtn = document.querySelector(`.p-btn[data-res="${action}"]`);
        if (pickerBtn) pickerBtn.click();
        if (leftDrawer) leftDrawer.classList.remove('closed');
        closeAllPopovers();
      });
    });

    const menuHwStart = document.getElementById('menu-hw-start');
    if (menuHwStart) {
      menuHwStart.addEventListener('click', () => {
        const hwStart = document.getElementById('hw-btn-start');
        if (hwStart) hwStart.click();
        if (leftDrawer) leftDrawer.classList.remove('closed');
        closeAllPopovers();
      });
    }

    const menuHwCancel = document.getElementById('menu-hw-cancel');
    if (menuHwCancel) {
      menuHwCancel.addEventListener('click', () => {
        const hwCancel = document.getElementById('hw-btn-cancel');
        if (hwCancel) hwCancel.click();
        if (leftDrawer) leftDrawer.classList.remove('closed');
        closeAllPopovers();
      });
    }

    // View Dropdown Items
    document.querySelectorAll('.view-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const viewNum = parseInt(opt.dataset.view);
        document.querySelectorAll('.view-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        if (activeViewLabel) {
          activeViewLabel.textContent = opt.querySelector('span').textContent;
        }
        applyViewPreset(viewNum);
        closeAllPopovers();
      });
    });

    // Right Dropdown Items
    const menuOpenDiag = document.getElementById('menu-open-diag');
    if (menuOpenDiag && rightDrawer) {
      menuOpenDiag.addEventListener('click', () => {
        rightDrawer.classList.remove('closed');
        closeAllPopovers();
      });
    }

    const menuOpenMatrixItem = document.getElementById('menu-open-matrix-item');
    if (menuOpenMatrixItem && matrixModal) {
      menuOpenMatrixItem.addEventListener('click', () => {
        matrixModal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
        closeAllPopovers();
      });
    }

    const menuToggleParticles = document.getElementById('menu-toggle-particles');
    if (menuToggleParticles) {
      menuToggleParticles.addEventListener('click', () => {
        state.particleSimActive = !state.particleSimActive;
        btnFlowParticles.classList.toggle('active', state.particleSimActive);
        closeAllPopovers();
      });
    }

    const menuToggleWireframe = document.getElementById('menu-toggle-wireframe');
    if (menuToggleWireframe) {
      menuToggleWireframe.addEventListener('click', () => {
        btnCadWireframe.click();
        closeAllPopovers();
      });
    }

    const menuResetCamera = document.getElementById('menu-reset-camera');
    if (menuResetCamera) {
      menuResetCamera.addEventListener('click', () => {
        applyViewPreset(1);
        closeAllPopovers();
      });
    }

    // Real Breath Blow Simulator Interactive Triggers
    const btnBlowTrigger = document.getElementById('btn-blow-trigger');
    const btnToggleMic = document.getElementById('btn-toggle-mic');

    if (btnToggleMic) {
      btnToggleMic.addEventListener('click', () => {
        initMicDetection();
      });
    }

    if (btnBlowTrigger) {
      const startManualBlow = (e) => {
        e.preventDefault();
        blowState.manualHold = true;
        blowState.isBlowing = true;
        blowState.blowIntensity = 0.9;
      };

      const stopManualBlow = (e) => {
        e.preventDefault();
        blowState.manualHold = false;
        if (!blowState.micEnabled) {
          blowState.isBlowing = false;
        }
      };

      btnBlowTrigger.addEventListener('mousedown', startManualBlow);
      btnBlowTrigger.addEventListener('mouseup', stopManualBlow);
      btnBlowTrigger.addEventListener('mouseleave', stopManualBlow);
      btnBlowTrigger.addEventListener('touchstart', startManualBlow, { passive: false });
      btnBlowTrigger.addEventListener('touchend', stopManualBlow, { passive: false });
    }

    // Spacebar Hold-to-Blow Keyboard Shortcut
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        blowState.manualHold = true;
        blowState.isBlowing = true;
        blowState.blowIntensity = 0.88;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        blowState.manualHold = false;
        if (!blowState.micEnabled) {
          blowState.isBlowing = false;
        }
      }
    });

    // Process & Output Matrix Modal Handlers
    if (btnOpenMatrix) {
      btnOpenMatrix.addEventListener('click', () => {
        matrixModal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      });
    }

    if (btnCloseMatrix) {
      btnCloseMatrix.addEventListener('click', () => {
        matrixModal.classList.add('hidden');
      });
    }

    if (matrixModal) {
      matrixModal.addEventListener('click', (e) => {
        if (e.target === matrixModal) {
          matrixModal.classList.add('hidden');
        }
      });
    }

    // Key Innovations & Deep-Tech Modal Handlers
    if (btnOpenInnovations) {
      btnOpenInnovations.addEventListener('click', () => {
        if (innovationsModal) innovationsModal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      });
    }

    if (menuOpenInnovationsItem) {
      menuOpenInnovationsItem.addEventListener('click', () => {
        if (innovationsModal) innovationsModal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
        closeAllPopovers();
      });
    }

    if (btnCloseInnovations) {
      btnCloseInnovations.addEventListener('click', () => {
        if (innovationsModal) innovationsModal.classList.add('hidden');
      });
    }

    if (innovationsModal) {
      innovationsModal.addEventListener('click', (e) => {
        if (e.target === innovationsModal) {
          innovationsModal.classList.add('hidden');
        }
      });
    }

    // 3D Direct Inspection triggers from Innovation Cards
    document.querySelectorAll('.btn-inspect-inno').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const partId = btn.dataset.partId;
        if (innovationsModal) innovationsModal.classList.add('hidden');
        if (matrixModal) matrixModal.classList.add('hidden');

        if (partId) {
          // Open up exploded view slightly so internal components are fully visible
          if (state.explodedRatio < 0.35) {
            state.explodedRatio = 0.45;
            if (explodedSlider) explodedSlider.value = '45';
            if (explodedVal) explodedVal.textContent = '45%';
            updateExplodedPositions(0.45);
          }
          selectComponent(partId);
        }
      });
    });
  }

  // --- 3D Exploded Interactive Hotspots & Raycasting ---
  const hotspotsContainer = document.getElementById('hotspots-overlay-container');
  const hotspotElements = [];

  const KEY_HOTSPOTS = [
    { id: 'part_01', num: '1', name: 'Mouthpiece & One-Way Valve' },
    { id: 'part_03', num: '2', name: '90° Gravitational & PTFE/PVDF Membrane Separator' },
    { id: 'part_05', num: '3', name: 'Breath Authentication Logic Gate & Heated Manifold' },
    { id: 'part_07', num: '4', name: 'Fast NDIR 4–5% CO2 Sensor' },
    { id: 'part_11', num: '5', name: 'AeroCapture Multi-Nozzle Array & Valves' },
    { id: 'part_12', num: '6', name: 'Porous Trapping Membrane Sponge' },
    { id: 'part_15', num: '7', name: 'Solvent & Air Micro-Pumps' },
    { id: 'part_13', num: '8', name: 'Micro-Elution & Sensor Tube' },
    { id: 'part_16', num: '9', name: 'NanoMIP-8 Electrochemical Array' },
    { id: 'part_30', num: '10', name: 'Dual-Modal LSPR Optical Engine' },
    { id: 'part_31', num: '11', name: 'Micro-Peltier 4°C Quencher' },
    { id: 'part_17', num: '12', name: 'Forensic Archive Confirmation Vial' },
    { id: 'part_19', num: '13', name: 'Edge ML MCU Board' },
    { id: 'part_20', num: '14', name: 'ATECC608B Crypto Element' },
    { id: 'part_23', num: '15', name: 'Li-Ion 15.5Wh Battery Pack' },
    { id: 'part_33', num: '16', name: '15W Qi Inductive Coil' },
    { id: 'part_26', num: '17', name: 'Aluminum Monocoque Chassis' },
    { id: 'part_27', num: '18', name: 'OLED Touchscreen Front Housing' }
  ];

  function setupExplodedHotspots() {
    if (!hotspotsContainer) return;
    hotspotsContainer.innerHTML = '';
    hotspotElements.length = 0;

    KEY_HOTSPOTS.forEach(item => {
      const part = window.BOM_DATA.find(p => p.id === item.id);
      const pin = document.createElement('div');
      pin.className = `hotspot-pin ${state.selectedPartId === item.id ? 'active' : ''}`;
      pin.dataset.partId = item.id;

      const partName = part ? part.name : item.name;

      pin.innerHTML = `
        <div class="hotspot-node">
          <span class="pin-num">${item.num}</span>
        </div>
        <div class="hotspot-hover-tooltip">${item.num}. ${partName}</div>
        <div class="hotspot-stem"></div>
        <div class="hotspot-dot"></div>
      `;

      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        selectComponent(item.id);
      });

      hotspotsContainer.appendChild(pin);
      hotspotElements.push({ el: pin, partId: item.id });
    });

    if (window.lucide) lucide.createIcons();
  }

  function updateHotspotsPosition() {
    if (!hotspotElements.length) return;
    const isExploded = state.explodedRatio > 0.12;

    hotspotElements.forEach(item => {
      const group = partsMap.get(item.partId);
      if (!group) return;

      if (!isExploded) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        return;
      }

      const tempVec = new THREE.Vector3();
      group.getWorldPosition(tempVec);
      tempVec.y += 2.2; // float above part

      tempVec.project(camera);

      // Check if behind camera
      if (tempVec.z > 1.0) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        return;
      }

      const x = (tempVec.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-(tempVec.y * 0.5) + 0.5) * container.clientHeight;

      item.el.style.left = `${x}px`;
      item.el.style.top = `${y}px`;
      item.el.style.opacity = '1';
      item.el.style.pointerEvents = 'auto';
    });
  }

  // --- 3D Raycasting Interaction ---
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  function setupRaycaster() {
    container.addEventListener('pointerdown', (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        let curr = intersects[0].object;
        while (curr && curr.parent && curr.parent !== scene) {
          if (curr.userData && curr.userData.id) {
            selectComponent(curr.userData.id);
            break;
          }
          curr = curr.parent;
        }
      }
    });
  }

  function onWindowResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  // --- Render Loop ---
  function animate(now) {
    requestAnimationFrame(animate);
    controls.update();
    updateTourInRenderLoop(now);
    updateParticlesAndBlowing();
    updateHotspotsPosition();

    // Update 3D Selection Bounding Box to track moving/exploding parts
    if (selectionBox && selectionBox.visible && state.selectedPartId) {
      const activeGrp = partsMap.get(state.selectedPartId);
      if (activeGrp) {
        selectionBox.setFromObject(activeGrp);
      }
    }

    renderer.render(scene, camera);
  }

  // --- Initialization Execution ---
  initThree();
  selectComponent('part_16');
  setupDeviceUISimulator();
  setupEventListeners();
  setupExplodedHotspots();
  setupRaycaster();
  applyViewPreset(1);
  animate();
});
