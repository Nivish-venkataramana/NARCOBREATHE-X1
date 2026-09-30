const fs = require('fs');

let code = fs.readFileSync('app.js', 'utf8');

// 1. Top declarations
const oldTopDeclRegex = /\/\/ Modular Sub-Groups for Exploded View & Hierarchy[\s\S]*?let ribbon1Group, ribbon2Group, wireHarnessGroup, clampGroup, outerCaseGroup;/;

const newTopDecl = `// Modular Sub-Groups for Full Independent Exploded CAD View
  let groupMouthpiece, groupSFM3300, groupSHT45, groupIntakeTube, groupStokesCone, groupStokesTrap;
  let groupUpwardChimney, groupSDP31, groupLogicHousing, groupSCD41, groupLuminOx;
  let groupBridgeChannel, groupAeroGrid, groupFluidPins, groupPneumaticValves;
  let groupPumpSolvent, groupPumpAir, groupPumpClean;
  let groupCartridgeRack, groupCartridgeSolvent, groupCartridgeClean, groupCartridgeWaste;
  let groupDropPlumbing, groupSLF3S, groupHSC;
  let groupADG704, groupADuCM355, groupCM5;
  let fluidTubingGroup, ribbon1Group, ribbon2Group, wireHarnessGroup, clampGroup, outerCaseGroup;`;

code = code.replace(oldTopDeclRegex, newTopDecl);

// 2. Initialize Sub-Groups inside buildUnifiedAssembly
const oldInitGroupsRegex = /\/\/ Initialize Modular Groups[\s\S]*?clampGroup = new THREE\.Group\(\); clampGroup\.name = "Group_Wire_Clamps";/;

const newInitGroups = `// Initialize Modular Sub-Groups for Complete Individual Separation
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
    groupAeroGrid = new THREE.Group(); groupAeroGrid.name = "Group_AeroCapture_Grid";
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
    clampGroup = new THREE.Group(); clampGroup.name = "Group_Wire_Clamps";`;

code = code.replace(oldInitGroupsRegex, newInitGroups);

// 3. Assign individual meshes to their specific modular sub-groups

// (A) Intake & Pneumatics
code = code.replace(/groupIntakeChamber\.add\(sfmGroup\);/g, 'groupSFM3300.add(sfmGroup);');
code = code.replace(/groupIntakeChamber\.add\(shtGroup\);/g, 'groupSHT45.add(shtGroup);');
code = code.replace(/groupIntakeChamber\.add\(arrowBackStep\);/g, 'groupIntakeTube.add(arrowBackStep);');
code = code.replace(/groupIntakeChamber\.add\(arrowConeOuter\);/g, 'groupStokesCone.add(arrowConeOuter);');
code = code.replace(/groupIntakeChamber\.add\(arrowConeInner\);/g, 'groupStokesCone.add(arrowConeInner);');
code = code.replace(/groupIntakeChamber\.add\(throatOuter\);/g, 'groupIntakeTube.add(throatOuter);');
code = code.replace(/groupIntakeChamber\.add\(throatInner\);/g, 'groupIntakeTube.add(throatInner);');

// (B) Logic & Capnography
code = code.replace(/groupLogicGate\.add\(vertIntakeOuter\);/g, 'groupUpwardChimney.add(vertIntakeOuter);');
code = code.replace(/groupLogicGate\.add\(vertIntakeInner\);/g, 'groupUpwardChimney.add(vertIntakeInner);');
code = code.replace(/groupLogicGate\.add\(sdpGroup\);/g, 'groupSDP31.add(sdpGroup);');
code = code.replace(/groupLogicGate\.add\(logicHousingOuter\);/g, 'groupLogicHousing.add(logicHousingOuter);');
code = code.replace(/groupLogicGate\.add\(logicHousingInner\);/g, 'groupLogicHousing.add(logicHousingInner);');
code = code.replace(/groupLogicGate\.add\(scdGroup\);/g, 'groupSCD41.add(scdGroup);');
code = code.replace(/groupLogicGate\.add\(luminGroup\);/g, 'groupLuminOx.add(luminGroup);');

