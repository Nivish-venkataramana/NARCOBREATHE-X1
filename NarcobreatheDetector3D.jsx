import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei';
import * as THREE from 'three';

// -------------------------------------------------------------------------------------
// CONFIGURATION & SIMULATION CONSTANTS
// -------------------------------------------------------------------------------------
const NUM_SALIVA = 60;
const NUM_AEROSOL = 120;
const NUM_IMPACTED = 80;
const NUM_SOLVENT_DROPLETS = 160;

// -------------------------------------------------------------------------------------
// SENSIRION SFM3300-AW RESPIRATORY MASS FLOW SENSOR (R3F PROCEDURAL COMPONENT)
// Built in Negative X Space (X = -40 to 0) connecting to global coordinate [0, 0, 0]
// -------------------------------------------------------------------------------------
export function SensirionSFM3300(props) {
  // Memoized materials exactly matching Sensirion SFM3300-AW reference specs
  const sfmMaterials = useMemo(() => ({
    // 1. Outer Pneumatic Shell: Transparent glossy polycarbonate
    clearShell: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      opacity: 0.3,
      roughness: 0.05,
      metalness: 0.05,
      ior: 1.5,
      thickness: 1.5,
      transparent: true,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      side: THREE.DoubleSide,
    }),
    // 2. Inner Flow Channel: Smoked semi-transparent dark plastic
    smokedCore: new THREE.MeshPhysicalMaterial({
      color: 0x222222,
      opacity: 0.75,
      transmission: 0.5,
      roughness: 0.25,
      metalness: 0.1,
      ior: 1.48,
      transparent: true,
      side: THREE.DoubleSide,
    }),
    // 3. Central Saddle Housing: Solid matte black structural plastic
    saddleHousing: new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.9,
      metalness: 0.1,
    }),
    // 4. Circuit Board: Matte circuit-board green
    pcbGreen: new THREE.MeshStandardMaterial({
      color: 0x8b9b42,
      roughness: 0.6,
      metalness: 0.2,
    }),
    // 4. Gold Contacts: Metallic reflective gold
    goldContact: new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.2,
    }),
    // 4. Flow Sensor Microchip IC: Black molded epoxy
    microchip: new THREE.MeshStandardMaterial({
      color: 0x181818,
      roughness: 0.4,
      metalness: 0.3,
    }),
    // 4. Epoxy / Solder dots: Bright silver metallic
    epoxySilver: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.15,
    }),
    // Gold traces on PCB
    pcbTrace: new THREE.MeshStandardMaterial({
      color: 0xcaa225,
      metalness: 0.8,
      roughness: 0.3,
    }),
  }), []);

  return (
    <group {...props}>
      {/* 1. OUTER PNEUMATIC SHELL (Clear Tube: X = -40 to X = 0, R = 8mm, Center X = -20) */}
      <mesh position={[-20, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sfmMaterials.clearShell}>
        <cylinderGeometry args={[8, 8, 40, 48, 1, true]} />
      </mesh>

      {/* Mouthpiece Lip Rim at Far Left Entrance (X = -40) */}
      <mesh position={[-40, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sfmMaterials.clearShell}>
        <torusGeometry args={[8.0, 0.7, 16, 48]} />
      </mesh>
      <mesh position={[-39.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sfmMaterials.clearShell}>
        <cylinderGeometry args={[8.6, 8.6, 1.5, 48, 1, true]} />
      </mesh>

      {/* Downstream Coupling Rim at Connection to Main Assembly (X = 0) */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sfmMaterials.clearShell}>
        <torusGeometry args={[8.0, 0.4, 16, 48]} />
      </mesh>

      {/* 2. INNER FLOW CHANNEL (Dark Suspended Core: X = -40 to X = 0, R = 4.5mm, Hollow) */}
      <mesh position={[-20, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sfmMaterials.smokedCore}>
        <cylinderGeometry args={[4.5, 4.5, 40, 48, 1, true]} />
      </mesh>

      {/* Outer annular centering spacers (between R=4.5 and R=8.0, leaving inner R=4.5 lumen 100% hollow) */}
      {[-32, -8].map((strutX, sIdx) => (
        <group key={`strut-${sIdx}`} position={[strutX, 0, 0]}>
          {[6.25, -6.25].map((posZ, zIdx) => (
            <mesh key={`web-z-${zIdx}`} position={[0, 0, posZ]} material={sfmMaterials.smokedCore}>
              <boxGeometry args={[1.2, 1.0, 3.5]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 3. CENTRAL SADDLE (Hollowed-Out Black Housing: 16x12x14mm with R=4.5mm cylindrical lumen through middle) */}
      <group position={[-20, 0, 0]}>
        {/* Upper Saddle Bridge Block: sits strictly above the R=4.5mm inner airflow channel (Y = 4.5 to 12.0) */}
        <mesh position={[0, 8.25, 0]} material={sfmMaterials.saddleHousing}>
          <boxGeometry args={[16.0, 7.5, 14.0]} />
        </mesh>

        {/* Left & Right Side Structural Legs: flank outside the R=4.5mm airflow lumen (Z = ±5.75, Y = 0 to 4.5) */}
        <mesh position={[0, 2.25, -5.75]} material={sfmMaterials.saddleHousing}>
          <boxGeometry args={[16.0, 4.5, 2.5]} />
        </mesh>
        <mesh position={[0, 2.25, 5.75]} material={sfmMaterials.saddleHousing}>
          <boxGeometry args={[16.0, 4.5, 2.5]} />
        </mesh>

        {/* 4. THE PCB & GOLD CONTACTS (On Top Face of Black Box at Y = 12.0) */}
        {/* Flat Green FR4 PCB Bed: 12mm x 10mm */}
        <mesh position={[0, 12.15, 0]} material={sfmMaterials.pcbGreen}>
          <boxGeometry args={[12.0, 0.3, 10.0]} />
        </mesh>

        {/* Gold Border / Edge Bevel on PCB */}
        <mesh position={[0, 12.2, 0]} material={sfmMaterials.pcbTrace}>
          <boxGeometry args={[12.2, 0.08, 10.2]} />
        </mesh>

        {/* Row of 5 Distinct Metallic Gold Contact Pad Rectangles along top edge (Z = -3.6) */}
        {[-4.0, -2.0, 0.0, 2.0, 4.0].map((goldX, gIdx) => (
          <mesh key={`gold-pad-${gIdx}`} position={[goldX, 12.35, -3.6]} material={sfmMaterials.goldContact}>
            <boxGeometry args={[1.3, 0.12, 1.8]} />
          </mesh>
        ))}

        {/* Photolithographic Gold Micro-Traces */}
        {[-3.0, -1.0, 1.0, 3.0].map((trX, tIdx) => (
          <mesh key={`trace-${tIdx}`} position={[trX, 12.32, -1.2]} material={sfmMaterials.pcbTrace}>
            <boxGeometry args={[0.25, 0.04, 2.8]} />
          </mesh>
        ))}

        {/* Flow Sensor Microchip IC (3 x 2 x 1 mm) centered on the green plane */}
        <mesh position={[0, 12.8, 0.4]} material={sfmMaterials.microchip}>
          <boxGeometry args={[3.0, 1.0, 2.0]} />
        </mesh>

        {/* SMT Passive Component next to microchip */}
        <mesh position={[2.8, 12.5, 0.4]} material={sfmMaterials.epoxySilver}>
          <boxGeometry args={[1.2, 0.5, 0.8]} />
        </mesh>

        {/* Micro-leads connecting microchip to PCB */}
        {[-1.2, 0, 1.2].map((lx, lIdx) => (
          <mesh key={`lead-${lIdx}`} position={[lx, 12.42, -0.7]} material={sfmMaterials.epoxySilver}>
            <boxGeometry args={[0.3, 0.08, 0.4]} />
          </mesh>
        ))}

        {/* Two Tiny Metallic Silver Spheres (Radius 0.5mm) representing Epoxy / Glue Dots on left and right edges */}
        <mesh position={[-6.8, 12.2, 0]} material={sfmMaterials.epoxySilver}>
          <sphereGeometry args={[0.5, 16, 16]} />
        </mesh>
        <mesh position={[6.8, 12.2, 0]} material={sfmMaterials.epoxySilver}>
          <sphereGeometry args={[0.5, 16, 16]} />
        </mesh>
      </group>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// SENSIRION SDP31 DIFFERENTIAL PRESSURE SENSOR (R3F PROCEDURAL COMPONENT)
// Small black box (5x8x2mm) sitting flat on outside front glass with 2 rear chimneys
// -------------------------------------------------------------------------------------
export function SensirionSDP31({ position = [25, 10, 8.5], ...props }) {
  const sdpMaterials = useMemo(() => ({
    bodyMat: new THREE.MeshStandardMaterial({
      color: 0x111111, // Solid matte black
      roughness: 0.85,
      metalness: 0.15,
    }),
    chimneyMat: new THREE.MeshStandardMaterial({
      color: 0x1a1a1a, // Matte dark chimney plastic
      roughness: 0.70,
      metalness: 0.20,
    }),
    orificeMat: new THREE.MeshBasicMaterial({
      color: 0x000000,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. Small Black Box (5 x 8 x 2 mm) sitting completely flat against outside front glass */}
      <mesh position={[0, 0, 0]} material={sdpMaterials.bodyMat}>
        <boxGeometry args={[5.0, 8.0, 2.0]} />
      </mesh>

      {/* 2. Exactly Two Tiny Cylinders (Chimneys) protruding from back face (Z = -1.0), piercing backwards along -Z through glass */}
      {/* Chimney 1 (Top: Y = +2.0, extending Z = -1.0 to -2.0) */}
      <mesh position={[0, 2.0, -1.5]} rotation={[Math.PI / 2, 0, 0]} material={sdpMaterials.chimneyMat}>
        <cylinderGeometry args={[0.9, 0.9, 1.0, 24]} />
      </mesh>
      <mesh position={[0, 2.0, -2.01]} material={sdpMaterials.orificeMat}>
        <circleGeometry args={[0.4, 16]} />
      </mesh>

      {/* Chimney 2 (Bottom: Y = -2.0, extending Z = -1.0 to -2.0) */}
      <mesh position={[0, -2.0, -1.5]} rotation={[Math.PI / 2, 0, 0]} material={sdpMaterials.chimneyMat}>
        <cylinderGeometry args={[0.9, 0.9, 1.0, 24]} />
      </mesh>
      <mesh position={[0, -2.0, -2.01]} material={sdpMaterials.orificeMat}>
        <circleGeometry args={[0.4, 16]} />
      </mesh>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// SENSIRION SHT45 TEMPERATURE & HUMIDITY SENSOR (R3F PROCEDURAL COMPONENT)
// Ultra-microscopic SMD (1.5 x 1.5 x 0.5mm) mounted flush at [X = 15, Y = 0, Z = 7.75]
// -------------------------------------------------------------------------------------
export function SensirionSHT45({ position = [15, 0, 7.75], ...props }) {
  const shtMaterials = useMemo(() => ({
    bodyMat: new THREE.MeshStandardMaterial({
      color: 0x2e2e2e,
      roughness: 0.70,
      metalness: 0.25,
    }),
    cavityMat: new THREE.MeshStandardMaterial({
      color: 0x151515,
      roughness: 0.85,
    }),
    goldMembraneMat: new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.30,
    }),
    goldPadMat: new THREE.MeshStandardMaterial({
      color: 0xe6c200,
      metalness: 0.95,
      roughness: 0.35,
    }),
    markingMat: new THREE.MeshBasicMaterial({
      color: 0x888888,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. MAIN SENSOR PACKAGE (Square DFN Chip: 1.5 x 1.5 x 0.5 mm) */}
      <mesh material={shtMaterials.bodyMat}>
        <boxGeometry args={[1.5, 1.5, 0.5]} />
      </mesh>

      {/* 2. CIRCULAR SENSING WINDOW (Cavity & Exposed Gold Membrane in Center) */}
      {/* Recessed Cavity Outer Bevel Ring (Radius = 0.44mm) */}
      <mesh position={[0, 0, 0.24]} material={shtMaterials.cavityMat}>
        <ringGeometry args={[0.26, 0.44, 24]} />
      </mesh>

      {/* Recessed Inner Bevel Wall */}
      <mesh position={[0, 0, 0.20]} rotation={[Math.PI / 2, 0, 0]} material={shtMaterials.cavityMat}>
        <cylinderGeometry args={[0.42, 0.28, 0.12, 24, 1, true]} />
      </mesh>

      {/* Exposed Gold Sensing Membrane in Center (Radius = 0.26mm) */}
      <mesh position={[0, 0, 0.16]} material={shtMaterials.goldMembraneMat}>
        <circleGeometry args={[0.26, 24]} />
      </mesh>

      {/* 3. GOLD SOLDER PADS (4 Tiny Metallic Rectangles flanking side edges: 0.3 x 0.1 x 0.5 mm) */}
      {[-0.74, 0.74].map((px, xIdx) =>
        [-0.42, 0.42].map((py, yIdx) => (
          <mesh
            key={`sht-pad-${xIdx}-${yIdx}`}
            position={[px, py, 0]}
            material={shtMaterials.goldPadMat}
          >
            <boxGeometry args={[0.08, 0.30, 0.48]} />
          </mesh>
        ))
      )}

      {/* 4. PIN 1 ALIGNMENT DOT & LASER MARKINGS */}
      <mesh position={[0.52, 0.52, 0.26]} material={shtMaterials.markingMat}>
        <circleGeometry args={[0.08, 12]} />
      </mesh>

      <mesh position={[0.42, 0.25, 0.26]} material={shtMaterials.markingMat}>
        <planeGeometry args={[0.35, 0.12]} />
      </mesh>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// SENSIRION SCD41 PHOTOACOUSTIC CO2 SENSOR (R3F PROCEDURAL COMPONENT)
// Embedded inside the transparent Logic Gate routing housing
// -------------------------------------------------------------------------------------
export function SensirionSCD41({ position = [0, 0, 0], ...props }) {
  const scdMaterials = useMemo(() => ({
    pcbMat: new THREE.MeshStandardMaterial({
      color: 0x2e7d32, // Matte circuit-board green
      roughness: 0.90,
      metalness: 0.15,
    }),
    metalCanMat: new THREE.MeshStandardMaterial({
      color: 0xe0e0e0, // Bright brushed metal / aluminum
      metalness: 0.90,
      roughness: 0.30,
    }),
    membraneMat: new THREE.MeshStandardMaterial({
      color: 0xffffff, // Matte opaque white
      roughness: 1.0,
      metalness: 0.0,
    }),
    goldPinMat: new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.2,
    }),
    epoxyCollarMat: new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.6,
    }),
    decalMat: new THREE.MeshBasicMaterial({
      color: 0x333333,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 2. SCD41 PCB BASE (Flat Square Plate: Width = 10mm, Height = 0.5mm, Depth = 10mm) */}
      <mesh position={[0, 0.25, 0]} material={scdMaterials.pcbMat}>
        <boxGeometry args={[10.0, 0.5, 10.0]} />
      </mesh>

      {/* Gold Pin 1 Dot on PCB Corner */}
      <mesh position={[-4.0, 0.51, 4.0]} material={scdMaterials.goldPinMat}>
        <circleGeometry args={[0.3, 16]} rotation={[-Math.PI / 2, 0, 0]} />
      </mesh>

      {/* Black Potting Seal Collar Rim around base of metal can */}
      <mesh position={[0, 0.65, 0]} material={scdMaterials.epoxyCollarMat}>
        <boxGeometry args={[8.6, 0.3, 8.6]} />
      </mesh>

      {/* 3. SCD41 METALLIC BODY (Main Cube with Rounded Edges: Width = 8mm, Height = 6mm, Depth = 8mm) */}
      <mesh position={[0, 3.65, 0]} material={scdMaterials.metalCanMat}>
        <boxGeometry args={[8.0, 6.0, 8.0]} />
      </mesh>

      {/* Rounded Corner Bevel on Top of Metal Can */}
      <mesh position={[0, 6.68, 0]} material={scdMaterials.metalCanMat}>
        <boxGeometry args={[7.8, 0.1, 7.8]} />
      </mesh>

      {/* 4. WHITE CO2 DIFFUSION MEMBRANE (Top Patch: Width = 5mm, Height = 0.1mm, Depth = 5mm) */}
      <mesh position={[0, 6.72, 0]} material={scdMaterials.membraneMat}>
        <boxGeometry args={[5.0, 0.1, 5.0]} />
      </mesh>

      {/* 5. TEXT ENGRAVING ("SCD41" + 2D Data Matrix on Front Face at Z = 4.02) */}
      <group position={[0, 4.3, 4.02]}>
        <Text
          position={[0, 1.1, 0]}
          fontSize={1.05}
          color="#333333"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.06}
        >
          SCD41
        </Text>
        {/* 2D Data Matrix barcode decal */}
        <mesh position={[0, -0.6, 0]} material={scdMaterials.decalMat}>
          <planeGeometry args={[1.8, 1.8]} />
        </mesh>
      </group>

      {/* Bottom Gold SMD Contact Pads underneath PCB */}
      {[-3.8, 3.8].map((px, xIdx) =>
        [-3.8, -1.2, 1.2, 3.8].map((pz, zIdx) => (
          <mesh
            key={`scd-pad-${xIdx}-${zIdx}`}
            position={[px, -0.05, pz]}
            material={scdMaterials.goldPinMat}
          >
            <boxGeometry args={[1.2, 0.1, 0.8]} />
          </mesh>
        ))
      )}
    </group>
  );
}

// -------------------------------------------------------------------------------------
// LUMINOX OPTICAL OXYGEN (O2) SENSOR (R3F PROCEDURAL COMPONENT)
// Scaled down (Radius = 5mm, Height = 8mm) and grounded on the interior floor
// -------------------------------------------------------------------------------------
export function LuminOxO2({ position = [0, 0, 0], ...props }) {
  const luminMaterials = useMemo(() => ({
    bodyBlueMat: new THREE.MeshStandardMaterial({
      color: 0x1565c0, // Solid matte vibrant blue polymer housing
      roughness: 0.70,
      metalness: 0.15,
    }),
    membraneWhiteMat: new THREE.MeshStandardMaterial({
      color: 0xffffff, // Matte opaque white diffusion membrane
      roughness: 1.0,
      metalness: 0.0,
    }),
    labelWhiteMat: new THREE.MeshStandardMaterial({
      color: 0xf5f5f5, // Wrap-around vinyl label
      roughness: 0.85,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
    goldPinMat: new THREE.MeshStandardMaterial({
      color: 0xffd700, // Bright metallic gold
      metalness: 1.0,
      roughness: 0.30,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. BLUE SENSOR BODY: Scaled down (Radius = 5mm, Height = 8mm, Base at Y = 0) */}
      <mesh position={[0, 4.0, 0]} material={luminMaterials.bodyBlueMat}>
        <cylinderGeometry args={[5.0, 5.0, 8.0, 48]} />
      </mesh>

      {/* Top Beveled Lip Rim */}
      <mesh position={[0, 7.9, 0]} material={luminMaterials.bodyBlueMat}>
        <torusGeometry args={[4.8, 0.2, 16, 48]} rotation={[Math.PI / 2, 0, 0]} />
      </mesh>

      {/* 2. WHITE DIFFUSION MEMBRANE (Top Face: Radius = 4.7mm, Height = 0.4mm at Y = 8.0) */}
      <mesh position={[0, 8.0, 0]} material={luminMaterials.membraneWhiteMat}>
        <cylinderGeometry args={[4.7, 4.7, 0.4, 48]} />
      </mesh>

      {/* 3. WRAP-AROUND LABEL (White Band: Radius = 5.1mm, Height = 4.5mm at Y = 4.0) */}
      <mesh position={[0, 4.0, 0]} material={luminMaterials.labelWhiteMat}>
        <cylinderGeometry args={[5.1, 5.1, 4.5, 48, 1, true]} />
      </mesh>

      {/* Front-Facing Label Decals (Z > 5.15) */}
      <group position={[0, 4.2, 5.2]}>
        <Text
          position={[0, 0.7, 0]}
          fontSize={0.9}
          color="#111111"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          LuminOx
        </Text>
        <Text
          position={[0, -0.6, 0]}
          fontSize={0.45}
          color="#333333"
          anchorX="center"
          anchorY="middle"
        >
          www.sstsensing.com
        </Text>
      </group>

      {/* 4. GOLD MOUNTING PINS (4 tiny pins pointing down into the floor: Y = 0 to -2.5) */}
      {[-2.5, 2.5].map((px, xIdx) =>
        [-2.5, 2.5].map((pz, zIdx) => (
          <mesh
            key={`lumin-pin-${xIdx}-${zIdx}`}
            position={[px, -1.25, pz]}
            material={luminMaterials.goldPinMat}
          >
            <cylinderGeometry args={[0.3, 0.3, 2.5, 16]} />
          </mesh>
        ))
      )}
    </group>
  );
}

// -------------------------------------------------------------------------------------
// SENSIRION SLF3S-0600F LIQUID FLOW SENSOR (R3F PROCEDURAL COMPONENT)
// Micro-liquid flow sensor (up to 2 ml/min) inline with capillary at [X = 75, Y = -2, Z = 0]
// -------------------------------------------------------------------------------------
export function SensirionSLF3S({ position = [75, -2, 0], ...props }) {
  const slfMaterials = useMemo(() => ({
    bodyGreyMat: new THREE.MeshStandardMaterial({
      color: 0x888888, // Matte medium-grey plastic
      roughness: 0.70,
      metalness: 0.15,
    }),
    hexNutMat: new THREE.MeshStandardMaterial({
      color: 0x787878, // Slightly darker matte grey for fluidic nuts
      roughness: 0.65,
      metalness: 0.20,
    }),
    connectorWhiteMat: new THREE.MeshStandardMaterial({
      color: 0xf0f0f0, // White plastic connector housing
      roughness: 0.40,
      metalness: 0.05,
    }),
    goldPinMat: new THREE.MeshStandardMaterial({
      color: 0xffd700, // Metallic reflective gold pins
      metalness: 1.0,
      roughness: 0.20,
    }),
    arrowBlackMat: new THREE.MeshBasicMaterial({
      color: 0x111111, // Flat black flow direction arrow
    }),
    decalTextMat: new THREE.MeshBasicMaterial({
      color: 0x333333,
    }),
  }), []);

  // 2D Triangle Arrow pointing right (+X)
  const arrowGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.7, 0);
    shape.lineTo(-0.4, 0.4);
    shape.lineTo(-0.4, -0.4);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  return (
    <group position={position} {...props}>
      {/* 1. SLF3S-0600F HOLLOW MAIN BODY (12 x 6 x 4 mm with continuous R = 1.0mm bore along X-axis) */}
      {/* Top Shell Block: Y = 1.0 to 3.0 */}
      <mesh position={[0, 2.0, 0]} material={slfMaterials.bodyGreyMat}>
        <boxGeometry args={[12.0, 2.0, 4.0]} />
      </mesh>

      {/* Bottom Shell Block: Y = -3.0 to -1.0 */}
      <mesh position={[0, -2.0, 0]} material={slfMaterials.bodyGreyMat}>
        <boxGeometry args={[12.0, 2.0, 4.0]} />
      </mesh>

      {/* Front Shell Wall: Z = 1.0 to 2.0, Y = -1.0 to 1.0 */}
      <mesh position={[0, 0, 1.5]} material={slfMaterials.bodyGreyMat}>
        <boxGeometry args={[12.0, 2.0, 1.0]} />
      </mesh>

      {/* Back Shell Wall: Z = -2.0 to -1.0, Y = -1.0 to 1.0 */}
      <mesh position={[0, 0, -1.5]} material={slfMaterials.bodyGreyMat}>
        <boxGeometry args={[12.0, 2.0, 1.0]} />
      </mesh>

      {/* Bottom Ergonomic Grip & Clamping Notches */}
      <mesh position={[-2.5, -3.05, 0]} material={slfMaterials.bodyGreyMat}>
        <cylinderGeometry args={[1.2, 1.2, 4.0, 16]} rotation={[Math.PI / 2, 0, 0]} />
      </mesh>
      <mesh position={[2.5, -3.05, 0]} material={slfMaterials.bodyGreyMat}>
        <cylinderGeometry args={[1.2, 1.2, 4.0, 16]} rotation={[Math.PI / 2, 0, 0]} />
      </mesh>

      {/* 2. HOLLOW HEXAGONAL FLUIDIC PORTS (Left at X = -7.5, Right at X = +7.5) */}
      {/* Left Port Neck (Open-ended cylinder, R = 1.4mm outer, hollow bore) */}
      <mesh position={[-6.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={slfMaterials.bodyGreyMat}>
        <cylinderGeometry args={[1.4, 1.4, 1.5, 24, 1, true]} />
      </mesh>
      {/* Left Hexagonal Nut (Open-ended 6-segment cylinder, R = 2.5mm outer) */}
      <mesh position={[-7.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={slfMaterials.hexNutMat}>
        <cylinderGeometry args={[2.5, 2.5, 3.0, 6, 1, true]} />
      </mesh>
      {/* Left Annular Bezel Lip */}
      <mesh position={[-9.0, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={slfMaterials.hexNutMat}>
        <ringGeometry args={[1.05, 2.45, 6]} />
      </mesh>

      {/* Right Port Neck (Open-ended cylinder, R = 1.4mm outer, hollow bore) */}
      <mesh position={[6.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={slfMaterials.bodyGreyMat}>
        <cylinderGeometry args={[1.4, 1.4, 1.5, 24, 1, true]} />
      </mesh>
      {/* Right Hexagonal Nut (Open-ended 6-segment cylinder, R = 2.5mm outer) */}
      <mesh position={[7.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={slfMaterials.hexNutMat}>
        <cylinderGeometry args={[2.5, 2.5, 3.0, 6, 1, true]} />
      </mesh>
      {/* Right Annular Bezel Lip */}
      <mesh position={[9.0, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={slfMaterials.hexNutMat}>
        <ringGeometry args={[1.05, 2.45, 6]} />
      </mesh>

      {/* 3. ELECTRICAL CONNECTOR (Recessed on Top/Front Face, Centered around X = 73 -> rel X = -2.0, Y = 0.5 -> rel Y = 2.5, Z = 2.0) */}
      <group position={[-2.0, 2.5, 1.6]}>
        {/* White Connector Housing (4 x 2 x 1 mm) */}
        <mesh material={slfMaterials.connectorWhiteMat}>
          <boxGeometry args={[4.0, 2.0, 1.0]} />
        </mesh>
        {/* Shrouded Inner Cavity */}
        <mesh position={[0, 0, 0.3]} material={new THREE.MeshBasicMaterial({ color: 0xd6d6d6 })}>
          <boxGeometry args={[3.4, 1.4, 0.5]} />
        </mesh>
        {/* Row of 4 Vertical Metallic Gold Connection Pins */}
        {[-1.2, -0.4, 0.4, 1.2].map((px, idx) => (
          <mesh key={`slf-pin-${idx}`} position={[px, 0, 0.35]} material={slfMaterials.goldPinMat}>
            <boxGeometry args={[0.18, 1.0, 0.18]} />
          </mesh>
        ))}
      </group>

      {/* 4. FLOW DIRECTION ARROW (Front-Facing Z Face, next to white connector at X = 78 -> rel X = 3.0, Y = -2 -> rel Y = 0.0, Z = 2.05) */}
      <group position={[3.0, 0.0, 2.05]}>
        {/* Arrow Stem Line */}
        <mesh position={[-0.6, 0, 0]} material={slfMaterials.arrowBlackMat}>
          <boxGeometry args={[1.2, 0.22, 0.02]} />
        </mesh>
        {/* Flat Black Triangle pointing Right (+X) */}
        <mesh position={[0.3, 0, 0]} geometry={arrowGeo} material={slfMaterials.arrowBlackMat} />
      </group>

      {/* Laser Engraving / Part Number Label */}
      <Text position={[3.0, 1.8, 2.05]} fontSize={0.65} color="#222222" anchorX="center" anchorY="middle">
        SLF3S-0600F
      </Text>
      <Text position={[3.0, -1.8, 2.05]} fontSize={0.42} color="#444444" anchorX="center" anchorY="middle">
        Sensirion Liquid Flow
      </Text>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// HONEYWELL TRUSTABILITY HSC LIQUID PRESSURE SENSOR (R3F PROCEDURAL COMPONENT)
// High-accuracy liquid pressure tap mounted at [X = 90, Y = 1.5, Z = 0]
// -------------------------------------------------------------------------------------
export function HoneywellHSC({ position = [90, 1.5, 0], ...props }) {
  const hscMaterials = useMemo(() => ({
    bodyBlackMat: new THREE.MeshStandardMaterial({
      color: 0x1a1a1a, // Matte black housing plastic
      roughness: 0.90,
      metalness: 0.10,
    }),
    diaphragmMat: new THREE.MeshStandardMaterial({
      color: 0x111111, // Darker black circular diaphragm dome
      roughness: 0.80,
      metalness: 0.15,
    }),
    pinSilverMat: new THREE.MeshStandardMaterial({
      color: 0xe0e0e0, // Bright metallic silver/tin SIP pins
      metalness: 1.0,
      roughness: 0.20,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. MAIN SENSOR HOUSING (Black Block: Width = 8mm, Height = 5mm, Depth = 7mm) */}
      <mesh position={[0, 0, 0]} material={hscMaterials.bodyBlackMat}>
        <boxGeometry args={[8.0, 5.0, 7.0]} />
      </mesh>

      {/* Internal Diaphragm Ridge on Top Face (Radius = 3.0mm, Height = 0.5mm at Y = 2.75) */}
      <mesh position={[0, 2.75, 0]} material={hscMaterials.diaphragmMat}>
        <cylinderGeometry args={[3.0, 3.0, 0.5, 32]} />
      </mesh>
      {/* Diaphragm Bevel Ring */}
      <mesh position={[0, 3.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={hscMaterials.bodyBlackMat}>
        <ringGeometry args={[2.2, 3.0, 32]} />
      </mesh>

      {/* 2. LIQUID PORT (Downward Cylinder: Connecting bottom of housing at Y = -2.5 to top of tube) */}
      <mesh position={[0, -3.25, 0]} material={hscMaterials.bodyBlackMat}>
        <cylinderGeometry args={[1.2, 1.2, 1.5, 24]} />
      </mesh>
      {/* Port Barbed Collar Ring */}
      <mesh position={[0, -3.0, 0]} material={hscMaterials.bodyBlackMat}>
        <cylinderGeometry args={[1.4, 1.2, 0.5, 24]} />
      </mesh>

      {/* 3. ELECTRICAL PINS (SIP Configuration: Row of 4 Metallic Pins protruding along +Z at Z = 5.5) */}
      {/* Protruding 4mm horizontally from front face Z = 3.5 to Z = 7.5 */}
      {[-3.0, -1.0, 1.0, 3.0].map((px, idx) => (
        <mesh
          key={`hsc-pin-${idx}`}
          position={[px, 0, 5.5]}
          material={hscMaterials.pinSilverMat}
        >
          <boxGeometry args={[0.5, 0.5, 4.0]} />
        </mesh>
      ))}

      {/* Laser Engraving / Branding on Top Diaphragm */}
      <Text
        position={[0, 3.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.65}
        color="#888888"
        anchorX="center"
        anchorY="middle"
      >
        Honeywell HSC
      </Text>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// ANALOG DEVICES ADG704 MULTIPLEXER PCB & NANOMIP DETECTION ASSEMBLY (R3F PROCEDURAL)
// Replaces generic NanoMIP box with authentic MSOP-10 eval board at [X = 105, Y = -4, Z = 0]
// -------------------------------------------------------------------------------------
export function ADG704MultiplexerPCB({ position = [105, -4, 0], ...props }) {
  const pcbMaterials = useMemo(() => ({
    pcbGreenMat: new THREE.MeshStandardMaterial({
      color: 0x006400, // Rich FR4 solder-mask green
      roughness: 0.80,
      metalness: 0.15,
    }),
    traceDarkGreenMat: new THREE.MeshStandardMaterial({
      color: 0x004d00, // Darker green internal copper trace planes
      roughness: 0.85,
      metalness: 0.20,
    }),
    wellWhiteMat: new THREE.MeshStandardMaterial({
      color: 0xf0f0f0, // Matte white ceramic/plastic reaction well
      roughness: 0.35,
      metalness: 0.05,
    }),
    electrodeGoldMat: new THREE.MeshStandardMaterial({
      color: 0xffd700, // Gold sensing electrode patch
      metalness: 1.0,
      roughness: 0.25,
    }),
    icBlackMat: new THREE.MeshStandardMaterial({
      color: 0x111111, // Matte black epoxy IC package
      roughness: 0.85,
      metalness: 0.15,
    }),
    pinSilverMat: new THREE.MeshStandardMaterial({
      color: 0xd4d4d8, // Metallic silver leads
      metalness: 0.95,
      roughness: 0.20,
    }),
    smaGoldMat: new THREE.MeshStandardMaterial({
      color: 0xb5a642, // Bright metallic gold/brass SMA RF connectors
      metalness: 1.0,
      roughness: 0.30,
    }),
    coaxBlackMat: new THREE.MeshBasicMaterial({
      color: 0x0a0a0a, // Coaxial center pin hole
    }),
    terminalGreenMat: new THREE.MeshStandardMaterial({
      color: 0x15803d, // Screw terminal block green
      roughness: 0.70,
    }),
    jumperBlackMat: new THREE.MeshStandardMaterial({
      color: 0x18181b, // Black jumper selector blocks
      roughness: 0.85,
    }),
    testPointRedMat: new THREE.MeshStandardMaterial({
      color: 0xdc2626, // Red test points
      roughness: 0.50,
    }),
    silkscreenWhiteMat: new THREE.MeshBasicMaterial({
      color: 0xffffff,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. THE MAIN PCB BASE (Green Board: Width X = 20mm, Height Y = 1mm, Depth Z = 25mm) */}
      <mesh position={[0, 0, 0]} material={pcbMaterials.pcbGreenMat}>
        <boxGeometry args={[20.0, 1.0, 25.0]} />
      </mesh>

      {/* Copper Ground Plane & Trace Relief on Top Face */}
      <mesh position={[0, 0.51, 0]} material={pcbMaterials.traceDarkGreenMat}>
        <boxGeometry args={[19.2, 0.02, 24.2]} />
      </mesh>

      {/* Grid of Micro-Vias on North Section */}
      {[-6.0, -4.0, -2.0, 2.0, 4.0, 6.0].map((vx, vi) =>
        [7.0, 8.5, 10.0].map((vz, vj) => (
          <mesh key={`via-${vi}-${vj}`} position={[vx, 0.53, vz]} material={pcbMaterials.pinSilverMat}>
            <cylinderGeometry args={[0.3, 0.3, 0.03, 12]} />
          </mesh>
        ))
      )}

      {/* 2. THE NANOMIP DETECTION WELL (Center Receptacle at X = 0, Y = 2.0 -> Global X = 105, Y = -2, Z = 0) */}
      {/* Dimensions: Width = 6mm, Height = 3mm, Depth = 6mm */}
      <group position={[0, 2.0, 0]}>
        {/* Outer White Housing Box */}
        <mesh material={pcbMaterials.wellWhiteMat}>
          <boxGeometry args={[6.0, 3.0, 6.0]} />
        </mesh>

        {/* Hollow Recessed Inner Reaction Well Cavity */}
        <mesh position={[0, 0.65, 0]} material={new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })}>
          <boxGeometry args={[4.2, 1.8, 4.2]} />
        </mesh>

        {/* NanoMIP-8 Gold Sensing Electrode Grid at bottom of well */}
        <mesh position={[0, -0.22, 0]} material={pcbMaterials.electrodeGoldMat}>
          <boxGeometry args={[3.8, 0.1, 3.8]} />
        </mesh>

        {/* Left-side Capillary Intake Port Hole (at X = -3.01) */}
        <mesh position={[-3.01, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={pcbMaterials.coaxBlackMat}>
          <circleGeometry args={[1.05, 16]} />
        </mesh>

        {/* Clear Glass Reaction Chamber Lid */}
        <mesh position={[0, 1.55, 0]} material={new THREE.MeshPhysicalMaterial({ transmission: 0.9, opacity: 0.3, transparent: true, roughness: 0.1 })}>
          <boxGeometry args={[5.2, 0.2, 5.2]} />
        </mesh>
      </group>

      {/* 3. THE ADG704 MULTIPLEXER CHIPS (Black ICs flanking left & right) */}
      {/* Chip 1: X = -5.0, Y = 1.0 (Global X = 100, Y = -3, Z = 5) */}
      <group position={[-5.0, 1.0, 5.0]}>
        <mesh material={pcbMaterials.icBlackMat}>
          <boxGeometry args={[3.0, 1.0, 4.0]} />
        </mesh>
        <mesh position={[-1.0, 0.52, -1.5]} material={pcbMaterials.silkscreenWhiteMat}>
          <circleGeometry args={[0.2, 12]} rotation={[-Math.PI / 2, 0, 0]} />
        </mesh>
        {[-1.35, -0.45, 0.45, 1.35].map((pz, pi) => (
          <group key={`c1-pin-${pi}`}>
            <mesh position={[-1.8, -0.2, pz]} material={pcbMaterials.pinSilverMat}>
              <boxGeometry args={[0.7, 0.2, 0.3]} />
            </mesh>
            <mesh position={[1.8, -0.2, pz]} material={pcbMaterials.pinSilverMat}>
              <boxGeometry args={[0.7, 0.2, 0.3]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Chip 2: X = 5.0, Y = 1.0 (Global X = 110, Y = -3, Z = -5) */}
      <group position={[5.0, 1.0, -5.0]}>
        <mesh material={pcbMaterials.icBlackMat}>
          <boxGeometry args={[3.0, 1.0, 4.0]} />
        </mesh>
        <mesh position={[-1.0, 0.52, -1.5]} material={pcbMaterials.silkscreenWhiteMat}>
          <circleGeometry args={[0.2, 12]} rotation={[-Math.PI / 2, 0, 0]} />
        </mesh>
        {[-1.35, -0.45, 0.45, 1.35].map((pz, pi) => (
          <group key={`c2-pin-${pi}`}>
            <mesh position={[-1.8, -0.2, pz]} material={pcbMaterials.pinSilverMat}>
              <boxGeometry args={[0.7, 0.2, 0.3]} />
            </mesh>
            <mesh position={[1.8, -0.2, pz]} material={pcbMaterials.pinSilverMat}>
              <boxGeometry args={[0.7, 0.2, 0.3]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Jumper Header Array (K1-K5 Left, K6-K10 Right) */}
      {[-7.2, 7.2].map((jx, ji) =>
        [-6.0, -3.0, 0.0, 3.0, 6.0].map((jz, ki) => (
          <group key={`jmp-${ji}-${ki}`} position={[jx, 0.8, jz]}>
            <mesh material={pcbMaterials.jumperBlackMat}>
              <boxGeometry args={[1.5, 0.8, 1.8]} />
            </mesh>
            <mesh position={[0, 0.42, 0]} material={pcbMaterials.pinSilverMat}>
              <cylinderGeometry args={[0.15, 0.15, 0.4, 8]} />
            </mesh>
          </group>
        ))
      )}

      {/* Red Test Points (T1-T5 & T6-T10) */}
      {[-3.0, 3.0].map((tx, ti) =>
        [-6.0, -3.0, 0.0, 3.0, 6.0].map((tz, tj) => (
          <mesh key={`tp-${ti}-${tj}`} position={[tx, 0.7, tz]} material={pcbMaterials.testPointRedMat}>
            <sphereGeometry args={[0.3, 12, 12]} />
          </mesh>
        ))
      )}

      {/* Power Screw Terminal Block J5 (GND / VDD at Top-Left) */}
      <group position={[-7.5, 1.2, 9.5]}>
        <mesh material={pcbMaterials.terminalGreenMat}>
          <boxGeometry args={[3.0, 1.6, 2.5]} />
        </mesh>
        {[-0.6, 0.6].map((sx, si) => (
          <mesh key={`term-${si}`} position={[sx, 0.7, 0]} material={pcbMaterials.pinSilverMat}>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 12]} />
          </mesh>
        ))}
      </group>

      {/* 4. THE GOLD SMA CONNECTORS (Corner Terminals pointing straight up) */}
      {[
        { x: -7.5, z: 9.5, label: 'J1' },
        { x: 7.5, z: 9.5, label: 'J2' },
        { x: -7.5, z: -9.5, label: 'J3' },
        { x: 7.5, z: -9.5, label: 'J4' },
      ].map((sma, idx) => (
        <group key={`sma-${idx}`} position={[sma.x, 2.5, sma.z]}>
          <mesh material={pcbMaterials.smaGoldMat}>
            <cylinderGeometry args={[1.5, 1.5, 4.0, 24]} />
          </mesh>
          <mesh position={[0, -1.5, 0]} material={pcbMaterials.smaGoldMat}>
            <cylinderGeometry args={[1.9, 1.9, 1.0, 6]} />
          </mesh>
          <mesh position={[0, 2.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={pcbMaterials.smaGoldMat}>
            <ringGeometry args={[0.4, 1.48, 24]} />
          </mesh>
          <mesh position={[0, 2.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={pcbMaterials.coaxBlackMat}>
            <circleGeometry args={[0.4, 16]} />
          </mesh>
          <mesh position={[0, 1.8, 0]} material={pcbMaterials.electrodeGoldMat}>
            <cylinderGeometry args={[0.15, 0.15, 0.6, 12]} />
          </mesh>
        </group>
      ))}

      {/* 5. SILKSCREEN BRANDING & LABELS */}
      <Text
        position={[0, 0.54, -10.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.85}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        ANALOG DEVICES
      </Text>
      <Text
        position={[0, 0.54, -8.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.52}
        color="#e4e4e7"
        anchorX="center"
        anchorY="middle"
      >
        ADG704 MSOP-10 EVAL BOARD
      </Text>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// ANALOG DEVICES ADuCM355 ELECTROCHEMICAL MOTHERBOARD (EVAL-ADUCM355QSPZ)
// Foundational processing motherboard situated at [X = 105, Y = -15, Z = 0]
// -------------------------------------------------------------------------------------
export function ADuCM355Motherboard({ position = [105, -15, 0], ...props }) {
  const mcuMaterials = useMemo(() => ({
    pcbDarkGreenMat: new THREE.MeshStandardMaterial({
      color: 0x005f3c, // ADI dark solder-mask green
      roughness: 0.90,
      metalness: 0.10,
    }),
    traceMat: new THREE.MeshStandardMaterial({
      color: 0x004229,
      roughness: 0.85,
      metalness: 0.15,
    }),
    mcuBlackMat: new THREE.MeshStandardMaterial({
      color: 0x111111, // Molded epoxy QFP package
      roughness: 0.85,
      metalness: 0.20,
    }),
    capSilverMat: new THREE.MeshStandardMaterial({
      color: 0xcccccc, // Brushed aluminum capacitor can
      metalness: 0.85,
      roughness: 0.25,
    }),
    capTopMat: new THREE.MeshStandardMaterial({
      color: 0x999999,
      metalness: 0.60,
      roughness: 0.40,
    }),
    headerBlackMat: new THREE.MeshStandardMaterial({
      color: 0x18181b, // Black PBT expansion header
      roughness: 0.85,
    }),
    pinSilverMat: new THREE.MeshStandardMaterial({
      color: 0xe4e4e7, // Shiny gold/tin pins
      metalness: 0.95,
      roughness: 0.15,
    }),
    ribbonMat: new THREE.MeshStandardMaterial({
      color: 0x333333, // Matte dark grey flexible ribbon cable
      roughness: 0.70,
      metalness: 0.10,
      side: THREE.DoubleSide,
    }),
    ribbonStripeMat: new THREE.MeshBasicMaterial({
      color: 0xdc2626, // Red pin-1 polarity stripe on ribbon
    }),
    btnMetalMat: new THREE.MeshStandardMaterial({
      color: 0xa1a1aa,
      metalness: 0.9,
      roughness: 0.2,
    }),
    ledGreenMat: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    }),
    ledAmberMat: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. THE MAIN MOTHERBOARD (Green PCB: Width X = 45mm, Height Y = 1.5mm, Depth Z = 35mm) */}
      <mesh position={[0, 0, 0]} material={mcuMaterials.pcbDarkGreenMat}>
        <boxGeometry args={[45.0, 1.5, 35.0]} />
      </mesh>

      {/* Internal Copper Ground Plane Relief on Top Face */}
      <mesh position={[0, 0.76, 0]} material={mcuMaterials.traceMat}>
        <boxGeometry args={[43.8, 0.02, 33.8]} />
      </mesh>

      {/* Corner Standoff / Mounting Holes (4 Corners) */}
      {[-20.0, 20.0].map((mx, mi) =>
        [-15.0, 15.0].map((mz, mj) => (
          <group key={`standoff-${mi}-${mj}`} position={[mx, 0.78, mz]}>
            <mesh material={mcuMaterials.pinSilverMat}>
              <ringGeometry args={[1.2, 1.8, 16]} rotation={[-Math.PI / 2, 0, 0]} />
            </mesh>
            <mesh position={[0, -0.75, 0]} material={new THREE.MeshBasicMaterial({ color: 0x050505 })}>
              <cylinderGeometry args={[1.2, 1.2, 1.6, 16]} />
            </mesh>
          </group>
        ))
      )}

      {/* 2. THE ADuCM355 MICROCONTROLLER (Center Brain: 8 x 1.5 x 8 mm at X = 0, Y = 1.0, Z = 0) */}
      <group position={[0, 1.5, 0]}>
        <mesh material={mcuMaterials.mcuBlackMat}>
          <boxGeometry args={[8.0, 1.5, 8.0]} />
        </mesh>
        {/* Pin 1 Index Dot */}
        <mesh position={[-3.2, 0.76, 3.2]} material={new THREE.MeshBasicMaterial({ color: 0xcccccc })}>
          <circleGeometry args={[0.3, 12]} rotation={[-Math.PI / 2, 0, 0]} />
        </mesh>
        {/* Quad Flat Package Silver Lead Matrix around periphery */}
        {[-3.0, -1.0, 1.0, 3.0].map((lp, li) => (
          <group key={`qfp-leads-${li}`}>
            <mesh position={[lp, -0.4, 4.4]} material={mcuMaterials.pinSilverMat}>
              <boxGeometry args={[0.4, 0.3, 0.8]} />
            </mesh>
            <mesh position={[lp, -0.4, -4.4]} material={mcuMaterials.pinSilverMat}>
              <boxGeometry args={[0.4, 0.3, 0.8]} />
            </mesh>
            <mesh position={[4.4, -0.4, lp]} material={mcuMaterials.pinSilverMat}>
              <boxGeometry args={[0.8, 0.3, 0.4]} />
            </mesh>
            <mesh position={[-4.4, -0.4, lp]} material={mcuMaterials.pinSilverMat}>
              <boxGeometry args={[0.8, 0.3, 0.4]} />
            </mesh>
          </group>
        ))}
        {/* Laser Engraved Microcontroller Text */}
        <Text
          position={[0, 0.77, 0.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={1.1}
          color="#e4e4e7"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          ADuCM355
        </Text>
        <Text
          position={[0, 0.77, -1.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.55}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          ARM Cortex-M3
        </Text>
      </group>

      {/* 3. THE LARGE CAPACITORS / BATTERIES (Left Edge: X = -19, Y = 2.0, Z = ±8) */}
      {/* Capacitor 1: Z = 8.0 */}
      <group position={[-19.0, 2.75, 8.0]}>
        <mesh material={mcuMaterials.capSilverMat}>
          <cylinderGeometry args={[4.0, 4.0, 4.0, 32]} />
        </mesh>
        <mesh position={[0, 2.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mcuMaterials.capTopMat}>
          <circleGeometry args={[3.8, 32]} />
        </mesh>
        <mesh position={[0, 2.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mcuMaterials.capSilverMat}>
          <ringGeometry args={[2.5, 3.8, 32]} />
        </mesh>
      </group>

      {/* Capacitor 2: Z = -8.0 */}
      <group position={[-19.0, 2.75, -8.0]}>
        <mesh material={mcuMaterials.capSilverMat}>
          <cylinderGeometry args={[4.0, 4.0, 4.0, 32]} />
        </mesh>
        <mesh position={[0, 2.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mcuMaterials.capTopMat}>
          <circleGeometry args={[3.8, 32]} />
        </mesh>
        <mesh position={[0, 2.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mcuMaterials.capSilverMat}>
          <ringGeometry args={[2.5, 3.8, 32]} />
        </mesh>
      </group>

      {/* 4. THE EXPANSION HEADER (Right Edge: 3 x 3 x 25 mm at X = 19, Y = 1.5, Z = 0) */}
      <group position={[19.0, 2.25, 0]}>
        <mesh material={mcuMaterials.headerBlackMat}>
          <boxGeometry args={[3.0, 3.0, 25.0]} />
        </mesh>
        {/* Dual Row of 12 Vertical Silver Pins */}
        {[-0.6, 0.6].map((px, pi) =>
          [-10.0, -8.0, -6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0, 8.0, 10.0].map((pz, pj) => (
            <mesh key={`hdr-pin-${pi}-${pj}`} position={[px, 2.0, pz]} material={mcuMaterials.pinSilverMat}>
              <boxGeometry args={[0.3, 1.6, 0.3]} />
            </mesh>
          ))
        )}
      </group>

      {/* 5. THE RIBBON CABLE (Flexible Data Link from ADG704 at X = 105, Y = -4 to Header at X = 114, Y = -13.5) */}
      <group position={[14.5, 7.25, 0]} rotation={[0, 0, -0.70]}>
        <mesh material={mcuMaterials.ribbonMat}>
          <boxGeometry args={[0.5, 12.0, 10.0]} />
        </mesh>
        <mesh position={[0.26, 0, 4.6]} material={mcuMaterials.ribbonStripeMat}>
          <boxGeometry args={[0.05, 12.0, 0.8]} />
        </mesh>
        {[-3.5, -1.5, 0.5, 2.5].map((rz, ri) => (
          <mesh key={`ribbon-ridge-${ri}`} position={[0.26, 0, rz]} material={new THREE.MeshBasicMaterial({ color: 0x444444 })}>
            <boxGeometry args={[0.04, 12.0, 0.4]} />
          </mesh>
        ))}
      </group>

      {/* Tactile Push Buttons */}
      {[-4.0, 4.0].map((bx, bi) => (
        <group key={`btn-${bi}`} position={[bx, 1.2, 13.0]}>
          <mesh material={mcuMaterials.headerBlackMat}>
            <boxGeometry args={[2.5, 1.0, 2.5]} />
          </mesh>
          <mesh position={[0, 0.6, 0]} material={mcuMaterials.btnMetalMat}>
            <cylinderGeometry args={[0.7, 0.7, 0.4, 16]} />
          </mesh>
        </group>
      ))}

      {/* Status LEDs */}
      <mesh position={[-8.0, 1.0, 13.0]} material={mcuMaterials.ledGreenMat}>
        <boxGeometry args={[0.8, 0.6, 1.2]} />
      </mesh>
      <mesh position={[-10.0, 1.0, 13.0]} material={mcuMaterials.ledAmberMat}>
        <boxGeometry args={[0.8, 0.6, 1.2]} />
      </mesh>

      {/* Micro-USB Port on South Edge */}
      <mesh position={[-10.0, 1.1, -17.0]} material={mcuMaterials.pinSilverMat}>
        <boxGeometry args={[5.5, 2.2, 4.0]} />
      </mesh>

      {/* 6. SILKSCREEN BRANDING & LABELS */}
      <Text
        position={[0, 0.78, -13.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        ANALOG DEVICES
      </Text>
      <Text
        position={[0, 0.78, -10.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.8}
        color="#e4e4e7"
        anchorX="center"
        anchorY="middle"
      >
        EVAL-ADUCM355QSPZ
      </Text>
      <Text
        position={[0, 0.78, -9.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.55}
        color="#a1a1aa"
        anchorX="center"
        anchorY="middle"
      >
        Precision Electrochemical Sensor Motherboard
      </Text>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// PROCEDURAL 3D WIRE HARNESS & CABLE SYSTEM
// Realistic flexible electrical cables linking all sensors and components
// -------------------------------------------------------------------------------------
export function WireHarness({ points, radius = 0.35, color = "#1e293b", roughness = 0.6, metalness = 0.2 }) {
  const geometry = useMemo(() => {
    const vectors = points.map(p => new THREE.Vector3(...p));
    const curve = new THREE.CatmullRomCurve3(vectors);
    return new THREE.TubeGeometry(curve, 40, radius, 8, false);
  }, [points, radius]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

export function MultiWireBundle({ points, wireColors = ["#ef4444", "#111827", "#3b82f6", "#eab308"], radius = 0.18, offsetDist = 0.25 }) {
  return (
    <group>
      <WireHarness points={points} radius={radius * 2.2} color="#0f172a" roughness={0.8} />
      {wireColors.map((col, idx) => {
        const angle = (idx / wireColors.length) * Math.PI * 2;
        const ox = Math.cos(angle) * offsetDist;
        const oz = Math.sin(angle) * offsetDist;
        const offsetPoints = points.map(p => [p[0] + ox, p[1], p[2] + oz]);
        return (
          <WireHarness key={`wire-${idx}-${col}`} points={offsetPoints} radius={radius} color={col} roughness={0.4} metalness={0.3} />
        );
      })}
    </group>
  );
}


// -------------------------------------------------------------------------------------
// RASPBERRY PI COMPUTE MODULE 5 (CM5) - MASTER COMPUTING TIER
// Foundational computing brain situated at [X = 105, Y = -25, Z = 0]
// -------------------------------------------------------------------------------------
export function RaspberryPiCM5({ position = [105, -25, 0], ...props }) {
  const cm5Materials = useMemo(() => ({
    pcbBrightGreenMat: new THREE.MeshStandardMaterial({
      color: 0x2e8b57, // Bright Raspberry Pi green
      roughness: 0.70,
      metalness: 0.15,
    }),
    traceDarkGreenMat: new THREE.MeshStandardMaterial({
      color: 0x216d42,
      roughness: 0.80,
      metalness: 0.20,
    }),
    goldHoleMat: new THREE.MeshStandardMaterial({
      color: 0xffd700, // Metallic gold plated mounting holes & pads
      metalness: 1.0,
      roughness: 0.30,
    }),
    holeInnerMat: new THREE.MeshBasicMaterial({
      color: 0x050505,
    }),
    aluminumMat: new THREE.MeshStandardMaterial({
      color: 0xcccccc, // Matte brushed aluminum for heat spreaders & RF shields
      metalness: 0.80,
      roughness: 0.40,
    }),
    socBlackMat: new THREE.MeshStandardMaterial({
      color: 0x1a1a1a, // Matte black resin SoC packaging
      roughness: 0.85,
      metalness: 0.20,
    }),
    memBlackMat: new THREE.MeshStandardMaterial({
      color: 0x141414,
      roughness: 0.90,
      metalness: 0.15,
    }),
    kaptonRibbonMat: new THREE.MeshStandardMaterial({
      color: 0xffb347, // Bright orange/gold flexible Kapton polyimide tape
      roughness: 0.30,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),
    kaptonTraceMat: new THREE.MeshStandardMaterial({
      color: 0xd97706, // Embedded copper signal buses
      roughness: 0.40,
      metalness: 0.60,
    }),
    connectorBlackMat: new THREE.MeshStandardMaterial({
      color: 0x18181b, // High-density mezzanine connectors
      roughness: 0.85,
    }),
    pinSilverMat: new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.95,
      roughness: 0.20,
    }),
  }), []);

  return (
    <group position={position} {...props}>
      {/* 1. THE CM5 PCB BASE (55 x 1.5 x 40 mm) */}
      <mesh position={[0, 0, 0]} material={cm5Materials.pcbBrightGreenMat}>
        <boxGeometry args={[55.0, 1.5, 40.0]} />
      </mesh>

      {/* Internal Copper Ground Plane Relief on Top Face */}
      <mesh position={[0, 0.76, 0]} material={cm5Materials.traceDarkGreenMat}>
        <boxGeometry args={[53.6, 0.02, 38.6]} />
      </mesh>

      {/* 2. THE CORNER MOUNTING HOLES (4 Corners with Gold Collars & Hollow Center Hole) */}
      {[-24.0, 24.0].map((mx, mi) =>
        [-16.5, 16.5].map((mz, mj) => (
          <group key={`cm5-hole-${mi}-${mj}`} position={[mx, 0, mz]}>
            {/* Top Gold Annular Ring */}
            <mesh position={[0, 0.77, 0]} material={cm5Materials.goldHoleMat}>
              <ringGeometry args={[1.0, 2.0, 24]} rotation={[-Math.PI / 2, 0, 0]} />
            </mesh>
            {/* Bottom Gold Annular Ring */}
            <mesh position={[0, -0.77, 0]} material={cm5Materials.goldHoleMat}>
              <ringGeometry args={[1.0, 2.0, 24]} rotation={[Math.PI / 2, 0, 0]} />
            </mesh>
            {/* Hollow Core Channel */}
            <mesh material={cm5Materials.holeInnerMat}>
              <cylinderGeometry args={[1.0, 1.0, 1.6, 24]} />
            </mesh>
          </group>
        ))
      )}

      {/* 3. THE MAIN HEAT SPREADER (Center Silver Block: 15 x 2 x 15 mm at X = -2, Y = 1.75, Z = 0) */}
      <group position={[-2.0, 1.75, 0]}>
        <mesh material={cm5Materials.aluminumMat}>
          <boxGeometry args={[15.0, 2.0, 15.0]} />
        </mesh>
        {/* Top Chamfered Bezel */}
        <mesh position={[0, 1.01, 0]} material={cm5Materials.aluminumMat}>
          <boxGeometry args={[13.8, 0.05, 13.8]} />
        </mesh>
        {/* Heat Spreader Engraved Text */}
        <Text
          position={[0, 1.05, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={1.4}
          color="#555555"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          Raspberry Pi
        </Text>
      </group>

      {/* 4. THE WIRELESS SHIELD (Top Left Block: 10 x 2 x 12 mm at X = -20, Y = 1.75, Z = 12) */}
      <group position={[-20.0, 1.75, 12.0]}>
        <mesh material={cm5Materials.aluminumMat}>
          <boxGeometry args={[10.0, 2.0, 12.0]} />
        </mesh>
        {/* Perforated RF Shield Seam Ring */}
        <mesh position={[0, 1.01, 0]} material={new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.7, roughness: 0.5 })}>
          <boxGeometry args={[8.8, 0.05, 10.8]} />
        </mesh>
        <Text
          position={[0, 1.05, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.8}
          color="#444444"
          anchorX="center"
          anchorY="middle"
        >
          2.4/5GHz
        </Text>
      </group>

      {/* 5. THE MAIN BROADCOM SoC / ICs (Black Chips) */}
      {/* Primary SoC at X = 15, Y = 1.5, Z = -10 (Global: X = 110, Y = -23.5, Z = -10) */}
      <group position={[15.0, 1.5, -10.0]}>
        <mesh material={cm5Materials.socBlackMat}>
          <boxGeometry args={[12.0, 1.5, 12.0]} />
        </mesh>
        {/* Raspberry Pi Logo Decal (Faint White Circle & Vector Graphics) */}
        <mesh position={[0, 0.76, 1.5]} material={new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.85, transparent: true })}>
          <circleGeometry args={[2.5, 32]} rotation={[-Math.PI / 2, 0, 0]} />
        </mesh>
        <mesh position={[0, 0.77, 1.5]} material={new THREE.MeshBasicMaterial({ color: 0xc51a4a })}>
          <circleGeometry args={[1.8, 32]} rotation={[-Math.PI / 2, 0, 0]} />
        </mesh>
        <Text
          position={[0, 0.76, -3.0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.9}
          color="#e4e4e7"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          BCM2712
        </Text>
      </group>

      {/* Two Smaller Black Memory / LPDDR ICs (8 x 1 x 10 mm) */}
      {/* Memory Chip 1 (X = 8, Y = 1.25, Z = 5) */}
      <mesh position={[8.0, 1.25, 5.0]} material={cm5Materials.memBlackMat}>
        <boxGeometry args={[8.0, 1.0, 10.0]} />
      </mesh>
      {/* Memory Chip 2 (X = -10, Y = 1.25, Z = -8) */}
      <mesh position={[-10.0, 1.25, -8.0]} material={cm5Materials.memBlackMat}>
        <boxGeometry args={[8.0, 1.0, 10.0]} />
      </mesh>

      {/* Power Management IC (PMIC: 5 x 0.8 x 5 mm at X = -10, Y = 1.15, Z = 6) */}
      <mesh position={[-10.0, 1.15, 6.0]} material={cm5Materials.memBlackMat}>
        <boxGeometry args={[5.0, 0.8, 5.0]} />
      </mesh>

      {/* High-Density Mezzanine Board-to-Board Connectors (Hirose 100-pin pairs) */}
      {[-12.0, 12.0].map((cx, ci) => (
        <group key={`mezzanine-${ci}`} position={[cx, 1.1, 15.0]}>
          <mesh material={cm5Materials.connectorBlackMat}>
            <boxGeometry args={[12.0, 0.8, 2.5]} />
          </mesh>
          <mesh position={[0, 0.45, 0]} material={cm5Materials.pinSilverMat}>
            <boxGeometry args={[11.0, 0.15, 1.5]} />
          </mesh>
        </group>
      ))}

      {/* 6. HIGH-SPEED DATA RIBBON (The System Bus / Kapton Flex Cable: 20 x 10 x 0.5 mm) */}
      {/* Spans vertically from CM5 (Y = 0 -> global Y = -25) up to ADuCM355 (Y = 10 -> global Y = -15) */}
      <group position={[0, 5.0, 0]}>
        <mesh material={cm5Materials.kaptonRibbonMat}>
          <boxGeometry args={[20.0, 10.0, 0.5]} />
        </mesh>
        {/* Parallel Copper Differential Signal Traces along the Ribbon */}
        {[-8.0, -6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0, 8.0].map((tx, ti) => (
          <mesh key={`kapton-trace-${ti}`} position={[tx, 0, 0.26]} material={cm5Materials.kaptonTraceMat}>
            <boxGeometry args={[0.6, 10.0, 0.05]} />
          </mesh>
        ))}
        {/* Top and Bottom Stiffener Collars */}
        <mesh position={[0, 4.6, 0]} material={cm5Materials.connectorBlackMat}>
          <boxGeometry args={[21.0, 0.8, 1.0]} />
        </mesh>
        <mesh position={[0, -4.6, 0]} material={cm5Materials.connectorBlackMat}>
          <boxGeometry args={[21.0, 0.8, 1.0]} />
        </mesh>
      </group>

      {/* 7. SILKSCREEN BRANDING & MODEL IDENTIFIERS */}
      <Text
        position={[0, 0.78, -16.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        Raspberry Pi Compute Module 5
      </Text>
      <Text
        position={[0, 0.78, -13.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.8}
        color="#e4e4e7"
        anchorX="center"
        anchorY="middle"
      >
        CM5 | 8GB RAM | 64GB eMMC | Dual PCIe
      </Text>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// RASPBERRY PI TOUCH DISPLAY - FRONT-FACING USER INTERFACE DASHBOARD
// Angled UI panel situated at [X = 105, Y = -22, Z = 25] tilted at -30 deg
// -------------------------------------------------------------------------------------
export function RaspberryPiTouchDisplay({ position = [105, -22, 25], rotation = [-Math.PI / 6, 0, 0], ...props }) {
  const displayMaterials = useMemo(() => ({
    bezelGlassMat: new THREE.MeshStandardMaterial({
      color: 0x050505, // Glossy piano black touch glass
      roughness: 0.08,
      metalness: 0.85,
    }),
    screenGlowMat: new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Deep slate background
      emissive: 0x0284c7, // Vibrant cyan-blue backlight
      emissiveIntensity: 0.55,
      roughness: 0.35,
    }),
    uiHeaderMat: new THREE.MeshBasicMaterial({
      color: 0x0369a1, // Header banner
    }),
    uiAccentMat: new THREE.MeshBasicMaterial({
      color: 0x00e699, // Emerald green telemetry highlight
    }),
    uiWarningMat: new THREE.MeshBasicMaterial({
      color: 0xf59e0b, // Amber alert indicator
    }),
    driverPcbMat: new THREE.MeshStandardMaterial({
      color: 0x2e8b57, // Bare PCB green driver board
      roughness: 0.70,
      metalness: 0.15,
    }),
    icMat: new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.85,
      metalness: 0.20,
    }),
    silverPinMat: new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.95,
      roughness: 0.15,
    }),
    dsiRibbonMat: new THREE.MeshStandardMaterial({
      color: 0xffb347, // Bright orange/gold flexible Kapton polyimide tape
      roughness: 0.30,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),
    dsiTraceMat: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.40,
      metalness: 0.60,
    }),
    connectorMat: new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.80,
    }),
  }), []);

  // Procedural waveform path for live voltammetry / sensor telemetry chart
  const wavePoints = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const x = -20 + (i / 30) * 40;
      const y = Math.sin(i * 0.45) * 3.2 + Math.sin(i * 0.9) * 1.5 - 4.5;
      pts.push(new THREE.Vector3(x, y, 1.04));
    }
    return pts;
  }, []);

  const waveGeo = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(wavePoints);
  }, [wavePoints]);

  return (
    <group position={position} rotation={rotation} {...props}>
      {/* 1. THE MAIN SCREEN BEZEL (60 x 40 x 2 mm Glossy Black Glass) */}
      <mesh position={[0, 0, 0]} material={displayMaterials.bezelGlassMat}>
        <boxGeometry args={[60.0, 40.0, 2.0]} />
      </mesh>

      {/* Screen Frame Border Chamfer */}
      <mesh position={[0, 0, 1.01]} material={new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })}>
        <boxGeometry args={[52.0, 32.0, 0.05]} />
      </mesh>

      {/* 2. THE ACTIVE DISPLAY AREA (50 x 30 mm Glowing Medical Dashboard UI) */}
      <mesh position={[0, 0, 1.03]} material={displayMaterials.screenGlowMat}>
        <planeGeometry args={[50.0, 30.0]} />
      </mesh>

      {/* UI Top Navigation Header Bar */}
      <mesh position={[0, 12.5, 1.04]} material={displayMaterials.uiHeaderMat}>
        <planeGeometry args={[48.0, 3.5]} />
      </mesh>
      <Text
        position={[-22.0, 12.5, 1.05]}
        fontSize={1.4}
        color="#ffffff"
        anchorX="left"
        anchorY="middle"
        fontWeight="bold"
      >
        NARCOBREATHE-X1
      </Text>
      <Text
        position={[22.0, 12.5, 1.05]}
        fontSize={1.1}
        color="#38bdf8"
        anchorX="right"
        anchorY="middle"
      >
        LIVE TELEMETRY
      </Text>

      {/* Live Telemetry Data Tiles */}
      <Text position={[-22.0, 8.0, 1.05]} fontSize={1.2} color="#00e699" anchorX="left" anchorY="middle" fontWeight="bold">
        CO2: 4.8% [PASS]
      </Text>
      <Text position={[-4.0, 8.0, 1.05]} fontSize={1.2} color="#38bdf8" anchorX="left" anchorY="middle" fontWeight="bold">
        O2: 15.2% [PASS]
      </Text>
      <Text position={[13.0, 8.0, 1.05]} fontSize={1.2} color="#f59e0b" anchorX="left" anchorY="middle" fontWeight="bold">
        FLOW: 1.2 mL/min
      </Text>

      {/* Telemetry Chart Grid Background */}
      <mesh position={[0, -4.5, 1.035]} material={new THREE.MeshBasicMaterial({ color: 0x031c38 })}>
        <planeGeometry args={[46.0, 12.0]} />
      </mesh>

      {/* Glowing Chromatogram Waveform */}
      <primitive object={new THREE.Line(waveGeo, new THREE.LineBasicMaterial({ color: 0x00ffcc, linewidth: 2 }))} />

      {/* NanoMIP-8 Channel Status Indicator Matrix */}
      {[-18, -13, -8, -3, 2, 7, 12, 17].map((chX, ci) => (
        <group key={`ch-ind-${ci}`} position={[chX, 3.2, 1.04]}>
          <mesh material={ci < 6 ? displayMaterials.uiAccentMat : displayMaterials.uiWarningMat}>
            <circleGeometry args={[1.1, 16]} />
          </mesh>
          <Text position={[0, -2.0, 0.01]} fontSize={0.7} color="#94a3b8" anchorX="center" anchorY="middle">
            {`CH${ci + 1}`}
          </Text>
        </group>
      ))}

      {/* System Status Footer */}
      <Text position={[-22.0, -12.5, 1.05]} fontSize={1.1} color="#a1a1aa" anchorX="left" anchorY="middle">
        SAMPLING ACTIVE | BUFFER: 98%
      </Text>
      <Text position={[22.0, -12.5, 1.05]} fontSize={1.1} color="#00e699" anchorX="right" anchorY="middle" fontWeight="bold">
        SYSTEM READY
      </Text>

      {/* 3. THE BACK DISPLAY DRIVER BOARD (25 x 15 x 4 mm attached to back of glass) */}
      <group position={[0, 0, -3.0]}>
        <mesh material={displayMaterials.driverPcbMat}>
          <boxGeometry args={[25.0, 15.0, 4.0]} />
        </mesh>
        {/* Main Display Controller IC */}
        <mesh position={[0, 0, -2.1]} material={displayMaterials.icMat}>
          <boxGeometry args={[8.0, 8.0, 0.8]} />
        </mesh>
        {/* Touch Controller IC */}
        <mesh position={[-7.0, 2.0, -2.1]} material={displayMaterials.icMat}>
          <boxGeometry args={[4.0, 4.0, 0.6]} />
        </mesh>
        {/* DSI FPC Connector Socket */}
        <mesh position={[0, -5.5, -2.2]} material={displayMaterials.connectorMat}>
          <boxGeometry args={[16.0, 2.5, 1.2]} />
        </mesh>
        {/* Back Stand-off Spacers */}
        {[-10.0, 10.0].map((sx, si) =>
          [-5.0, 5.0].map((sy, sj) => (
            <mesh key={`driver-spacer-${si}-${sj}`} position={[sx, sy, 2.2]} material={displayMaterials.silverPinMat}>
              <cylinderGeometry args={[1.0, 1.0, 1.5, 16]} />
            </mesh>
          ))
        )}
      </group>

      {/* 4. THE DSI RIBBON CABLE (Curving Flexible Kapton Cable connecting to CM5 behind it) */}
      {/* Curved Ribbon Segments bridging down and back toward CM5 */}
      <group position={[0, -8.0, -8.0]} rotation={[0.45, 0, 0]}>
        <mesh material={displayMaterials.dsiRibbonMat}>
          <boxGeometry args={[15.0, 16.0, 0.5]} />
        </mesh>
        {/* Parallel Copper Differential Signal Bus Lines */}
        {[-5.0, -3.0, -1.0, 1.0, 3.0, 5.0].map((tx, ti) => (
          <mesh key={`dsi-trace-${ti}`} position={[tx, 0, 0.26]} material={displayMaterials.dsiTraceMat}>
            <boxGeometry args={[0.6, 16.0, 0.05]} />
          </mesh>
        ))}
        {/* Kapton Connector Collar */}
        <mesh position={[0, -7.5, 0]} material={displayMaterials.connectorMat}>
          <boxGeometry args={[16.0, 1.0, 1.0]} />
        </mesh>
      </group>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// PROCEDURAL 3D DETECTOR & ANIMATION COMPONENT
// -------------------------------------------------------------------------------------
function MicrofluidicDetector({ isPlaying = true }) {
  // Direct Object References for high-speed useFrame mutation (Zero GC overhead)
  const salivaMeshRef = useRef();
  const aerosolMeshRef = useRef();
  const impactedMeshRef = useRef();
  const solventDropletsRef = useRef();
  const airPulseMeshRef = useRef();
  const detectionGlowRef = useRef();
  const sensorSpotRefs = useRef([]);
  const simTimeRef = useRef(0.0);

  // Valve Disc References for mechanical 90-degree lockdown
  const inletValveRef = useRef();
  const exhaustTopValveRef = useRef();
  const exhaustBotValveRef = useRef();
  const capillaryValveRef = useRef();

  // Temporary Math Utilities
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Initialize particle offsets and random jitter paths
  const salivaData = useMemo(() => {
    return Array.from({ length: NUM_SALIVA }, (_, i) => ({
      offset: (i / NUM_SALIVA) * 3.0,
      speed: 0.85 + Math.random() * 0.3,
      jitterY: (Math.random() - 0.5) * 2.2,
      jitterZ: (Math.random() - 0.5) * 2.2,
      trapX: 52 + Math.random() * 8,
      trapY: (Math.random() - 0.5) * 5,
      trapZ: (Math.random() - 0.5) * 5,
      scale: 0.35 + Math.random() * 0.25,
    }));
  }, []);

  const aerosolData = useMemo(() => {
    return Array.from({ length: NUM_AEROSOL }, (_, i) => ({
      offset: (i / NUM_AEROSOL) * 3.0,
      speed: 0.9 + Math.random() * 0.2,
      jitterX: (Math.random() - 0.5) * 1.8,
      jitterY: (Math.random() - 0.5) * 1.8,
      jitterZ: (Math.random() - 0.5) * 1.8,
      nozzleIndex: Math.floor(Math.random() * 21),
      targetX: 50 + Math.random() * 30, // Across membrane X=[45, 85]
      targetZ: (Math.random() - 0.5) * 14,
      scale: 0.25 + Math.random() * 0.15,
    }));
  }, []);

  const impactedData = useMemo(() => {
    return Array.from({ length: NUM_IMPACTED }, () => ({
      x: 48 + Math.random() * 32,
      y: -1.9,
      z: (Math.random() - 0.5) * 14,
      scale: 0.22 + Math.random() * 0.18,
    }));
  }, []);

  const solventData = useMemo(() => {
    return Array.from({ length: NUM_SOLVENT_DROPLETS }, (_, i) => ({
      spreadTargetX: 46.5 + (i / NUM_SOLVENT_DROPLETS) * 37.0 + (Math.random() - 0.5) * 2.0,
      spreadTargetZ: (Math.random() - 0.5) * 13.5,
      speedJitter: 0.85 + Math.random() * 0.35,
      delay: (i / NUM_SOLVENT_DROPLETS) * 0.85,
      radialPos: Math.random(), // 0 = centerline, 1 = boundary
      capillaryY: (Math.random() - 0.5) * 1.1,
      capillaryZ: (Math.random() - 0.5) * 1.1,
      scale: 0.55 + Math.random() * 0.25,
      phaseOffset: Math.random() * Math.PI * 2,
    }));
  }, []);

  // -----------------------------------------------------------------------------------
  // 10-SECOND LOOPING ANIMATION STATE MACHINE
  // -----------------------------------------------------------------------------------
  useFrame((_, delta) => {
    if (isPlaying) {
      simTimeRef.current += delta;
    }
    const t = simTimeRef.current % 10.0; // 0.0s to 10.0s looping state machine

    // =================================================================================
    // PHASE 1: Saliva Separation & Aerosol Routing (0.0s - 3.0s)
    // Spawns at X = -45 traveling through SFM3300 inner core to main chamber
    // =================================================================================
    if (salivaMeshRef.current) {
      salivaData.forEach((p, i) => {
        let posX = -999, posY = -999, posZ = -999, currentScale = 0;

        if (t < 3.0) {
          const progress = Math.max(0, Math.min(1, (t - p.offset * 0.6) / 2.0));
          if (progress > 0) {
            currentScale = p.scale;
            if (progress < 0.3) {
              // SFM3300 Inner Core Flow: X = -45 -> 0
              const subP = progress / 0.3;
              posX = -45 + subP * 45;
              posY = p.jitterY * 0.4;
              posZ = p.jitterZ * 0.4;
            } else if (progress < 0.6) {
              // Main Intake Tube: X = 0 -> 25
              const subP = (progress - 0.3) / 0.3;
              posX = subP * 25;
              posY = p.jitterY * (1 - subP * 0.3);
              posZ = p.jitterZ * (1 - subP * 0.3);
            } else if (progress < 0.8) {
              // Gravitational Trap Funnel: X = 25 -> 45
              const subP = (progress - 0.6) / 0.2;
              posX = 25 + subP * 20;
              posY = p.jitterY * (1 - subP * 0.5);
              posZ = p.jitterZ * (1 - subP * 0.5);
            } else {
              // Waste SAP Chamber Trap: X = 45 -> 55+
              const subP = (progress - 0.8) / 0.2;
              posX = 45 + subP * (p.trapX - 45);
              posY = p.trapY;
              posZ = p.trapZ;
            }
          }
        } else if (t < 6.0) {
          posX = p.trapX;
          posY = p.trapY;
          posZ = p.trapZ;
          currentScale = p.scale * (1.0 - (t - 3.0) / 4.0);
        }

        dummy.position.set(posX, posY, posZ);
        dummy.scale.setScalar(Math.max(0, currentScale));
        dummy.updateMatrix();
        salivaMeshRef.current.setMatrixAt(i, dummy.matrix);
      });
      salivaMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (aerosolMeshRef.current) {
      aerosolData.forEach((p, i) => {
        let posX = -999, posY = -999, posZ = -999, currentScale = 0;

        if (t < 3.0) {
          const progress = Math.max(0, Math.min(1, (t - p.offset * 0.5) / 2.2));
          if (progress > 0) {
            currentScale = p.scale;
            if (progress < 0.22) {
              // SFM3300 Inner Core Flow: X = -45 -> 0
              const subP = progress / 0.22;
              posX = -45 + subP * 45;
              posY = p.jitterY * 0.35;
              posZ = p.jitterZ * 0.35;
            } else if (progress < 0.42) {
              // Main Horizontal Intake: X = 0 -> 25
              const subP = (progress - 0.22) / 0.20;
              posX = subP * 25;
              posY = p.jitterY * 0.4;
              posZ = p.jitterZ * 0.4;
            } else if (progress < 0.62) {
              // 90-degree Upward Chimney: Y = 0 -> 20 at X = 25
              const subP = (progress - 0.42) / 0.20;
              posX = 25 + p.jitterX * 0.4;
              posY = subP * 20;
              posZ = p.jitterZ * 0.4;
            } else if (progress < 0.82) {
              // Top Bridge Pipe & Logic Gate: X = 25 -> 65 at Y = 20
              const subP = (progress - 0.62) / 0.20;
              posX = 25 + subP * 40;
              posY = 20 + p.jitterY * 0.4;
              posZ = p.jitterZ * 0.4;
            } else {
              // Drop Pipe into Main Chamber: Y = 20 -> 8 at X = 65
              const subP = (progress - 0.82) / 0.18;
              posX = 65 + p.jitterX * 0.4;
              posY = 20 - subP * 12;
              posZ = p.jitterZ * 0.4;
            }
          }
        } else if (t < 5.0) {
          const pSub = (t - 3.0) / 2.0;
          const indivDelay = (i / NUM_AEROSOL) * 0.8;
          if (pSub > indivDelay) {
            const flight = Math.min(1, (pSub - indivDelay) / 0.4);
            currentScale = p.scale;
            posX = 65 + (p.targetX - 65) * flight;
            posY = 8 - flight * 10;
            posZ = p.targetZ * flight;
          }
        }

        dummy.position.set(posX, posY, posZ);
        dummy.scale.setScalar(Math.max(0, currentScale));
        dummy.updateMatrix();
        aerosolMeshRef.current.setMatrixAt(i, dummy.matrix);
      });
      aerosolMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Impacted Cluster Layer on Membrane (Y = -1.9)
    if (impactedMeshRef.current) {
      impactedData.forEach((p, i) => {
        let sc = 0;
        if (t >= 3.5 && t < 6.0) {
          const appearProgress = Math.min(1, (t - 3.5) / 1.0);
          sc = p.scale * appearProgress;
        } else if (t >= 6.0 && t < 7.8) {
          const dissolveProgress = (t - 6.0) / 1.8;
          sc = Math.max(0, p.scale * (1.0 - dissolveProgress));
        }

        dummy.position.set(p.x, p.y, p.z);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        impactedMeshRef.current.setMatrixAt(i, dummy.matrix);
      });
      impactedMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // =================================================================================
    // PHASE 3: Mechanical Valve Lockdown (5.0s - 6.0s)
    // =================================================================================
    const valveAngle = t >= 5.0 && t < 8.0 
      ? Math.min(Math.PI / 2, ((t - 5.0) / 0.8) * (Math.PI / 2)) 
      : (t >= 8.0 ? Math.max(0, (1.0 - (t - 8.0) / 0.5) * (Math.PI / 2)) : 0);

    if (inletValveRef.current) inletValveRef.current.rotation.z = valveAngle;
    if (exhaustTopValveRef.current) exhaustTopValveRef.current.rotation.y = valveAngle;
    if (exhaustBotValveRef.current) exhaustBotValveRef.current.rotation.y = valveAngle;
    if (capillaryValveRef.current) capillaryValveRef.current.rotation.z = (t >= 8.0 && t < 10.0) ? 0 : Math.PI / 2;

    // =================================================================================
    // PHASE 4: Active Solvent Elution (6.0s - 8.0s) - Dense Dark Purple Fluid River
    // =================================================================================
    if (t >= 6.0 && t < 8.0) {
      const p4 = (t - 6.0) / 2.0;

      if (solventDropletsRef.current) {
        solventData.forEach((pData, k) => {
          if (p4 < pData.delay) {
            dummy.scale.set(0, 0, 0);
          } else {
            const dp = Math.min(1.0, (p4 - pData.delay) / 0.55);
            let px, py, pz;
            if (dp < 0.22) {
              const sub = dp / 0.22;
              px = 40.0 + sub * (pData.spreadTargetX - 40.0) * 0.25;
              py = 3.0 - sub * 4.8;
              pz = pData.spreadTargetZ * sub * 0.25;
            } else {
              const sub = (dp - 0.22) / 0.78;
              px = 45.0 + sub * (pData.spreadTargetX - 45.0);
              py = -1.85 + 0.30 * Math.sin(px * 0.75 + t * 15.0 + pData.phaseOffset) * Math.cos(pData.spreadTargetZ * 0.4);
              pz = pData.spreadTargetZ * sub;
            }

            dummy.position.set(px, py, pz);
            const dropletScale = pData.scale * Math.min(1.0, dp * 3.5);
            dummy.scale.set(dropletScale, dropletScale * 0.8, dropletScale);
          }
          dummy.updateMatrix();
          solventDropletsRef.current.setMatrixAt(k, dummy.matrix);
        });
        solventDropletsRef.current.instanceMatrix.needsUpdate = true;
      }
    } else if (t >= 8.0 && t < 10.0) {
      // =============================================================================
      // PHASE 5: Pneumatic Purge & Poiseuille Capillary Flow to ADG704 Well (8.0s - 10.0s)
      // =============================================================================
      const p5 = (t - 8.0) / 2.0;

      if (p5 < 0.75) {
        const sub = p5 / 0.75;
        if (solventDropletsRef.current) {
          solventData.forEach((pData, k) => {
            const vFactor = 1.35 - 0.65 * (pData.radialPos * pData.radialPos);
            const particleP = Math.min(1.0, sub * vFactor * pData.speedJitter);
            
            let px = 50.0 + pData.capillaryY * 0.4;
            let py = -2.0;
            let pz = 0.0;

            if (particleP < 0.35) {
              // 1. Horizontal flow from membrane to rear elbow: Z = 0 -> -22 at Y = -2.0
              const segP = particleP / 0.35;
              py = -2.0 + pData.capillaryY * 0.3;
              pz = -segP * 22.0;
            } else {
              // 2. Downward vertical drop: Y = -2.0 -> -30.0 at Z = -22 through SLF3S & Honeywell
              const segP = (particleP - 0.35) / 0.65;
              py = -2.0 - segP * 28.0;
              pz = -22.0 + pData.capillaryZ * 0.3;
            }

            dummy.position.set(px, py, pz);
            const ds = pData.scale * (1.0 - particleP * 0.20);
            dummy.scale.set(ds, ds, ds);
            dummy.updateMatrix();
            solventDropletsRef.current.setMatrixAt(k, dummy.matrix);
          });
          solventDropletsRef.current.instanceMatrix.needsUpdate = true;
        }
      } else {
        const sub = (p5 - 0.75) / 0.25;
        if (solventDropletsRef.current) {
          solventData.forEach((pData, k) => {
            // Swirling electrochemical diffusion inside central NanoMIP detection well at [50.0, -30.0, -22.0]
            const px = 50.0 + (Math.sin(k * 1.5) * 1.5) * (1.0 - sub);
            const py = -30.0 + (Math.sin(k) * 0.4) * sub;
            const pz = -22.0 + (Math.cos(k * 2.0) * 1.5) * (1.0 - sub);

            dummy.position.set(px, py, pz);
            const ds = Math.max(0.0, pData.scale * (1.0 - sub * 1.2));
            dummy.scale.set(ds, ds, ds);
            dummy.updateMatrix();
            solventDropletsRef.current.setMatrixAt(k, dummy.matrix);
          });
          solventDropletsRef.current.instanceMatrix.needsUpdate = true;
        }
      }
    } else {
      if (solventDropletsRef.current) {
        for (let k = 0; k < NUM_SOLVENT_DROPLETS; k++) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          solventDropletsRef.current.setMatrixAt(k, dummy.matrix);
        }
        solventDropletsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Air Purge Wave Visualization (Pneumatic Wavefront from Air Pump X=40, Y=-5)
    if (airPulseMeshRef.current) {
      if (t >= 8.0 && t < 9.5) {
        airPulseMeshRef.current.visible = true;
        const pulseProg = (t - 8.0) / 1.5;
        airPulseMeshRef.current.position.set(42 + pulseProg * 45, -2.0, 0);
        airPulseMeshRef.current.scale.set(1 + pulseProg * 2, 1 + pulseProg * 1.5, 1 + pulseProg * 1.5);
        airPulseMeshRef.current.material.opacity = (1 - pulseProg) * 0.6;
      } else {
        airPulseMeshRef.current.visible = false;
      }
    }

    // =================================================================================
    // PHASE 5 (Cont.): NanoMIP-8 Array Emerald Glow Detection (8.5s - 10.0s)
    // =================================================================================
    if (detectionGlowRef.current) {
      if (t >= 8.6 && t < 10.0) {
        const detectProg = (t - 8.6) / 1.4;
        const pulse = Math.sin(detectProg * Math.PI * 5) * 0.3 + 0.7;
        detectionGlowRef.current.intensity = 8.0 * pulse * (1.0 - detectProg * 0.2);
        detectionGlowRef.current.color.setRGB(0.0, 1.0, 0.45);
      } else {
        detectionGlowRef.current.intensity = 0.0;
      }
    }

    // Pulse individual sensor spots
    sensorSpotRefs.current.forEach((spot, idx) => {
      if (spot) {
        if (t >= 8.6 && t < 10.0) {
          const spotDelay = idx * 0.08;
          const activeTime = t - (8.6 + spotDelay);
          if (activeTime > 0) {
            const glow = (Math.sin(activeTime * 12) * 0.5 + 0.5);
            spot.material.emissive.setRGB(0.1, 1.0, 0.4);
            spot.material.emissiveIntensity = 2.5 * glow;
          }
        } else {
          spot.material.emissive.setRGB(0, 0, 0);
          spot.material.emissiveIntensity = 0;
        }
      }
    });
  });

  // -----------------------------------------------------------------------------------
  // MATERIAL PALETTE DEFINITION
  // -----------------------------------------------------------------------------------
  const materials = useMemo(() => ({
    glassHousing: new THREE.MeshPhysicalMaterial({
      color: 0xc8e6f5,
      transparent: true,
      opacity: 0.25,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.92,
      ior: 1.52,
      thickness: 1.8,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      depthWrite: false,
    }),
    logicGateMat: new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Vibrant Blue Logic Gate
      metalness: 0.4,
      roughness: 0.2,
      emissive: 0x0369a1,
      emissiveIntensity: 0.3,
    }),
    nozzleBaseMat: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.8,
      roughness: 0.3,
    }),
    membraneMat: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.1,
      roughness: 0.9,
    }),
    pumpMat: new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.3,
    }),
    valveMat: new THREE.MeshStandardMaterial({
      color: 0xef4444, // Red mechanical valve disc
      metalness: 0.6,
      roughness: 0.2,
      emissive: 0x991b1b,
      emissiveIntensity: 0.3,
    }),
    sensorChipMat: new THREE.MeshStandardMaterial({
      color: 0x064e3b, // Deep Emerald MIP substrate
      metalness: 0.8,
      roughness: 0.2,
    }),
    electrodeMat: new THREE.MeshStandardMaterial({
      color: 0xf59e0b, // Gold electrodes
      metalness: 0.9,
      roughness: 0.1,
    }),
    salivaParticleMat: new THREE.MeshStandardMaterial({
      color: 0xfacc15, // Yellow Saliva Droplets
      emissive: 0xeab308,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    }),
    aerosolParticleMat: new THREE.MeshStandardMaterial({
      color: 0x06b6d4, // Cyan Aerosol Drug Analytes
      emissive: 0x0891b2,
      emissiveIntensity: 1.2,
      roughness: 0.1,
    }),
    solventDropletMat: new THREE.MeshStandardMaterial({
      color: 0x581c87, // Deep saturated dark royal purple
      emissive: 0x9333ea, // Glowing vivid violet-purple
      emissiveIntensity: 0.95,
      roughness: 0.20,
      metalness: 0.35,
      side: THREE.DoubleSide,
    }),
    airWaveMat: new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.4,
      wireframe: true,
    }),
    sensirionPcbMat: new THREE.MeshStandardMaterial({
      color: 0x166534, // Sensirion Industrial Green FR4 PCB
      metalness: 0.2,
      roughness: 0.35,
    }),
    sensirionChipMat: new THREE.MeshStandardMaterial({
      color: 0x18181b, // Matte Black Epoxy IC Molded Package
      metalness: 0.35,
      roughness: 0.45,
    }),
    sensorPinMat: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // Silver Solder Pins & Leads
      metalness: 0.95,
      roughness: 0.15,
    }),
    siliconeTubeMat: new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd, // Micro-differential pneumatic pressure tubing
      transmission: 0.75,
      transparent: true,
      opacity: 0.70,
      roughness: 0.30,
    }),
    sfmClearBodyMat: new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe, // Medical Grade Transparent Polycarbonate (Sensor 1 Mouthpiece)
      transmission: 0.88,
      transparent: true,
      opacity: 0.85,
      roughness: 0.12,
      ior: 1.48,
      thickness: 1.2,
    }),
    sfmBlackBodyMat: new THREE.MeshStandardMaterial({
      color: 0x14171c, // Industrial Satin/Glossy Black Medical Polymer Tube (Sensor 2 in Red Box)
      roughness: 0.30,
      metalness: 0.22,
      side: THREE.DoubleSide,
    }),
    cableJacketMat: new THREE.MeshStandardMaterial({
      color: 0x1a1e24, // Shielded Flexible Black PVC/Rubber Cable
      roughness: 0.55,
      metalness: 0.15,
    }),
    cableNutMat: new THREE.MeshStandardMaterial({
      color: 0xd1d5db, // Anodized / Chrome Metallic Coupling Collar Nut
      roughness: 0.20,
      metalness: 0.92,
    }),
    cableInsertMat: new THREE.MeshStandardMaterial({
      color: 0xd97706, // Orange/Copper 4-Pin Contact Core
      roughness: 0.45,
      metalness: 0.10,
    }),
    kaptonRibbonMat: new THREE.MeshStandardMaterial({
      color: 0xffb347, // Bright orange/gold flexible Kapton polyimide tape
      roughness: 0.30,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),
    kaptonTraceMat: new THREE.MeshStandardMaterial({
      color: 0xd97706, // Embedded copper signal trace buses
      roughness: 0.40,
      metalness: 0.60,
    }),
    connectorMat: new THREE.MeshStandardMaterial({
      color: 0x18181b, // Black PBT stiffener brackets & FPC connectors
      roughness: 0.85,
    }),
  }), []);

  return (
    <group>
      {/* ======================================================================= */}
      {/* 0. SENSIRION SFM3300-AW RESPIRATORY MASS FLOW SENSOR (X = -40 to 0)      */}
      {/* Primary Mouthpiece connecting seamlessly at X = 0                        */}
      {/* ======================================================================= */}
      <SensirionSFM3300 position={[0, 0, 0]} />

      {/* 1. LOWER ASSEMBLY: GRAVITY SEPARATION & WASTE TRAP */}
      {/* Main Intake Tube: 100% Clean, Empty and Hollow (R = 7.5mm) */}
      <mesh
        position={[12.5, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[7.5, 7.5, 25, 32, 1, true]} />
      </mesh>

      {/* SENSIRION SHT45: Microscopic Temperature & Humidity Sensor mounted flush at X = 15, Y = 0, Z = 7.75 */}
      <SensirionSHT45 position={[15, 0, 7.75]} />

      <mesh
        position={[37.5, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[7.5, 5, 15, 32, 1, true]} />
      </mesh>

      <mesh
        position={[55, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[7.5, 7.5, 20, 32]} />
      </mesh>

      {/* VERTICAL CHIMNEY PIPE: 100% Clean, Unobstructed Transparent Cylinder (R = 7.5mm) */}
      <mesh
        position={[25, 10, 0]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[7.5, 7.5, 20, 32, 1, true]} />
      </mesh>

      {/* SENSIRION SDP31: Microscopic Differential Pressure Sensor mounted completely on OUTSIDE front surface */}
      <SensirionSDP31 position={[25, 10, 8.6]} />

      {/* 2. UPPER ASSEMBLY: SENSORS & CAPTURE */}
      {/* Top Feed & Logic Gate Routing */}
      <mesh
        position={[35, 20, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[3.5, 3.5, 20, 32, 1, true]} />
      </mesh>

      {/* 1. EXPANDED LOGIC GATE HOUSING: Transparent Chamber (35 x 22 x 22mm) Centered at X = 35, Y = 20, Z = 0 */}
      <group position={[35, 20, 0]}>
        {/* Transparent Outer Glass / Acrylic Housing */}
        <mesh material={materials.glassHousing}>
          <boxGeometry args={[35.0, 22.0, 22.0]} />
        </mesh>

        {/* Clear Interior Cavity */}
        <mesh material={materials.glassHousing}>
          <boxGeometry args={[33.0, 20.0, 20.0]} />
        </mesh>

        {/* 2. SENSIRION SCD41 CO2 SENSOR: Grounded flat on interior floor Y = -10.0 */}
        <SensirionSCD41 position={[-9.0, -10.0, 0]} />

        {/* 3. LUMINOX OPTICAL O2 SENSOR: Grounded flat on interior floor Y = -10.0 with pins sinking into floor */}
        <LuminOxO2 position={[7.0, -10.0, 0]} />

        {/* Header Decal on Transparent Chamber Roof */}
        <Text position={[0, 9.5, 11.1]} fontSize={1.3} color="#38bdf8" anchorX="center" anchorY="middle">
          BREATH AUTHENTICATION STACK (SCD41 + LUMINOX)
        </Text>
      </group>

      {/* Top Bridge Pipe */}
      <mesh
        position={[55, 20, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[3.5, 3.5, 20, 32, 1, true]} />
      </mesh>

      {/* Downward Drop Pipe: Makes a sharp 90° turn straight down, merging flush into flat chamber roof at Y = 10 */}
      <mesh
        position={[55, 15, 0]}
        material={materials.glassHousing}
      >
        <cylinderGeometry args={[3.5, 3.5, 10, 32, 1, true]} />
      </mesh>

      {/* Main AeroCapture Chamber: Centered at X = 55, Dims = [22, 20, 20], Flat Roof at Y = 10 */}
      <mesh position={[55, 0, 0]} material={materials.glassHousing}>
        <boxGeometry args={[22, 20, 20]} />
      </mesh>

      <group position={[55, 5, 0]}>
        <mesh material={materials.nozzleBaseMat}>
          <boxGeometry args={[20, 1.2, 18]} />
        </mesh>
        {/* MULTI-LAYER 2D GRID OF OPEN-ENDED PRECISION MICRO-NOZZLES (3 Rows x 7 Columns = 21 Nozzles) */}
        {[-5.0, 0.0, 5.0].map((nz) =>
          [-7.5, -5.0, -2.5, 0.0, 2.5, 5.0, 7.5].map((nx, i) => (
            <group key={`nozzle-${nz}-${i}`} position={[nx, 0, nz]}>
              {/* Open-ended tapered cone (wide top 1.15mm, narrow bottom 0.35mm) */}
              <mesh position={[0, -1.8, 0]}>
                <cylinderGeometry args={[1.15, 0.35, 3.2, 24, 1, true]} />
                <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
              </mesh>
              {/* Wide polished metallic chamfered intake bevel ring on plate surface */}
              <mesh position={[0, 0.61, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.10, 1.35, 32]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.15} side={THREE.DoubleSide} />
              </mesh>
              {/* Wide through-hole open dark bore (matching wide cone mouth) */}
              <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[1.10, 24]} />
                <meshBasicMaterial color="#030712" side={THREE.DoubleSide} />
              </mesh>
              {/* Bottom open nozzle jet orifice ring */}
              <mesh position={[0, -3.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.20, 0.35, 24]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.15} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* Porous Collection Membrane — Elevated to Y = 0.5 (Between upper pumps Y=3.5 and lower outlets Y=-4.5) */}
      <group position={[55, 0.5, 0]}>
        <mesh material={materials.membraneMat}>
          <boxGeometry args={[20, 0.6, 18]} />
        </mesh>
        <gridHelper args={[18, 9, 0x0284c7, 0x94a3b8]} position={[0, 0.35, 0]} />
      </group>

      {/* 3. ELUTION PUMPS & LATERAL INTEGRATION — BOTH AT THE SAME LEVEL (Y = 3.5 > Membrane Y = 0.5) */}
      <group position={[38, 3.5, -4.5]}>
        <mesh material={materials.pumpMat}>
          <boxGeometry args={[8, 5, 6]} />
        </mesh>
        <Text position={[0, 0, 3.1]} fontSize={1.1} color="#c084fc" anchorX="center">
          SOLVENT
        </Text>
      </group>

      <group position={[38, 3.5, 4.5]}>
        <mesh material={materials.pumpMat}>
          <boxGeometry args={[8, 5, 6]} />
        </mesh>
        <Text position={[0, 0, 3.1]} fontSize={1.1} color="#38bdf8" anchorX="center">
          AIR PUMP
        </Text>
      </group>

      {/* Exhaust / Drain Ports on Right Chamber Wall */}
      <mesh position={[67.5, 5, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.glassHousing}>
        <cylinderGeometry args={[2.0, 2.0, 3, 24, 1, true]} />
      </mesh>
      <mesh position={[67.5, -4.5, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.glassHousing}>
        <cylinderGeometry args={[2.0, 2.0, 3, 24, 1, true]} />
      </mesh>

      {/* Rotating Red Valve Discs */}
      <group ref={inletValveRef} position={[55, 10, 0]}>
        <mesh material={materials.valveMat}>
          <cylinderGeometry args={[3.2, 3.2, 0.6, 24]} />
        </mesh>
      </group>

      <group ref={exhaustTopValveRef} position={[67.5, 5, 0]}>
        <mesh material={materials.valveMat} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.8, 1.8, 0.4, 24]} />
        </mesh>
      </group>

      <group ref={exhaustBotValveRef} position={[67.5, -4.5, 0]}>
        <mesh material={materials.valveMat} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.8, 1.8, 0.4, 24]} />
        </mesh>
      </group>

      {/* Capillary Delivery Solenoid Valve at Chamber Exit */}
      <group ref={capillaryValveRef} position={[66.5, -4.5, 0]}>
        <mesh material={materials.valveMat} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.4, 1.4, 0.4, 24]} />
        </mesh>
      </group>

      {/* ======================================================================= */}
      {/* 4. REAR CAPILLARY EXIT & DOWNWARD DROP PIPELINE TO SENSORS BELOW        */}
      {/* Exits back of chamber at Z = -10 -> -22, turns 90-deg down to sensors below */}
      {/* ======================================================================= */}
      {/* (A) Rear Horizontal Segment: Exits back wall below membrane at [50.0, -4.5, -10.0] -> [50.0, -4.5, -22.0] */}
      <mesh position={[50.0, -4.5, -16.0]} rotation={[Math.PI / 2, 0, 0]} material={materials.glassHousing}>
        <cylinderGeometry args={[1.0, 1.0, 12.0, 24, 1, true]} />
      </mesh>
      <mesh position={[50.0, -4.5, -16.0]} rotation={[Math.PI / 2, 0, 0]} material={materials.glassHousing}>
        <cylinderGeometry args={[0.75, 0.75, 12.0, 24, 1, true]} />
      </mesh>

      {/* Capillary Delivery Solenoid Valve at Rear Chamber Exit */}
      <group ref={capillaryValveRef} position={[50.0, -4.5, -10.0]}>
        <mesh material={materials.valveMat} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.4, 1.4, 0.4, 24]} />
        </mesh>
      </group>

      {/* (B) Upper Drop Tube: Drops from Y = -4.5 down to Y = -10.0 (into SLF3S) */}
      <mesh position={[50.0, -7.25, -22.0]} material={materials.glassHousing}>
        <cylinderGeometry args={[1.0, 1.0, 5.5, 24, 1, true]} />
      </mesh>
      <mesh position={[50.0, -7.25, -22.0]} material={materials.glassHousing}>
        <cylinderGeometry args={[0.75, 0.75, 5.5, 24, 1, true]} />
      </mesh>

      {/* (C) SENSIRION SLF3S-0600F MICRO-LIQUID FLOW SENSOR: Mounted vertically below at [50.0, -14.0, -22.0] */}
      <SensirionSLF3S position={[50.0, -14.0, -22.0]} rotation={[0, 0, -Math.PI / 2]} />

      {/* (D) Middle Drop Tube: Drops from Y = -18.0 down to Y = -24.0 */}
      <mesh position={[50.0, -21.0, -22.0]} material={materials.glassHousing}>
        <cylinderGeometry args={[1.0, 1.0, 6.0, 24, 1, true]} />
      </mesh>
      <mesh position={[50.0, -21.0, -22.0]} material={materials.glassHousing}>
        <cylinderGeometry args={[0.75, 0.75, 6.0, 24, 1, true]} />
      </mesh>

      {/* (E) HONEYWELL TRUSTABILITY HSC SENSOR: Mounted below at [45.0, -24.0, -22.0] tapping into drop tube */}
      <HoneywellHSC position={[45.0, -24.0, -22.0]} rotation={[0, 0, Math.PI / 2]} />

      {/* (F) Lower Drop Tube: Drops from Y = -24.0 down into ADG704 Well (Y = -30.0) */}
      <mesh position={[50.0, -27.0, -22.0]} material={materials.glassHousing}>
        <cylinderGeometry args={[1.0, 1.0, 6.0, 24, 1, true]} />
      </mesh>
      <mesh position={[50.0, -27.0, -22.0]} material={materials.glassHousing}>
        <cylinderGeometry args={[0.75, 0.75, 6.0, 24, 1, true]} />
      </mesh>

      {/* ======================================================================= */}
      {/* 5. ANALOG DEVICES ADG704 MULTIPLEXER PCB & NANOMIP REACTION WELL       */}
      {/* Situated horizontally below drop tube at [50.0, -32.0, -22.0]           */}
      {/* ======================================================================= */}
      <ADG704MultiplexerPCB position={[50.0, -32.0, -22.0]} />

      {/* ======================================================================= */}
      {/* 6. ANALOG DEVICES ADuCM355 ELECTROCHEMICAL MOTHERBOARD (Analog Tier)    */}
      {/* Middle green board situated at [50.0, -42.0, -22.0]                     */}
      {/* ======================================================================= */}
      <ADuCM355Motherboard position={[50.0, -42.0, -22.0]} />

      {/* ======================================================================= */}
      {/* 7. RASPBERRY PI COMPUTE MODULE 5 (CM5) (Master Computing Tier)          */}
      {/* Bottom green board situated at [50.0, -52.0, -22.0]                     */}
      {/* ======================================================================= */}
      <RaspberryPiCM5 position={[50.0, -52.0, -22.0]} />

      {/* ======================================================================= */}
      {/* 8. RASPBERRY PI TOUCH DISPLAY (Front-Facing Interactive UI Dashboard)   */}
      {/* Positioned in front at [50.0, -46.0, 15.0] tilted -25 deg               */}
      {/* ======================================================================= */}
      <RaspberryPiTouchDisplay position={[50.0, -46.0, 15.0]} rotation={[-Math.PI / 7, 0, 0]} />

      {/* ======================================================================= */}
      {/* 9. THE 3 FLEXIBLE ORANGE KAPTON RIBBON CABLES (System Interconnects)   */}
      {/* ======================================================================= */}
      {/* LINK 1: Flexible Orange Kapton Ribbon connecting ADG704 (Y = -32) down to ADuCM355 (Y = -42) */}
      <group position={[59.0, -37.0, -22.0]}>
        <mesh material={materials.kaptonRibbonMat}>
          <boxGeometry args={[0.5, 10.0, 15.0]} />
        </mesh>
        {[-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0].map((tz, ti) => (
          <mesh key={`ribbon1-tr-${ti}`} position={[0.26, 0, tz]} material={materials.kaptonTraceMat}>
            <boxGeometry args={[0.05, 10.0, 0.8]} />
          </mesh>
        ))}
        <mesh position={[0, 4.8, 0]} material={materials.connectorMat}>
          <boxGeometry args={[1.0, 0.8, 16.0]} />
        </mesh>
        <mesh position={[0, -4.8, 0]} material={materials.connectorMat}>
          <boxGeometry args={[1.0, 0.8, 16.0]} />
        </mesh>
      </group>

      {/* LINK 2: Flexible Orange Kapton Ribbon connecting ADuCM355 (Y = -42) down to CM5 (Y = -52) */}
      <group position={[50.0, -47.0, -27.0]}>
        <mesh material={materials.kaptonRibbonMat}>
          <boxGeometry args={[15.0, 10.0, 0.5]} />
        </mesh>
        {[-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0].map((tx, ti) => (
          <mesh key={`ribbon2-tr-${tx}`} position={[tx, 0, 0.26]} material={materials.kaptonTraceMat}>
            <boxGeometry args={[0.8, 10.0, 0.05]} />
          </mesh>
        ))}
        <mesh position={[0, 4.8, 0]} material={materials.connectorMat}>
          <boxGeometry args={[16.0, 0.8, 1.0]} />
        </mesh>
        <mesh position={[0, -4.8, 0]} material={materials.connectorMat}>
          <boxGeometry args={[16.0, 0.8, 1.0]} />
        </mesh>
      </group>

      {/* LINK 3: Curved DSI Ribbon Cable connecting Touchscreen Driver (Z = 15) back to CM5 Board (Z = -22) */}
      <group position={[50.0, -49.0, -3.0]}>
        <mesh material={materials.kaptonRibbonMat} rotation={[0.20, 0, 0]}>
          <boxGeometry args={[15.0, 0.5, 36.0]} />
        </mesh>
        {[-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0].map((tx, ti) => (
          <mesh key={`ribbon3-tr-${ti}`} position={[tx, 0.26, 0]} rotation={[0.20, 0, 0]} material={materials.kaptonTraceMat}>
            <boxGeometry args={[0.8, 0.05, 36.0]} />
          </mesh>
        ))}
      </group>

      {/* ======================================================================= */}
      {/* 10. ZERO-PENETRATION PRECISION SENSOR WIRING HARNESS NETWORK            */}
      {/* Every pin, pad, and terminal connects to its own discrete lead wire     */}
      {/* ======================================================================= */}
      {/* (A) SFM3300 Intake Flow Sensor: 4 Individual Leads Soldered to 4 Gold Pads */}
      {[-36.0, -34.0, -32.0, -30.0].map((px, idx) => {
        const colors = ["#ef4444", "#111827", "#3b82f6", "#eab308"];
        const oz = (idx - 1.5) * 0.35;
        return (
          <group key={`sfm-lead-${idx}`}>
            {/* Solder fillet on pad */}
            <mesh position={[px, 12.4, -3.6]} material={materials.pinSilverMat}>
              <sphereGeometry args={[0.35, 12, 12]} />
            </mesh>
            <WireHarness
              points={[
                [px, 12.4, -3.6],
                [px, 12.5, -5.5],
                [-33.0 + (idx - 1.5) * 0.5, 12.5, -12.0],
                [-20.0, 10.0, -20.0 + oz],
                [-6.0, 8.0, -28.0 + oz],
                [15.0, 8.0, -28.0 + oz],
                [45.0, 5.0, -28.0 + oz],
                [74.0, 0.0, -28.0 + oz],
                [74.0, -36.0, -28.0 + oz],
                [71.5, -38.5, -31.0 + (idx - 1.5) * 0.4],
                [69.0, -39.0, -31.0 + (idx - 1.5) * 0.4]
              ]}
              radius={0.20}
              color={colors[idx]}
            />
          </group>
        );
      })}

      {/* (B) SDP31 Differential Pressure Sensor: 4-Conductor Cable Harness */}
      {[0.9, 0.3, -0.3, -0.9].map((pyOff, idx) => {
        const colors = ["#10b981", "#6366f1", "#f97316", "#1e293b"];
        const oz = (idx - 1.5) * 0.35;
        return (
          <WireHarness
            key={`sdp-lead-${idx}`}
            points={[
              [27.5, 0.0 + pyOff, 8.6],
              [31.0, 0.0 + pyOff, 8.6],
              [31.0, 0.0 + pyOff, -12.0],
              [31.0, 0.0, -28.0 + oz],
              [50.0, 0.0, -28.0 + oz],
              [74.0, 0.0, -28.0 + oz],
              [74.0, -36.0, -28.0 + oz],
              [71.5, -38.5, -28.5 + (idx - 1.5) * 0.4],
              [69.0, -39.0, -28.5 + (idx - 1.5) * 0.4]
            ]}
            radius={0.18}
            color={colors[idx]}
          />
        );
      })}

      {/* (C) Top Logic Gate: LuminOx 4 Floor Pads Direct Wire Connections */}
      {[
        { x: -2.5, z: -2.5 },
        { x: 2.5, z: -2.5 },
        { x: -2.5, z: 2.5 },
        { x: 2.5, z: 2.5 }
      ].map((pin, idx) => {
        const colors = ["#ef4444", "#111827", "#06b6d4", "#a855f7"];
        const oz = (idx - 1.5) * 0.35;
        return (
          <group key={`lumin-lead-${idx}`}>
            {/* Solder bead on floor */}
            <mesh position={[pin.x, 15.15, pin.z]} material={materials.pinSilverMat}>
              <sphereGeometry args={[0.4, 12, 12]} />
            </mesh>
            <WireHarness
              points={[
                [pin.x, 15.15, pin.z],
                [pin.x, 15.15, -11.0],
                [25.0, 15.0, -14.0 + oz],
                [45.0, 8.0, -28.0 + oz],
                [60.0, 5.0, -28.0 + oz],
                [74.0, 0.0, -28.0 + oz],
                [74.0, -36.0, -28.0 + oz],
                [71.5, -38.5, -23.5 + (idx - 1.5) * 0.4],
                [69.0, -39.0, -23.5 + (idx - 1.5) * 0.4]
              ]}
              radius={0.20}
              color={colors[idx]}
            />
          </group>
        );
      })}

      {/* (D) SLF3S Micro-Liquid Flow Sensor: 4-Pin Micro-Connector Plug */}
      {[-1.2, -0.4, 0.4, 1.2].map((pyOff, idx) => {
        const colors = ["#f43f5e", "#0f172a", "#0284c7", "#f59e0b"];
        const oz = (idx - 1.5) * 0.35;
        return (
          <WireHarness
            key={`slf-lead-${idx}`}
            points={[
              [48.0, -14.0 + pyOff, -20.4],
              [48.0, -14.0 + pyOff, -28.0],
              [60.0, -14.0, -28.0 + oz],
              [74.0, -14.0, -28.0 + oz],
              [74.0, -36.0, -28.0 + oz],
              [71.5, -38.5, -21.0 + (idx - 1.5) * 0.4],
              [69.0, -39.0, -21.0 + (idx - 1.5) * 0.4]
            ]}
            radius={0.18}
            color={colors[idx]}
          />
        );
      })}

      {/* (E) Honeywell HSC Sensor: 4-Pin Female SIP Socket & Front-Side Leads */}
      <mesh position={[45.0, -24.0, -14.0]} material={materials.connectorMat}>
        <boxGeometry args={[1.6, 8.5, 2.5]} />
      </mesh>
      {[-21.0, -23.0, -25.0, -27.0].map((py, idx) => {
        const colors = ["#ec4899", "#1e1e1e", "#38bdf8", "#84cc16"];
        const oz = (idx - 1.5) * 0.35;
        return (
          <group key={`hsc-lead-${idx}`}>
            <mesh position={[45.0, py, -14.5]} rotation={[Math.PI / 2, 0, 0]} material={materials.pinSilverMat}>
              <cylinderGeometry args={[0.35, 0.35, 0.8, 12]} />
            </mesh>
            <WireHarness
              points={[
                [45.0, py, -12.8],
                [42.0, py, -14.0],
                [42.0, py, -28.0 + oz],
                [60.0, -20.0, -28.0 + oz],
                [74.0, -20.0, -28.0 + oz],
                [74.0, -36.0, -28.0 + oz],
                [71.5, -38.5, -18.5 + (idx - 1.5) * 0.4],
                [69.0, -39.0, -18.5 + (idx - 1.5) * 0.4]
              ]}
              radius={0.18}
              color={colors[idx]}
            />
          </group>
        );
      })}

      {/* (F) Lateral Solvent Pump DC Power Pair (Red & Black) */}
      <WireHarness
        points={[
          [6.5, 4.7, -5.0],
          [8.5, 4.7, -8.0],
          [8.5, 0.0, -16.0],
          [8.5, 0.0, -28.0],
          [30.0, 0.0, -28.0],
          [55.0, 0.0, -28.0],
          [74.0, 0.0, -28.0],
          [74.0, -36.0, -28.0],
          [71.5, -38.5, -16.2],
          [69.0, -39.0, -16.2]
        ]}
        radius={0.28}
        color="#dc2626"
      />
      <WireHarness
        points={[
          [6.5, 2.3, -4.5],
          [8.5, 2.3, -7.5],
          [8.5, -0.5, -15.5],
          [8.5, -0.5, -27.5],
          [30.0, -0.5, -27.5],
          [55.0, -0.5, -27.5],
          [74.0, -0.5, -27.5],
          [74.0, -36.0, -27.5],
          [71.5, -38.5, -15.8],
          [69.0, -39.0, -15.8]
        ]}
        radius={0.28}
        color="#111827"
      />

      {/* (G) Lateral Air Pump DC Power Pair (Red & Black) — Same Y-Level as Solvent Pump */}
      <WireHarness
        points={[
          [6.5, 4.7, 5.0],
          [8.5, 4.7, 5.0],
          [8.5, 0.0, -12.0],
          [8.5, 0.0, -28.0],
          [35.0, 0.0, -28.0],
          [60.0, 0.0, -28.0],
          [74.0, 0.0, -28.0],
          [74.0, -36.0, -28.0],
          [71.5, -38.5, -13.7],
          [69.0, -39.0, -13.7]
        ]}
        radius={0.28}
        color="#dc2626"
      />
      <WireHarness
        points={[
          [6.5, 2.3, 4.5],
          [8.5, 2.3, 4.5],
          [8.5, -0.5, -12.5],
          [8.5, -0.5, -27.5],
          [35.0, -0.5, -27.5],
          [60.0, -0.5, -27.5],
          [74.0, -0.5, -27.5],
          [74.0, -36.0, -27.5],
          [71.5, -38.5, -13.3],
          [69.0, -39.0, -13.3]
        ]}
        radius={0.28}
        color="#111827"
      />

      {/* (H) Solenoid Actuator Valves Control Wires */}
      <WireHarness
        points={[
          [50.0, -0.5, -11.0],
          [50.0, -0.5, -28.0],
          [62.0, -5.0, -28.0],
          [74.0, -5.0, -28.0],
          [74.0, -36.0, -28.0],
          [71.5, -38.5, -11.5],
          [69.0, -39.0, -11.0]
        ]}
        radius={0.25}
        color="#eab308"
      />
      <WireHarness
        points={[
          [66.5, -2.0, 0.0],
          [66.5, -2.0, -16.0],
          [74.0, -5.0, -28.0],
          [74.0, -15.0, -28.0],
          [74.0, -36.0, -28.0],
          [71.5, -38.5, -10.5],
          [69.0, -39.0, -10.5]
        ]}
        radius={0.25}
        color="#3b82f6"
      />

      {/* (I) CM5 Master Power & Ground Heavy-Gauge Loom */}
      <WireHarness
        points={[
          [0.0, -52.0, -22.0],
          [15.0, -52.0, -22.0],
          [24.0, -51.5, -22.0]
        ]}
        radius={0.50}
        color="#b91c1c"
      />
      <WireHarness
        points={[
          [0.0, -52.0, -20.5],
          [15.0, -52.0, -20.5],
          [24.0, -51.5, -20.5]
        ]}
        radius={0.50}
        color="#020617"
      />

      <pointLight ref={detectionGlowRef} position={[105, 1, 0]} distance={40} decay={2} intensity={0} />

      {/* 6. DYNAMIC INSTANCED PARTICLE SYSTEMS */}
      <instancedMesh ref={salivaMeshRef} args={[null, null, NUM_SALIVA]} material={materials.salivaParticleMat}>
        <sphereGeometry args={[1, 16, 16]} />
      </instancedMesh>

      <instancedMesh ref={aerosolMeshRef} args={[null, null, NUM_AEROSOL]} material={materials.aerosolParticleMat}>
        <sphereGeometry args={[1, 16, 16]} />
      </instancedMesh>

      <instancedMesh ref={impactedMeshRef} args={[null, null, NUM_IMPACTED]} material={materials.aerosolParticleMat}>
        <sphereGeometry args={[1, 16, 16]} />
      </instancedMesh>

      {/* High-Visibility Dark Purple Fluid Solvent Particles (160 Droplets) */}
      <instancedMesh ref={solventDropletsRef} args={[null, null, NUM_SOLVENT_DROPLETS]} material={materials.solventDropletMat}>
        <sphereGeometry args={[1, 16, 16]} />
      </instancedMesh>

      <mesh ref={airPulseMeshRef} position={[38, -2.0, 0]} material={materials.airWaveMat} visible={false}>
        <cylinderGeometry args={[2.5, 2.5, 4, 16]} rotation={[0, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

// -------------------------------------------------------------------------------------
// ROOT WRAPPER COMPONENT WITH R3F CANVAS & LIGHTING
// -------------------------------------------------------------------------------------
export default function NarcobreatheDetector3D() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#090d16', position: 'relative' }}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[58, 25, 140]} fov={45} />
        <OrbitControls target={[58, 5, 0]} maxDistance={350} minDistance={30} enableDamping dampingFactor={0.06} />

        {/* Studio Lighting */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[60, 80, 50]} intensity={1.4} castShadow />
        <directionalLight position={[-40, 20, -30]} intensity={0.8} color="#38bdf8" />
        <pointLight position={[65, -10, 30]} intensity={0.9} color="#a855f7" />

        <MicrofluidicDetector />
      </Canvas>
    </div>
  );
}
