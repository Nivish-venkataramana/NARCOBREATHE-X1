const fs = require('fs');

let code = fs.readFileSync('app.js', 'utf8');

// 1. Ensure tagObject attaches to all children recursively
const oldTagObj = `  function tagObject(obj, name, use, action = null, type = 'part', id = null) {
    if (!obj) return;
    obj.userData = { name, use, action, type, id };
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData = { name, use, action, type, id };
      }
    });
  }`;

const newTagObj = `  function tagObject(obj, name, use, action = null, type = 'part', id = null) {
    if (!obj) return;
    obj.userData = { name, use, action, type, id };
    obj.traverse((child) => {
      child.userData = { name, use, action, type, id };
    });
  }`;

if (code.includes(oldTagObj)) {
  code = code.replace(oldTagObj, newTagObj);
}

// 2. Tag all individual pipes, valves, connectors, fittings, and tubes
const tagInsertions = [
  {
    target: `const capTubeRearOuter = new THREE.Mesh(`,
    action: `tagObject(capTubeRearOuter, "Eluted Sample Capillary Line", "Transfers dissolved drug analyte directly from collection membrane to sensor flow cell.");`
  },
  {
    target: `const capValveBody = new THREE.Mesh(`,
    action: `tagObject(capValveBody, "Capillary Solenoid Delivery Valve", "Regulates the transfer of dissolved sample from collection chamber to sensor.");`
  },
  {
    target: `const capValveActuator = new THREE.Mesh(`,
    action: `tagObject(capValveActuator, "Capillary Valve Actuator", "Electromagnetic solenoid driving micro-plunger flow gating.");`
  },
  {
    target: `const capTubeDrop2 = new THREE.Mesh(`,
    action: `tagObject(capTubeDrop2, "Sensor Interconnect Conduit", "Intermediate micro-channel connecting SLF3S flow sensor to HSC pressure transducer.");`
  },
  {
    target: `const capTubeDrop3 = new THREE.Mesh(`,
    action: `tagObject(capTubeDrop3, "NanoMIP Delivery Conduit", "Delivers eluted drug solution directly into the 8-well NanoMIP sensor array.");`
  },
  {
    target: `const lowerOutletOuter = new THREE.Mesh(`,
    action: `tagObject(lowerOutletOuter, "Exhaust & Purge Channel", "Exhaust conduit routing filtered air and cleaning effluent to outlet port.");`
  },
  {
    target: `const outletValveBody = new THREE.Mesh(`,
    action: `tagObject(outletValveBody, "Waste & Exhaust Purge Valve", "Controls expulsion of exhaust breath and flush buffer to waste reservoir.");`
  },
  {
    target: `const outletValveActuator = new THREE.Mesh(`,
    action: `tagObject(outletValveActuator, "Waste Valve Actuator", "High-speed solenoid actuator switching between sense and flush modes.");`
  }
];

tagInsertions.forEach(item => {
  if (code.includes(item.target) && !code.includes(item.action)) {
    code = code.replace(item.target, item.action + '\n    ' + item.target);
  }
});

// Also tag fluidic connector pins and fittings
if (!code.includes('tagObject(solventConnOuter')) {
  code = code.replace(
    `tagObject(groupFluidPins, "Fluidic & Pneumatic Connector Terminals", "Precision micro-ports interfacing elution solvent and air pulse delivery.");`,
    `tagObject(groupFluidPins, "Fluidic & Pneumatic Connector Terminals", "Precision micro-ports interfacing elution solvent and air pulse delivery.");
    tagObject(solventConnOuter, "Solvent Elution Fitting", "Sealed luer fitting coupling solvent pump to collection chamber.");
    tagObject(airConnOuter, "Air Purge Fitting", "Pressure-sealed connector for pneumatic purge pulses.");
    tagObject(cleanConnOuter, "Cleaning Wash Fitting", "Fluidic inlet port for automated channel decontamination buffer.");`
  );
}

