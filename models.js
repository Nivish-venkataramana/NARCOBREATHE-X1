/**
 * NARCOBREATHE X1 — 3D Parametric CAD Model Definition & BOM Hierarchy
 * Exact engineering scale: 220 mm × 105 mm × 65 mm (1 Unit = 10 mm)
 * Structured exactly matching the forensic engineering poster architecture.
 */

window.BOM_DATA = [
  {
    id: 'part_01',
    name: 'Disposable Mouthpiece (with one-way valve)',
    subsystem: 'Pneumatic Intake',
    material: 'Medical-grade Polypropylene (USP Class VI)',
    dims: '45.0 × 22.0 × 28.0 mm',
    tolerance: '± 0.05 mm (Injection Molded)',
    principle: 'Ergonomic oval mouth interface with integrated saliva deflection lip and mechanical bayonet lock.',
    desc: 'Detachable single-use transparent mouthpiece. Directs breath stream through a low-dead-volume path while isolating oral secretions.',
    explosionAxis: { x: -3.8, y: 1.2, z: 0.0 },
    meshId: 'mouthpiece'
  },
  {
    id: 'part_02',
    name: 'One-Way Valve',
    subsystem: 'Pneumatic Intake',
    material: 'Liquid Silicone Rubber (LSR Shore 40A)',
    dims: '16.0 × 14.0 × 12.0 mm',
    tolerance: 'Cracking pressure 0.15 kPa',
    principle: 'Elastomeric duckbill slit valve prevents sample backflow and subject rebreathing.',
    desc: 'Ensures unidirectional exhalation flow into analytical cartridge. Closes instantly upon exhalation cessation.',
    explosionAxis: { x: -3.2, y: 1.2, z: 0.0 },
    meshId: 'valve'
  },
  {
    id: 'part_03',
    name: 'Saliva Separator',
    subsystem: 'Sample Conditioning',
    material: 'Optically Clear Polycarbonate (Makrolon 2458)',
    dims: '32.0 × 28.0 × 20.0 mm',
    tolerance: '± 0.03 mm',
    principle: 'Tangential centrifugal vortex with liquid sump collection and capillary drainage trap.',
    desc: 'Separates macro oral liquid droplets (>10 µm) via inertial wall impaction while transmitting sub-micron drug aerosols.',
    explosionAxis: { x: -2.6, y: 1.2, z: 0.0 },
    meshId: 'saliva_trap'
  },
  {
    id: 'part_27',
    name: 'Front Housing + Display',
    subsystem: 'Enclosure & HMI',
    material: 'High-Impact Polycarbonate-ABS + Gorilla Glass 5',
    dims: '220.0 × 105.0 × 28.0 mm',
    tolerance: 'IP54 Ingress Protection Gasketed',
    principle: 'Rugged front enclosure with 5.5" OLED touchscreen, tactile Start/Cancel buttons, and RGB status LED ring.',
    desc: 'Ergonomic outer shell featuring drop-resistant bumper corners and IP54 perimeter elastomeric seal.',
    explosionAxis: { x: -2.0, y: -0.4, z: 1.8 },
    meshId: 'front_housing'
  },
  {
    id: 'part_10',
    name: 'Pneumatic Manifold',
    subsystem: 'Pneumatic Manifold',
    material: 'Machined PEEK & Blue Silicone Tubing',
    dims: '48.0 × 36.0 × 22.0 mm',
    tolerance: 'Internal conduit ID 3.0 mm',
    principle: 'Internal distribution manifold directing conditioned breath between sensors and impactor with glowing blue pneumatic conduits.',
    desc: 'Seamless zero-leak manifold with integrated sampling ports and minimal dead space volume (<1.2 mL).',
    explosionAxis: { x: -1.6, y: 0.8, z: 0.0 },
    meshId: 'pneumatic_manifold'
  },
  {
    id: 'part_05',
    name: 'Flow Sensor (MEMS)',
    subsystem: 'Sensor Manifold',
    material: 'Silicon Micro-machined / Ceramic Substrate',
    dims: '12.0 × 8.5 × 4.2 mm',
    tolerance: 'Range 0–60 L/min, Accuracy ± 1.5%',
    principle: 'Thermal calorimetric MEMS flow anemometry validating 15-25 L/min target rate.',
    desc: 'Validates vital exhalation criteria: minimum volume (1.5 L), steady flow, and duration.',
    explosionAxis: { x: -1.2, y: 1.4, z: 0.2 },
    meshId: 'flow_sensor'
  },
  {
    id: 'part_07',
    name: 'CO2 Sensor (Fast NDIR)',
    subsystem: 'Sensor Manifold',
    material: 'Gold-plated Optical Cavity / 4.26 µm NDIR',
    dims: '20.0 × 12.0 × 9.0 mm',
    tolerance: 'Response Time t90 < 80 ms, 0–10% Vol',
    principle: 'Mid-infrared absorption spectrometry monitoring alveolar capnography plateau (>4.5% CO2).',
    desc: 'Gating algorithm guarantees collected aerosol originates exclusively from deep alveolar lungs.',
    explosionAxis: { x: -0.8, y: 1.4, z: 0.2 },
    meshId: 'co2_sensor'
  },
  {
    id: 'part_06',
    name: 'Pressure Sensor',
    subsystem: 'Sensor Manifold',
    material: 'Piezoresistive Silicon Diaphragm',
    dims: '10.0 × 8.0 × 3.8 mm',
    tolerance: 'Span ± 5 kPa, Res 0.1 Pa',
    principle: 'Measures constriction pressure drop to detect cheating or coughing.',
    desc: 'Ensures subject effort meets clinical sample gating thresholds.',
    explosionAxis: { x: -0.4, y: 1.4, z: 0.2 },
    meshId: 'diff_press_sensor'
  },
  {
    id: 'part_08',
    name: 'RH/T Sensor',
    subsystem: 'Sensor Manifold',
    material: 'Sensirion SHT45 Pin-level Sensor PCB',
    dims: '6.0 × 6.0 × 2.0 mm',
    tolerance: '± 1.0% RH, ± 0.1 °C',
    principle: 'Capacitive hygrometer & bandgap thermometer tracking condensation point.',
    desc: 'Controls thermal anti-condensation loop and verifies physiological temperature.',
    explosionAxis: { x: 0.0, y: 1.4, z: 0.2 },
    meshId: 'temp_rh_sensor'
  },
  {
    id: 'part_09',
    name: 'Aerosol Optical Sensor',
    subsystem: 'Sensor Manifold',
    material: '650nm Laser Diode + Dual Photodiodes',
    dims: '16.0 × 14.0 × 8.0 mm',
    tolerance: 'Forward scatter 45° / 90°',
    principle: 'Laser light scattering measuring breath aerosol particulate number concentration.',
    desc: 'Quantifies particle generation intensity to normalize biomarker recovery.',
    explosionAxis: { x: 0.4, y: 1.4, z: 0.2 },
    meshId: 'optical_aerosol_sensor'
  },
  {
    id: 'part_11',
    name: 'AeroCapture Impactor',
    subsystem: 'Analytical Cartridge',
    material: 'Optically Clear Polycarbonate / Precision Nickel Nozzle',
    dims: '36.0 × 26.0 × 18.0 mm',
    tolerance: 'Nozzle slot 280 µm, d50 = 0.8 µm',
    principle: 'Inertial aerodynamic impaction separating sub-micron respiratory drug aerosols.',
    desc: 'Accelerates breath aerosol through micro-nozzles; particles >0.8 µm impact onto collector.',
    explosionAxis: { x: 0.8, y: 0.4, z: 0.0 },
    meshId: 'aerocapture_impactor'
  },
  {
    id: 'part_12',
    name: 'Aerosol Collector',
    subsystem: 'Analytical Cartridge',
    material: 'Micro-structured Hydrophobic Silicon / PDMS',
    dims: '18.0 × 12.0 × 1.0 mm',
    tolerance: 'Collection efficiency > 94%',
    principle: 'Nanostructured surface designed to trap aerosolized drug molecules.',
    desc: 'Traps concentrated target drugs in dried aerosol form ready for micro-elution.',
    explosionAxis: { x: 1.1, y: 0.4, z: 0.0 },
    meshId: 'collector_plate'
  },
  {
    id: 'part_15',
    name: 'Reagent Blister',
    subsystem: 'Analytical Cartridge',
    material: 'Heat-sealed Aluminum/Polymer Foil Laminate',
    dims: '20.0 × 14.0 × 4.5 mm',
    tolerance: 'Reagent volume 120 µL ± 2 µL',
    principle: 'Puncture-on-demand sealed micro-capsule storing analytical PBS elution buffer.',
    desc: 'Crushed mechanically by device internal cam actuator upon exhalation completion.',
    explosionAxis: { x: 1.4, y: 0.4, z: 0.0 },
    meshId: 'micro_blister'
  },
  {
    id: 'part_13',
    name: 'Micro-Elution Module',
    subsystem: 'Analytical Cartridge',
    material: 'Cyclic Olefin Copolymer (COC Topas)',
    dims: '34.0 × 24.0 × 14.0 mm',
    tolerance: 'Internal volume 5–50 µL',
    principle: 'Low-adsorption micro-chamber where buffer dissolves captured aerosol residues.',
    desc: 'Converts solid impacted aerosol into liquid analytical sample within 5 seconds.',
    explosionAxis: { x: 1.7, y: 0.4, z: 0.0 },
    meshId: 'elution_chamber'
  },
  {
    id: 'part_14',
    name: 'Microfluidic Channels',
    subsystem: 'Analytical Cartridge',
    material: 'Laser-ablated PMMA / Degassing Membrane',
    dims: '30.0 × 20.0 × 2.0 mm',
    tolerance: 'Channel width 250 µm, depth 150 µm',
    principle: 'Capillary siphon delivery network with hydrophobic bubble barrier.',
    desc: 'Pumps precisely metered aliquot across 8-zone electrochemical sensor with zero bubbles.',
    explosionAxis: { x: 2.0, y: 0.4, z: 0.0 },
    meshId: 'microfluidics'
  },
  {
    id: 'part_16',
    name: 'NanoMIP-8 Sensor',
    subsystem: 'Analytical Cartridge',
    material: 'Alumina Ceramic / Micro-fabricated Gold & Ag/AgCl',
    dims: '24.5 × 18.0 × 1.2 mm',
    tolerance: 'Electrode gap 15 µm, Au layer 200 nm',
    principle: '8-channel differential pulse voltammetry & impedance spectroscopy.',
    desc: 'Dual 2x4 array coated with nano-molecularly imprinted polymer (NanoMIP) cavities.',
    explosionAxis: { x: 2.3, y: 0.4, z: 0.0 },
    meshId: 'nanomip_sensor'
  },
  {
    id: 'part_17',
    name: 'Confirmation Archive Collector',
    subsystem: 'Analytical Cartridge',
    material: 'Borosilicate Glass Type I / Red Tamper Seal',
    dims: '38.0 × 10.0 × 10.0 mm',
    tolerance: 'Storage stability 7 days at 4°C',
    principle: 'Separate hermetically sealed specimen tube collecting 50% split stream for laboratory LC-MS/MS.',
    desc: 'Tamper-evident archive tube with unique RFID pairing for court-admissible confirmation.',
    explosionAxis: { x: 2.6, y: 0.4, z: 0.0 },
    meshId: 'confirmation_archive'
  },
  {
    id: 'part_18',
    name: 'Electrochemical AFE PCB',
    subsystem: 'Electronics Architecture',
    material: '4-Layer FR-4 PCB / Gold Immersion ENIG',
    dims: '52.0 × 42.0 × 1.6 mm',
    tolerance: '16-bit ADC, Current res 10 pA',
    principle: 'Multi-channel potentiostat IC array with ultra-low noise analog filtering.',
    desc: 'Physically isolated analog PCB shielding sensitive nano-ampere redox signals.',
    explosionAxis: { x: 3.0, y: -0.2, z: 0.0 },
    meshId: 'afe_pcb'
  },
  {
    id: 'part_19',
    name: 'Main MCU PCB (STM32U5)',
    subsystem: 'Electronics Architecture',
    material: '6-Layer High-Density Interconnect PCB',
    dims: '68.0 × 52.0 × 1.6 mm',
    tolerance: 'IPC-A-610 Class 3 Medical',
    principle: 'Ultra-low power Cortex-M33 / Cortex-M7 running edge ML peak-detection algorithm.',
    desc: 'Hosts MCU, Flash, real-time capnography integration, and display controller.',
    explosionAxis: { x: 3.4, y: -0.2, z: 0.0 },
    meshId: 'main_mcu_pcb'
  },
  {
    id: 'part_24',
    name: 'Power Management',
    subsystem: 'Power Architecture',
    material: '2-Layer FR-4 PCB / TI PMIC',
    dims: '36.0 × 22.0 × 1.6 mm',
    tolerance: 'USB-C PD 3.0 (20V/3A Fast Charge)',
    principle: 'Synchronous buck-boost power regulators with dual cell protection.',
    desc: 'Manages battery charging, 3.3V/5V/12V rails, and external USB-C communication.',
    explosionAxis: { x: 3.7, y: -0.8, z: 0.0 },
    meshId: 'pmic_pcb'
  },
  {
    id: 'part_20',
    name: 'Secure Element',
    subsystem: 'Electronics Architecture',
    material: 'Microchip ATECC608B CryptoAuth IC',
    dims: '5.0 × 4.0 × 1.5 mm',
    tolerance: 'Common Criteria JIL High EAL6+',
    principle: 'Hardware ECDSA P-256 private key vault generating signed forensic audit logs.',
    desc: 'Hashes Cartridge UID + Device Serial + Raw Voltammetry into immutable record.',
    explosionAxis: { x: 4.0, y: -0.2, z: 0.0 },
    meshId: 'secure_element'
  },
  {
    id: 'part_25',
    name: 'Thermal Management',
    subsystem: 'Thermal Management',
    material: 'PTC Ceramic Element + Copper Heat Spreader',
    dims: '42.0 × 32.0 × 1.5 mm',
    tolerance: 'Maintains 38.0 ± 0.5 °C',
    principle: 'Heats pneumatic sampling zone to eliminate breath condensation.',
    desc: 'Ensures aerosol droplets remain suspended until impaction.',
    explosionAxis: { x: 4.3, y: -0.2, z: 0.0 },
    meshId: 'thermal_heater'
  },
  {
    id: 'part_21',
    name: 'Wireless Module',
    subsystem: 'Electronics Architecture',
    material: 'Nickel-Silver RF Shield Can / Ceramic Antenna',
    dims: '18.0 × 14.0 × 2.8 mm',
    tolerance: 'BLE 5.3 + Wi-Fi 6 (802.11ax)',
    principle: 'Encrypted wireless link to law enforcement databases and laboratory LIMS.',
    desc: 'Transmits encrypted signed packets while preserving RF isolation.',
    explosionAxis: { x: 4.6, y: -0.2, z: 0.0 },
    meshId: 'wireless_module'
  },
  {
    id: 'part_23',
    name: 'Battery (Li-Ion Pack)',
    subsystem: 'Power Architecture',
    material: 'Blue Cylindrical 21700 / Pouch Cell Pack',
    dims: '78.0 × 46.0 × 12.5 mm',
    tolerance: '3.7V Nominal, 4200 mAh (15.5 Wh)',
    principle: 'Provides up to 12 hours continuous field operation / >80 screening tests.',
    desc: 'Placed in lower quadrant with dedicated firewall separating power from wet paths.',
    explosionAxis: { x: 5.0, y: -0.5, z: 0.0 },
    meshId: 'battery_pack'
  },
  {
    id: 'part_26',
    name: 'Internal Frame (Aluminum)',
    subsystem: 'Structural Skeleton',
    material: 'Aerospace-grade Aluminum 6061-T6 (CNC Machined)',
    dims: '190.0 × 88.0 × 38.0 mm',
    tolerance: 'CNC Milled ± 0.02 mm, Black Anodized',
    principle: 'Monocoque rigid skeleton providing mechanical shock absorption and mounting bosses.',
    desc: 'Provides rigid precision mounting points for all internal subsystems.',
    explosionAxis: { x: 5.4, y: 0.0, z: 0.0 },
    meshId: 'aluminum_frame'
  },
  {
    id: 'part_28',
    name: 'Rear Housing',
    subsystem: 'Enclosure & HMI',
    material: 'PC-ABS with TPE Overmold',
    dims: '210.0 × 105.0 × 35.0 mm',
    tolerance: 'Drop tested 1.5m to concrete',
    principle: 'Textured rear shell with ergonomic finger contours and cartridge latch.',
    desc: 'Provides secure one-handed field grip in all weather conditions.',
    explosionAxis: { x: 5.9, y: 0.0, z: -1.2 },
    meshId: 'rear_housing'
  }
];

