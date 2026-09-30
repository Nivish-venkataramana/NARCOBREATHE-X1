const fs = require('fs');

let code = fs.readFileSync('app.js', 'utf8');

// Replace old group references
code = code.replace(/groupIntakeChamber\.add\(/g, 'groupIntakeTube.add(');
code = code.replace(/groupUpperBridgeAero\.add\(nozzlePlate\);/g, 'groupAeroGrid.add(nozzlePlate);');
code = code.replace(/groupUpperBridgeAero\.add\(openNozzleCone\);/g, 'groupAeroGrid.add(openNozzleCone);');
code = code.replace(/groupUpperBridgeAero\.add\(wideBevelRing\);/g, 'groupAeroGrid.add(wideBevelRing);');
code = code.replace(/groupUpperBridgeAero\.add\(wideThroughBore\);/g, 'groupAeroGrid.add(wideThroughBore);');
code = code.replace(/groupUpperBridgeAero\.add\(botOrificeRing\);/g, 'groupAeroGrid.add(botOrificeRing);');
code = code.replace(/groupUpperBridgeAero\.add\(lowerOutletOuter\);/g, 'groupBridgeChannel.add(lowerOutletOuter);');
code = code.replace(/groupUpperBridgeAero\.add\(lowerOutletInner\);/g, 'groupBridgeChannel.add(lowerOutletInner);');

code = code.replace(/tagObject\(groupPumps, "Microfluidic Pumps", "Delivers pure solvent, pneumatic pressure pulses, and cleaning buffer."\);/g, `tagObject(groupPumpSolvent, "Solvent Micro-Pump", "Delivers pure solvent elution buffer.");
    tagObject(groupPumpAir, "Air Pulse Micro-Pump", "Generates pneumatic pressure pulses.");
    tagObject(groupPumpClean, "Cleaning Buffer Micro-Pump", "Flushes microfluidic channels with decontaminant.");`);

code = code.replace(/\/\/ reservoirRackGroup initialized at top\s*reservoirRackGroup\.name = "Reagent_Reservoirs_Bay";/g, `// Cartridge Bay Rack\n    groupCartridgeRack.name = "Reagent_Reservoirs_Bay";`);
code = code.replace(/fullAssemblyGroup\.add\(reservoirRackGroup\);/g, 'fullAssemblyGroup.add(groupCartridgeRack);');

// Clean up any remaining reservoirRackGroup references
code = code.replace(/reservoirRackGroup\.position/g, 'groupCartridgeRack.position');

fs.writeFileSync('app.js', code, 'utf8');
console.log('Fixed remaining group references successfully!');
