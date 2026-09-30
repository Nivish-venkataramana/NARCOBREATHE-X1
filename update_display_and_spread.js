const fs = require('fs');
const path = require('path');

let code = fs.readFileSync('app.js', 'utf8');

// 1. Update top declarations
const oldDecl = `  // Modular Sub-Groups for Exploded View & Hierarchy
  let groupMouthpiece, groupIntakeChamber, groupLogicGate, groupUpperBridgeAero;
  let groupPumps, groupSensorPlumbing, groupElectronics, reservoirRackGroup;
  let wireHarnessGroup, clampGroup, outerCaseGroup;`;

const newDecl = `  // Modular Sub-Groups for Exploded View & Hierarchy
  let groupMouthpiece, groupIntakeChamber, groupStokesTrap, groupLogicGate, groupUpperBridgeAero;
  let groupPumps, groupSensorPlumbing, groupADG704, groupADuCM355, groupCM5, reservoirRackGroup;
  let ribbon1Group, ribbon2Group, wireHarnessGroup, clampGroup, outerCaseGroup;`;

if (code.includes(oldDecl)) {
  code = code.replace(oldDecl, newDecl);
}

// 2. Update screenCanvas resolution in initScreenTexture
const oldInitScreen = `  function initScreenTexture() {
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
  }`;

const newInitScreen = `  function initScreenTexture() {
    screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1280;
    screenCanvas.height = 1920;
    screenCtx = screenCanvas.getContext('2d');

    screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.anisotropy = 8;
    screenTexture.minFilter = THREE.LinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;
    screenTexture.generateMipmaps = true;

    drawAnalyticsScreen(0);
  }`;

if (code.includes(oldInitScreen)) {
  code = code.replace(oldInitScreen, newInitScreen);
}

