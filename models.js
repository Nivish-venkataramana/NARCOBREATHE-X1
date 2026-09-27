/**
 * NARCOBREATHE X1 — 3D Parametric CAD Model Definition & BOM Hierarchy
 * Exact engineering scale: 220 mm × 105 mm × 65 mm (1 Unit = 10 mm)
 * Structured with complete Input -> Process -> Output physical specifications & key innovations.
 */

window.BOM_DATA = [
  {
    id: 'part_01',
    stageNumber: 1,
    stageTitle: '1. Blows Air (Mouthpiece)',
    name: 'Disposable Mouthpiece (with one-way valve)',
    subsystem: 'Pneumatic Intake',
    material: 'Medical-grade Polypropylene (USP Class VI)',
    dims: '45.0 × 22.0 × 28.0 mm',
    tolerance: '± 0.05 mm (Injection Molded)',
    principle: 'Ergonomic oval mouth interface with integrated saliva deflection lip and mechanical bayonet lock.',
    desc: 'Detachable single-use transparent mouthpiece. Directs breath stream through a low-dead-volume path while isolating oral secretions.',
    innovation: 'Low-dead-volume (<1.2 mL) ergonomic mouth interface with perimeter saliva runoff channels preventing subject dilution.',
    inputData: {
      type: 'Raw Human Exhalation',
      state: 'Gas + Aerosol + Saliva Droplets',
      params: 'Flow: 15–25 L/min • Pressure: 0.5–2.5 kPa • Temp: 34–37°C'
    },
    processData: {
      mechanism: 'Laminar Fluidic Channeling & Oral Secretion Deflection',
      details: 'Contoured bite-wings guide subject exhalation. Circumferential perimeter lip deflects oral liquid saliva away from main bore (<1.2 mL dead space).'
    },
    outputData: {
      type: 'Directed Breath Stream',
      form: 'Unrestricted Exhalation Flow',
      target: 'Delivered into Duckbill Valve & Labyrinth Intake'
    },
    explosionAxis: { x: -3.8, y: 1.2, z: 0.0 },
    meshId: 'mouthpiece'
  },
  {
    id: 'part_02',
    stageNumber: 1,
    stageTitle: '1. One-Way Backflow Check Valve',
    name: 'One-Way Valve',
    subsystem: 'Pneumatic Intake',
    material: 'Liquid Silicone Rubber (LSR Shore 40A)',
    dims: '16.0 × 14.0 × 12.0 mm',
    tolerance: 'Cracking pressure 0.15 kPa',
    principle: 'Elastomeric duckbill slit valve prevents sample backflow and subject rebreathing.',
    desc: 'Ensures unidirectional exhalation flow into analytical cartridge. Closes instantly upon exhalation cessation.',
    innovation: 'Sub-10ms elastomeric snap response ensuring zero subject rebreathing and absolute specimen isolation.',
    inputData: {
      type: 'Forward Breath Flow',
      state: 'Pneumatic Differential Pressure',
      params: 'Cracking Threshold: ≥ 0.15 kPa'
    },
    processData: {
      mechanism: 'Elastomeric Slit Deflection & Passive Backpressure Check',
      details: 'Forward pressure forces duckbill lips open. Ceasing breath or negative pressure snaps slit closed (<10 ms response), preventing rebreathing.'
    },
    outputData: {
      type: 'Strictly Unidirectional Stream',
      form: 'Zero-Backflow Air Stream',
      target: 'Transmitted to Cyclonic Saliva Separator'
    },
    explosionAxis: { x: -3.2, y: 1.2, z: 0.0 },
    meshId: 'valve'
  },
  {
    id: 'part_03',
    stageNumber: 2,
    stageTitle: '2. Saliva and Aerosol Separator',
    name: '90° Gravitational Saliva/Aerosol Y-Separator & SAP Trap',
    subsystem: 'Sample Conditioning & Saliva Extraction',
    material: 'Medical Polycarbonate (USP Class VI) + Superabsorbent Polymer (SAP) Lining + Silicone Flap Valve',
    dims: 'Intake: Ø15mm ID × 30mm L | Upward: Ø15mm ID × 35mm H | Funnel: 15→2mm ID × 15mm L | SAP Chamber: Ø20mm ID × 25mm L',
    tolerance: 'Wall Thickness: 1.5 mm • Orifice: Ø 2.0 mm • SAP Lining: 2.0 mm thick • Backpressure < 0.1 kPa',
    principle: '90° upward turn relies on gravity and low aerosol inertia to divert 100% of drug aerosols upward, while dense saliva droplets continue straight through a 2mm failsafe funnel into an instant-solidification SAP gel trap.',
    desc: 'Raw exhalation enters the 15mm ID horizontal intake manifold past a one-way silicone flap valve. At X=30mm, a 90° upward branch (35mm height) conveys lightweight drug aerosols (0.1–2.5 µm) and air upward with zero obstruction. Trace dense saliva droplets (~5 ng in 5s) possess high linear momentum, bypassing the 90° turn and shooting into a 15mm-to-2mm conical funnel and 2mm narrow orifice. The saliva is trapped in a sealed 20mm ID chamber lined with a 2mm Superabsorbent Polymer (SAP) layer that instantly solidifies the liquid into a stable, non-sloshing gel matrix.',
    innovation: 'Unobstructed 90° gravitational virtual impaction eliminating hydrophobic membrane backpressure entirely, paired with a 2mm anti-splash funnel throat and instant SAP solidification chamber.',
    inputData: {
      type: 'Raw Blown Exhalation Stream (Air + Aerosol + Saliva)',
      state: 'Two-Phase Flow (Aerosols 0.1–2.5 µm + Liquid Saliva Droplets >10 µm)',
      params: 'Flow: 10–20 L/min • Velocity: 1–5 m/s • Temp: 34–37°C'
    },
    processData: {
      mechanism: '90° Upward Gravitational Diversion + Conical Failsafe Funnel + SAP Gel Solidification',
      details: 'Breath enters Ø15mm tube → Flap valve deflects open → 90° upward turn routes 100% of air/aerosols upward → Heavy saliva continues straight into conical funnel (15mm → 2mm) → 2mm orifice locks liquid in SAP-lined chamber where it solidifies instantly.'
    },
    outputData: {
      type: 'Pure Breath Aerosols (Upward to Logic Gate) + Solidified Saliva Gel (Trapped in SAP Bed)',
      form: 'Clean sub-micron aerosols (0.1–2.5 µm) at zero pressure drop; 100% of liquid saliva permanently solidified',
      target: 'Breath Authentication Gate, MEMS Sensors & AeroCapture Engine'
    },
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
    innovation: 'Direct-bonded 5.5" high-nit OLED screen with IP54 perimeter elastomeric sealing and glove-compatible capacitive touch.',
    inputData: {
      type: 'Operator Touch Input / Test Classification',
      state: 'Capacitive Touch + Diagnostic Vector',
      params: 'Display: 1080×1920 OLED • IP54 Gasket'
    },
    processData: {
      mechanism: 'HMI Rendering & Environmental Sealing',
      details: 'Displays real-time capnography waveforms, QC checks, and forensic result states with tactile physical buttons.'
    },
    outputData: {
      type: 'Visual & Auditory Operator Feedback',
      form: '4 Diagnostic States on Screen',
      target: 'Field Officer HMI Display'
    },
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
    innovation: 'Monolithic zero-dead-volume fluidic bus with glowing pneumatic routing conduits and multi-point differential pressure taps.',
    inputData: {
      type: 'Conditioned Breath Gas',
      state: 'Laminar Airflow',
      params: 'Conduit Diameter: 3.0 mm • Vol: < 1.2 mL'
    },
    processData: {
      mechanism: 'Multi-Port Flow Distribution & Pressure Tapping',
      details: 'Distributes breath across MEMS flow, NDIR CO2, pressure ports, and AeroCapture impactor with zero cross-leakage.'
    },
    outputData: {
      type: 'Synchronized Sample Streams',
      form: 'Sub-Streams to Optical, Pressure, & Chemical Sensors',
      target: 'Sensor Manifold Block'
    },
    explosionAxis: { x: -1.6, y: 0.8, z: 0.0 },
    meshId: 'pneumatic_manifold'
  },
  {
    id: 'part_05',
    stageNumber: 3,
    stageTitle: '3. Breath Authentication (Logic Gate: Flow & Volume)',
    name: 'Flow Sensor (MEMS)',
    subsystem: 'Sensor Manifold',
    material: 'Silicon Micro-machined / Ceramic Substrate',
    dims: '12.0 × 8.5 × 4.2 mm',
    tolerance: 'Range 0–60 L/min, Accuracy ± 1.5%',
    principle: 'Thermal calorimetric MEMS flow anemometry validating 15-25 L/min target rate and volume sufficiency.',
    desc: 'Validates vital exhalation criteria: minimum volume (1.5 L), steady flow, and duration. Re-blow demanded if insufficient.',
    innovation: 'Thermal calorimetric MEMS anemometry measuring instantaneous flow across 0–60 L/min with ±1.5% accuracy.',
    inputData: {
      type: 'Passing Breath Stream',
      state: 'Caloric Fluid Motion',
      params: 'Target: 15–25 L/min • Total Vol: ≥ 1.5 L'
    },
    processData: {
      mechanism: 'Calorimetric Differential Heat Dissipation & Volume Check',
      details: 'Central micro-heater warms passing gas; upstream/downstream thermopiles measure temperature differential to compute instantaneous mass flow rate and volume integration.'
    },
    outputData: {
      type: 'Digital Flow Telemetry',
      form: 'Flow Rate (L/min) & Volume (L) Data',
      target: 'MCU Quality Gating Algorithm'
    },
    explosionAxis: { x: -1.2, y: 1.4, z: 0.2 },
    meshId: 'flow_sensor'
  },
  {
    id: 'part_07',
    stageNumber: 3,
    stageTitle: '3. Breath Authentication (Logic Gate: 4–5% CO2)',
    name: 'CO2 Sensor (Fast NDIR)',
    subsystem: 'Sensor Manifold',
    material: 'Gold-plated Optical Cavity / 4.26 µm NDIR',
    dims: '20.0 × 12.0 × 9.0 mm',
    tolerance: 'Response Time t90 < 80 ms, 0–10% Vol',
    principle: 'Mid-infrared absorption spectrometry monitoring alveolar capnography plateau (4.0–5.0% CO2).',
    desc: 'Gating algorithm guarantees collected aerosol originates exclusively from human deep alveolar lungs (4–5% CO2).',
    innovation: 'Fast NDIR optical sensor with gold-plated cavity achieving <80ms response to strictly gate deep-alveolar breath (>4.5% CO2).',
    inputData: {
      type: 'Continuous Breath Gas',
      state: 'Infrared Absorbing Gas Mixture',
      params: 'Spectral Absorption Band: 4.26 µm NDIR'
    },
    processData: {
      mechanism: 'Mid-Infrared Optical Absorption Spectrometry',
      details: 'Pulsed IR emitter projects 4.26 µm light across gold cavity; detector measures attenuation proportional to CO2 concentration every 10 ms.'
    },
    outputData: {
      type: 'Real-Time Capnography Curve',
      form: '% CO2 vs Time (Plateau 4.0–5.0% CO2)',
      target: 'MCU Alveolar Sample Gate'
    },
    explosionAxis: { x: -0.8, y: 1.4, z: 0.2 },
    meshId: 'co2_sensor'
  },
  {
    id: 'part_06',
    stageNumber: 3,
    stageTitle: '3. Breath Authentication (Logic Gate: Pressure)',
    name: 'Pressure Sensor',
    subsystem: 'Sensor Manifold',
    material: 'Piezoresistive Silicon Diaphragm',
    dims: '10.0 × 8.0 × 3.8 mm',
    tolerance: 'Span ± 5 kPa, Res 0.1 Pa',
    principle: 'Measures constriction pressure drop to verify continuous breath effort.',
    desc: 'Ensures subject effort meets clinical sample gating thresholds.',
    innovation: 'High-resolution 0.1 Pa piezoresistive differential bridge identifying cough artifacts or intentional breath bypass in real time.',
    inputData: {
      type: 'Upstream / Downstream Constriction Taps',
      state: 'Differential Pneumatic Pressure',
      params: 'Range: ± 5.0 kPa • Res: 0.1 Pa'
    },
    processData: {
      mechanism: 'Piezoresistive Wheatstone Bridge Strain Measurement',
      details: 'Diaphragm deflection produces proportional voltage change, detecting sudden cough spikes or shallow breathing.'
    },
    outputData: {
      type: 'Differential Pressure Signal (ΔP)',
      form: 'Lung Effort Continuity Metric',
      target: 'MCU Maneuver Validator'
    },
    explosionAxis: { x: -0.4, y: 1.4, z: 0.2 },
    meshId: 'diff_press_sensor'
  },
  {
    id: 'part_08',
    stageNumber: 3,
    stageTitle: '3. Breath Authentication (Logic Gate: Temp/RH & Anti-Condensation)',
    name: 'RH/T Sensor & Thermal Heater Control',
    subsystem: 'Sensor Manifold',
    material: 'Sensirion SHT45 Pin-level Sensor PCB',
    dims: '6.0 × 6.0 × 2.0 mm',
    tolerance: '± 1.0% RH, ± 0.1 °C',
    principle: 'Capacitive hygrometer & thermometer driving closed-loop device temperature maintenance (PTC heating to breath temp) to prevent condensation and filter clogging.',
    desc: 'Continuously monitors breath temperature and controls device heating to prevent moisture condensation from clogging downstream filters.',
    innovation: 'Dual capacitive-bandgap sensor driving adaptive closed-loop anti-condensation heating to eliminate droplet deposition.',
    inputData: {
      type: 'Breath Moisture & Thermal Energy',
      state: 'Temperature & Vapor Matrix',
      params: 'Humidity: >95% RH • Temp: 34–37°C'
    },
    processData: {
      mechanism: 'Capacitive Relative Humidity & Bandgap Diode Thermometry',
      details: 'Measures water vapor content and temperature to verify human exhalation and drive the PTC anti-condensation heater.'
    },
    outputData: {
      type: 'RH% & Temp (°C) Readings',
      form: 'Environmental & Condensation Metadata',
      target: 'Thermal Controller & QC System'
    },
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
    innovation: 'Dual-angle 45°/90° laser light scattering for in-flight quantification of total aerosol mass concentration.',
    inputData: {
      type: 'Suspended Aerosol Micro-Particulates',
      state: 'Solid/Liquid Aerosol Droplets',
      params: 'Wavelength: 650 nm Laser'
    },
    processData: {
      mechanism: 'Mie Laser Light Scattering (45° & 90° Nephelometry)',
      details: 'Photodiodes capture scattered photons when aerosol particles cross the focused laser beam.'
    },
    outputData: {
      type: 'Particulate Density (µg/L)',
      form: 'Aerosol Yield Normalization Factor',
      target: 'ML Quantitative Yield Normalizer'
    },
    explosionAxis: { x: 0.4, y: 1.4, z: 0.2 },
    meshId: 'optical_aerosol_sensor'
  },
  {
    id: 'part_11',
    stageNumber: 4,
    stageTitle: '4. AeroCapture Engine (Multi-Nozzle Acceleration Array & Valves)',
    name: 'AeroCapture Engine (Multi-Nozzle Acceleration Array & Inlet/Outlet Valves)',
    subsystem: 'Analytical Cartridge & Aerodynamic Impaction',
    material: 'Optically Clear Polycarbonate Housing + Nickel Multi-Nozzle Array + Silicon Flap Valves',
    dims: '36.0 × 26.0 × 18.0 mm (Nozzle Bank: 8 Parallel Orifices)',
    tolerance: 'Inlet Velocity 1–5 m/s • Accelerated Jet 20–30 m/s • Low Backpressure ΔP < 0.3 kPa',
    principle: 'Parallel micro-nozzle array accelerates breath stream from 1–5 m/s up to 20–30 m/s without excessive backpressure, causing high-velocity aerosol particles to collide into the porous trapping membrane.',
    desc: 'Qualified air from the Logic Gate enters through the Inlet Valve at 1–5 m/s. An array of multiple narrow micro-nozzles accelerates the flow to 20–30 m/s. Multiple parallel nozzles divide the flow to eliminate high backpressure so donor blowing remains effortless. High-velocity drug aerosols cannot follow the sharp streamline bends and collide directly into the porous membrane, while clean air exhausts via the Outlet Valve.',
    innovation: 'Multi-nozzle acceleration array accelerating breath from 1–5 m/s to 20–30 m/s with distributed low backpressure (<0.3 kPa) and synchronized Inlet/Outlet isolation valves for post-blow micro-elution.',
    inputData: {
      type: 'Authenticated Alveolar Exhalation Stream (Aerosols 0.1–2.5 µm)',
      state: 'Low-Velocity Laminar Inflow (1–5 m/s)',
      params: 'Entry Flow: 15–25 L/min • Entry Velocity: 1–5 m/s'
    },
    processData: {
      mechanism: 'Multi-Nozzle Aerodynamic Jet Acceleration (20–30 m/s) & Inertial Impaction',
      details: 'Qualified Air enters Inlet Valve → Bank of micro-nozzles accelerates air jet to 20–30 m/s → High-velocity drug particles fail to follow curved streamlines due to momentum and impact the porous membrane → Clean air exits Outlet Valve.'
    },
    outputData: {
      type: 'Trapped High-Yield Aerosol Bed + Clean Filtered Exhaust Air',
      form: 'Surface & Depth-Bound Drug Biomarker Residue (99.9% Trapping Yield)',
      target: 'Porous Trapping Membrane'
    },
    explosionAxis: { x: 0.8, y: 0.4, z: 0.0 },
    meshId: 'aerocapture_impactor'
  },
  {
    id: 'part_12',
    stageNumber: 4,
    stageTitle: '4. Porous Trapping Membrane Sponge',
    name: 'Porous Trapping Membrane (Micro-Fibrous Sponge Depth Matrix)',
    subsystem: 'Analytical Cartridge & Electret Absorption',
    material: 'Hydrophilic Porous Micro-Fiber Matrix (0.8–3.0 µm pore network)',
    dims: '18.0 × 12.0 × 1.8 mm',
    tolerance: 'Pore size: 0.8–3.0 µm • Retention > 99.9% • Sponge Wicking Time < 1.0 s',
    principle: 'Porous micro-fibrous matrix captures accelerated drug aerosols via inertial impaction, interception, and diffusion, and absorbs elution solvent like a sponge without leaking.',
    desc: 'Positioned directly below the multi-nozzle array. During exhalation, high-velocity drug aerosol particles collide with the fibers and become trapped. During micro-elution, elution solvent released by the solvent pump is absorbed like a sponge (without leaking through), allowing captured drug particles to diffuse into the liquid fluid.',
    innovation: 'Dual-functional porous sponge depth membrane providing high-efficiency inertial aerosol capture during blowing and sponge-like solvent retention for rapid liquid diffusion during elution.',
    inputData: {
      type: '20–30 m/s Accelerated Aerosol Jets (0.1–2.5 µm)',
      state: 'High-Momentum Micro-Particulates',
      params: 'Pore Matrix: 0.8–3.0 µm • Capture Yield: > 99.9%'
    },
    processData: {
      mechanism: 'Inertial Impaction, Interception, Diffusion Capture & Sponge Capillary Absorption',
      details: '1) Aerosol Capture: 20–30 m/s particles collide into porous fiber structure. 2) Liquid Extraction: Solvent pump releases extraction buffer; membrane absorbs fluid like a sponge and drug particles diffuse throughout the volume.'
    },
    outputData: {
      type: 'Sponge-Bound Concentrated Drug Solution Plug',
      form: 'Solvent-Dissolved Analyte Bed ready for Air Pump Flush',
      target: 'Sensor Tube Delivery Line'
    },
    explosionAxis: { x: 1.1, y: 0.4, z: 0.0 },
    meshId: 'collector_plate'
  },
  {
    id: 'part_15',
    stageNumber: 5,
    stageTitle: '5. Micro-Elution (Solvent & Air Micro-Pumps)',
    name: 'Solvent & Air Micro-Pumps Module',
    subsystem: 'Micro-Fluidics & Extraction Actuation',
    material: 'Dual Piezoelectric Micro-Diaphragm Pumps (PEEK / Brass)',
    dims: '22.0 × 16.0 × 6.5 mm',
    tolerance: 'Solvent delivery: 40 µL ± 1.5 µL • Air flush pressure: 15 kPa',
    principle: 'Dedicated Piezo Solvent Pump releases precise elution fluid onto porous membrane sponge; Piezo Air Pump pushes the dissolved sample plug down sensor tube.',
    desc: 'Once blowing ceases, inlet and outlet valves seal the chamber. The Solvent Pump dispenses 40 µL of extraction solvent into the porous membrane (absorbing like a sponge). The Air Pump then activates, pumping air behind the liquid plug to drive the aerosol-laden solvent down the Sensor Tube into the NanoMIP-8 sensor array.',
    innovation: 'Dual-stage Piezoelectric Solvent + Air Pump architecture automating sponge-absorption elution and pneumatic column driving with zero cross-contamination.',
    inputData: {
      type: 'Post-Blow Valve Sealing Signal & MCU Trigger',
      state: 'Microfluidic Buffer + Pneumatic Air Pressure',
      params: 'Solvent Vol: 40 µL • Flush Duration: 1.8 s'
    },
    processData: {
      mechanism: 'Piezo Solvent Injection → Sponge Diffusion → Piezo Air Column Pneumatic Drive',
      details: '1. Inlet/Outlet valves close, Sensor Tube valve opens. 2. Solvent pump injects 40 µL buffer onto porous membrane. 3. Air pump injects pneumatic air column to drive the liquid plug down the sensor tube.'
    },
    outputData: {
      type: 'Pressurized Aerosol-Laden Solvent Plug',
      form: 'Bubble-Free 40 µL Analyte Column',
      target: 'Sensor Tube & NanoMIP-8 Array'
    },
    explosionAxis: { x: 1.4, y: 0.4, z: 0.0 },
    meshId: 'micro_blister'
  },
  {
    id: 'part_13',
    stageNumber: 5,
    stageTitle: '5. Micro-Elution & Sensor Tube Delivery Channel',
    name: 'Micro-Elution & Sensor Tube Delivery Channel',
    subsystem: 'Analytical Cartridge',
    material: 'Cyclic Olefin Copolymer (COC Topas) & Fluoropolymer Sensor Tube',
    dims: '34.0 × 24.0 × 14.0 mm (Sensor Tube ID: Ø 0.8 mm)',
    tolerance: 'Dead volume < 3.0 µL • Delivery time < 1.5 s',
    principle: 'Hermetically isolated elution chamber with integrated Sensor Tube valve directing air-pumped eluate directly onto NanoMIP-8 electrode active zones.',
    desc: 'Houses the porous trapping membrane during solvent absorption and interfaces with the Sensor Tube delivery line to transport the dissolved drug sample to the sensor with zero dilution.',
    innovation: 'Ultra-low dead volume (<3 µL) Sensor Tube with synchronized micro-valve ensuring zero loss during pneumatic solvent transport.',
    inputData: {
      type: 'Air-Pumped Solvent Column carrying Dissolved Aerosols',
      state: 'Liquid-Phase Drug Solution',
      params: 'Transport Velocity: 25 mm/s • Vol: 40 µL'
    },
    processData: {
      mechanism: 'Pneumatically Driven Micro-Channel Plug Transport',
      details: 'Air pump pressure pushes the 40 µL solvent plug through the Sensor Tube directly across the 8-electrode sensing surfaces.'
    },
    outputData: {
      type: 'Delivered Analyte Solution on Sensor',
      form: 'Homogeneous Micro-Droplet Covering Electrodes',
      target: 'NanoMIP-8 Multi-Target Electrochemical Array'
    },
    explosionAxis: { x: 1.7, y: 0.4, z: 0.0 },
    meshId: 'elution_chamber'
  },
  {
    id: 'part_14',
    name: 'Microfluidic Channels & Bubble Trap',
    subsystem: 'Analytical Cartridge',
    material: 'Laser-ablated PMMA / Degassing Membrane',
    dims: '30.0 × 20.0 × 2.0 mm',
    tolerance: 'Channel width 250 µm, depth 150 µm',
    principle: 'Capillary siphon delivery network with hydrophobic bubble barrier.',
    desc: 'Pumps precisely metered aliquot across 8-zone electrochemical sensor with zero bubbles.',
    innovation: 'Integrated gas-permeable PTFE degassing ceiling preventing microscopic air bubbles from causing false electrode impedance spikes.',
    inputData: {
      type: 'Raw Dissolved Liquid Eluate',
      state: 'Capillary Micro-Flow',
      params: 'Channel Width: 250 µm • Aliquot: 40 µL'
    },
    processData: {
      mechanism: 'Chaotic Serpentine Mixing & Gas Degassing',
      details: 'Staggered micro-grooves homogenize solution while a gas-permeable PTFE ceiling strips out air bubbles.'
    },
    outputData: {
      type: 'Homogeneous Bubble-Free Liquid Sample',
      form: '40 µL Degassed Liquid Stream',
      target: 'NanoMIP-8 Sensor Chamber'
    },
    explosionAxis: { x: 2.0, y: 0.4, z: 0.0 },
    meshId: 'microfluidics'
  },
  {
    id: 'part_16',
    stageNumber: 6,
    stageTitle: '6. Final Detection (NanoMIP-8 Electrochemical Array)',
    name: 'NanoMIP-8 Multi-Target Electrochemical Sensor Array',
    subsystem: 'Analytical Cartridge & Biosensing',
    material: 'Alumina Ceramic / Micro-fabricated Gold & Ag/AgCl',
    dims: '24.5 × 18.0 × 1.2 mm',
    tolerance: 'Electrode gap 15 µm, Au layer 200 nm',
    principle: '8-channel differential pulse voltammetry & impedance spectroscopy quantifying 8 drug classes simultaneously.',
    desc: 'Dual 2x4 array coated with synthetic nano-molecularly imprinted polymer (NanoMIP) receptor cavities tailored to 8 illicit drug classes.',
    innovation: 'Synthetic Molecularly Imprinted Polymer (NanoMIP) 8-channel array delivering antibody-like sub-ng/mL sensitivity with 24-month room-temp shelf life.',
    inputData: {
      type: '40 µL Air-Pumped Solvent Plug carrying Dissolved Drug Biomarkers',
      state: 'Electrolyte + Dissolved Bio-Analytes',
      params: '8 Micro-Sensing Zones (THC, Cocaine, Opioids, Meth, Amphetamines, Benzodiazepines)'
    },
    processData: {
      mechanism: 'Selective NanoMIP Cavity Binding & DPV Redox Electron Transfer Modulation',
      details: 'Target drug molecules fit into imprinted polymer cavities on gold working electrodes, altering redox mediator electron transfer rate measured via Differential Pulse Voltammetry (DPV).'
    },
    outputData: {
      type: '8 Quantitative Electrochemical Drug Signals',
      form: 'Nano-Ampere Current Peaks (10 pA to 10 µA) with >98% Confidence',
      target: 'Potentiostat AFE & Cortex-M7 Edge ML Classifier'
    },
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
    innovation: 'Automated 50% split archive collector locking evidence into an RFID-paired tamper-evident tube for confirmatory LC-MS/MS.',
    inputData: {
      type: '50% Volumetric Split of Eluted Specimen',
      state: 'Hermetically Sealed Liquid Sample',
      params: 'Vial Volume: ~40 µL • Red Tamper Seal'
    },
    processData: {
      mechanism: 'Tamper-Evident Isolation & RFID Pairing',
      details: 'Specimen is captured into a borosilicate vial and locked with an irreversible seal cryptographically linked to cartridge UID.'
    },
    outputData: {
      type: 'Forensic Confirmation Specimen Vial',
      form: 'Sealed Physical Evidence Tube',
      target: 'Accredited Laboratory LC-MS/MS Analysis'
    },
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
    innovation: 'Isolated analog domain with driven guard rings resolving 10 pA current peaks for sub-nanogram drug LOD determination.',
    inputData: {
      type: '8-Channel Nano-Ampere Redox Currents',
      state: 'Raw Analog Current Waveforms',
      params: 'Resolution: 10 pA • Sampling: 100 Hz'
    },
    processData: {
      mechanism: 'Potentiostat Voltage Sweep & 16-bit ADC Digitization',
      details: 'Applies differential pulse voltammetry waveform (-0.4V to +0.8V) and digitizes current response with ultra-low noise filtering.'
    },
    outputData: {
      type: 'Multichannel 16-Bit Voltammetry Data Stream',
      form: 'Digitized I vs V & I vs t Matrices',
      target: 'Main MCU Computation Board'
    },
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
    innovation: 'On-device chemometric Edge ML neural net deconvolving overlapping voltammetric peaks with >98% classification confidence in <2 seconds.',
    inputData: {
      type: '16-Bit Voltammetry Curves + Pneumatic QC Metadata',
      state: 'Raw Sensor Telemetry Arrays',
      params: 'MCU: Dual-Core ARM Cortex @ 480 MHz'
    },
    processData: {
      mechanism: 'Edge ML Peak Deconvolution & Chemometric Inference',
      details: 'Subtracts baseline drift, calculates peak potentials and area under the curve, cross-references matrix calibration, and classifies drug presence (>98% confidence).'
    },
    outputData: {
      type: 'Quantified Diagnostic Result Vector',
      form: 'Drug Class, LOD, & Concentration (ng/mL)',
      target: 'Secure Element & OLED Display'
    },
    explosionAxis: { x: 3.4, y: -0.2, z: 0.0 },
    meshId: 'main_mcu_pcb'
  },
  {
    id: 'part_20',
    name: 'Hardware Secure Element',
    subsystem: 'Electronics Architecture',
    material: 'Microchip ATECC608B CryptoAuth IC',
    dims: '5.0 × 4.0 × 1.5 mm',
    tolerance: 'Common Criteria JIL High EAL6+',
    principle: 'Hardware ECDSA P-256 private key vault generating signed forensic audit logs.',
    desc: 'Hashes Cartridge UID + Device Serial + Raw Voltammetry into immutable record.',
    innovation: 'EAL6+ hardware cryptographic vault generating tamper-proof ECDSA P-256 digital signatures for courtroom chain-of-custody.',
    inputData: {
      type: 'Cartridge UID + Device Serial + Raw Voltammetry + ML Results',
      state: 'Raw Forensic Audit Payload',
      params: 'Crypto Standard: ECDSA P-256 / SHA-256 HMAC'
    },
    processData: {
      mechanism: 'Hardware-Isolated Cryptographic Hash & Digital Signature',
      details: 'Hashes the complete test session and signs it using an internal hardware-locked private key that cannot be extracted.'
    },
    outputData: {
      type: 'Court-Admissible Signed Audit Certificate',
      form: 'ECDSA P-256 Signature + Immutable Hash',
      target: 'Encrypted Flash Storage & Police/Lab LIMS'
    },
    explosionAxis: { x: 4.0, y: -0.2, z: 0.0 },
    meshId: 'secure_element'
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
    innovation: '15.5 Wh high-power Li-Ion pack with USB-C PD fast charge delivering 80+ roadside tests per single charge.',
    inputData: {
      type: 'USB-C PD 3.0 Fast Charging Input',
      state: 'DC Electrical Power (5V/9V/20V)',
      params: 'Capacity: 4200 mAh (15.5 Wh) • 3.7V Nom'
    },
    processData: {
      mechanism: 'Electrochemical Energy Storage & Protection PCM',
      details: 'Supplies clean regulated power rails (3.3V, 5V, 12V) through buck-boost regulators with cell over-current and thermal protection.'
    },
    outputData: {
      type: 'Regulated DC System Power',
      form: '12 Hours Field Autonomy (>80 Tests)',
      target: 'All Electronic & Heating Subsystems'
    },
    explosionAxis: { x: 5.0, y: -0.5, z: 0.0 },
    meshId: 'battery_pack'
  },
  {
    id: 'part_25',
    name: 'Thermal Anti-Condensation Heater',
    subsystem: 'Thermal Management',
    material: 'PTC Ceramic Element + Copper Heat Spreader',
    dims: '42.0 × 32.0 × 1.5 mm',
    tolerance: 'Maintains 38.0 ± 0.5 °C',
    principle: 'Heats pneumatic sampling zone to eliminate breath condensation.',
    desc: 'Ensures aerosol droplets remain suspended until impaction.',
    innovation: 'PTC ceramic micro-heater with copper heat spreader maintaining 38.0°C to eliminate condensation in extreme cold field environments.',
    inputData: {
      type: 'Chamber Temperature Telemetry & DC Power',
      state: 'Closed-Loop PID Control',
      params: 'Setpoint: 38.0 ± 0.5 °C'
    },
    processData: {
      mechanism: 'PTC Ceramic Joule Heating & Copper Conduction',
      details: 'Maintains sampling manifold slightly above human body temperature (38°C) to prevent moisture condensation from exhaled breath.'
    },
    outputData: {
      type: 'Stabilized Thermal Zone (38°C)',
      form: 'Zero-Condensation Pneumatic Path',
      target: 'Impactor & Sensor Manifold'
    },
    explosionAxis: { x: 4.3, y: -0.2, z: 0.0 },
    meshId: 'thermal_heater'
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
    innovation: 'CNC pocketed aerospace 6061-T6 monocoque chassis surviving 1.5m drops while guaranteeing sub-micron optical alignment.',
    inputData: {
      type: 'Mechanical Load & Thermal Dissipation',
      state: 'Structural Monocoque',
      params: 'Alloy: Al 6061-T6 • Milled Pockets'
    },
    processData: {
      mechanism: 'Rigid Alignment & Shock Dissipation',
      details: 'Holds optical cavity, impactor, and PCB assemblies in micrometer-accurate alignment while dissipating heat.'
    },
    outputData: {
      type: 'Rigid Structural Geometry (1.5m Drop Survival)',
      form: 'Precision Optical & Fluidic Chassis',
      target: 'Full Internal Assembly'
    },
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
    innovation: 'Ergonomic dual-shot TPE ribbed grip shell with motorized cartridge ejection lock for single-handed field operation.',
    inputData: {
      type: 'Operator Handling & Environmental Ingress',
      state: 'External Ergonomics',
      params: 'Material: PC-ABS with Ribbed TPE Grips'
    },
    processData: {
      mechanism: 'Impact Absorption & Cartridge Ejection Control',
      details: 'Provides non-slip grip, battery access door, and motorized cartridge ejection latch.'
    },
    outputData: {
      type: 'Enclosure Protection & Tactile Grip',
      form: 'Ergonomic Field Housing',
      target: 'Operator Interaction'
    },
    explosionAxis: { x: 5.9, y: 0.0, z: -1.2 },
    meshId: 'rear_housing'
  },
  {
    id: 'part_29',
    name: 'Ultrasonic Acoustic Concentrator (Acoustophoresis Cell)',
    subsystem: 'Sample Conditioning & Acoustic Focusing',
    material: 'PZT-5H Piezo Ceramic + Silicon Resonator Cavity',
    dims: '22.0 × 16.0 × 10.0 mm',
    tolerance: 'Resonance 2.400 ± 0.005 MHz',
    principle: '2.4 MHz Bulk Acoustic Standing Wave (BAW) generating nodal acoustic radiation force focusing 0.1–2.5 µm drug aerosols into the channel center.',
    desc: 'High-frequency acoustic standing wave pre-concentrator focusing aerosol particles into a tight axial stream before entering the impactor.',
    innovation: 'Acoustophoresis standing-wave focusing boosting aerosol capture efficiency from 94% to 99.8% with zero backpressure or filter clogging.',
    inputData: {
      type: 'Dispersed Sub-Micron Aerosols (0.1–2.5 µm)',
      state: 'Turbulent Aerosol Cloud',
      params: 'BAW Frequency: 2.4 MHz • Power: <180 mW'
    },
    processData: {
      mechanism: 'Ultrasonic Acoustic Radiation Force Focusing',
      details: 'PZT transducer generates 2.4 MHz standing waves across silicon micro-cavity; acoustic radiation forces push drug particles into central pressure nodes.'
    },
    outputData: {
      type: 'Hyper-Concentrated Axial Aerosol Stream',
      form: 'Acoustically Focused Beam into Impactor',
      target: 'AeroCapture Precision Micro-Nozzle'
    },
    explosionAxis: { x: 0.5, y: 0.8, z: 0.0 },
    meshId: 'acoustic_concentrator'
  },
  {
    id: 'part_30',
    name: 'Dual-Modal LSPR-Electrochemical Optical Engine',
    subsystem: 'Sensor Architecture',
    material: 'Au-Nanopillars on Fused Silica / 532nm Mini-VCSEL',
    dims: '26.0 × 16.0 × 4.0 mm',
    tolerance: 'LSPR resonance angle resolution 0.002°',
    principle: 'Simultaneous differential pulse voltammetry + Localized Surface Plasmon Resonance (LSPR) optical shift verification.',
    desc: 'Dual-physics sensor providing simultaneous electrochemical and optical confirmation for each drug target on the same molecular cavity.',
    innovation: 'Orthogonal dual-modal verification (electrochemical redox + optical refractive index shift) eliminating 100% of vaping/chemical matrix false positives.',
    inputData: {
      type: '40 µL Eluate in NanoMIP Cavities',
      state: 'Dual Redox + Optical Refractive Matrix',
      params: 'VCSEL: 532 nm • Au-Nanopillar Resonance'
    },
    processData: {
      mechanism: 'Simultaneous Voltammetry & Surface Plasmon Shift',
      details: 'Mini-VCSEL diode projects polarized 532nm beam through gold nanopillars. Molecular binding triggers simultaneous redox peak and optical resonance shift.'
    },
    outputData: {
      type: 'Orthogonally Validated Dual-Physics Result Vector',
      form: 'Current (nA) + Optical Angle Shift (mdeg)',
      target: 'MCU Dual-Physics Chemometrics Engine'
    },
    explosionAxis: { x: 2.3, y: -0.8, z: 0.0 },
    meshId: 'lspr_engine'
  },
  {
    id: 'part_31',
    name: 'Active Micro-Peltier Specimen Quencher (TEC Module)',
    subsystem: 'Forensic Archive Subsystem',
    material: 'Bismuth Telluride (Bi2Te3) / Ceramic Cold Plate',
    dims: '18.0 × 14.0 × 3.2 mm',
    tolerance: 'Cooling Delta ΔT > 25°C in <15s',
    principle: 'Solid-state thermoelectric Peltier cooler snap-chilling forensic split specimen to 4°C within 15 seconds.',
    desc: 'Prevents thermal degradation of labile drug metabolites (THC-COOH glucuronide, 6-MAM) in extreme roadside heat environments.',
    innovation: 'Solid-state Peltier TEC snap-cooling preserving thermally labile drug metabolites even under 45°C extreme roadside heat.',
    inputData: {
      type: '40 µL Split Confirmation Specimen + DC Power',
      state: 'Fresh Liquid Drug Extract (37°C)',
      params: 'Cooling Target: 4.0 ± 0.5 °C • Time: <15s'
    },
    processData: {
      mechanism: 'Peltier Thermoelectric Heat Pumping',
      details: 'Bi2Te3 couples pump heat from specimen vial into the aluminum frame heat sink, dropping vial temperature from 37°C to 4°C in 15 seconds.'
    },
    outputData: {
      type: '4°C Thermally Stabilized Confirmation Specimen',
      form: 'Chilled Specimen in Hermetic RFID Vial',
      target: 'Accredited Forensic Lab LC-MS/MS Confirmation'
    },
    explosionAxis: { x: 2.6, y: -0.8, z: 0.0 },
    meshId: 'peltier_quencher'
  },
  {
    id: 'part_32',
    name: 'Piezoelectric Micro-Diaphragm Metering Pump',
    subsystem: 'Precision Fluidics',
    material: 'PZT Bimorph Disc + Titanium Membrane Valve',
    dims: '16.0 × 12.0 × 3.5 mm',
    tolerance: 'Stroke volume 15.0 ± 0.2 µL / stroke',
    principle: 'Piezo-actuated active micro-diaphragm pump dispensing exactly 40.0 ± 0.2 µL reagent buffer with sub-microliter pulse accuracy.',
    desc: 'Replaces mechanical cam push-pins with precision solid-state piezo fluidic actuation.',
    innovation: 'Zero-backlash piezo fluidic metering delivering precision 40.0 µL eluate strokes without bulky motors or mechanical pushrods.',
    inputData: {
      type: 'PBS Reagent Buffer from Blister',
      state: 'Stored Fluidic Reservoir',
      params: 'Pulse Volume: 15 µL/stroke • Accuracy: ±0.2 µL'
    },
    processData: {
      mechanism: 'High-Frequency Piezoelectric Membrane Deflection',
      details: 'PZT disc flexes at 50 Hz driving passive titanium micro-flaps to meter exactly 40 µL across the NanoMIP sensor array.'
    },
    outputData: {
      type: 'Metered 40.0 µL Laminar Eluate Delivery',
      form: 'Precision Bubble-Free Liquid Stroke',
      target: 'NanoMIP-8 Sensing Chamber'
    },
    explosionAxis: { x: 1.7, y: -0.8, z: 0.0 },
    meshId: 'piezo_pump'
  },
  {
    id: 'part_33',
    name: 'Qi Inductive Fast-Charging Coil & Vehicle Dock Port',
    subsystem: 'Power & Vehicle Integration',
    material: 'Ferrite Backed Litz Wire Coil + Magnetic Pogo Dock Pins',
    dims: '42.0 × 42.0 × 1.2 mm',
    tolerance: '15W Qi Standard / 9V Fast Charge',
    principle: 'Wireless inductive power receiver with magnetic vehicle cradle auto-alignment and automated nitrogen purge port.',
    desc: 'Enables IP54 hermetically sealed fast charging and inert gas maintenance flushing inside police cruisers.',
    innovation: 'Hermetically sealed 15W Qi inductive fast charging coil enabling IP54 sealed vehicle cradle docking with automated nitrogen flush.',
    inputData: {
      type: '15W Magnetic Inductive Flux from Cruiser Cradle',
      state: 'High-Frequency Electromagnetic Induction',
      params: 'Power: 15W Qi • Fast Charge: 0–80% in 45 min'
    },
    processData: {
      mechanism: 'Resonant Inductive Coupling & AC-DC Rectification',
      details: 'Ferrite-backed coil receives 110–205 kHz magnetic field, rectifies to 9V DC, and charges internal Li-Ion pack while sealed.'
    },
    outputData: {
      type: 'Regulated Fast Charging Current (15W)',
      form: 'Wireless Energy Transfer to Battery',
      target: 'Internal Li-Ion Power Management IC'
    },
    explosionAxis: { x: 5.2, y: 0.0, z: -1.0 },
    meshId: 'inductive_coil'
  }
];