// Helper to construct realistic PBR CAD engineering materials
window.createCADMaterials = function() {
  // Realistic Canvas UI texture generation for OLED matching reference poster exactly
  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 1024;
  oledCanvas.height = 1600;
  const ctx = oledCanvas.getContext('2d');

  // Deep dark blue/cyan background
  ctx.fillStyle = '#060d17';
  ctx.fillRect(0, 0, 1024, 1600);

  // Top header status bar
  ctx.fillStyle = '#0f1f33';
  ctx.fillRect(40, 40, 944, 100);
  ctx.strokeStyle = '#00d2ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, 944, 100);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('NarcoBreathe', 70, 108);
  ctx.fillStyle = '#00d2ff';
  ctx.fillText('X1', 370, 108);

  ctx.fillStyle = '#00e699';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('BATTERY: 96%', 740, 108);

  // Central Lungs Holographic Graphic Icon
  ctx.strokeStyle = '#00d2ff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  // Left lung
  ctx.arc(430, 320, 90, 0.2, Math.PI * 1.3, true);
  ctx.stroke();
  // Right lung
  ctx.beginPath();
  ctx.arc(594, 320, 90, -0.2, Math.PI * 1.7, false);
  ctx.stroke();

  // Status Banner
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ready for Sample', 512, 480);

  // Quality Checklist with Green Checkmarks
  const qcList = [
    '✓ Flow',
    '✓ CO2',
    '✓ Aerosol',
    '✓ Humidity',
    '✓ Temperature'
  ];

  ctx.textAlign = 'left';
  qcList.forEach((item, idx) => {
    const y = 580 + idx * 95;
    ctx.fillStyle = '#0b1626';
    ctx.fillRect(120, y - 60, 784, 75);
    ctx.strokeStyle = '#1e3352';
    ctx.lineWidth = 2;
    ctx.strokeRect(120, y - 60, 784, 75);

    ctx.fillStyle = '#00e699';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(item, 160, y - 10);

    ctx.fillStyle = '#00d2ff';
    ctx.font = 'bold 30px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('OK', 860, y - 10);
    ctx.textAlign = 'left';
  });

  // Start Test Button (Blue Glowing Pill)
  ctx.fillStyle = '#0077cc';
  roundRect(ctx, 120, 1100, 784, 130, 24, true, false);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Start Test', 512, 1185);

  // Bottom Navigation Icons (Results, History, Settings)
  ctx.fillStyle = '#64748b';
  ctx.font = '28px sans-serif';
  ctx.fillText('⚙ Results', 240, 1360);
  ctx.fillText('⏱ History', 512, 1360);
  ctx.fillText('⚡ Settings', 780, 1360);

  // Bottom branding line
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 32px monospace';
  ctx.fillText('NARCOBREATHE X1', 512, 1500);

  const oledTexture = new THREE.CanvasTexture(oledCanvas);
  oledTexture.anisotropy = 8;

  function roundRect(c, x, y, w, h, r, fill, stroke) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (fill) c.fill();
    if (stroke) c.stroke();
  }

  // PCB Circuit Texture
  const pcbCanvas = document.createElement('canvas');
  pcbCanvas.width = 512;
  pcbCanvas.height = 512;
  const pctx = pcbCanvas.getContext('2d');
  pctx.fillStyle = '#0d2818';
  pctx.fillRect(0, 0, 512, 512);
  pctx.strokeStyle = '#c8a245';
  pctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    pctx.beginPath();
    pctx.moveTo(Math.random() * 512, Math.random() * 512);
    pctx.lineTo(Math.random() * 512, Math.random() * 512);
    pctx.stroke();
  }
  const pcbTexture = new THREE.CanvasTexture(pcbCanvas);

  return {
    outerPolymer: new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.5,
      metalness: 0.25,
      name: 'Outer Polymer (Matte Dark)'
    }),
    outerGripTPE: new THREE.MeshStandardMaterial({
      color: 0x090c10,
      roughness: 0.9,
      metalness: 0.05,
      name: 'TPE Grip'
    }),
    aluminumCNC: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.2,
      metalness: 0.9,
      name: 'Machined Aluminum 6061-T6'
    }),
    darkAnodized: new THREE.MeshStandardMaterial({
      color: 0x1e2632,
      roughness: 0.3,
      metalness: 0.85,
      name: 'Anodized Dark Aluminum'
    }),
    clearPolycarbonate: new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      roughness: 0.04,
      transmission: 0.95,
      thickness: 1.4,
      ior: 1.58,
      transparent: true,
      opacity: 0.92,
      name: 'Optical Polycarbonate'
    }),
    clearCartridge: new THREE.MeshPhysicalMaterial({
      color: 0xa5f3fc,
      roughness: 0.06,
      transmission: 0.92,
      thickness: 1.2,
      ior: 1.53,
      transparent: true,
      opacity: 0.88,
      name: 'Cartridge COC Polymer'
    }),
    pneumaticTubeBlue: new THREE.MeshPhysicalMaterial({
      color: 0x00d2ff,
      roughness: 0.1,
      transmission: 0.85,
      thickness: 0.8,
      transparent: true,
      opacity: 0.9,
      name: 'Blue Glowing Pneumatic Tube'
    }),
    pcbGreen: new THREE.MeshStandardMaterial({
      color: 0x103d22,
      roughness: 0.35,
      metalness: 0.3,
      map: pcbTexture,
      name: 'FR-4 PCB Solder Mask'
    }),
    pcbBlack: new THREE.MeshStandardMaterial({
      color: 0x0f131a,
      roughness: 0.25,
      metalness: 0.4,
      name: 'Matte Black HDI PCB'
    }),
    goldElectrode: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.1,
      metalness: 0.98,
      name: 'Electrochemical Micro-Gold'
    }),
    carbonElectrode: new THREE.MeshStandardMaterial({
      color: 0x262626,
      roughness: 0.85,
      metalness: 0.1,
      name: 'Carbon Counter Electrode'
    }),
    agClReference: new THREE.MeshStandardMaterial({
      color: 0xcfd8dc,
      roughness: 0.4,
      metalness: 0.4,
      name: 'Ag/AgCl Reference Layer'
    }),
    siliconIC: new THREE.MeshStandardMaterial({
      color: 0x111418,
      roughness: 0.25,
      metalness: 0.4,
      name: 'IC Epoxy Mold'
    }),
    icLegs: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.15,
      metalness: 0.95
    }),
    rfShield: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.15,
      metalness: 0.95,
      name: 'Nickel Silver Shield'
    }),
    batteryCellBlue: new THREE.MeshStandardMaterial({
      color: 0x0066cc,
      roughness: 0.3,
      metalness: 0.6,
      name: 'Li-Ion Blue Cell Pack'
    }),
    kaptonTape: new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.9
    }),
    siliconeGasket: new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.5,
      metalness: 0.05,
      transparent: true,
      opacity: 0.85
    }),
    duckbillSilicone: new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.4,
      transparent: true,
      opacity: 0.8
    }),
    stainlessFastener: new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.15,
      metalness: 0.96
    }),
    brassInsert: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.2,
      metalness: 0.92
    }),
    reagentBlisterPurple: new THREE.MeshPhysicalMaterial({
      color: 0xd946ef,
      roughness: 0.2,
      transmission: 0.7,
      transparent: true,
      opacity: 0.9
    }),
    redTamperSeal: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.3,
      metalness: 0.2,
      name: 'Red Tamper-Evident Seal Cap'
    }),
    fluidReagent: new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      transmission: 0.88,
      roughness: 0.05,
      transparent: true,
      opacity: 0.92
    }),
    glassDisplay: new THREE.MeshPhysicalMaterial({
      color: 0x030712,
      roughness: 0.02,
      metalness: 0.1,
      reflectivity: 0.98
    }),
    oledScreenOn: new THREE.MeshBasicMaterial({
      map: oledTexture,
      name: 'OLED Active Display'
    }),
    copperSpreader: new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.2,
      metalness: 0.92
    }),
    glowCyan: new THREE.MeshBasicMaterial({
      color: 0x00d2ff
    }),
    glowTeal: new THREE.MeshBasicMaterial({
      color: 0x00e699
    }),
    glowRed: new THREE.MeshBasicMaterial({
      color: 0xef4444
    }),
    glowOrange: new THREE.MeshBasicMaterial({
      color: 0xf97316
    })
  };
};