// 3. Update drawAnalyticsScreen implementation for portrait aspect ratio
const newDrawScreen = [
  '  function drawAnalyticsScreen(time) {',
  '    if (!screenCtx) return;',
  '',
  '    const ctx = screenCtx;',
  '    const w = screenCanvas.width;',
  '    const h = screenCanvas.height;',
  '',
  '    // Reset Shadow & State',
  '    ctx.shadowBlur = 0;',
  '    ctx.shadowColor = "transparent";',
  '',
  '    // 1. Pure Solid Black Background (#000000)',
  '    ctx.fillStyle = "#000000";',
  '    ctx.fillRect(0, 0, w, h);',
  '',
  '    // Subtle Minimal Technical Grid',
  '    ctx.strokeStyle = "#141416";',
  '    ctx.lineWidth = 1;',
  '    for (let x = 0; x < w; x += 64) {',
  '      ctx.beginPath();',
  '      ctx.moveTo(x, 0);',
  '      ctx.lineTo(x, h);',
  '      ctx.stroke();',
  '    }',
  '    for (let y = 0; y < h; y += 64) {',
  '      ctx.beginPath();',
  '      ctx.moveTo(0, y);',
  '      ctx.lineTo(w, y);',
  '      ctx.stroke();',
  '    }',
  '',
  '    // =========================================================================',
  '    // 1. TOP HEADER BAR (Y: 24 to 100)',
  '    // =========================================================================',
  '    drawRoundRect(ctx, 24, 24, w - 48, 76, 8, "#09090b", "#27272a", 1.5);',
  '',
  '    // Title (Crisp White)',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 28px "Plus Jakarta Sans", sans-serif\';',
  '    ctx.fillText("NARCOBREATHE-X1", 44, 72);',
  '',
  '    // Status Indicator Dot & Live Badge',
  '    const pulse = (Math.sin(time * 3) + 1) / 2;',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.beginPath();',
  '    ctx.arc(w - 110, 62, 5 + pulse * 1.5, 0, Math.PI * 2);',
  '    ctx.fill();',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 15px "JetBrains Mono", monospace\';',
  '    ctx.fillText("LIVE", w - 92, 68);',
  '',
  '    // =========================================================================',
  '    // 2. PATIENT DASHBOARD: FLOW GAUGE & ALVEOLAR VALIDATION (Y: 114 to 530)',
  '    // =========================================================================',
  '    const dashY = 114;',
  '    const dashH = 406;',
  '    drawRoundRect(ctx, 24, dashY, w - 48, dashH, 10, "#050505", "#27272a", 1.2);',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 15px "JetBrains Mono", monospace\';',
  '    ctx.fillText("PATIENT DASHBOARD", 44, dashY + 34);',
  '',
  '    // Breath Flow Rate Circular Ring Gauge',
  '    const coachCenterX = w / 2;',
  '    const coachCenterY = dashY + 160;',
  '    const coachRadius = 90;',
  '',
  '    // Track Ring',
  '    ctx.strokeStyle = "#27272a";',
  '    ctx.lineWidth = 10;',
  '    ctx.beginPath();',
  '    ctx.arc(coachCenterX, coachCenterY, coachRadius, 0, Math.PI * 2);',
  '    ctx.stroke();',
  '',
  '    // Active White Arc',
  '    const startAngle = -Math.PI * 0.75;',
  '    const arcSpan = Math.PI * 1.5 * (0.85 + Math.sin(time * 2.5) * 0.05);',
  '',
  '    ctx.strokeStyle = "#ffffff";',
  '    ctx.lineWidth = 10;',
  '    ctx.lineCap = "round";',
  '    ctx.beginPath();',
  '    ctx.arc(coachCenterX, coachCenterY, coachRadius, startAngle, startAngle + arcSpan);',
  '    ctx.stroke();',
  '',
  '    // Center Flow Readout',
  '    const liveFlow = (29.8 + Math.sin(time * 3.0) * 0.4).toFixed(1);',
  '    ctx.save();',
  '    ctx.textAlign = "center";',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 32px "Plus Jakarta Sans", sans-serif\';',
  '    ctx.fillText("FLOW: " + liveFlow + " m/s", coachCenterX, coachCenterY - 4);',
  '',
  '    ctx.fillStyle = "#a1a1aa";',
  '    ctx.font = \'600 14px "JetBrains Mono", monospace\';',
  '    ctx.fillText("TARGET: 30 m/s", coachCenterX, coachCenterY + 28);',
  '    ctx.restore();',
  '',
  '    // Alveolar Gas Validation Status Badge',
  '    const valBadgeY = dashY + 290;',
  '    const valBadgeW = w - 96;',
  '    const valBadgeH = 86;',
  '    drawRoundRect(ctx, 48, valBadgeY, valBadgeW, valBadgeH, 8, "#0a0a0a", "#3f3f46", 1.5);',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.beginPath();',
  '    ctx.arc(88, valBadgeY + 43, 18, 0, Math.PI * 2);',
  '    ctx.fill();',
  '',
  '    ctx.fillStyle = "#000000";',
  '    ctx.font = "bold 20px sans-serif";',
  '    ctx.textAlign = "center";',
  '    ctx.fillText("✔", 88, valBadgeY + 50);',
  '    ctx.textAlign = "left";',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 20px "Plus Jakarta Sans", sans-serif\';',
  '    ctx.fillText("DEEP LUNG AIR CAPTURED", 124, valBadgeY + 38);',
  '',
  '    ctx.fillStyle = "#a1a1aa";',
  '    ctx.font = \'500 13px "JetBrains Mono", monospace\';',
  '    ctx.fillText("CO2 > 4.0%  |  O2 ≈ 14.8%", 124, valBadgeY + 64);',
  '',
  '    // =========================================================================',
  '    // 3. NANOMIP-8 MULTIPLEX BIOMARKER MATRIX (Y: 536 to 1190)',
  '    // =========================================================================',
  '    const bioY = 536;',
  '    const bioH = 644;',
  '    drawRoundRect(ctx, 24, bioY, w - 48, bioH, 10, "#050505", "#27272a", 1.2);',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 15px "JetBrains Mono", monospace\';',
  '    ctx.fillText("NANOMIP-8 BIOMARKER MATRIX", 44, bioY + 34);',
  '',
  '    const channels = [',
  '      { name: "THC", status: "DETECTED", val: "0.42 µg/L", level: 0.78, det: true },',
  '      { name: "COC", status: "CLEAR", val: "<0.01 µg/L", level: 0.12, det: false },',
  '      { name: "OPI", status: "CLEAR", val: "<0.01 µg/L", level: 0.15, det: false },',
  '      { name: "AMP", status: "CLEAR", val: "<0.01 µg/L", level: 0.18, det: false },',
  '      { name: "MTH", status: "DETECTED", val: "0.28 µg/L", level: 0.65, det: true },',
  '      { name: "KTM", status: "CLEAR", val: "<0.01 µg/L", level: 0.10, det: false },',
  '      { name: "BZO", status: "CLEAR", val: "<0.01 µg/L", level: 0.14, det: false },',
  '      { name: "REF", status: "CLEAR", val: "100.0%", level: 0.95, det: false }',
  '    ];',
  '',
  '    const cardW = (w - 76) / 2;',
  '    const cardH = 130;',
  '    const gridStartX = 36;',
  '    const gridStartY = bioY + 54;',
  '    const gapX = 8;',
  '    const gapY = 8;',
  '',
  '    channels.forEach((ch, idx) => {',
  '      const col = idx % 2;',
  '      const row = Math.floor(idx / 2);',
  '      const cx = gridStartX + col * (cardW + gapX);',
  '      const cy = gridStartY + row * (cardH + gapY);',
  '',
  '      const isDet = ch.det;',
  '      const bgCard = isDet ? "#141414" : "#080808";',
  '      const borderColor = isDet ? "#ffffff" : "#27272a";',
  '',
  '      drawRoundRect(ctx, cx, cy, cardW, cardH, 6, bgCard, borderColor, isDet ? 1.5 : 1.0);',
  '',
  '      // Channel Header',
  '      ctx.fillStyle = "#ffffff";',
  '      ctx.font = \'bold 18px "JetBrains Mono", monospace\';',
  '      ctx.fillText(ch.name, cx + 12, cy + 26);',
  '',
  '      ctx.fillStyle = "#a1a1aa";',
  '      ctx.font = \'500 12px "JetBrains Mono", monospace\';',
  '      ctx.fillText("CH-0" + (idx + 1), cx + cardW - 54, cy + 26);',
  '',
  '      // Mini Sparkline Graph',
  '      const graphX = cx + 12;',
  '      const graphY = cy + 36;',
  '      const graphW = cardW - 24;',
  '      const graphH = 50;',
  '',
  '      drawRoundRect(ctx, graphX, graphY, graphW, graphH, 4, "#000000", "#1f1f23", 1.0);',
  '',
  '      ctx.save();',
  '      ctx.beginPath();',
  '      const waveFreq = 0.05 + idx * 0.01;',
  '      const waveSpeed = 2.0 + idx * 0.3;',
  '      for (let px = 0; px <= graphW; px += 3) {',
  '        const xPos = graphX + px;',
  '        const baseSin = Math.sin(px * waveFreq + time * waveSpeed);',
  '        const noise = Math.cos(px * 0.15 - time * 1.5) * 3;',
  '        let yAmp = isDet ? 14 : 5;',
  '        let yBase = graphY + graphH - 12 - ch.level * 24;',
  '        let yPos = yBase + baseSin * yAmp + noise;',
  '        yPos = Math.max(graphY + 4, Math.min(graphY + graphH - 4, yPos));',
  '',
  '        if (px === 0) ctx.moveTo(xPos, yPos);',
  '        else ctx.lineTo(xPos, yPos);',
  '      }',
  '',
  '      ctx.strokeStyle = "#ffffff";',
  '      ctx.lineWidth = isDet ? 2.0 : 1.2;',
  '      ctx.stroke();',
  '      ctx.restore();',
  '',
  '      // Status Pill',
  '      const pillY = cy + cardH - 32;',
  '      const pillH = 24;',
  '      if (isDet) {',
  '        drawRoundRect(ctx, cx + 12, pillY, cardW - 24, pillH, 4, "#ffffff", "#ffffff", 1.0);',
  '        ctx.fillStyle = "#000000";',
  '        ctx.font = \'bold 12px "JetBrains Mono", monospace\';',
  '        ctx.textAlign = "center";',
  '        ctx.fillText("DETECTED", cx + cardW / 2, pillY + 17);',
  '        ctx.textAlign = "left";',
  '      } else {',
  '        drawRoundRect(ctx, cx + 12, pillY, cardW - 24, pillH, 4, "#09090b", "#27272a", 1.0);',
  '        ctx.fillStyle = "#a1a1aa";',
  '        ctx.font = \'bold 11px "JetBrains Mono", monospace\';',
  '        ctx.textAlign = "center";',
  '        ctx.fillText("CLEAR", cx + cardW / 2, pillY + 16);',
  '        ctx.textAlign = "left";',
  '      }',
  '    });',
  '',
  '    // =========================================================================',
  '    // 4. ENGINEERING TELEMETRY SENSORS (Y: 1196 to 1660)',
  '    // =========================================================================',
  '    const teleY = 1196;',
  '    const teleH = 454;',
  '    drawRoundRect(ctx, 24, teleY, w - 48, teleH, 10, "#050505", "#27272a", 1.2);',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 15px "JetBrains Mono", monospace\';',
  '    ctx.fillText("ENGINEERING TELEMETRY", 44, teleY + 34);',
  '',
  '    const telemetryItems = [',
  '      { tag: "[SHT45]", text: "35.1°C | 95% RH" },',
  '      { tag: "[SDP31]", text: "ΔP: 1.2 kPa" },',
  '      { tag: "[SCD41]", text: "CO2: 4500 ppm" },',
  '      { tag: "[LuminOx]", text: "O2: 14.8%" },',
  '      { tag: "[SLF3S]", text: "Flow: 1.5 µL/m" },',
  '      { tag: "[HSC]", text: "Press: 15 mbar" }',
  '    ];',
  '',
  '    const teleCardW = (w - 76) / 2;',
  '    const teleCardH = 118;',
  '    const teleStartX = 36;',
  '    const teleStartY = teleY + 54;',
  '',
  '    telemetryItems.forEach((item, idx) => {',
  '      const col = idx % 2;',
  '      const row = Math.floor(idx / 2);',
  '      const tx = teleStartX + col * (teleCardW + gapX);',
  '      const ty = teleStartY + row * (teleCardH + gapY);',
  '',
  '      drawRoundRect(ctx, tx, ty, teleCardW, teleCardH, 6, "#09090b", "#27272a", 1.0);',
  '',
  '      ctx.fillStyle = "#a1a1aa";',
  '      ctx.font = \'bold 13px "JetBrains Mono", monospace\';',
  '      ctx.fillText(item.tag, tx + 14, ty + 36);',
  '',
  '      ctx.fillStyle = "#ffffff";',
  '      ctx.font = \'bold 16px "JetBrains Mono", monospace\';',
  '      ctx.fillText(item.text, tx + 14, ty + 78);',
  '    });',
  '',
  '    // =========================================================================',
  '    // 5. ADuCM355 ELECTROCHEMICAL SCAN PROGRESS (Y: 1666 to 1896)',
  '    // =========================================================================',
  '    const scanY = 1666;',
  '    const scanH = 230;',
  '    drawRoundRect(ctx, 24, scanY, w - 48, scanH, 10, "#050505", "#27272a", 1.2);',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 18px "JetBrains Mono", monospace\';',
  '    ctx.fillText("ADuCM355 EIS SCAN: 78%", 44, scanY + 44);',
  '',
  '    ctx.fillStyle = "#a1a1aa";',
  '    ctx.font = \'500 13px "JetBrains Mono", monospace\';',
  '    ctx.fillText("SWEEP FREQUENCY: 100 Hz – 100 kHz", 44, scanY + 74);',
  '',
  '    // Progress Track',
  '    const barX = 44;',
  '    const barY = scanY + 104;',
  '    const barW = w - 88;',
  '    const barH = 36;',
  '',
  '    drawRoundRect(ctx, barX, barY, barW, barH, 6, "#000000", "#27272a", 1.0);',
  '',
  '    // Solid White Fill',
  '    const fillW = (barW - 6) * 0.78;',
  '    drawRoundRect(ctx, barX + 3, barY + 3, fillW, barH - 6, 4, "#ffffff", null, 0);',
  '',
  '    ctx.fillStyle = "#ffffff";',
  '    ctx.font = \'bold 12px "JetBrains Mono", monospace\';',
  '    ctx.fillText("ELECTROCHEMICAL IMPEDANCE SPECTROSCOPY IN PROGRESS", 44, scanY + 180);',
  '',
  '    screenTexture.needsUpdate = true;',
  '  }'
].join('\n');

