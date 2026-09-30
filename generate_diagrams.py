import os
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np

# Ensure directory exists
output_dir = r"c:\Users\M U\OneDrive\Desktop\SIH_Hardware\NARCOBREATHE-X1\diagrams"
os.makedirs(output_dir, exist_ok=True)

# -------------------------------------------------------------------------
# DIAGRAM 1: End-to-End Implementation Flowchart (Slide 3)
# -------------------------------------------------------------------------
def create_flowchart():
    fig, ax = plt.subplots(figsize=(10, 4.2), dpi=300)
    fig.patch.set_facecolor('#0B192C')
    ax.set_facecolor('#0B192C')
    ax.axis('off')

    steps = [
        ("1. Breath Intake", "SFM3300 Sensor\n28-32 L/min Flow", "#00B4D8"),
        ("2. Aerodynamic Separation", "Stokes Impaction\nSaliva -> SAP Trap", "#48CAE4"),
        ("3. Alveolar Gating", "SCD41 (CO2 > 4%)\nLuminOx (O2 < 15%)", "#10B981"),
        ("4. AeroCapture & Elution", "21-Nozzle Grid\n2.4 µL/s Solvent", "#00B4D8"),
        ("5. NanoMIP-8 Detection", "ADG704 + ADuCM355\nEIS Impedance", "#F59E0B"),
        ("6. Master Compute", "Raspberry Pi CM5\nGUI & Cloud Sync", "#10B981")
    ]

    n = len(steps)
    box_w = 1.35
    box_h = 1.1
    spacing = 1.62

    for i, (title, sub, col) in enumerate(steps):
        x = 0.3 + i * spacing
        y = 1.4

        # Card Box
        rect = patches.FancyBboxPatch((x, y), box_w, box_h, boxstyle="round,pad=0.08",
                                     facecolor='#132A45', edgecolor=col, linewidth=2)
        ax.add_patch(rect)

        # Step Number Badge
        ax.text(x + box_w/2, y + box_h - 0.22, title, ha='center', va='center',
                fontsize=9, fontweight='bold', color=col, fontfamily='sans-serif')

        # Subtext
        ax.text(x + box_w/2, y + 0.38, sub, ha='center', va='center',
                fontsize=7.5, color='#FFFFFF', fontfamily='sans-serif', linespacing=1.2)

        # Arrow to next
        if i < n - 1:
            ax.annotate('', xy=(x + box_w + 0.22, y + box_h/2), xytext=(x + box_w + 0.04, y + box_h/2),
                        arrowprops=dict(arrowstyle="->", color='#64FFDA', lw=2.2, mutation_scale=14))

    ax.set_xlim(0, 10.2)
    ax.set_ylim(0.8, 3.0)
    plt.tight_layout()
    path = os.path.join(output_dir, "flowchart_pipeline.png")
    plt.savefig(path, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight')
    plt.close()
    print("Saved flowchart:", path)

# -------------------------------------------------------------------------
# DIAGRAM 2: Aerodynamic Stokes Impaction & Saliva Separation (Slide 2 & 4)
# -------------------------------------------------------------------------
def create_stokes_diagram():
    fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=300)
    fig.patch.set_facecolor('#0B192C')
    ax.set_facecolor('#0B192C')
    ax.axis('off')

    # Main Title
    ax.text(3.25, 3.8, "Aerodynamic Saliva vs Aerosol Fractionation", ha='center',
            fontsize=12, fontweight='bold', color='#00B4D8')

    # Inlet Pipe
    rect_in = patches.Rectangle((0.5, 1.6), 2.2, 0.8, facecolor='#132A45', edgecolor='#48CAE4', lw=1.5)
    ax.add_patch(rect_in)
    ax.text(1.6, 2.0, "Exhaled Breath\n(Aerosols + Saliva)", ha='center', va='center', color='#FFFFFF', fontsize=8, fontweight='bold')

    # Vertical Chimney (Upward for pure aerosol)
    rect_up = patches.Rectangle((2.7, 2.4), 0.8, 1.2, facecolor='#132A45', edgecolor='#10B981', lw=1.8)
    ax.add_patch(rect_up)
    ax.text(3.1, 3.0, "▲ Alveolar\nAerosols\n(0.5-5µm)\nStk << 1", ha='center', va='center', color='#10B981', fontsize=7.5, fontweight='bold')

    # Straight Chamber (Straight for heavy saliva)
    rect_str = patches.Rectangle((2.7, 1.6), 3.0, 0.8, facecolor='#132A45', edgecolor='#F59E0B', lw=1.8)
    ax.add_patch(rect_str)
    ax.text(4.2, 2.0, "▶ Heavy Saliva (>10µm)\nHigh Inertia (Stk >> 1)\nTrapped in SAP Polymer", ha='center', va='center', color='#F59E0B', fontsize=7.5, fontweight='bold')

    # Formula badge
    rect_f = patches.FancyBboxPatch((0.8, 0.4), 4.9, 0.9, boxstyle="round,pad=0.08",
                                    facecolor='#071526', edgecolor='#00B4D8', lw=1.2)
    ax.add_patch(rect_f)
    ax.text(3.25, 0.85, r"Stokes Number: $Stk = \frac{\rho_p \cdot d_p^2 \cdot U \cdot C_c}{9 \cdot \mu \cdot D_n}$",
            ha='center', va='center', color='#64FFDA', fontsize=10)

    ax.set_xlim(0, 6.5)
    ax.set_ylim(0, 4.2)
    plt.tight_layout()
    path = os.path.join(output_dir, "stokes_separation.png")
    plt.savefig(path, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight')
    plt.close()
    print("Saved stokes diagram:", path)

# -------------------------------------------------------------------------
# DIAGRAM 3: NanoMIP-8 Electrochemical Detection Array (Slide 2 & 3)
# -------------------------------------------------------------------------
def create_nanomip_diagram():
    fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=300)
    fig.patch.set_facecolor('#0B192C')
    ax.set_facecolor('#0B192C')
    ax.axis('off')

    ax.text(3.25, 3.8, "NanoMIP-8 Multi-Channel Chemosensor Matrix", ha='center',
            fontsize=12, fontweight='bold', color='#00B4D8')

    channels = ["THC", "Cocaine", "Opiates", "Amphetamine", "Meth", "Ketamine", "Benzo", "Ref"]
    cols = ['#F59E0B', '#10B981', '#10B981', '#10B981', '#F59E0B', '#10B981', '#10B981', '#00B4D8']
    status = ["DETECTED", "CLEAR", "CLEAR", "CLEAR", "DETECTED", "CLEAR", "CLEAR", "CALIB"]

    for i in range(8):
        c = i % 4
        r = i // 4
        x = 0.5 + c * 1.4
        y = 2.3 - r * 1.3

        rect = patches.FancyBboxPatch((x, y), 1.25, 1.05, boxstyle="round,pad=0.06",
                                     facecolor='#132A45', edgecolor=cols[i], lw=1.5)
        ax.add_patch(rect)
        ax.text(x + 0.625, y + 0.72, f"CH-{i+1}: {channels[i]}", ha='center', va='center',
                fontsize=8, fontweight='bold', color='#FFFFFF')
        ax.text(x + 0.625, y + 0.32, status[i], ha='center', va='center',
                fontsize=7.5, fontweight='bold', color=cols[i])

    ax.set_xlim(0, 6.5)
    ax.set_ylim(0, 4.2)
    plt.tight_layout()
    path = os.path.join(output_dir, "nanomip_grid.png")
    plt.savefig(path, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight')
    plt.close()
    print("Saved nanomip diagram:", path)

# -------------------------------------------------------------------------
# DIAGRAM 4: Hardware & Electronics 3-Tier Architecture (Slide 3 & 4)
# -------------------------------------------------------------------------
def create_electronics_stack_diagram():
    fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=300)
    fig.patch.set_facecolor('#0B192C')
    ax.set_facecolor('#0B192C')
    ax.axis('off')

    ax.text(3.25, 3.85, "3-Tier Electronics & Processing Stack", ha='center',
            fontsize=12, fontweight='bold', color='#00B4D8')

    tiers = [
        ("Tier 1: ADG704 Multiplexer", "High-speed 8-channel routing from NanoMIP array", "#00B4D8", 2.6),
        ("Tier 2: ADuCM355 Potentiostat", "Electrochemical EIS analog front-end (Chemistry Brain)", "#10B981", 1.6),
        ("Tier 3: Raspberry Pi CM5", "Master Quad-Core ARM, Touch Display & Cloud Telemetry", "#F59E0B", 0.6)
    ]

    for title, desc, col, y in tiers:
        rect = patches.FancyBboxPatch((0.5, y), 5.5, 0.75, boxstyle="round,pad=0.08",
                                     facecolor='#132A45', edgecolor=col, lw=1.8)
        ax.add_patch(rect)
        ax.text(0.8, y + 0.48, title, va='center', fontsize=9, fontweight='bold', color=col)
        ax.text(0.8, y + 0.22, desc, va='center', fontsize=7.5, color='#FFFFFF')

    # Connectors between tiers
    ax.annotate('', xy=(3.25, 2.45), xytext=(3.25, 2.55),
                arrowprops=dict(arrowstyle="->", color='#64FFDA', lw=2))
    ax.annotate('', xy=(3.25, 1.45), xytext=(3.25, 1.55),
                arrowprops=dict(arrowstyle="->", color='#64FFDA', lw=2))

    ax.set_xlim(0, 6.5)
    ax.set_ylim(0.2, 4.2)
    plt.tight_layout()
    path = os.path.join(output_dir, "electronics_stack.png")
    plt.savefig(path, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight')
    plt.close()
    print("Saved electronics stack diagram:", path)

if __name__ == "__main__":
    create_flowchart()
    create_stokes_diagram()
    create_nanomip_diagram()
    create_electronics_stack_diagram()