// (C) AeroCapture & Valves
code = code.replace(/groupUpperBridgeAero\.add\(bridgeOuter\);/g, 'groupBridgeChannel.add(bridgeOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(bridgeInner\);/g, 'groupBridgeChannel.add(bridgeInner);');
code = code.replace(/groupUpperBridgeAero\.add\(chOuter\);/g, 'groupBridgeChannel.add(chOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(chInner\);/g, 'groupBridgeChannel.add(chInner);');
code = code.replace(/groupUpperBridgeAero\.add\(membrane\);/g, 'groupAeroGrid.add(membrane);');
code = code.replace(/groupUpperBridgeAero\.add\(membraneGrid\);/g, 'groupAeroGrid.add(membraneGrid);');
code = code.replace(/groupUpperBridgeAero\.add\(solventPinRed\);/g, 'groupFluidPins.add(solventPinRed);');
code = code.replace(/groupUpperBridgeAero\.add\(solventPinBlack\);/g, 'groupFluidPins.add(solventPinBlack);');
code = code.replace(/groupUpperBridgeAero\.add\(solventConnOuter\);/g, 'groupFluidPins.add(solventConnOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(solventConnInner\);/g, 'groupFluidPins.add(solventConnInner);');
code = code.replace(/groupUpperBridgeAero\.add\(airPinRed\);/g, 'groupFluidPins.add(airPinRed);');
code = code.replace(/groupUpperBridgeAero\.add\(airPinBlack\);/g, 'groupFluidPins.add(airPinBlack);');
code = code.replace(/groupUpperBridgeAero\.add\(airConnOuter\);/g, 'groupFluidPins.add(airConnOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(airConnInner\);/g, 'groupFluidPins.add(airConnInner);');
code = code.replace(/groupUpperBridgeAero\.add\(cleanPinRed\);/g, 'groupFluidPins.add(cleanPinRed);');
code = code.replace(/groupUpperBridgeAero\.add\(cleanPinBlack\);/g, 'groupFluidPins.add(cleanPinBlack);');
code = code.replace(/groupUpperBridgeAero\.add\(cleanConnOuter\);/g, 'groupFluidPins.add(cleanConnOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(cleanConnInner\);/g, 'groupFluidPins.add(cleanConnInner);');
code = code.replace(/groupUpperBridgeAero\.add\(capTubeRearOuter\);/g, 'groupDropPlumbing.add(capTubeRearOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(capTubeRearInner\);/g, 'groupDropPlumbing.add(capTubeRearInner);');
code = code.replace(/groupUpperBridgeAero\.add\(capValveBody\);/g, 'groupPneumaticValves.add(capValveBody);');
code = code.replace(/groupUpperBridgeAero\.add\(capValveActuator\);/g, 'groupPneumaticValves.add(capValveActuator);');
code = code.replace(/groupUpperBridgeAero\.add\(capTubeDrop2\);/g, 'groupDropPlumbing.add(capTubeDrop2);');
code = code.replace(/groupUpperBridgeAero\.add\(capTubeDrop2Inner\);/g, 'groupDropPlumbing.add(capTubeDrop2Inner);');
code = code.replace(/groupUpperBridgeAero\.add\(capTubeDrop3\);/g, 'groupDropPlumbing.add(capTubeDrop3);');
code = code.replace(/groupUpperBridgeAero\.add\(capTubeDrop3Inner\);/g, 'groupDropPlumbing.add(capTubeDrop3Inner);');
code = code.replace(/groupUpperBridgeAero\.add\(outletValveBody\);/g, 'groupPneumaticValves.add(outletValveBody);');
code = code.replace(/groupUpperBridgeAero\.add\(outletValveActuator\);/g, 'groupPneumaticValves.add(outletValveActuator);');

// (D) Pumps
code = code.replace(/groupPumps\.add\(solventPump\);/g, 'groupPumpSolvent.add(solventPump);');
code = code.replace(/groupPumps\.add\(airPump\);/g, 'groupPumpAir.add(airPump);');
code = code.replace(/groupPumps\.add\(cleanPump\);/g, 'groupPumpClean.add(cleanPump);');

// (E) Reagent Rack & 3 Cartridges
code = code.replace(/reservoirRackGroup\.add\(rackBase\);/g, 'groupCartridgeRack.add(rackBase);');
code = code.replace(/reservoirRackGroup\.add\(collar\);/g, 'groupCartridgeRack.add(collar);');
code = code.replace(/reservoirRackGroup\.add\(solventCartridge\);/g, 'groupCartridgeSolvent.add(solventCartridge);');
code = code.replace(/reservoirRackGroup\.add\(cleaningCartridge\);/g, 'groupCartridgeClean.add(cleaningCartridge);');
code = code.replace(/reservoirRackGroup\.add\(wasteCartridge\);/g, 'groupCartridgeWaste.add(wasteCartridge);');

// (F) Fluidic Tubing additions
code = code.replace(/fullAssemblyGroup\.add\(createFluidTube\(/g, 'fluidTubingGroup.add(createFluidTube(');

// (G) Liquid Sensors & Multiplexer
code = code.replace(/groupSensorPlumbing\.add\(slfGroup\);/g, 'groupSLF3S.add(slfGroup);');
code = code.replace(/groupSensorPlumbing\.add\(hscGroup\);/g, 'groupHSC.add(hscGroup);');
code = code.replace(/groupSensorPlumbing\.add\(adgGroup\);/g, 'groupADG704.add(adgGroup);');

// 4. Assembly end additions
const oldAssemblyEndRegex = /fullAssemblyGroup\.add\(groupMouthpiece\);[\s\S]*?fullAssemblyGroup\.add\(clampGroup\);/;

const newAssemblyEnd = `fullAssemblyGroup.add(groupMouthpiece);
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
    fullAssemblyGroup.add(groupAeroGrid);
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
    fullAssemblyGroup.add(clampGroup);`;

code = code.replace(oldAssemblyEndRegex, newAssemblyEnd);

// 5. Update toggleSpreadParts with dedicated vectors for EVERY component
const newToggleSpread = [
  '  function toggleSpreadParts() {',
  '    isPartsSpread = !isPartsSpread;',
  '',
  '    if (window.gsap) {',
  '      if (isPartsSpread) {',
  '        outerCaseGroup.visible = true;',
  '',
  '        wireHarnessGroup.visible = false;',
  '        clampGroup.visible = false;',
  '        if (fluidTubingGroup) fluidTubingGroup.visible = false;',
  '        if (ribbon1Group) ribbon1Group.visible = false;',
  '        if (ribbon2Group) ribbon2Group.visible = false;',
  '',
  '        // 1. Pneumatic Intake Train',
  '        if (!isMouthpieceEjected) gsap.to(groupMouthpiece.position, { x: -170, y: 0, z: 0, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupSFM3300.position, { x: -120, y: 15, z: 25, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupSHT45.position, { x: -85, y: 45, z: 30, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupIntakeTube.position, { x: -80, y: 0, z: 0, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupStokesCone.position, { x: -45, y: -18, z: -10, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupStokesTrap.position, { x: -75, y: -60, z: -35, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 2. Gas Logic & Capnography Manifold',
  '        gsap.to(groupUpwardChimney.position, { x: -40, y: 52, z: 0, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupSDP31.position, { x: -70, y: 80, z: 30, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupLogicHousing.position, { x: -25, y: 98, z: 0, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupSCD41.position, { x: -60, y: 130, z: 20, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupLuminOx.position, { x: 15, y: 130, z: 20, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 3. AeroCapture Grid, Bridge & Valves',
  '        gsap.to(groupBridgeChannel.position, { x: 45, y: 85, z: 0, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupAeroGrid.position, { x: 45, y: 125, z: 30, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupFluidPins.position, { x: 20, y: 105, z: 35, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupPneumaticValves.position, { x: 85, y: 105, z: 15, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 4. Microfluidic Pumps',
  '        gsap.to(groupPumpSolvent.position, { x: -20, y: 55, z: -80, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupPumpAir.position, { x: 15, y: 55, z: -80, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupPumpClean.position, { x: 50, y: 55, z: -80, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 5. Reagent Bay & 3 Individual Cartridges',
  '        gsap.to(groupCartridgeRack.position, { x: -55, y: -95, z: 45, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupCartridgeSolvent.position, { x: -90, y: -60, z: 65, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupCartridgeClean.position, { x: -55, y: -60, z: 65, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupCartridgeWaste.position, { x: -20, y: -60, z: 65, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 6. Fluid Plumbing & Liquid Sensors',
  '        gsap.to(groupDropPlumbing.position, { x: 70, y: 35, z: -50, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupSLF3S.position, { x: 70, y: 0, z: -60, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupHSC.position, { x: 70, y: -40, z: -60, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 7. 3-Tier Electronics Stack',
  '        gsap.to(groupADG704.position, { x: 115, y: 38, z: -15, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupADuCM355.position, { x: 115, y: -18, z: -15, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupCM5.position, { x: 115, y: -75, z: -25, duration: 1.1, ease: "power2.out" });',
  '',
  '        // 8. 6-Face Outer Protective Enclosure',
  '        const cx = 28.0, cy = 20.0, cz = -14.0, W = 144.0, H = 104.0, D = 68.0;',
  '        gsap.to(faceFront.position, { z: cz + D / 2 + 95, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(faceBack.position, { z: cz - D / 2 - 95, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(faceTop.position, { y: cy + H / 2 + 85, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(faceBottom.position, { y: cy - H / 2 - 85, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(faceLeft.position, { x: cx - W / 2 - 85, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(faceRight.position, { x: cx + W / 2 + 85, duration: 1.1, ease: "power2.out" });',
  '',
  '        // Smooth camera track for panoramic exploded CAD perspective',
  '        gsap.to(camera.position, { x: 55, y: 60, z: 300, duration: 1.2, ease: "power2.out" });',
  '        gsap.to(controls.target, { x: 20, y: 15, z: -5, duration: 1.2, ease: "power2.out" });',
  '',
  '        labelSpread.textContent = "Reassemble View";',
  '        btnToggleSpread.classList.add("active");',
  '      } else {',
  '        // Restore all components to unified resting positions',
  '        const allGroups = [',
  '          groupMouthpiece, groupSFM3300, groupSHT45, groupIntakeTube, groupStokesCone, groupStokesTrap,',
  '          groupUpwardChimney, groupSDP31, groupLogicHousing, groupSCD41, groupLuminOx,',
  '          groupBridgeChannel, groupAeroGrid, groupFluidPins, groupPneumaticValves,',
  '          groupPumpSolvent, groupPumpAir, groupPumpClean,',
  '          groupCartridgeRack, groupCartridgeSolvent, groupCartridgeClean, groupCartridgeWaste,',
  '          groupDropPlumbing, groupSLF3S, groupHSC,',
  '          groupADG704, groupADuCM355, groupCM5',
  '        ];',
  '',
  '        allGroups.forEach(grp => {',
  '          if (grp && (grp !== groupMouthpiece || !isMouthpieceEjected)) {',
  '            gsap.to(grp.position, { x: 0, y: 0, z: 0, duration: 0.9, ease: "power2.out" });',
  '          }',
  '        });',
  '',
  '        const cx = 28.0, cy = 20.0, cz = -14.0, W = 144.0, H = 104.0, D = 68.0;',
  '        gsap.to(faceFront.position, { x: cx, y: cy, z: cz + D / 2, duration: 0.9, ease: "power2.out" });',
  '        gsap.to(faceBack.position, { x: cx, y: cy, z: cz - D / 2, duration: 0.9, ease: "power2.out" });',
  '        gsap.to(faceTop.position, { x: cx, y: cy + H / 2, z: cz, duration: 0.9, ease: "power2.out" });',
  '        gsap.to(faceBottom.position, { x: cx, y: cy - H / 2, z: cz, duration: 0.9, ease: "power2.out" });',
  '        gsap.to(faceLeft.position, { x: cx - W / 2, y: cy, z: cz, duration: 0.9, ease: "power2.out" });',
  '        gsap.to(faceRight.position, { x: cx + W / 2, y: cy, z: cz, duration: 0.9, ease: "power2.out" });',
  '',
  '        // Restore inspection camera',
  '        gsap.to(camera.position, { x: 12, y: 28, z: 205, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(controls.target, { x: 12, y: 26, z: 0, duration: 1.0, ease: "power2.out", onComplete: () => {',
  '          if (isWiresVisible) {',
  '            wireHarnessGroup.visible = true;',
  '            clampGroup.visible = true;',
  '            if (fluidTubingGroup) fluidTubingGroup.visible = true;',
  '            if (ribbon1Group) ribbon1Group.visible = true;',
  '            if (ribbon2Group) ribbon2Group.visible = true;',
  '          }',
  '        }});',
  '',
  '        labelSpread.textContent = "Exploded View";',
  '        btnToggleSpread.classList.remove("active");',
  '      }',
  '    }',
  '  }'
].join('\n');

const spreadStartIdx = code.indexOf('  function toggleSpreadParts() {');
const spreadEndIdx = code.indexOf('  function toggleWires() {');

if (spreadStartIdx !== -1 && spreadEndIdx !== -1) {
  code = code.substring(0, spreadStartIdx) + newToggleSpread + '\n\n' + code.substring(spreadEndIdx);
  console.log('Replaced toggleSpreadParts with full component-level exploded view.');
}

fs.writeFileSync('app.js', code, 'utf8');
console.log('Successfully updated app.js with complete exploded view separation!');
