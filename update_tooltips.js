const fs = require('fs');

let code = fs.readFileSync('app.js', 'utf8');

// 1. Update tagObject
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

code = code.replace(oldTagObj, newTagObj);

// 2. Update Nozzles and Porous Membrane tags
const oldNozzleTag = `tagObject(groupAeroNozzles, "Micro-Impaction Nozzles (21-Jet Array)", "Accelerates breath airflow into high-velocity micro-jets to impact trace drug aerosols onto the membrane.");`;
const newNozzleTag = `tagObject(groupAeroNozzles, "Nozzles", "Accelerates exhaled breath into high-speed micro-jets, forcing heavy aerosol drug particles to impact onto the membrane.");`;

code = code.replace(oldNozzleTag, newNozzleTag);

const oldMemTag = `tagObject(groupAeroMembrane, "Porous Collection Membrane", "Traps impacted narcotic aerosol particles for solvent dissolution and electrochemical sensing.");`;
const newMemTag = `tagObject(groupAeroMembrane, "Porous Membrane", "Traps and collects impacted narcotic aerosol particles for solvent dissolution and electrochemical sensing.");`;

code = code.replace(oldMemTag, newMemTag);

// 3. Update toggleSpreadParts to animate groupAeroNozzles and groupAeroMembrane
code = code.replace(
  `gsap.to(groupAeroGrid.position, { x: 45, y: 125, z: 30, duration: 1.1, ease: "power2.out" });`,
  `gsap.to(groupAeroNozzles.position, { x: 45, y: 135, z: 25, duration: 1.1, ease: "power2.out" });
        gsap.to(groupAeroMembrane.position, { x: 45, y: 110, z: 25, duration: 1.1, ease: "power2.out" });`
);

fs.writeFileSync('app.js', code, 'utf8');
console.log('Successfully updated app.js with exact requested tooltips and spread behavior!');