const drawStartIdx = code.indexOf('  function drawAnalyticsScreen(time) {');
const drawEndIdx = code.indexOf('  function setMode(mode) {');

if (drawStartIdx !== -1 && drawEndIdx !== -1) {
  code = code.substring(0, drawStartIdx) + newDrawScreen + '\n\n' + code.substring(drawEndIdx);
  console.log('Replaced drawAnalyticsScreen successfully.');
} else {
  console.error('Could not find drawAnalyticsScreen boundary.');
}

// 4. Update modular groups in buildUnifiedAssembly
const oldAssemblyInit = `    // Initialize Modular Groups
    groupMouthpiece = new THREE.Group(); groupMouthpiece.name = "Group_Mouthpiece";
    groupIntakeChamber = new THREE.Group(); groupIntakeChamber.name = "Group_Intake_Chamber";
    groupLogicGate = new THREE.Group(); groupLogicGate.name = "Group_Logic_Gate";
    groupUpperBridgeAero = new THREE.Group(); groupUpperBridgeAero.name = "Group_Upper_Bridge_AeroCapture";
    groupPumps = new THREE.Group(); groupPumps.name = "Group_Pumps";
    groupSensorPlumbing = new THREE.Group(); groupSensorPlumbing.name = "Group_Sensor_Plumbing";
    groupElectronics = new THREE.Group(); groupElectronics.name = "Group_Electronics";
    reservoirRackGroup = new THREE.Group(); reservoirRackGroup.name = "Group_Reservoir_Rack";
    wireHarnessGroup = new THREE.Group(); wireHarnessGroup.name = "Group_Wire_Harness";
    clampGroup = new THREE.Group(); clampGroup.name = "Group_Wire_Clamps";`;

const newAssemblyInit = `    // Initialize Modular Groups
    groupMouthpiece = new THREE.Group(); groupMouthpiece.name = "Group_Mouthpiece";
    groupIntakeChamber = new THREE.Group(); groupIntakeChamber.name = "Group_Intake_Chamber";
    groupStokesTrap = new THREE.Group(); groupStokesTrap.name = "Group_Stokes_Trap";
    groupLogicGate = new THREE.Group(); groupLogicGate.name = "Group_Logic_Gate";
    groupUpperBridgeAero = new THREE.Group(); groupUpperBridgeAero.name = "Group_Upper_Bridge_AeroCapture";
    groupPumps = new THREE.Group(); groupPumps.name = "Group_Pumps";
    groupSensorPlumbing = new THREE.Group(); groupSensorPlumbing.name = "Group_Sensor_Plumbing";
    groupADG704 = new THREE.Group(); groupADG704.name = "Group_Tier1_ADG704";
    groupADuCM355 = new THREE.Group(); groupADuCM355.name = "Group_Tier2_ADuCM355";
    groupCM5 = new THREE.Group(); groupCM5.name = "Group_Tier3_CM5";
    reservoirRackGroup = new THREE.Group(); reservoirRackGroup.name = "Group_Reservoir_Rack";
    wireHarnessGroup = new THREE.Group(); wireHarnessGroup.name = "Group_Wire_Harness";
    clampGroup = new THREE.Group(); clampGroup.name = "Group_Wire_Clamps";`;

if (code.includes(oldAssemblyInit)) {
  code = code.replace(oldAssemblyInit, newAssemblyInit);
}

