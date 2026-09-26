# NARCOBREATHE X1 — 3D Engineering Model & Analytical Platform

**Portable Research-Grade Breath-Aerosol Drug Screening Analyzer**  
*SIH 2024 / Deep-Tech Medical & Forensic Diagnostic Hardware Architecture*

---

## Overview

The **NARCOBREATHE X1** is a portable, research-grade breath-aerosol analyzer engineered to capture, enrich, elute, and electrochemically detect aerosolized drug biomarkers directly from human alveolar exhalations.

### Unified 5-Stage Hardware & Analytical Architecture:
1. **Sample Intake & Backflow Prevention:**
   - Single-use ergonomic mouthpiece with integrated one-way elastomeric check flap preventing sample backflow and subject rebreathing.
2. **Saliva & Aerosol Separator:**
   - 90° upward gravitational junction separating dense saliva droplets (trace amounts $\sim 0.0001\%$, 5 ng in 5s) from lightweight drug aerosols.
   - $1.0\text{--}5.0\ \mu\text{m}$ Hydrophobic PTFE (Teflon) / PVDF microporous membrane barrier allowing aerosols and air through while repelling aqueous saliva.
   - Conical collection funnel with narrow restriction throat (fallback safe plan preventing saliva backflow).
   - Terminal reservoir lined with **Superabsorbent Polymer (SAP)** where liquid saliva solidifies instantly into a non-sloshing gel matrix.
3. **Breath Authentication (Logic Gate) & Anti-Condensation Heating:**
   - Evaluates breath validity: Pressure drop & volume continuity (demands re-blow if insufficient).
   - Validates human deep-lung air: $4.0\text{--}5.0\%\ \text{CO}_2$ (NDIR sensor), physiological temperature ($34\text{--}37^\circ\text{C}$), and relative humidity ($>95\%\ \text{RH}$).
   - Closed-loop PTC thermal controller continuously maintains device temperature equal to breath temperature ($38^\circ\text{C}$), preventing moisture condensation and filter clogging.
4. **AeroCapture Impaction Engine:**
   - Qualified exhalation enters through motorized/pneumatic **Inlet Valve** at $1\text{--}5\text{ m/s}$.
   - **Multi-Nozzle Acceleration Array:** Parallel bank of micro-nozzles accelerates airflow to $20\text{--}30\text{ m/s}$ while multiple nozzles distribute flow to eliminate backpressure, making blowing effortless.
   - **Porous Trapping Membrane:** High-velocity drug aerosols ($0.1\text{--}2.5\ \mu\text{m}$) cannot follow curved streamlines due to inertia and impact/trap directly in the micro-fibrous depth structure ($>99.9\%$ yield).
   - Clean carrier air exhausts through **Outlet Valve**.
5. **Micro-Elution & Pneumatic Transport:**
   - Post-blow: Inlet and Outlet valves seal; Sensor Tube valve opens.
   - **Piezo Solvent Pump** dispenses $40\ \mu\text{L}$ buffer onto the porous membrane (absorbed like a sponge without leaking; drug molecules diffuse rapidly into fluid).
   - **Piezo Air Pump** injects an air column behind the solvent plug to drive the aerosol-laden solution down the **Sensor Tube** directly across the sensor array.
6. **Final Detection:**
   - **NanoMIP-8 Multi-Target Electrochemical Array** (Molecularly Imprinted Polymers on graphene-FET micro-electrodes) quantifying 8 drug classes in real time.
   - **Security:** Microchip ATECC608B Hardware Secure Element (ECDSA P-256 Signed Audit Log).


---

## Fluid Dynamics & Mathematical Formulations

### 1. 90° Upward Gravitational Separation
The terminal settling velocity for droplet separation under gravity and inertial diversion:
$$v_{\text{terminal}} = \frac{\rho_{\text{droplet}} \cdot g \cdot d_p^2}{18 \mu_{\text{air}}}$$
- **Saliva Droplets ($d_p \ge 10\ \mu\text{m}$):** Gravitational inertia overcomes flow streamlines at the 90° bend, directing liquid down the conical funnel into the SAP solidification bed.
- **Drug Aerosols ($d_p \in [0.1, 2.5]\ \mu\text{m}$):** Low inertia allows 100% aerodynamic conveyance past the hydrophobic $1.0\text{--}5.0\ \mu\text{m}$ PTFE barrier.

### 2. Multi-Nozzle AeroCapture Impaction Physics
To trap sub-micron aerosolized drug particles onto the porous depth membrane without generating excessive respiratory backpressure:
$$Stk = \frac{\rho_p \cdot d_p^2 \cdot U_j \cdot C_c}{9 \cdot \mu_{\text{air}} \cdot W_{\text{nozzle}}}$$
$$\Delta P = \frac{\rho_{\text{air}} \cdot Q^2}{2 \cdot (N \cdot C_d \cdot A_{\text{nozzle}})^2}$$
- Splitting the total exhalation flow $Q$ across $N = 12$ parallel micro-nozzles maintains jet velocity $U_j = 20\text{--}30\text{ m/s}$ ($Stk \gg 1$) while keeping user exhalation backpressure $< 0.3\text{ kPa}$.

### 3. Anti-Condensation Thermal Balance
Breath air at $35^\circ\text{C}$ is $\sim 95\%\ \text{RH}$. To prevent condensation droplet formation and filter clogging:
$$T_{\text{manifold}} \ge T_{\text{breath}} \approx 38^\circ\text{C}$$
Closed-loop PTC ceramic heaters maintain the isothermal boundary across the internal sample channels.

---

## Project Structure

```
├── index.html        # Main 3D WebGL Interactive Workstation & Forensic Dashboard
├── app.js            # Three.js CAD Engine, Animation Controller, & Blow Simulator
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
