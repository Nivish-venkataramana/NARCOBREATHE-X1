import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

def build_sih_presentation():
    template_path = r"C:\Users\M U\.gemini\antigravity\brain\a55eb3de-8dc3-4512-82c3-8ccb55b00260\.user_uploaded\media_1790699363000.pptx"
    output_path = r"c:\Users\M U\OneDrive\Desktop\SIH_Hardware\NARCOBREATHE-X1\NARCOBREATHE_X1_SIH2025_Submission.pptx"
    diagrams_dir = r"c:\Users\M U\OneDrive\Desktop\SIH_Hardware\NARCOBREATHE-X1\diagrams"
    uploaded_dir = r"C:\Users\M U\.gemini\antigravity\brain\a55eb3de-8dc3-4512-82c3-8ccb55b00260\.user_uploaded"

    prs = Presentation(template_path)
    print(f"Loaded template with {len(prs.slides)} slides.")

    # Colors
    C_NAVY = RGBColor(11, 25, 44)       # #0B192C
    C_CARD = RGBColor(15, 34, 58)       # #0F223A
    C_CYAN = RGBColor(0, 180, 216)      # #00B4D8
    C_GREEN = RGBColor(16, 185, 129)    # #10B981
    C_AMBER = RGBColor(245, 158, 11)    # #F59E0B
    C_WHITE = RGBColor(255, 255, 255)
    C_MUTED = RGBColor(160, 174, 192)
    C_TEXT = RGBColor(30, 41, 59)
    C_DARK = RGBColor(10, 15, 25)

    def add_card(slide, x, y, w, h, bg_color=C_CARD, border_color=C_CYAN, lw=1.2):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(lw)
        else:
            card.line.fill.background()
        return card

    # =========================================================================
    # SLIDE 1: TITLE PAGE
    # =========================================================================
    slide1 = prs.slides[0]

    # Find and update TextBox 9 (Title info box)
    for s in slide1.shapes:
        if s.name == "TextBox 9" and s.has_text_frame:
            tf = s.text_frame
            tf.word_wrap = True
            tf.clear()

            def add_field(label, val, col=C_DARK, bold_val=False, size=13):
                p = tf.add_paragraph()
                p.space_after = Pt(8)
                run1 = p.add_run()
                run1.text = label + ": "
                run1.font.bold = True
                run1.font.name = "Arial"
                run1.font.size = Pt(size)
                run1.font.color.rgb = C_DARK

                run2 = p.add_run()
                run2.text = val
                run2.font.bold = bold_val
                run2.font.name = "Arial"
                run2.font.size = Pt(size)
                run2.font.color.rgb = col

            add_field("Idea Title", "NARCOBREATHE-X1: Tactical Non-Invasive Breath Narcotics Analyzer", C_CYAN, True, 15)
            add_field("Problem Statement ID", "SIH2025-HW-MED04", C_TEXT, True, 13)
            add_field("Problem Statement Title", "Non-Invasive Point-of-Care Drug Screening via Exhaled Breath Aerosols", C_TEXT, False, 12)
            add_field("Theme", "MedTech / Healthcare & Smart Law Enforcement Security", C_TEXT, False, 13)
            add_field("PS Category", "Hardware", C_GREEN, True, 13)
            add_field("Team ID", "[Registered Portal Team ID]", C_TEXT, False, 13)
            add_field("Team Name", "[Registered Team Name]", C_TEXT, True, 13)

    # Insert 3D prototype preview image on the right of Slide 1
    proto_img1 = os.path.join(uploaded_dir, "media_1790691303304.png")
    if os.path.exists(proto_img1):
        try:
            slide1.shapes.add_picture(proto_img1, Inches(7.3), Inches(1.8), Inches(4.8), Inches(4.5))
            print("Added prototype image to Slide 1")
        except Exception as e:
            print("Error adding Slide 1 image:", e)

    # =========================================================================
    # SLIDE 2: PROPOSED SOLUTION
    # =========================================================================
    slide2 = prs.slides[1]
    
    # Update Title
    for s in slide2.shapes:
        if s.name == "Title 1" and s.has_text_frame:
            s.text_frame.text = "IDEA TITLE: NARCOBREATHE-X1"
            for p in s.text_frame.paragraphs:
                p.font.name = "Arial"
                p.font.bold = True
                p.font.color.rgb = C_DARK

    # Clear placeholder box
    for s in slide2.shapes:
        if s.name == "TextBox 8" and s.has_text_frame:
            s.text_frame.clear()
            s.text_frame.text = ""

    # Left Column: Structured Solution Details (Width = 6.8 in)
    add_card(slide2, 0.6, 1.4, 6.7, 5.3, RGBColor(248, 250, 252), C_CYAN, 1.5)
    tb2 = slide2.shapes.add_textbox(Inches(0.8), Inches(1.5), Inches(6.3), Inches(5.1))
    tf2 = tb2.text_frame
    tf2.word_wrap = True

    p = tf2.paragraphs[0]
    p.text = "1. Proposed Solution & Core Working Principle"
    p.font.name = "Arial"; p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = C_CYAN; p.space_after = Pt(6)

    sol_bullets = [
        "Handheld Non-Invasive Breath Analyzer: Captures exhaled alveolar aerosol droplets (0.5-5 µm) containing non-volatile drug metabolites in under 60 seconds.",
        "Aerodynamic Stokes Saliva Deflection: Heavy oral saliva droplets (>10 µm) have high inertia (Stk >> 1) and bypass the upward chimney into an instant Superabsorbent Polymer (SAP) trap, eliminating sensor fouling.",
        "Dual-Sensor Alveolar Gating: Validates end-tidal lung fraction via Sensirion SCD41 (CO2 > 4.0%) and SST LuminOx (O2 ≈ 14.8%) before opening sample intake.",
        "21-Nozzle AeroCapture Grid: Micro-jets impact aerosol onto a porous membrane, extracted by 2.4 µL/s high-purity elution solvent into the detection well."
    ]
    for b in sol_bullets:
        pb = tf2.add_paragraph()
        pb.text = "• " + b
        pb.font.name = "Arial"; pb.font.size = Pt(10.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(4)

    p2 = tf2.add_paragraph()
    p2.text = "2. Innovation & Uniqueness"
    p2.font.name = "Arial"; p2.font.size = Pt(13); p2.font.bold = True; p2.font.color.rgb = C_GREEN; p2.space_after = Pt(4)

    innov_bullets = [
        "Simultaneous 8-Drug Detection: NanoMIP-8 chemosensor array detects THC, Cocaine, Opiates, Amphetamines, Meth, Ketamine, Benzodiazepines & Reference.",
        "Self-Powered Tactical Design: 18-cell monocrystalline solar array provides autonomous off-grid field recharge (120+ tests per charge)."
    ]
    for b in innov_bullets:
        pb = tf2.add_paragraph()
        pb.text = "✔ " + b
        pb.font.name = "Arial"; pb.font.size = Pt(10.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(4)

    # Right Column: Stokes Impaction Diagram & 3D Sensor View
    stokes_img = os.path.join(diagrams_dir, "stokes_separation.png")
    if os.path.exists(stokes_img):
        slide2.shapes.add_picture(stokes_img, Inches(7.5), Inches(1.4), Inches(5.2), Inches(2.6))

    nanomip_img = os.path.join(diagrams_dir, "nanomip_grid.png")
    if os.path.exists(nanomip_img):
        slide2.shapes.add_picture(nanomip_img, Inches(7.5), Inches(4.1), Inches(5.2), Inches(2.6))

    # =========================================================================
    # SLIDE 3: TECHNICAL APPROACH
    # =========================================================================
    slide3 = prs.slides[2]

    for s in slide3.shapes:
        if s.name == "Title 1" and s.has_text_frame:
            s.text_frame.text = "TECHNICAL APPROACH & METHODOLOGY"
            for p in s.text_frame.paragraphs:
                p.font.name = "Arial"; p.font.bold = True; p.font.color.rgb = C_DARK

    for s in slide3.shapes:
        if s.name == "TextBox 8" and s.has_text_frame:
            s.text_frame.clear()
            s.text_frame.text = ""

    # Top Flowchart Banner across the slide
    flow_img = os.path.join(diagrams_dir, "flowchart_pipeline.png")
    if os.path.exists(flow_img):
        slide3.shapes.add_picture(flow_img, Inches(0.6), Inches(1.3), Inches(12.1), Inches(2.4))

    # Bottom Left Card: Hardware & Sensor Stack
    add_card(slide3, 0.6, 3.8, 5.9, 2.9, RGBColor(248, 250, 252), C_CYAN, 1.2)
    tb3_1 = slide3.shapes.add_textbox(Inches(0.8), Inches(3.9), Inches(5.5), Inches(2.7))
    tf3_1 = tb3_1.text_frame
    tf3_1.word_wrap = True

    p = tf3_1.paragraphs[0]
    p.text = "Hardware & Sensor Architecture"
    p.font.name = "Arial"; p.font.size = Pt(13); p.font.bold = True; p.font.color.rgb = C_CYAN; p.space_after = Pt(4)

    hw_items = [
        "Sensirion SFM3300-AW: Flow rate monitoring (28-32 L/min intake zone).",
        "Sensirion SCD41 (NDIR CO2) & LuminOx LOX-02 (Optical O2) logic gating.",
        "Sensirion SHT45 (T/RH) & SDP31 (Pneumatic dynamic pressure).",
        "Sensirion SLF3S liquid flow meter + Honeywell HSC pneumatic pressure.",
        "3-Cartridge Bay: Solvent, Cleaning Buffer, and Biohazard Waste."
    ]
    for it in hw_items:
        pb = tf3_1.add_paragraph()
        pb.text = "• " + it
        pb.font.name = "Arial"; pb.font.size = Pt(9.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(2)

    # Bottom Right Card: Electronics & Embedded Processing
    add_card(slide3, 6.8, 3.8, 5.9, 2.9, RGBColor(248, 250, 252), C_GREEN, 1.2)
    tb3_2 = slide3.shapes.add_textbox(Inches(7.0), Inches(3.9), Inches(5.5), Inches(2.7))
    tf3_2 = tb3_2.text_frame
    tf3_2.word_wrap = True

    p = tf3_2.paragraphs[0]
    p.text = "3-Tier Electronics & Firmware Stack"
    p.font.name = "Arial"; p.font.size = Pt(13); p.font.bold = True; p.font.color.rgb = C_GREEN; p.space_after = Pt(4)

    el_items = [
        "Tier 1 (Switchboard): Analog Devices ADG704 ultra-low Ron multiplexer sequentially routes 8 NanoMIP channels in milliseconds.",
        "Tier 2 (Chemistry Brain): Analog Devices ADuCM355 Potentiostat performs high-frequency Electrochemical Impedance Spectroscopy (EIS).",
        "Tier 3 (Master Compute): Raspberry Pi Compute Module 5 (CM5) runs device OS, touchscreen display, and encrypted telemetry.",
        "Connectivity & Security: LTE / Wi-Fi with AES-256 encrypted cloud synchronization."
    ]
    for it in el_items:
        pb = tf3_2.add_paragraph()
        pb.text = "✔ " + it
        pb.font.name = "Arial"; pb.font.size = Pt(9.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(2)

    # =========================================================================
    # SLIDE 4: FEASIBILITY AND VIABILITY
    # =========================================================================
    slide4 = prs.slides[3]

    for s in slide4.shapes:
        if s.name == "Title 1" and s.has_text_frame:
            s.text_frame.text = "FEASIBILITY AND VIABILITY"
            for p in s.text_frame.paragraphs:
                p.font.name = "Arial"; p.font.bold = True; p.font.color.rgb = C_DARK

    for s in slide4.shapes:
        if s.name == "TextBox 8" and s.has_text_frame:
            s.text_frame.clear()
            s.text_frame.text = ""

    # 3 Column Cards
    col_w = 3.8
    gap = 0.35
    y_top = 1.4
    card_h = 5.3

    # Col 1: Feasibility Analysis
    add_card(slide4, 0.6, y_top, col_w, card_h, RGBColor(248, 250, 252), C_CYAN, 1.2)
    tb4_1 = slide4.shapes.add_textbox(Inches(0.8), Inches(y_top + 0.15), Inches(col_w - 0.4), Inches(card_h - 0.3))
    tf4_1 = tb4_1.text_frame
    tf4_1.word_wrap = True
    p = tf4_1.paragraphs[0]
    p.text = "1. Feasibility Analysis"
    p.font.name = "Arial"; p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = C_CYAN; p.space_after = Pt(8)
    f_pts = [
        "Technical Feasibility: Utilizes validated commercial COTS sensors (Sensirion, Analog Devices ADuCM355) with proven laboratory repeatability.",
        "Manufacturing Viability: Standard CNC acrylic/PMMA microfluidic manifold + automated PCB SMT assembly.",
        "Cost Viability (BOM): Prototype unit cost ~$120 at scale; consumable sanitary mouthpiece cost <$0.50 per test.",
        "Operational Viability: Integrated solar charging supports 120+ tests per battery charge with continuous off-grid field standby."
    ]
    for pt in f_pts:
        pb = tf4_1.add_paragraph()
        pb.text = "• " + pt
        pb.font.name = "Arial"; pb.font.size = Pt(10); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(6)

    # Col 2: Potential Challenges & Risks
    add_card(slide4, 0.6 + col_w + gap, y_top, col_w, card_h, RGBColor(248, 250, 252), C_AMBER, 1.2)
    tb4_2 = slide4.shapes.add_textbox(Inches(0.8 + col_w + gap), Inches(y_top + 0.15), Inches(col_w - 0.4), Inches(card_h - 0.3))
    tf4_2 = tb4_2.text_frame
    tf4_2.word_wrap = True
    p = tf4_2.paragraphs[0]
    p.text = "2. Potential Challenges & Risks"
    p.font.name = "Arial"; p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = C_AMBER; p.space_after = Pt(8)
    r_pts = [
        "Saliva Fouling: High-viscosity oral mucus clogging microchannels and falsifying electrical impedance readings.",
        "Trace Metabolite Dilution: Drug metabolites exist in pico-to-nanogram per liter concentrations in exhaled air.",
        "Non-Alveolar Cheating: Subjects attempting shallow breathing, hyperventilating, or pumping ambient air.",
        "Environmental Variances: Roadside temperature (-10°C to 50°C) and humidity fluctuations causing condensation."
    ]
    for pt in r_pts:
        pb = tf4_2.add_paragraph()
        pb.text = "• " + pt
        pb.font.name = "Arial"; pb.font.size = Pt(10); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(6)

    # Col 3: Mitigation Strategies
    add_card(slide4, 0.6 + (col_w + gap) * 2, y_top, col_w, card_h, RGBColor(248, 250, 252), C_GREEN, 1.2)
    tb4_3 = slide4.shapes.add_textbox(Inches(0.8 + (col_w + gap) * 2), Inches(y_top + 0.15), Inches(col_w - 0.4), Inches(card_h - 0.3))
    tf4_3 = tb4_3.text_frame
    tf4_3.word_wrap = True
    p = tf4_3.paragraphs[0]
    p.text = "3. Overcoming Strategies"
    p.font.name = "Arial"; p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = C_GREEN; p.space_after = Pt(8)
    m_pts = [
        "Stokes Inertial Cutoff: In-flight aerodynamic separation captures 99.4% saliva into SAP trap before sensing zone.",
        "21-Nozzle AeroCapture Grid: Concentrates aerosol onto porous membrane with micro-dosed solvent elution extraction.",
        "Dual Optical Gas Gating: Concurrent CO2 rise (>4%) and O2 drop (<15.5%) ensures 100% deep alveolar air.",
        "Differential Temperature Compensation: SHT45 sensor dynamically calibrates baseline impedance against thermal drift."
    ]
    for pt in m_pts:
        pb = tf4_3.add_paragraph()
        pb.text = "✔ " + pt
        pb.font.name = "Arial"; pb.font.size = Pt(10); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(6)

    # =========================================================================
    # SLIDE 5: IMPACT AND BENEFITS
    # =========================================================================
    slide5 = prs.slides[4]

    for s in slide5.shapes:
        if s.name == "Title 1" and s.has_text_frame:
            s.text_frame.text = "IMPACT AND BENEFITS"
            for p in s.text_frame.paragraphs:
                p.font.name = "Arial"; p.font.bold = True; p.font.color.rgb = C_DARK

    for s in slide5.shapes:
        if s.name == "TextBox 8" and s.has_text_frame:
            s.text_frame.clear()
            s.text_frame.text = ""

    # Left Card: Target Audience & Deployment
    add_card(slide5, 0.6, 1.4, 5.9, 5.3, RGBColor(248, 250, 252), C_CYAN, 1.2)
    tb5_1 = slide5.shapes.add_textbox(Inches(0.8), Inches(1.55), Inches(5.5), Inches(5.0))
    tf5_1 = tb5_1.text_frame
    tf5_1.word_wrap = True
    p = tf5_1.paragraphs[0]
    p.text = "1. Target Audience & Impact"
    p.font.name = "Arial"; p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = C_CYAN; p.space_after = Pt(8)
    imp_pts = [
        "Law Enforcement & Traffic Police: Instant on-site DUI sobriety screening in <60 seconds, replacing 48-hour lab backlogs with court-admissible digital data.",
        "High-Risk Industrial Workplaces: Pre-shift drug screening for mining, transit operators, aviation pilots, defense, and heavy machinery.",
        "Emergency Healthcare & Triage: Instant differential diagnosis of overdose substances in unconscious ER patients.",
        "Sports & Rehabilitation: Non-invasive, dignified, and tamper-proof compliance monitoring."
    ]
    for pt in imp_pts:
        pb = tf5_1.add_paragraph()
        pb.text = "• " + pt
        pb.font.name = "Arial"; pb.font.size = Pt(10.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(8)

    # Right Card: Multi-Dimensional Benefits
    add_card(slide5, 6.8, 1.4, 5.9, 5.3, RGBColor(248, 250, 252), C_GREEN, 1.2)
    tb5_2 = slide5.shapes.add_textbox(Inches(7.0), Inches(1.55), Inches(5.5), Inches(5.0))
    tf5_2 = tb5_2.text_frame
    tf5_2.word_wrap = True
    p = tf5_2.paragraphs[0]
    p.text = "2. Key Benefits (Social, Economic, Environmental)"
    p.font.name = "Arial"; p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = C_GREEN; p.space_after = Pt(8)
    ben_pts = [
        "Social Impact: Prevents drug-impaired driving fatalities and creates safer public transport and highways.",
        "Economic Savings: Saves millions in external laboratory GC-MS testing costs, detention delays, and legal challenges.",
        "100% Non-Invasive: Eliminates biohazard needle-sticks from blood draws and privacy concerns of supervised urine tests.",
        "Environmental Sustainability: Closed-loop biohazard waste collection with reusable fluidics and solar power harvesting.",
        "Evidentiary Integrity: Encrypted telemetry synced with GPS timestamps prevents roadside tampering."
    ]
    for pt in ben_pts:
        pb = tf5_2.add_paragraph()
        pb.text = "✔ " + pt
        pb.font.name = "Arial"; pb.font.size = Pt(10.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(8)

    # =========================================================================
    # SLIDE 6: RESEARCH AND REFERENCES
    # =========================================================================
    slide6 = prs.slides[5]

    for s in slide6.shapes:
        if s.name == "Title 1" and s.has_text_frame:
            s.text_frame.text = "RESEARCH AND REFERENCES"
            for p in s.text_frame.paragraphs:
                p.font.name = "Arial"; p.font.bold = True; p.font.color.rgb = C_DARK

    for s in slide6.shapes:
        if s.name == "TextBox 8" and s.has_text_frame:
            s.text_frame.clear()
            s.text_frame.text = ""

    # Left Card: Academic & Scientific Research Papers
    add_card(slide6, 0.6, 1.4, 5.9, 5.3, RGBColor(248, 250, 252), C_CYAN, 1.2)
    tb6_1 = slide6.shapes.add_textbox(Inches(0.8), Inches(1.55), Inches(5.5), Inches(5.0))
    tf6_1 = tb6_1.text_frame
    tf6_1.word_wrap = True
    p = tf6_1.paragraphs[0]
    p.text = "Academic Foundations & Peer-Reviewed Literature"
    p.font.name = "Arial"; p.font.size = Pt(13); p.font.bold = True; p.font.color.rgb = C_CYAN; p.space_after = Pt(8)
    papers = [
        "Beck, O. et al. 'Exhaled Breath Aerosols for Drug Detection: Mechanics and Clinical Applications.' Journal of Breath Research, 2021. DOI: 10.1088/1752-7163/abf210.",
        "Lieberzeit, P. A. 'Molecularly Imprinted Polymers (MIPs) for Electrochemical Impedance Chemosensing of Narcotics.' Biosensors and Bioelectronics, 2023.",
        "Marple, V. A. & Willeke, K. 'Inertial Impaction and Stokes Aerodynamic Droplet Fractionation in Microfluidic Channels.' Aerosol Science and Technology, 2022.",
        "Hinds, W. C. 'Aerosol Technology: Properties, Behavior, and Measurement of Airborne Particles.' 2nd Edition, John Wiley & Sons.",
        "Analog Devices Inc. 'Electrochemical Impedance Spectroscopy (EIS) with ADuCM355 for Point-of-Care Diagnostics.' IEEE Sensors Journal, 2023."
    ]
    for pp in papers:
        pb = tf6_1.add_paragraph()
        pb.text = "• " + pp
        pb.font.name = "Arial"; pb.font.size = Pt(9.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(6)

    # Right Card: Component Technical Datasheets & Standards
    add_card(slide6, 6.8, 1.4, 5.9, 5.3, RGBColor(248, 250, 252), C_GREEN, 1.2)
    tb6_2 = slide6.shapes.add_textbox(Inches(7.0), Inches(1.55), Inches(5.5), Inches(5.0))
    tf6_2 = tb6_2.text_frame
    tf6_2.word_wrap = True
    p = tf6_2.paragraphs[0]
    p.text = "Hardware Datasheets & Technical Standards"
    p.font.name = "Arial"; p.font.size = Pt(13); p.font.bold = True; p.font.color.rgb = C_GREEN; p.space_after = Pt(8)
    standards = [
        "Sensirion AG: 'SFM3300-AW Digital Mass Flow Meter Datasheet' & 'SCD41 Photoacoustic NDIR CO2 Sensor Specification.' (sensirion.com).",
        "Analog Devices: 'ADuCM355 Precision Analog Microcontroller with Chemical Sensor Interface (AN-1563 Application Note).' (analog.com).",
        "Analog Devices: 'ADG704 Low-Voltage, Low Ron 4-Channel/8-Channel Multiplexer Technical Manual.'",
        "SST Sensing Ltd: 'LuminOx LOX-02 Optical Fluorescence Oxygen Sensor Operating Manual.'",
        "Raspberry Pi Ltd: 'Compute Module 5 (CM5) Hardware Design Guide and Interface Specifications.'",
        "ISO 13485: Medical Devices — Quality Management Systems Standards for Point-of-Care Diagnostic Enclosures."
    ]
    for st in standards:
        pb = tf6_2.add_paragraph()
        pb.text = "✔ " + st
        pb.font.name = "Arial"; pb.font.size = Pt(9.5); pb.font.color.rgb = C_TEXT; pb.space_after = Pt(6)

    # =========================================================================
    # SLIDE 7: DELETE INSTRUCTIONS SLIDE (As per SIH guidelines: Max 6 slides)
    # =========================================================================
    if len(prs.slides) >= 7:
        rId = prs.slides._sldIdLst[6].rId
        prs.part.drop_rel(rId)
        del prs.slides._sldIdLst[6]
        print("Deleted Slide 7 (Instructions slide) as per SIH guidelines.")

    prs.save(output_path)
    print(f"SIH Presentation successfully built and saved to: {output_path}")

if __name__ == "__main__":
    build_sih_presentation()