// Map subassembly meshes
code = code.replace(/fullAssemblyGroup\.add\(sfmGroup\);/g, 'groupIntakeChamber.add(sfmGroup);');
code = code.replace(/fullAssemblyGroup\.add\(shtGroup\);/g, 'groupIntakeChamber.add(shtGroup);');
code = code.replace(/fullAssemblyGroup\.add\(arrowBackStep\);/g, 'groupIntakeChamber.add(arrowBackStep);');
code = code.replace(/fullAssemblyGroup\.add\(arrowConeOuter\);/g, 'groupIntakeChamber.add(arrowConeOuter);');
code = code.replace(/fullAssemblyGroup\.add\(arrowConeInner\);/g, 'groupIntakeChamber.add(arrowConeInner);');
code = code.replace(/fullAssemblyGroup\.add\(throatOuter\);/g, 'groupIntakeChamber.add(throatOuter);');
code = code.replace(/fullAssemblyGroup\.add\(throatInner\);/g, 'groupIntakeChamber.add(throatInner);');

// Stokes trap
code = code.replace(/fullAssemblyGroup\.add\(wasteBoxOuter\);/g, 'groupStokesTrap.add(wasteBoxOuter);');
code = code.replace(/fullAssemblyGroup\.add\(wasteBoxInner\);/g, 'groupStokesTrap.add(wasteBoxInner);');
code = code.replace(/fullAssemblyGroup\.add\(sapTop\);/g, 'groupStokesTrap.add(sapTop);');
code = code.replace(/fullAssemblyGroup\.add\(sapBottom\);/g, 'groupStokesTrap.add(sapBottom);');
code = code.replace(/fullAssemblyGroup\.add\(sapRear\);/g, 'groupStokesTrap.add(sapRear);');
code = code.replace(/fullAssemblyGroup\.add\(sapSide1\);/g, 'groupStokesTrap.add(sapSide1);');
code = code.replace(/fullAssemblyGroup\.add\(sapSide2\);/g, 'groupStokesTrap.add(sapSide2);');

// Logic Gate
code = code.replace(/fullAssemblyGroup\.add\(vertIntakeOuter\);/g, 'groupLogicGate.add(vertIntakeOuter);');
code = code.replace(/fullAssemblyGroup\.add\(vertIntakeInner\);/g, 'groupLogicGate.add(vertIntakeInner);');
code = code.replace(/fullAssemblyGroup\.add\(sdpGroup\);/g, 'groupLogicGate.add(sdpGroup);');
code = code.replace(/fullAssemblyGroup\.add\(logicHousingOuter\);/g, 'groupLogicGate.add(logicHousingOuter);');
code = code.replace(/fullAssemblyGroup\.add\(logicHousingInner\);/g, 'groupLogicGate.add(logicHousingInner);');
code = code.replace(/fullAssemblyGroup\.add\(scdGroup\);/g, 'groupLogicGate.add(scdGroup);');
code = code.replace(/fullAssemblyGroup\.add\(luminGroup\);/g, 'groupLogicGate.add(luminGroup);');

// Upper Bridge & AeroCapture
code = code.replace(/fullAssemblyGroup\.add\(bridgeOuter\);/g, 'groupUpperBridgeAero.add(bridgeOuter);');
code = code.replace(/fullAssemblyGroup\.add\(bridgeInner\);/g, 'groupUpperBridgeAero.add(bridgeInner);');
code = code.replace(/fullAssemblyGroup\.add\(chOuter\);/g, 'groupUpperBridgeAero.add(chOuter);');
code = code.replace(/fullAssemblyGroup\.add\(chInner\);/g, 'groupUpperBridgeAero.add(chInner);');
code = code.replace(/fullAssemblyGroup\.add\(membrane\);/g, 'groupUpperBridgeAero.add(membrane);');
code = code.replace(/fullAssemblyGroup\.add\(membraneGrid\);/g, 'groupUpperBridgeAero.add(membraneGrid);');
code = code.replace(/fullAssemblyGroup\.add\(solventPinRed\);/g, 'groupUpperBridgeAero.add(solventPinRed);');
code = code.replace(/fullAssemblyGroup\.add\(solventPinBlack\);/g, 'groupUpperBridgeAero.add(solventPinBlack);');
code = code.replace(/fullAssemblyGroup\.add\(solventConnOuter\);/g, 'groupUpperBridgeAero.add(solventConnOuter);');
code = code.replace(/fullAssemblyGroup\.add\(solventConnInner\);/g, 'groupUpperBridgeAero.add(solventConnInner);');
code = code.replace(/fullAssemblyGroup\.add\(airPinRed\);/g, 'groupUpperBridgeAero.add(airPinRed);');
code = code.replace(/fullAssemblyGroup\.add\(airPinBlack\);/g, 'groupUpperBridgeAero.add(airPinBlack);');
code = code.replace(/fullAssemblyGroup\.add\(airConnOuter\);/g, 'groupUpperBridgeAero.add(airConnOuter);');
code = code.replace(/fullAssemblyGroup\.add\(airConnInner\);/g, 'groupUpperBridgeAero.add(airConnInner);');
code = code.replace(/fullAssemblyGroup\.add\(cleanPinRed\);/g, 'groupUpperBridgeAero.add(cleanPinRed);');
code = code.replace(/fullAssemblyGroup\.add\(cleanPinBlack\);/g, 'groupUpperBridgeAero.add(cleanPinBlack);');
code = code.replace(/fullAssemblyGroup\.add\(cleanConnOuter\);/g, 'groupUpperBridgeAero.add(cleanConnOuter);');
code = code.replace(/fullAssemblyGroup\.add\(cleanConnInner\);/g, 'groupUpperBridgeAero.add(cleanConnInner);');
code = code.replace(/fullAssemblyGroup\.add\(capTubeRearOuter\);/g, 'groupUpperBridgeAero.add(capTubeRearOuter);');
code = code.replace(/fullAssemblyGroup\.add\(capTubeRearInner\);/g, 'groupUpperBridgeAero.add(capTubeRearInner);');
code = code.replace(/fullAssemblyGroup\.add\(capValveBody\);/g, 'groupUpperBridgeAero.add(capValveBody);');
code = code.replace(/fullAssemblyGroup\.add\(capValveActuator\);/g, 'groupUpperBridgeAero.add(capValveActuator);');
code = code.replace(/fullAssemblyGroup\.add\(capTubeDrop2\);/g, 'groupUpperBridgeAero.add(capTubeDrop2);');
code = code.replace(/fullAssemblyGroup\.add\(capTubeDrop2Inner\);/g, 'groupUpperBridgeAero.add(capTubeDrop2Inner);');
code = code.replace(/fullAssemblyGroup\.add\(capTubeDrop3\);/g, 'groupUpperBridgeAero.add(capTubeDrop3);');
code = code.replace(/fullAssemblyGroup\.add\(capTubeDrop3Inner\);/g, 'groupUpperBridgeAero.add(capTubeDrop3Inner);');
code = code.replace(/fullAssemblyGroup\.add\(outletValveBody\);/g, 'groupUpperBridgeAero.add(outletValveBody);');
code = code.replace(/fullAssemblyGroup\.add\(outletValveActuator\);/g, 'groupUpperBridgeAero.add(outletValveActuator);');