// 3. Update onPointerMove to immediately find and display target part info with ZERO lag
const newOnPointerMove = [
  '  function onPointerMove(event) {',
  '    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;',
  '    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;',
  '',
  '    raycaster.setFromCamera(mouse, camera);',
  '',
  '    const interactables = [];',
  '    if (groupMouthpiece && groupMouthpiece.visible) interactables.push(groupMouthpiece);',
  '    // Outer case is ONLY interactable when NOT in exploded view and case is visible',
  '    if (outerCaseGroup && outerCaseGroup.visible && !isPartsSpread) interactables.push(outerCaseGroup);',
  '    if (fullAssemblyGroup && fullAssemblyGroup.visible) interactables.push(fullAssemblyGroup);',
  '',
  '    const intersects = raycaster.intersectObjects(interactables, true);',
  '',
  '    for (let i = 0; i < intersects.length; i++) {',
  '      let hit = intersects[i].object;',
  '      if (!hit || hit.visible === false) continue;',
  '',
  '      // Find nearest tagged ancestor',
  '      let curr = hit;',
  '      let data = null;',
  '      while (curr && curr !== scene && curr !== fullAssemblyGroup && curr !== outerCaseGroup) {',
  '        if (curr.userData && curr.userData.name) {',
  '          data = curr.userData;',
  '          break;',
  '        }',
  '        curr = curr.parent;',
  '      }',
  '',
  '      if (data && data.name) {',
  '        hoveredObject = curr || hit;',
  '        tooltipTitle.textContent = data.name;',
  '        tooltipUse.textContent = data.use || "";',
  '',
  '        partTooltip.style.left = `${event.clientX}px`;',
  '        partTooltip.style.top = `${event.clientY}px`;',
  '        partTooltip.classList.remove("hidden");',
  '',
  '        if (data.type === "mouthpiece") {',
  '          document.body.style.cursor = "pointer";',
  '        } else {',
  '          document.body.style.cursor = "default";',
  '        }',
  '        return;',
  '      }',
  '    }',
  '',
  '    hoveredObject = null;',
  '    partTooltip.classList.add("hidden");',
  '    document.body.style.cursor = "default";',
  '  }'
].join('\n');

const ptrStartIdx = code.indexOf('  function onPointerMove(event) {');
const ptrEndIdx = code.indexOf('  function onSceneDoubleClick(event) {');

if (ptrStartIdx !== -1 && ptrEndIdx !== -1) {
  code = code.substring(0, ptrStartIdx) + newOnPointerMove + '\n\n' + code.substring(ptrEndIdx);
  console.log('Replaced onPointerMove successfully.');
}

// 4. Update toggleSpreadParts so in Exploded View outerCaseGroup is completely HIDDEN
const newToggleSpread = [
  '  function toggleSpreadParts() {',
  '    isPartsSpread = !isPartsSpread;',
  '',
  '    if (window.gsap) {',
  '      if (isPartsSpread) {',
  '        // In Exploded View: Hide outer case, screen, wiring, and fluid tubes completely',
  '        outerCaseGroup.visible = false;',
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
  '        // 3. AeroCapture Nozzles, Membrane & Valves',
  '        gsap.to(groupBridgeChannel.position, { x: 45, y: 85, z: 0, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupAeroNozzles.position, { x: 45, y: 135, z: 25, duration: 1.1, ease: "power2.out" });',
  '        gsap.to(groupAeroMembrane.position, { x: 45, y: 110, z: 25, duration: 1.1, ease: "power2.out" });',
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
  '          groupBridgeChannel, groupAeroNozzles, groupAeroMembrane, groupFluidPins, groupPneumaticValves,',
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
  '        // Restore normal camera perspective',
  '        gsap.to(camera.position, { x: 12, y: 28, z: 205, duration: 1.0, ease: "power2.out" });',
  '        gsap.to(controls.target, { x: 12, y: 26, z: 0, duration: 1.0, ease: "power2.out", onComplete: () => {',
  '          // Restore case visibility if it was on',
  '          if (!isCaseOpen) {',
  '            outerCaseGroup.visible = true;',
  '          }',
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

const spStartIdx = code.indexOf('  function toggleSpreadParts() {');
const spEndIdx = code.indexOf('  function toggleWires() {');

if (spStartIdx !== -1 && spEndIdx !== -1) {
  code = code.substring(0, spStartIdx) + newToggleSpread + '\n\n' + code.substring(spEndIdx);
  console.log('Replaced toggleSpreadParts successfully.');
}

fs.writeFileSync('app.js', code, 'utf8');
console.log('Successfully written updated app.js!');
