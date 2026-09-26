# NARCOBREATHE X1 — 3D Engineering Model & Analytical Platform

**Portable Research-Grade Breath-Aerosol Drug Screening Analyzer**  
*SIH 2024 / Deep-Tech Medical & Forensic Diagnostic Hardware Architecture*

---

## Overview

The **NARCOBREATHE X1** is a portable, research-grade breath-aerosol analyzer engineered to capture, enrich, elute, and electrochemically detect aerosolized drug biomarkers directly from human alveolar exhalations.

### Key Hardware & Architecture Highlights:
- **Form Factor:** $220 \times 105 \times 65\text{ mm}$ ($685\text{ g}$)
- **Chassis Skeleton:** CNC Machined Aerospace Aluminum 6061-T6
- **Outer Shell:** IP54 Gasketed High-Impact PC-ABS with Ribbed TPE Grips
- **Sample Conditioning:** 90° Gravitational Saliva Separator + $1.0\text{--}5.0\ \mu\text{m}$ Hydrophobic PTFE/PVDF Membrane + Anti-Backflow Nozzle + Superabsorbent Polymer (SAP) Instant Solidification Lining
- **Quality Gating:** MEMS Mass Flow Anemometer ($15\text{--}25\text{ L/min}$) + Fast NDIR $\text{CO}_2$ ($>4.5\%$)
- **Impaction Engine:** AeroCapture Micro-Inertial Impactor ($280\ \mu\text{m}$ EDM Nozzle, $d_{50} = 0.8\ \mu\text{m}$)
- **Microfluidic Elution:** $120\ \mu\text{L}$ Puncture Blister + $5\text{--}50\ \mu\text{L}$ Serpentine Micromixer & Degassing Trap
- **Sensor Array:** NanoMIP-8 Multi-Target Electrochemical Array ($2\times 4$ Gold / Carbon / Ag/AgCl topology)
- **Confirmation Archive:** $50\%$ Split-Stream Tamper-Evident Specimen Vial for Lab LC-MS/MS Testing
- **Security:** Microchip ATECC608B Hardware Secure Element (ECDSA P-256 Signed Audit Log)

---

## Project Structure

```
├── index.html        # Main 3D WebGL Interactive Workstation & Forensic Poster Dashboard
├── app.js            # Three.js CAD Engine, Animation Controller, & UI Simulator
├── models.js         # 30-Part Parametric CAD BOM & Realistic PBR Materials
├── style.css         # Engineering CAD Workstation & Poster UI Styling
├── .gitignore        # Git ignore file
└── README.md         # Engineering documentation
```

---

## Running Locally

Simply open `index.html` in any modern web browser or serve it using a local static server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js npx
npx serve .
```