// Sensor plumbing
code = code.replace(/fullAssemblyGroup\.add\(slfGroup\);/g, 'groupSensorPlumbing.add(slfGroup);');
code = code.replace(/fullAssemblyGroup\.add\(hscGroup\);/g, 'groupSensorPlumbing.add(hscGroup);');

// Electronics stack
code = code.replace(/fullAssemblyGroup\.add\(adgGroup\);/g, 'groupADG704.add(adgGroup);');
code = code.replace(/fullAssemblyGroup\.add\(mcuGroup\);/g, 'groupADuCM355.add(mcuGroup);');
code = code.replace(/fullAssemblyGroup\.add\(cm5Group\);/g, 'groupCM5.add(cm5Group);');

const oldAssemblyEnd = `    fullAssemblyGroup.add(groupMouthpiece);
    fullAssemblyGroup.add(groupIntakeChamber);
    fullAssemblyGroup.add(groupLogicGate);
    fullAssemblyGroup.add(groupUpperBridgeAero);
    fullAssemblyGroup.add(groupPumps);
    fullAssemblyGroup.add(groupSensorPlumbing);
    fullAssemblyGroup.add(groupElectronics);
    fullAssemblyGroup.add(reservoirRackGroup);
    fullAssemblyGroup.add(wireHarnessGroup);
    fullAssemblyGroup.add(clampGroup);`;

const newAssemblyEnd = `    fullAssemblyGroup.add(groupMouthpiece);
    fullAssemblyGroup.add(groupIntakeChamber);
    fullAssemblyGroup.add(groupStokesTrap);
    fullAssemblyGroup.add(groupLogicGate);
    fullAssemblyGroup.add(groupUpperBridgeAero);
    fullAssemblyGroup.add(groupPumps);
    fullAssemblyGroup.add(groupSensorPlumbing);
    fullAssemblyGroup.add(groupADG704);
    fullAssemblyGroup.add(groupADuCM355);
    fullAssemblyGroup.add(groupCM5);
    fullAssemblyGroup.add(reservoirRackGroup);
    fullAssemblyGroup.add(ribbon1Group);
    fullAssemblyGroup.add(ribbon2Group);
    fullAssemblyGroup.add(wireHarnessGroup);
    fullAssemblyGroup.add(clampGroup);`;

if (code.includes(oldAssemblyEnd)) {
  code = code.replace(oldAssemblyEnd, newAssemblyEnd);
}