// Helper to construct realistic PBR CAD engineering materials
window.createCADMaterials = function() {
  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 1024;
  oledCanvas.height = 1600;
  const ctx = oledCanvas.getContext('2d');

  ctx.fillStyle = '#060d17';
  ctx.fillRect(0, 0, 1024, 1600);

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

  ctx.strokeStyle = '#00d2ff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(430, 320, 90, 0.2, Math.PI * 1.3, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(594, 320, 90, -0.2, Math.PI * 1.7, false);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ready for Sample', 512, 480);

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

  ctx.fillStyle = '#0077cc';
  roundRect(ctx, 120, 1100, 784, 130, 24, true, false);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Start Test', 512, 1185);

  ctx.fillStyle = '#64748b';
  ctx.font = '28px sans-serif';
  ctx.fillText('⚙ Results', 240, 1360);
  ctx.fillText('⏱ History', 512, 1360);
  ctx.fillText('⚡ Settings', 780, 1360);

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
      color: 0x141820,
      roughness: 0.38,
      metalness: 0.3,
      name: 'Outer Polymer (Matte Dark)'
    }),
    outerGripTPE: new THREE.MeshStandardMaterial({
      color: 0x080a0f,
      roughness: 0.95,
      metalness: 0.02,
      name: 'TPE Grip'
    }),
    aluminumCNC: new THREE.MeshStandardMaterial({
      color: 0xa0b0c4,
      roughness: 0.16,
      metalness: 0.95,
      name: 'Machined Aluminum 6061-T6 (Anodized)'
    }),
    darkAnodized: new THREE.MeshStandardMaterial({
      color: 0x1c2430,
      roughness: 0.24,
      metalness: 0.88,
      name: 'Anodized Dark Aluminum'
    }),
    clearPolycarbonate: new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      roughness: 0.03,
      transmission: 0.96,
      thickness: 1.6,
      ior: 1.586,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.92,
      name: 'Optical Polycarbonate (Scratch-Resistant)'
    }),
    clearCartridge: new THREE.MeshPhysicalMaterial({
      color: 0xb9f5fd,
      roughness: 0.05,
      transmission: 0.94,
      thickness: 1.4,
      ior: 1.53,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.89,
      name: 'Cartridge Cyclic Olefin Copolymer (COC)'
    }),
    pneumaticTubeBlue: new THREE.MeshPhysicalMaterial({
      color: 0x00d2ff,
      roughness: 0.08,
      transmission: 0.88,
      thickness: 0.9,
      emissive: 0x002d44,
      transparent: true,
      opacity: 0.92,
      name: 'Blue Glowing Pneumatic Tube'
    }),
    ptfeMembrane: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.85,
      metalness: 0.05,
      transparent: true,
      opacity: 0.95,
      name: '1.0-5.0 um Hydrophobic PTFE/PVDF Membrane'
    }),
    porousSponge: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.92,
      metalness: 0.02,
      name: 'Micro-Fibrous Aerosol Trapping Sponge'
    }),
    sapGel: new THREE.MeshStandardMaterial({
      color: 0xf4f6d8,
      roughness: 0.75,
      metalness: 0.05,
      transparent: true,
      opacity: 0.92,
      name: 'Superabsorbent Polymer (SAP) Gel Lining'
    }),
    pcbGreen: new THREE.MeshStandardMaterial({
      color: 0x0d331c,
      roughness: 0.32,
      metalness: 0.35,
      map: pcbTexture,
      name: 'FR-4 High-Density PCB Solder Mask'
    }),
    pcbBlack: new THREE.MeshStandardMaterial({
      color: 0x0b0f14,
      roughness: 0.22,
      metalness: 0.45,
      name: 'Matte Black HDI Multilayer PCB'
    }),
    goldElectrode: new THREE.MeshStandardMaterial({
      color: 0xf5c010,
      roughness: 0.06,
      metalness: 0.99,
      emissive: 0x221800,
      name: 'Electrochemical Micro-Fabricated Pure Gold (200nm)'
    }),
    carbonElectrode: new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      roughness: 0.88,
      metalness: 0.08,
      name: 'Carbon Counter Electrode'
    }),
    agClReference: new THREE.MeshStandardMaterial({
      color: 0xdde4e8,
      roughness: 0.35,
      metalness: 0.45,
      name: 'Ag/AgCl Reference Layer'
    }),
    siliconIC: new THREE.MeshStandardMaterial({
      color: 0x0e1115,
      roughness: 0.2,
      metalness: 0.5,
      name: 'IC Epoxy Mold Package'
    }),
    icLegs: new THREE.MeshStandardMaterial({
      color: 0xe8ecf2,
      roughness: 0.12,
      metalness: 0.98
    }),
    rfShield: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.97,
      name: 'Nickel Silver Faraday Shield'
    }),
    batteryCellBlue: new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.25,
      metalness: 0.7,
      name: 'Li-Ion 15.5Wh Blue Cell Pack'
    }),
    kaptonTape: new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.18,
      metalness: 0.35,
      transparent: true,
      opacity: 0.92
    }),
    siliconeGasket: new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.45,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88
    }),
    duckbillSilicone: new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.35,
      transparent: true,
      opacity: 0.85
    }),
    stainlessFastener: new THREE.MeshStandardMaterial({
      color: 0xd8dee6,
      roughness: 0.12,
      metalness: 0.98
    }),
    brassInsert: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.18,
      metalness: 0.94
    }),
    reagentBlisterPurple: new THREE.MeshPhysicalMaterial({
      color: 0xd946ef,
      roughness: 0.18,
      transmission: 0.75,
      thickness: 1.0,
      transparent: true,
      opacity: 0.92
    }),
    redTamperSeal: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.28,
      metalness: 0.25,
      emissive: 0x330000,
      name: 'Red Tamper-Evident Seal Cap'
    }),
    fluidReagent: new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      transmission: 0.9,
      roughness: 0.04,
      transparent: true,
      opacity: 0.94
    }),
    glassDisplay: new THREE.MeshPhysicalMaterial({
      color: 0x020617,
      roughness: 0.015,
      metalness: 0.15,
      reflectivity: 0.99,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01
    }),
    oledScreenOn: new THREE.MeshBasicMaterial({
      map: oledTexture,
      name: 'OLED Active Display'
    }),
    copperSpreader: new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.18,
      metalness: 0.95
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
