const fs = require('fs');

let code = fs.readFileSync('app.js', 'utf8');

// 1. Replace Top Declarations
const oldTopDeclRegex = /\/\/ Modular Sub-Groups for Exploded View & Hierarchy[\s\S]*?let wireHarnessGroup, clampGroup, outerCaseGroup;/;
const newTopDecl = `// Modular Sub-Groups for Exploded View & Hierarchy
  let groupMouthpiece, groupIntakeChamber, groupStokesTrap, groupLogicGate, groupUpperBridgeAero;
  let groupPumps, groupSensorPlumbing, groupADG704, groupADuCM355, groupCM5, reservoirRackGroup;
  let ribbon1Group, ribbon2Group, wireHarnessGroup, clampGroup, outerCaseGroup;`;

code = code.replace(oldTopDeclRegex, newTopDecl);

// 2. Replace Initialize Modular Groups inside buildUnifiedAssembly
const oldInitGroupsRegex = /\/\/ Initialize Modular Groups[\s\S]*?clampGroup = new THREE\.Group\(\); clampGroup\.name = "Group_Wire_Clamps";/;
const newInitGroups = `// Initialize Modular Groups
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

code = code.replace(oldInitGroupsRegex, newInitGroups);

// 3. Fix adgGroup addition to groupADG704
code = code.replace(/fullAssemblyGroup\.add\(adgGroup\);/g, 'groupADG704.add(adgGroup);');

// 4. Fix ribbon1Group and ribbon2Group instantiation (remove const)
code = code.replace(/const ribbon1Group = new THREE\.Group\(\);/g, 'ribbon1Group = new THREE.Group();');
code = code.replace(/const ribbon2Group = new THREE\.Group\(\);/g, 'ribbon2Group = new THREE.Group();');

// 5. Replace assembly end additions
const oldAssemblyEndRegex = /fullAssemblyGroup\.add\(groupMouthpiece\);[\s\S]*?fullAssemblyGroup\.add\(clampGroup\);/;
const newAssemblyEnd = `fullAssemblyGroup.add(groupMouthpiece);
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

code = code.replace(oldAssemblyEndRegex, newAssemblyEnd);

fs.writeFileSync('app.js', code, 'utf8');
console.log('Fixed app.js successfully!');