// 5. Update buildOuterCase
const newBuildOuterCase = [
  '  function buildOuterCase() {',
  '    outerCaseGroup = new THREE.Group();',
  '    outerCaseGroup.name = "Outer_Protective_Case_Assembly";',
  '',
  '    const caseBezelMat = new THREE.MeshStandardMaterial({',
  '      color: 0x18181b,',
  '      roughness: 0.35,',
  '      metalness: 0.65,',
  '      transparent: true,',
  '      opacity: 1.0',
  '    });',
  '',
  '    const solarSubstrateMat = new THREE.MeshStandardMaterial({',
  '      color: 0x05070a,',
  '      roughness: 0.85,',
  '      metalness: 0.1,',
  '      transparent: true,',
  '      opacity: 1.0',
  '    });',
  '',
  '    const solarCornerMat = new THREE.MeshBasicMaterial({',
  '      color: 0x020617,',
  '      transparent: true,',
  '      opacity: 1.0',
  '    });',
  '',
  '    const displayBezelMat = new THREE.MeshBasicMaterial({',
  '      color: 0x09090b,',
  '      transparent: true,',
  '      opacity: 1.0',
  '    });',
  '',
  '    const screenFrameMat = new THREE.MeshStandardMaterial({',
  '      color: 0x18181b,',
  '      roughness: 0.35,',
  '      metalness: 0.40,',
  '      transparent: true,',
  '      opacity: 1.0',
  '    });',
  '',
  '    const cx = 28.0;',
  '    const cy = 20.0;',
  '    const cz = -14.0;',
  '    const W = 144.0;',
  '    const H = 104.0;',
  '    const D = 68.0;',
  '    const T = 2.0;',
  '',
  '    // 1. TOP FACE (Y = +Top) — Integrated Photovoltaic Solar Panel',
  '    faceTop = new THREE.Group();',
  '    faceTop.name = "Case_Face_Top";',
  '    faceTop.position.set(cx, cy + H / 2, cz);',
  '    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), outerCaseMat);',
  '    faceTop.add(topPlate);',
  '',
  '    // Dedicated Photovoltaic Solar Panel Assembly',
  '    const solarPanelGroup = new THREE.Group();',
  '    solarPanelGroup.name = "Top_Photovoltaic_Solar_Panel";',
  '    solarPanelGroup.position.set(0, T / 2 + 0.3, 0);',
  '',
  '    const solarSubstrate = new THREE.Mesh(',
  '      new THREE.BoxGeometry(W - 2.0, 0.8, D - 2.0),',
  '      solarSubstrateMat',
  '    );',
  '    solarPanelGroup.add(solarSubstrate);',
  '',
  '    // 6 Columns x 3 Rows = 18 Monocrystalline Photovoltaic Silicon Cells',
  '    const cellW = 21.5;',
  '    const cellD = 19.5;',
  '    for (let col = 0; col < 6; col++) {',
  '      for (let row = 0; row < 3; row++) {',
  '        const cellX = -57.5 + col * 23.0;',
  '        const cellZ = -21.0 + row * 21.0;',
  '',
  '        const cell = new THREE.Mesh(',
  '          new THREE.BoxGeometry(cellW, 0.4, cellD),',
  '          solarCellMat',
  '        );',
  '        cell.position.set(cellX, 0.6, cellZ);',
  '        solarPanelGroup.add(cell);',
  '',
  '        // Silver Conductive Busbars',
  '        [-6.8, 0, 6.8].forEach(bx => {',
  '          const busbar = new THREE.Mesh(',
  '            new THREE.BoxGeometry(0.6, 0.45, cellD),',
  '            solarBusbarMat',
  '          );',
  '          busbar.position.set(cellX + bx, 0.62, cellZ);',
  '          solarPanelGroup.add(busbar);',
  '        });',
  '',
  '        // Anti-reflective corner chamfer accents',
  '        [-cellW / 2, cellW / 2].forEach(cxo => {',
  '          [-cellD / 2, cellD / 2].forEach(czo => {',
  '            const corner = new THREE.Mesh(',
  '              new THREE.BoxGeometry(1.5, 0.42, 1.5),',
  '              solarCornerMat',
  '            );',
  '            corner.position.set(cellX + cxo, 0.63, cellZ + czo);',
  '            solarPanelGroup.add(corner);',
  '          });',
  '        });',
  '      }',
  '    }',
  '',
  '    const solarGlass = new THREE.Mesh(',
  '      new THREE.BoxGeometry(W - 2.0, 0.5, D - 2.0),',
  '      solarGlassMat',
  '    );',
  '    solarGlass.position.set(0, 0.9, 0);',
  '    solarPanelGroup.add(solarGlass);',
  '',
  '    const frameRim = new THREE.Mesh(',
  '      new THREE.BoxGeometry(W, 1.8, D),',
  '      solarFrameMat',
  '    );',
  '    frameRim.position.set(0, 0.6, 0);',
  '    solarPanelGroup.add(frameRim);',
  '',
  '    tagObject(solarPanelGroup, "Integrated Solar Photovoltaic Panel", "Harvests ambient solar energy to recharge internal Li-Ion battery pack.");',
  '    faceTop.add(solarPanelGroup);',
  '    tagObject(faceTop, "Outer Case (Top Panel & Solar Array)", "Protective enclosure with integrated solar harvesting.");',
  '    outerCaseGroup.add(faceTop);',
  '',
  '    // 2. BOTTOM FACE (Y = -Bottom)',
  '    faceBottom = new THREE.Group();',
  '    faceBottom.name = "Case_Face_Bottom";',
  '    faceBottom.position.set(cx, cy - H / 2, cz);',
  '    const botPlate = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), outerCaseMat);',
  '    faceBottom.add(botPlate);',
  '    tagObject(faceBottom, "Outer Case (Bottom Panel)", "Protective structural bottom enclosure.");',
  '    outerCaseGroup.add(faceBottom);',
  '',
  '    // 3. LEFT FACE (X = -Left) — Breath Intake Port & Through-Hole',
  '    faceLeft = new THREE.Group();',
  '    faceLeft.name = "Case_Face_Left";',
  '    faceLeft.position.set(cx - W / 2, cy, cz);',
  '    const leftPlate = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerCaseMat);',
  '    faceLeft.add(leftPlate);',
  '',
  '    const inletPortGroup = new THREE.Group();',
  '    inletPortGroup.position.set(0, 17.0 - cy, 14.0);',
  '',
  '    const rimLeft = new THREE.Mesh(new THREE.TorusGeometry(9.6, 1.2, 16, 32), caseBezelMat);',
  '    rimLeft.rotation.y = Math.PI / 2;',
  '    inletPortGroup.add(rimLeft);',
  '',
  '    const inletCollar = new THREE.Mesh(new THREE.CylinderGeometry(9.0, 9.0, 3.2, 32, 1, true), caseBezelMat);',
  '    inletCollar.rotation.z = Math.PI / 2;',
  '    inletPortGroup.add(inletCollar);',
  '',
  '    const inletBore = new THREE.Mesh(new THREE.CylinderGeometry(8.0, 8.0, 3.4, 32, 1, true), boreDarkMat);',
  '    inletBore.rotation.z = Math.PI / 2;',
  '    inletPortGroup.add(inletBore);',
  '',
  '    const inletFlangeRing = new THREE.Mesh(new THREE.RingGeometry(8.0, 9.6, 32), caseBezelMat);',
  '    inletFlangeRing.rotation.y = Math.PI / 2;',
  '    inletFlangeRing.position.set(-1.6, 0, 0);',
  '    inletPortGroup.add(inletFlangeRing);',
  '',
  '    tagObject(inletPortGroup, "Breath Intake Port", "Hermetically sealed port receiving breath airflow into internal flow channel.");',
  '    faceLeft.add(inletPortGroup);',
  '    tagObject(faceLeft, "Outer Case (Left Panel & Breath Intake Port)", "Sealed chassis panel with breath intake port.");',
  '    outerCaseGroup.add(faceLeft);',
  '',
  '    // 4. RIGHT FACE (X = +Right) — Exhaust & Waste Purge Outlet Port',
  '    faceRight = new THREE.Group();',
  '    faceRight.name = "Case_Face_Right";',
  '    faceRight.position.set(cx + W / 2, cy, cz);',
  '    const rightPlate = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerCaseMat);',
  '    faceRight.add(rightPlate);',
  '',
  '    const outletPortGroup = new THREE.Group();',
  '    outletPortGroup.position.set(0, 36.5 - cy, 14.0);',
  '',
  '    const rimRight = new THREE.Mesh(new THREE.TorusGeometry(5.0, 1.0, 16, 32), caseBezelMat);',
  '    rimRight.rotation.y = Math.PI / 2;',
  '    outletPortGroup.add(rimRight);',
  '',
  '    const outletCollar = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 3.2, 32, 1, true), caseBezelMat);',
  '    outletCollar.rotation.z = Math.PI / 2;',
  '    outletPortGroup.add(outletCollar);',
  '',
  '    const outletBore = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 3.4, 32, 1, true), boreDarkMat);',
  '    outletBore.rotation.z = Math.PI / 2;',
  '    outletPortGroup.add(outletBore);',
  '',
  '    const outletGrille = new THREE.Mesh(new THREE.CircleGeometry(3.5, 16), new THREE.MeshStandardMaterial({',
  '      color: 0x52525b,',
  '      metalness: 0.9,',
  '      roughness: 0.3,',
  '      wireframe: true',
  '    }));',
  '    outletGrille.rotation.y = Math.PI / 2;',
  '    outletGrille.position.set(1.6, 0, 0);',
  '    outletPortGroup.add(outletGrille);',
  '',
  '    tagObject(outletPortGroup, "Exhaust & Purge Outlet Port", "Vents filtered breath air and waste purge effluent.");',
  '    faceRight.add(outletPortGroup);',
  '    tagObject(faceRight, "Outer Case (Right Panel & Exhaust Outlet)", "Sealed chassis panel with exhaust purge outlet.");',
  '    outerCaseGroup.add(faceRight);',
  '',
  '    // 5. BACK FACE (Z = -Back) — Clean Solid Rear Protective Panel',
  '    faceBack = new THREE.Group();',
  '    faceBack.name = "Case_Face_Back";',
  '    faceBack.position.set(cx, cy, cz - D / 2);',
  '    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), outerCaseMat);',
  '    faceBack.add(backPlate);',
  '    tagObject(faceBack, "Outer Case (Rear Panel)", "Reinforced protective rear enclosure.");',
  '    outerCaseGroup.add(faceBack);',
  '',
  '    // 6. FRONT FACE (Z = +Front) — Left Half Chassis Panel & Right Half Touch Display',
  '    faceFront = new THREE.Group();',
  '    faceFront.name = "Case_Face_Front";',
  '    faceFront.position.set(cx, cy, cz + D / 2);',
  '',
  '    // (A) LEFT HALF: PROTECTIVE FRONT CHASSIS PANEL (X: -72 to 0, centered at X = -35.0)',
  '    const leftChassisGroup = new THREE.Group();',
  '    leftChassisGroup.position.set(-35.0, 0, 0);',
  '',
  '    const leftFrontPlate = new THREE.Mesh(new THREE.BoxGeometry(68.0, H - 2.0, T), outerCaseMat);',
  '    leftChassisGroup.add(leftFrontPlate);',
  '',
  '    // Subtle dark recessed badge',
  '    const badgePlate = new THREE.Mesh(',
  '      new THREE.BoxGeometry(52.0, 16.0, 0.8),',
  '      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5, metalness: 0.6 })',
  '    );',
  '    badgePlate.position.set(0, 32.0, T / 2 + 0.4);',
  '    leftChassisGroup.add(badgePlate);',
  '',
  '    // Status Diagnostic Multi-LED bar',
  '    const ledBar = new THREE.Mesh(',
  '      new THREE.BoxGeometry(40.0, 3.0, 0.6),',
  '      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1, emissive: 0xffffff, emissiveIntensity: 0.8 })',
  '    );',
  '    ledBar.position.set(0, 16.0, T / 2 + 0.3);',
  '    leftChassisGroup.add(ledBar);',
  '',
  '    // Pneumatic Intake Guidance Ring / Acoustic Grille',
  '    const guideRing = new THREE.Mesh(',
  '      new THREE.TorusGeometry(12.0, 1.2, 16, 32),',
  '      new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.4, metalness: 0.5 })',
  '    );',
  '    guideRing.position.set(0, -16.0, T / 2 + 0.6);',
  '    leftChassisGroup.add(guideRing);',
  '',
  '    tagObject(leftChassisGroup, "Front Protective Chassis Panel", "Solid composite front enclosure with diagnostic indicators.");',
  '    faceFront.add(leftChassisGroup);',
  '',
  '    // (B) RIGHT HALF: HIGH-RESOLUTION TOUCH DISPLAY (X: 0 to +72, centered at X = +35.0)',
  '    const rightScreenGroup = new THREE.Group();',
  '    rightScreenGroup.position.set(35.0, 0, 0);',
  '',
  '    const bezel = new THREE.Mesh(new THREE.BoxGeometry(66.0, 98.0, 1.8), displayBezelMat);',
  '    bezel.position.set(0, 0, -0.9);',
  '    rightScreenGroup.add(bezel);',
  '',
  '    screenFaceMat = new THREE.MeshBasicMaterial({',
  '      map: screenTexture,',
  '      toneMapped: false,',
  '      transparent: true,',
  '      opacity: 1.0',
  '    });',
  '    const screen = new THREE.Mesh(new THREE.PlaneGeometry(62.0, 94.0), screenFaceMat);',
  '    screen.position.set(0, 0, 0.08);',
  '    rightScreenGroup.add(screen);',
  '',
  '    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(68.0, 2.0, 2.0), screenFrameMat);',
  '    frameTop.position.set(0, 49.0, 0);',
  '    rightScreenGroup.add(frameTop);',
  '',
  '    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(68.0, 2.0, 2.0), screenFrameMat);',
  '    frameBot.position.set(0, -49.0, 0);',
  '    rightScreenGroup.add(frameBot);',
  '',
  '    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(2.0, 100.0, 2.0), screenFrameMat);',
  '    frameLeft.position.set(-33.0, 0, 0);',
  '    rightScreenGroup.add(frameLeft);',
  '',
  '    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(2.0, 100.0, 2.0), screenFrameMat);',
  '    frameRight.position.set(33.0, 0, 0);',
  '    rightScreenGroup.add(frameRight);',
  '',
  '    tagObject(rightScreenGroup, "Front Analytics Touchscreen", "Real-time tactical breath telemetry and sensor readout.");',
  '    faceFront.add(rightScreenGroup);',
  '',
  '    // Rear Touch Display Driver Circuit & Straight DSI Ribbon Interconnect',
  '    const driverMat = new THREE.MeshStandardMaterial({',
  '      color: 0x18181b,',
  '      roughness: 0.70,',
  '      metalness: 0.20',
  '    });',
  '',
  '    const driverBoard = new THREE.Mesh(new THREE.BoxGeometry(36.0, 24.0, 3.0), driverMat);',
  '    driverBoard.position.set(35.0, -11.0, -4.0);',
  '    tagObject(driverBoard, "Display Driver Controller Board", "Drives front high-resolution touch UI and connects straight to CM5 motherboard.");',
  '    faceFront.add(driverBoard);',
  '',
  '    const driverIc = new THREE.Mesh(',
  '      new THREE.BoxGeometry(12.0, 12.0, 0.8),',
  '      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 })',
  '    );',
  '    driverIc.position.set(35.0, -11.0, -2.4);',
  '    faceFront.add(driverIc);',
  '',
  '    const fpcConn = new THREE.Mesh(',
  '      new THREE.BoxGeometry(18.0, 3.6, 1.2),',
  '      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.80 })',
  '    );',
  '    fpcConn.position.set(35.0, -22.0, -2.4);',
  '    faceFront.add(fpcConn);',
  '',
  '    // Straight DSI Ribbon Cable from Screen Driver Board down to CM5 Motherboard',
  '    const ribbon3Spine = [',
  '      new THREE.Vector3(35.0, -22.0, -2.4),',
  '      new THREE.Vector3(35.0, -28.0, -4.0),',
  '      new THREE.Vector3(35.0, -34.5, -9.5),',
  '      new THREE.Vector3(35.0, -40.5, -16.5),',
  '      new THREE.Vector3(35.0, -45.25, -22.5)',
  '    ];',
  '    const ribbon3Curve = new THREE.CatmullRomCurve3(ribbon3Spine);',
  '    const ribbon3Samples = ribbon3Curve.getPoints(32);',
  '',
  '    const ribbon3Geom = new THREE.BufferGeometry();',
  '    const r3Pos = [];',
  '    const r3Indices = [];',
  '    const rWidth = 6.0;',
  '',
  '    ribbon3Samples.forEach((pt, i) => {',
  '      r3Pos.push(pt.x - rWidth, pt.y, pt.z);',
  '      r3Pos.push(pt.x + rWidth, pt.y, pt.z);',
  '',
  '      if (i < ribbon3Samples.length - 1) {',
  '        const base = i * 2;',
  '        r3Indices.push(base, base + 1, base + 2);',
  '        r3Indices.push(base + 1, base + 3, base + 2);',
  '      } ',
  '    });',
  '',
  '    ribbon3Geom.setAttribute("position", new THREE.Float32BufferAttribute(r3Pos, 3));',
  '    ribbon3Geom.setIndex(r3Indices);',
  '    ribbon3Geom.computeVertexNormals();',
  '',
  '    const ribbon3Mesh = new THREE.Mesh(ribbon3Geom, kaptonMat);',
  '    faceFront.add(ribbon3Mesh);',
  '',
  '    tagObject(faceFront, "Front Assembly (Chassis & Touchscreen)", "Modular front panel featuring tactical telemetry touch display.");',
  '    outerCaseGroup.add(faceFront);',
  '',
  '    scene.add(outerCaseGroup);',
  '  }'
].join('\n');

