import sys
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Color Palette (Deep Tech / Medical Engineering Theme)
    BG_DARK = RGBColor(11, 25, 44)       # #0B192C
    BG_CARD = RGBColor(19, 42, 69)       # #132A45
    BORDER_CYAN = RGBColor(0, 180, 216)  # #00B4D8
    ACCENT_CYAN = RGBColor(72, 202, 228) # #48CAE4
    ACCENT_GREEN = RGBColor(16, 185, 129)# #10B981
    ACCENT_AMBER = RGBColor(245, 158, 11)# #F59E0B
    TEXT_WHITE = RGBColor(255, 255, 255)
    TEXT_MUTED = RGBColor(160, 174, 192)
    TEXT_DARK = RGBColor(30, 41, 59)

    blank_layout = prs.slide_layouts[6] # Blank slide layout

    def add_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = BG_DARK
        bg.line.fill.background()
        return bg

    def add_header(slide, category, title):
        # Category / Kicker
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.35))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        tf_cat.margin_left = tf_cat.margin_top = tf_cat.margin_right = tf_cat.margin_bottom = 0
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category.upper()
        p_cat.font.name = "Arial"
        p_cat.font.size = Pt(11)
        p_cat.font.bold = True
        p_cat.font.color.rgb = ACCENT_CYAN

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(11.7), Inches(0.65))
        tf_t = title_box.text_frame
        tf_t.word_wrap = True
        tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0
        p_t = tf_t.paragraphs[0]
        p_t.text = title
        p_t.font.name = "Arial"
        p_t.font.size = Pt(22)
        p_t.font.bold = True
        p_t.font.color.rgb = TEXT_WHITE

    def add_card(slide, x, y, w, h, bg_color=BG_CARD, border_color=BORDER_CYAN):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(1.2)
        else:
            card.line.fill.background()
        return card

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    slide1 = prs.slides.add_slide(blank_layout)
    add_background(slide1)

    # Accent decorative bar
    bar = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.8), Inches(0.12), Inches(3.8))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT_CYAN
    bar.line.fill.background()

    # Title box
    tbox = slide1.shapes.add_textbox(Inches(1.2), Inches(1.8), Inches(11.0), Inches(3.8))
    tf1 = tbox.text_frame
    tf1.word_wrap = True

    p0 = tf1.paragraphs[0]
    p0.text = "SMART INDIA HACKATHON — HARDWARE EDITION"
    p0.font.name = "Arial"
    p0.font.size = Pt(13)
    p0.font.bold = True
    p0.font.color.rgb = ACCENT_CYAN
    p0.space_after = Pt(14)

    p1 = tf1.add_paragraph()
    p1.text = "NARCOBREATHE-X1"
    p1.font.name = "Arial"
    p1.font.size = Pt(44)
    p1.font.bold = True
    p1.font.color.rgb = TEXT_WHITE
    p1.space_after = Pt(12)

    p2 = tf1.add_paragraph()
    p2.text = "Tactical Non-Invasive Respiratory Screening & Microfluidic Electrochemical Narcotics Detection System"
    p2.font.name = "Arial"
    p2.font.size = Pt(18)
    p2.font.color.rgb = ACCENT_CYAN
    p2.space_after = Pt(28)

    p3 = tf1.add_paragraph()
    p3.text = "Lab-Grade Rapid Toxicology Screening in Under 60 Seconds | Roadside & Clinical Field Deployment"
    p3.font.name = "Arial"
    p3.font.size = Pt(14)
    p3.font.color.rgb = TEXT_MUTED

    # Bottom footer card
    add_card(slide1, 0.8, 6.2, 11.733, 0.7, BG_CARD, None)
    fbox = slide1.shapes.add_textbox(Inches(1.1), Inches(6.3), Inches(11.133), Inches(0.5))
    tf_f = fbox.text_frame
    pf = tf_f.paragraphs[0]
    pf.text = "Aerodynamic Stokes Impaction  •  Alveolar Capnography Validation  •  NanoMIP-8 Chemosensor Array  •  Solar Autonomous"
    pf.font.name = "Arial"
    pf.font.size = Pt(12)
    pf.font.color.rgb = ACCENT_CYAN

    # =========================================================================
    # SLIDE 2: PROBLEM STATEMENT & CLINICAL CONTEXT
    # =========================================================================
    slide2 = prs.slides.add_slide(blank_layout)
    add_background(slide2)
    add_header(slide2, "1. Clinical Need & Challenges", "The Problem: Limitations of Conventional Narcotics Screening")

    # 3 Cards Grid
    col_w = 3.64
    gap = 0.4
    y_top = 1.6
    card_h = 5.2

    # Card 1
    add_card(slide2, 0.8, y_top, col_w, card_h)
    c1 = slide2.shapes.add_textbox(Inches(1.0), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
    tf_c1 = c1.text_frame
    tf_c1.word_wrap = True
    p = tf_c1.paragraphs[0]
    p.text = "Current Limitations"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(14)
    bullets = [
        "Invasive Samples: Blood draws require medical staff; urine testing raises privacy and chain-of-custody issues.",
        "Delayed Results: Lab-based GC-MS / LC-MS take 24-72 hours, failing roadside enforcement needs.",
        "High False Positives: Rapid saliva strip tests suffer from cross-reactivity and oral cavity food contamination."
    ]
    for b in bullets:
        pb = tf_c1.add_paragraph()
        pb.text = "• " + b
        pb.font.size = Pt(13); pb.font.color.rgb = TEXT_WHITE; pb.space_after = Pt(10)

    # Card 2
    add_card(slide2, 0.8 + col_w + gap, y_top, col_w, card_h)
    c2 = slide2.shapes.add_textbox(Inches(1.0 + col_w + gap), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
    tf_c2 = c2.text_frame
    tf_c2.word_wrap = True
    p = tf_c2.paragraphs[0]
    p.text = "The Scientific Opportunity"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_GREEN; p.space_after = Pt(14)
    bullets = [
        "Exhaled Breath Aerosols: Blood-gas exchange in pulmonary alveoli produces microscopic aerosol droplets (0.5-5 µm).",
        "Direct Correlation: Alveolar droplets carry non-volatile parent drug molecules directly mirroring active blood concentration.",
        "Non-Invasive Access: Exhaling into a port is rapid, safe, hygienic, and non-confrontational."
    ]
    for b in bullets:
        pb = tf_c2.add_paragraph()
        pb.text = "• " + b
        pb.font.size = Pt(13); pb.font.color.rgb = TEXT_WHITE; pb.space_after = Pt(10)

    # Card 3
    add_card(slide2, 0.8 + (col_w + gap) * 2, y_top, col_w, card_h)
    c3 = slide2.shapes.add_textbox(Inches(1.0 + (col_w + gap) * 2), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
    tf_c3 = c3.text_frame
    tf_c3.word_wrap = True
    p = tf_c3.paragraphs[0]
    p.text = "The Engineering Hurdle"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_AMBER; p.space_after = Pt(14)
    bullets = [
        "Saliva Contamination: Heavy oral saliva droplets (100-500 µm) foul microfluidic channels and falsify impedance readings.",
        "Trace Dilution: Drug metabolites exist in pico-to-nanogram quantities in air, requiring high-efficiency condensation impaction.",
        "Our Solution: NARCOBREATHE-X1 separates saliva in-flight via aerodynamic Stokes impaction, isolating 100% pure alveolar aerosols."
    ]
    for b in bullets:
        pb = tf_c3.add_paragraph()
        pb.text = "• " + b
        pb.font.size = Pt(13); pb.font.color.rgb = TEXT_WHITE; pb.space_after = Pt(10)

    # =========================================================================
    # SLIDE 3: SYSTEM ARCHITECTURE & 3-STAGE PIPELINE
    # =========================================================================
    slide3 = prs.slides.add_slide(blank_layout)
    add_background(slide3)
    add_header(slide3, "2. System Overview", "Complete End-to-End Microfluidic & Electronics Pipeline")

    steps = [
        ("STAGE 1: INTAKE & SEPARATION", "Aerodynamic Stokes Impaction & Saliva Trap", [
            "Breath intake at 28-32 L/min via SFM3300-AW.",
            "Heavy saliva (>10µm) captured into SAP trap.",
            "Deep alveolar fraction validated via SCD41 (CO2) & LuminOx (O2)."
        ], ACCENT_CYAN),
        ("STAGE 2: AEROSOL CAPTURE", "AeroCapture Manifold & Reagent Routing", [
            "21-nozzle precision micro-jet impaction grid.",
            "Micro-pumps infuse 2.40 µL/s high-purity elution solvent.",
            "Automated solenoid valves lock & purge extract."
        ], ACCENT_GREEN),
        ("STAGE 3: CHEMOSENSING & DATA", "NanoMIP-8 Array & Multi-Tier Compute", [
            "ADG704 high-speed 8-channel multiplexer routing.",
            "ADuCM355 Potentiostat EIS impedance spectroscopy.",
            "Raspberry Pi CM5 master OS, touch GUI & cloud encryption."
        ], ACCENT_CYAN)
    ]

    for i, (st_title, st_sub, st_pts, st_col) in enumerate(steps):
        sx = 0.8 + i * (col_w + gap)
        add_card(slide3, sx, y_top, col_w, card_h, BG_CARD, st_col)
        tb = slide3.shapes.add_textbox(Inches(sx + 0.2), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
        tf = tb.text_frame
        tf.word_wrap = True

        p_t = tf.paragraphs[0]
        p_t.text = st_title
        p_t.font.size = Pt(14); p_t.font.bold = True; p_t.font.color.rgb = st_col; p_t.space_after = Pt(4)

        p_s = tf.add_paragraph()
        p_s.text = st_sub
        p_s.font.size = Pt(16); p_s.font.bold = True; p_s.font.color.rgb = TEXT_WHITE; p_s.space_after = Pt(14)

        for pt in st_pts:
            pp = tf.add_paragraph()
            pp.text = "✔ " + pt
            pp.font.size = Pt(13); pp.font.color.rgb = TEXT_MUTED; pp.space_after = Pt(12)

    # =========================================================================
    # SLIDE 4: AERODYNAMIC SEPARATION & STOKES IMPACTION PHYSICS
    # =========================================================================
    slide4 = prs.slides.add_slide(blank_layout)
    add_background(slide4)
    add_header(slide4, "3. Physics & Aerodynamics", "Aerodynamic Separation via Stokes Impaction (No Saliva Fouling)")

    # Left Big Card: The Physics Formula
    add_card(slide4, 0.8, 1.6, 5.6, 5.2)
    tb_ph = slide4.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.2), Inches(4.8))
    tf_ph = tb_ph.text_frame
    tf_ph.word_wrap = True

    p = tf_ph.paragraphs[0]
    p.text = "Stokes Number Aerodynamic Principle"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(12)

    p_eq = tf_ph.add_paragraph()
    p_eq.text = "Stk = (ρ_p · d_p² · U · C_c) / (9 · μ · D_n)"
    p_eq.font.size = Pt(15); p_eq.font.bold = True; p_eq.font.color.rgb = ACCENT_GREEN; p_eq.space_after = Pt(14)

    ph_points = [
        "Heavy Saliva Droplets (dp > 10 µm): High inertia (Stk >> 1). They cannot make the sharp 90° upward turn into the vertical chimney and continue straight into the SAP chamber.",
        "Alveolar Aerosols (dp = 0.5 - 5 µm): Low inertia (Stk << 1). They follow fluid streamlines seamlessly up the chimney into the AeroCapture sensing array.",
        "SAP Trap (Superabsorbent Polymer): Instantly absorbs and solidifies large liquid droplets into a non-backflow gel."
    ]
    for pt in ph_points:
        ppt = tf_ph.add_paragraph()
        ppt.text = "• " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(10)

    # Right Big Card: Verification & Flow Regulation
    add_card(slide4, 6.8, 1.6, 5.733, 5.2)
    tb_vr = slide4.shapes.add_textbox(Inches(7.0), Inches(1.8), Inches(5.333), Inches(4.8))
    tf_vr = tb_vr.text_frame
    tf_vr.word_wrap = True

    p = tf_vr.paragraphs[0]
    p.text = "Pneumatic Regulation & Flow Control"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(12)

    vr_points = [
        "Sensirion SFM3300-AW: Bidirectional digital mass flow meter measures intake velocity to maintain precisely 28.5 L/min.",
        "Sensirion SDP31: Differential dynamic pressure sensor monitors pneumatic head loss (ΔP: 1.2 kPa) across the intake channel.",
        "Sensirion SHT45: High-accuracy temperature (35.1°C) and relative humidity (95% RH) sensor for breath dew-point calibration.",
        "Mouthpiece Barrier: Detachable single-use ergonomic port with internal saliva condensation baffle and hydrophobic membrane."
    ]
    for pt in vr_points:
        ppt = tf_vr.add_paragraph()
        ppt.text = "✔ " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(10)

    # =========================================================================
    # SLIDE 5: ALVEOLAR FRACTION VALIDATION & LOGIC GATING
    # =========================================================================
    slide5 = prs.slides.add_slide(blank_layout)
    add_background(slide5)
    add_header(slide5, "4. Alveolar Validation", "Optical Capnography Gating: Ensuring Genuine Deep-Lung Breath")

    # 2 Wide Cards
    add_card(slide5, 0.8, 1.6, 5.6, 5.2)
    tb_co2 = slide5.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.2), Inches(4.8))
    tf_co2 = tb_co2.text_frame
    tf_co2.word_wrap = True

    p = tf_co2.paragraphs[0]
    p.text = "Sensirion SCD41 (End-Tidal CO2 Sensor)"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_GREEN; p.space_after = Pt(12)

    co2_pts = [
        "Photoacoustic NDIR Optical Technology: Micro-cavity IR spectroscopy detects carbon dioxide concentration in real time.",
        "The Dead-Space Problem: Initial exhaled air (0 - 150 mL) is anatomical dead space from the mouth and trachea (CO2 < 1.0%), containing zero drug aerosol.",
        "Gating Threshold: The system locks the downstream sample collection valve until CO2 reaches >4.0% (40,000 ppm), ensuring 100% deep alveolar air."
    ]
    for pt in co2_pts:
        ppt = tf_co2.add_paragraph()
        ppt.text = "• " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(12)

    add_card(slide5, 6.8, 1.6, 5.733, 5.2)
    tb_o2 = slide5.shapes.add_textbox(Inches(7.0), Inches(1.8), Inches(5.333), Inches(4.8))
    tf_o2 = tb_o2.text_frame
    tf_o2.word_wrap = True

    p = tf_o2.paragraphs[0]
    p.text = "SST LuminOx LOX-02 (Optical O2 Sensor)"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(12)

    o2_pts = [
        "Fluorescence Luminescence Quenching: Measures partial oxygen pressure without consuming any oxygen.",
        "Inverse Verification: Ambient air contains 20.9% O2. Deep alveolar gas drops to 14.0% - 15.5% O2 due to metabolic gas exchange.",
        "Anti-Cheat Architecture: Compares CO2 rise with O2 drop concurrently. Impossible for subjects to fake samples with ambient air pumps or shallow breath."
    ]
    for pt in o2_pts:
        ppt = tf_o2.add_paragraph()
        ppt.text = "• " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(12)

    # =========================================================================
    # SLIDE 6: AEROCAPTURE MANIFOLD & MICROFLUIDIC REAGENTS
    # =========================================================================
    slide6 = prs.slides.add_slide(blank_layout)
    add_background(slide6)
    add_header(slide6, "5. Microfluidics & Actuation", "AeroCapture Impaction Grid & Closed-Loop Fluidics")

    # Left Card: AeroCapture Manifold
    add_card(slide6, 0.8, 1.6, 5.6, 5.2)
    tb_ac = slide6.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.2), Inches(4.8))
    tf_ac = tb_ac.text_frame
    tf_ac.word_wrap = True

    p = tf_ac.paragraphs[0]
    p.text = "21-Nozzle Micro-Jet Impaction Grid"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(12)

    ac_pts = [
        "3×7 Micro-Nozzle Array: Funnel intake (3.0mm) tapering down to 1.6mm jet orifices.",
        "Porous Capture Membrane: Positioned 3.5mm below nozzles. Accelerates aerosol particles for 99.4% inertial capture efficiency.",
        "Automated Reagent Delivery: Piezo-electric micro-pump dispenses 2.40 µL/s high-purity elution solvent across the membrane to dissolve captured narcotics."
    ]
    for pt in ac_pts:
        ppt = tf_ac.add_paragraph()
        ppt.text = "• " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(12)

    # Right Card: Closed-Loop Reagent Cartridge Rack
    add_card(slide6, 6.8, 1.6, 5.733, 5.2)
    tb_rc = slide6.shapes.add_textbox(Inches(7.0), Inches(1.8), Inches(5.333), Inches(4.8))
    tf_rc = tb_rc.text_frame
    tf_rc.word_wrap = True

    p = tf_rc.paragraphs[0]
    p.text = "3-Cartridge Quick-Swap Bay"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_GREEN; p.space_after = Pt(12)

    rc_pts = [
        "Cartridge 1 (Elution Solvent): High-purity solvent formulated to instantly extract hydrophobic narcotics (THC, Cocaine, Meth).",
        "Cartridge 2 (Cleaning Buffer): Decontaminating wash solution flushes the sensor well and microchannels post-test.",
        "Cartridge 3 (Waste Reservoir): Hermetically sealed biohazard container collects all effluent with zero leakage.",
        "Sensirion SLF3S Flow Meter: Liquid flow sensor verifies nanoliter-precision dosing through PTFE lines."
    ]
    for pt in rc_pts:
        ppt = tf_rc.add_paragraph()
        ppt.text = "✔ " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(10)

    # =========================================================================
    # SLIDE 7: NANOMIP-8 SENSOR ARRAY & 3-TIER PROCESSING
    # =========================================================================
    slide7 = prs.slides.add_slide(blank_layout)
    add_background(slide7)
    add_header(slide7, "6. Chemosensing & Computing", "NanoMIP-8 Chemosensor & 3-Tier Electronics Stack")

    tiers = [
        ("TIER 1: THE SWITCHBOARD", "Analog Devices ADG704 Multiplexer", [
            "Ultra-low ON-resistance (<4.5 Ω) 8-channel routing board.",
            "NanoMIP-8 Array: 8 molecularly imprinted electrodes detecting 8 biomarkers simultaneously.",
            "High-Speed Scanning: Sequentially cycles through all 8 channels in milliseconds into a unified data stream."
        ], ACCENT_CYAN),
        ("TIER 2: THE CHEMISTRY BRAIN", "Analog Devices ADuCM355 Potentiostat", [
            "Specialized electrochemical microcontroller.",
            "Translates ultra-faint micro-ampere electrical impedance signals (EIS) into calibrated molecular concentration curves.",
            "High precision analog front-end with 16-bit 400 kSPS ADC."
        ], ACCENT_GREEN),
        ("TIER 3: THE MASTER COMPUTER", "Raspberry Pi Compute Module 5 (CM5)", [
            "Quad-core 64-bit ARM Cortex-A76 processor.",
            "Drives the high-resolution front touch analytics dashboard.",
            "Runs respiratory validation logic and encrypts telemetry over secure LTE/Wi-Fi to cloud databases."
        ], ACCENT_CYAN)
    ]

    for i, (t_name, t_chip, t_desc, t_col) in enumerate(tiers):
        sx = 0.8 + i * (col_w + gap)
        add_card(slide7, sx, y_top, col_w, card_h, BG_CARD, t_col)
        tb = slide7.shapes.add_textbox(Inches(sx + 0.2), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
        tf = tb.text_frame
        tf.word_wrap = True

        p_t = tf.paragraphs[0]
        p_t.text = t_name
        p_t.font.size = Pt(13); p_t.font.bold = True; p_t.font.color.rgb = t_col; p_t.space_after = Pt(4)

        p_s = tf.add_paragraph()
        p_s.text = t_chip
        p_s.font.size = Pt(16); p_s.font.bold = True; p_s.font.color.rgb = TEXT_WHITE; p_s.space_after = Pt(14)

        for pt in t_desc:
            pp = tf.add_paragraph()
            pp.text = "• " + pt
            pp.font.size = Pt(13); pp.font.color.rgb = TEXT_MUTED; pp.space_after = Pt(12)

    # =========================================================================
    # SLIDE 8: 8-TARGET MULTI-DRUG CHEMOSENSOR PANEL
    # =========================================================================
    slide8 = prs.slides.add_slide(blank_layout)
    add_background(slide8)
    add_header(slide8, "7. Biomarker Detection Matrix", "Simultaneous 8-Channel Molecular Imprinted Polymer (NanoMIP) Panel")

    drugs = [
        ("CH-1: THC (Cannabinoids)", "Target: Δ9-Tetrahydrocannabinol", "Cutoff: 0.10 µg/L", "Impedance Shift: ΔZ = 34.2 kΩ"),
        ("CH-2: COC (Cocaine)", "Target: Benzoylecgonine / Cocaine", "Cutoff: 0.05 µg/L", "Impedance Shift: ΔZ = 28.5 kΩ"),
        ("CH-3: OPI (Opiates)", "Target: Morphine / 6-MAM / Heroin", "Cutoff: 0.05 µg/L", "Impedance Shift: ΔZ = 31.0 kΩ"),
        ("CH-4: AMP (Amphetamines)", "Target: D-Amphetamine / Adderall", "Cutoff: 0.10 µg/L", "Impedance Shift: ΔZ = 22.4 kΩ"),
        ("CH-5: MTH (Methamphetamine)", "Target: D-Methamphetamine", "Cutoff: 0.08 µg/L", "Impedance Shift: ΔZ = 36.8 kΩ"),
        ("CH-6: KTM (Ketamine)", "Target: Ketamine / Norketamine", "Cutoff: 0.10 µg/L", "Impedance Shift: ΔZ = 19.6 kΩ"),
        ("CH-7: BZO (Benzodiazepines)", "Target: Diazepam / Alprazolam", "Cutoff: 0.05 µg/L", "Impedance Shift: ΔZ = 25.1 kΩ"),
        ("CH-8: REF (Internal Reference)", "Target: Solid-state Baseline Ref", "Cutoff: Calibration Check", "Impedance Shift: Baseline 1.000")
    ]

    card_w2 = 2.70
    card_h2 = 2.45
    gap_x2 = 0.30
    gap_y2 = 0.25

    for i, (d_name, d_tgt, d_cut, d_imp) in enumerate(drugs):
        col = i % 4
        row = i // 4
        cx = 0.8 + col * (card_w2 + gap_x2)
        cy = 1.6 + row * (card_h2 + gap_y2)

        add_card(slide8, cx, cy, card_w2, card_h2, BG_CARD, BORDER_CYAN)
        tb = slide8.shapes.add_textbox(Inches(cx + 0.15), Inches(cy + 0.15), Inches(card_w2 - 0.3), Inches(card_h2 - 0.3))
        tf = tb.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = d_name
        p0.font.size = Pt(14); p0.font.bold = True; p0.font.color.rgb = ACCENT_CYAN; p0.space_after = Pt(4)

        p1 = tf.add_paragraph()
        p1.text = d_tgt
        p1.font.size = Pt(11); p1.font.color.rgb = TEXT_WHITE; p1.space_after = Pt(3)

        p2 = tf.add_paragraph()
        p2.text = d_cut
        p2.font.size = Pt(11); p2.font.color.rgb = ACCENT_GREEN; p2.space_after = Pt(3)

        p3 = tf.add_paragraph()
        p3.text = d_imp
        p3.font.size = Pt(11); p3.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 9: MECHANICAL & SOLAR ENGINEERING
    # =========================================================================
    slide9 = prs.slides.add_slide(blank_layout)
    add_background(slide9)
    add_header(slide9, "8. Hardware & Ergonomics", "Tactical Enclosure & Photovoltaic Solar Power Harvesting")

    # 3 Columns
    add_card(slide9, 0.8, y_top, col_w, card_h)
    tb1 = slide9.shapes.add_textbox(Inches(1.0), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
    tf1 = tb1.text_frame
    tf1.word_wrap = True
    p = tf1.paragraphs[0]
    p.text = "Tactical Enclosure"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(14)
    bullets1 = [
        "Compact Form Factor: 144 × 104 × 68 mm machined polymer housing (850 grams total weight).",
        "Hermetic IP65 Rating: Splash-proof and dust-resistant sealing for harsh field environments.",
        "Reinforced Chassis: Internal shock-isolation mounting protecting delicate microfluidics and optical sensors."
    ]
    for b in bullets1:
        pb = tf1.add_paragraph()
        pb.text = "• " + b
        pb.font.size = Pt(13); pb.font.color.rgb = TEXT_WHITE; pb.space_after = Pt(12)

    add_card(slide9, 0.8 + col_w + gap, y_top, col_w, card_h)
    tb2 = slide9.shapes.add_textbox(Inches(1.0 + col_w + gap), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
    tf2 = tb2.text_frame
    tf2.word_wrap = True
    p = tf2.paragraphs[0]
    p.text = "Solar Harvesting"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_GREEN; p.space_after = Pt(14)
    bullets2 = [
        "18 Monocrystalline Cells: Integrated directly into the top case lid with silver conductive busbars.",
        "Continuous Field Power: Trickle charges internal Li-Ion battery pack during daytime operations.",
        "Extended Runtime: Supports 120+ tests per charge; infinite field standby with ambient solar exposure."
    ]
    for b in bullets2:
        pb = tf2.add_paragraph()
        pb.text = "• " + b
        pb.font.size = Pt(13); pb.font.color.rgb = TEXT_WHITE; pb.space_after = Pt(12)

    add_card(slide9, 0.8 + (col_w + gap) * 2, y_top, col_w, card_h)
    tb3 = slide9.shapes.add_textbox(Inches(1.0 + (col_w + gap) * 2), Inches(y_top + 0.2), Inches(col_w - 0.4), Inches(card_h - 0.4))
    tf3 = tb3.text_frame
    tf3.word_wrap = True
    p = tf3.paragraphs[0]
    p.text = "Sanitary Mouthpiece"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(14)
    bullets3 = [
        "Single-Use Quick-Disconnect: Click-lock sanitary medical mouthpiece prevents cross-subject contamination.",
        "Saliva Trap Baffle: Internal hydrophobic condensation ring catches gross oral droplets before inlet.",
        "Quick Eject: Push-to-eject disposal mechanism for rapid, touch-free cartridge & tip replacement."
    ]
    for b in bullets3:
        pb = tf3.add_paragraph()
        pb.text = "• " + b
        pb.font.size = Pt(13); pb.font.color.rgb = TEXT_WHITE; pb.space_after = Pt(12)

    # =========================================================================
    # SLIDE 10: TACTICAL ADVANTAGES & CONCLUSION
    # =========================================================================
    slide10 = prs.slides.add_slide(blank_layout)
    add_background(slide10)
    add_header(slide10, "9. Conclusion & Impact", "Competitive Advantages & Deployment Value")

    # Left Card
    add_card(slide10, 0.8, 1.6, 5.6, 5.2)
    tb_adv = slide10.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.2), Inches(4.8))
    tf_adv = tb_adv.text_frame
    tf_adv.word_wrap = True

    p = tf_adv.paragraphs[0]
    p.text = "Key Innovations & Value Proposition"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_GREEN; p.space_after = Pt(12)

    adv_pts = [
        "Instant Screening (<60s): Replaces 48-hour laboratory backlogs with real-time roadside results.",
        "100% Non-Invasive: Eliminates invasive blood draws, privacy concerns of urine tests, and oral swab contamination.",
        "Simultaneous 8-Drug Detection: Comprehensive multi-narcotics profiling in a single breath cycle.",
        "Anti-Cheat Validation: Dual CO2 and O2 physiological monitoring ensures deep alveolar lung air integrity.",
        "Zero Sensor Fouling: In-flight aerodynamic Stokes saliva separation protects microfluidics."
    ]
    for pt in adv_pts:
        ppt = tf_adv.add_paragraph()
        ppt.text = "✔ " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(10)

    # Right Card: Target Applications
    add_card(slide10, 6.8, 1.6, 5.733, 5.2)
    tb_app = slide10.shapes.add_textbox(Inches(7.0), Inches(1.8), Inches(5.333), Inches(4.8))
    tf_app = tb_app.text_frame
    tf_app.word_wrap = True

    p = tf_app.paragraphs[0]
    p.text = "Deployment Domains & Future Scope"
    p.font.size = Pt(18); p.font.bold = True; p.font.color.rgb = ACCENT_CYAN; p.space_after = Pt(12)

    app_pts = [
        "Highway & Traffic Law Enforcement: Immediate roadside driver screening for DUI narcotics.",
        "Workplace & Heavy Machinery Safety: Pre-shift screening for mining, aviation, transit, and manufacturing.",
        "Emergency Room Clinical Triage: Instant identification of unknown overdose substances in unconscious patients.",
        "Secure Cloud Connectivity: Encrypted test results synced with GPS timestamp for evidentiary integrity."
    ]
    for pt in app_pts:
        ppt = tf_app.add_paragraph()
        ppt.text = "• " + pt
        ppt.font.size = Pt(13); ppt.font.color.rgb = TEXT_WHITE; ppt.space_after = Pt(10)

    # Save presentation
    output_path = r"c:\Users\M U\OneDrive\Desktop\SIH_Hardware\NARCOBREATHE-X1\NARCOBREATHE_X1_Presentation.pptx"
    prs.save(output_path)
    print(f"Presentation saved successfully to: {output_path}")

if __name__ == "__main__":
    create_deck()