const buildCaseStartIdx = code.indexOf('  function buildOuterCase() {');
const buildCaseEndIdx = code.indexOf('  function toggleCase(forceState = null) {');

if (buildCaseStartIdx !== -1 && buildCaseEndIdx !== -1) {
  code = code.substring(0, buildCaseStartIdx) + newBuildOuterCase + '\n\n' + code.substring(buildCaseEndIdx);
  console.log('Replaced buildOuterCase successfully.');
} else {
  console.error('Could not find buildOuterCase boundary.');
}

// 6. Update toggleSpreadParts
const newToggleSpread = [
  '  function toggleSpreadParts() {',
  '    isPartsSpread = !isPartsSpread;',
  '',
  '    if (window.gsap) {',
  '      if (isPartsSpread) {',
  '        if (!isCaseOpen) toggleCase(true);',
  '',
  '        wireHarnessGroup.visible = false;',
  '        clampGroup.visible = false;',
  '        if (ribbon1Group) ribbon1Group.visible = false;',
  '        if (ribbon2Group) ribbon2Group.visible = false;',
  '',
  '        // 1. Single-use Mouthpiece: Displaces far to the left',
  '        if (!isMouthpieceEjected) gsap.to(groupMouthpiece.position, { x: -120, y: 0, z: 0, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 2. Intake Flow Chamber (SFM3300 + SHT45 + Intake Tube): Left-Front-Upper',
  '        gsap.to(groupIntakeChamber.position, { x: -75, y: 15, z: 40, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 3. Stokes Saliva Impaction Deflector & SAP Trap Box: Left-Rear-Lower',
  '        gsap.to(groupStokesTrap.position, { x: -75, y: -40, z: -45, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 4. Gas Logic Gating Chamber (SDP31 + SCD41 CO2 + LuminOx O2): Top-Left',
  '        gsap.to(groupLogicGate.position, { x: -40, y: 75, z: 15, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 5. Upper Horizontal Bridge, AeroCapture 21-Nozzle Impaction Grid & Valves: Top-Right',
  '        gsap.to(groupUpperBridgeAero.position, { x: 55, y: 75, z: 20, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 6. Microfluidic Precision Pumps: Deep Center-Rear',
  '        gsap.to(groupPumps.position, { x: 0, y: 45, z: -85, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 7. Reagent & Waste Cartridge Bay: Deep Front-Lower',
  '        gsap.to(reservoirRackGroup.position, { x: -55, y: -65, z: 65, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 8. Sensirion SLF3S Liquid Flow & Honeywell HSC Pressure Sensors: Right-Rear',
  '        gsap.to(groupSensorPlumbing.position, { x: 65, y: -5, z: -65, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 9. Tier 1: ADG704 Multiplexer & NanoMIP Sensor Well: Right Upper',
  '        gsap.to(groupADG704.position, { x: 95, y: 35, z: -15, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 10. Tier 2: ADuCM355 Potentiostat Motherboard: Right Mid',
  '        gsap.to(groupADuCM355.position, { x: 95, y: -20, z: -15, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 11. Tier 3: Raspberry Pi CM5 Master Computer: Right Lower',
  '        gsap.to(groupCM5.position, { x: 95, y: -75, z: -25, duration: 1.0, ease: "power2.out" });',
  '',
  '        // 12. Exploded Outer Protective Chassis Faces',
  '        const cx = 28.0, cy = 20.0, cz = -14.0, W = 144.0, H = 104.0, D = 68.0;',
  '        gsap.to(faceFront.position, { z: cz + D / 2 + 75, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(faceBack.position, { z: cz - D / 2 - 75, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(faceTop.position, { y: cy + H / 2 + 65, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(faceBottom.position, { y: cy - H / 2 - 65, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(faceLeft.position, { x: cx - W / 2 - 65, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(faceRight.position, { x: cx + W / 2 + 65, duration: 1.0, ease: "power2.out" });',
  '',
  '        labelSpread.textContent = "Reassemble Parts";',
  '        btnToggleSpread.classList.add("active");',
  '      } else {',
  '        if (!isMouthpieceEjected) gsap.to(groupMouthpiece.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupIntakeChamber.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupStokesTrap.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupLogicGate.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupUpperBridgeAero.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupPumps.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(reservoirRackGroup.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupSensorPlumbing.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupADG704.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupADuCM355.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(groupCM5.position, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.out" });',
  '',
  '        const cx = 28.0, cy = 20.0, cz = -14.0, W = 144.0, H = 104.0, D = 68.0;',
  '        gsap.to(faceFront.position, { x: cx, y: cy, z: cz + D / 2, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(faceBack.position, { x: cx, y: cy, z: cz - D / 2, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(faceTop.position, { x: cx, y: cy + H / 2, z: cz, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(faceBottom.position, { x: cx, y: cy - H / 2, z: cz, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(faceLeft.position, { x: cx - W / 2, y: cy, z: cz, duration: 0.8, ease: "power2.out" });',
  '        gsap.to(faceRight.position, { x: cx + W / 2, y: cy, z: cz, duration: 0.8, ease: "power2.out", onComplete: () => {',
  '          if (isWiresVisible) {',
  '            wireHarnessGroup.visible = true;',
  '            clampGroup.visible = true;',
  '            if (ribbon1Group) ribbon1Group.visible = true;',
  '            if (ribbon2Group) ribbon2Group.visible = true;',
  '          }',
  '        }});',
  '',
  '        labelSpread.textContent = "Spread Parts";',
  '        btnToggleSpread.classList.remove("active");',
  '      }',
  '    }',
  '  }'
].join('\n');

const spreadStartIdx = code.indexOf('  function toggleSpreadParts() {');
const spreadEndIdx = code.indexOf('  function toggleWires() {');

if (spreadStartIdx !== -1 && spreadEndIdx !== -1) {
  code = code.substring(0, spreadStartIdx) + newToggleSpread + '\n\n' + code.substring(spreadEndIdx);
  console.log('Replaced toggleSpreadParts successfully.');
} else {
  console.error('Could not find toggleSpreadParts boundary.');
}

fs.writeFileSync('app.js', code, 'utf8');
console.log('Successfully updated app.js! New length:', code.length);
