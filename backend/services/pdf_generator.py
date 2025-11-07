# ═══════════════════════════════════════════════════════════
# PDF GENERATOR
# Creates professional medical reports in PDF format
# ═══════════════════════════════════════════════════════════

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime
import os

try:
    from config import PDF_FOLDER
except:
    PDF_FOLDER = 'pdfs'
    os.makedirs(PDF_FOLDER, exist_ok=True)

def generate_pdf(report_data, patient_info):
    """
    Generate professional PDF medical report
    
    Args:
        report_data (dict): Complete report data
        patient_info (dict): Patient information
    
    Returns:
        str: Path to generated PDF file
    """
    
    print("📄 Generating PDF report...")
    
    # Generate filename
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    patient_name = patient_info.get('name', 'patient').replace(' ', '_')
    filename = f"medical_report_{patient_name}_{timestamp}.pdf"
    filepath = os.path.join(PDF_FOLDER, filename)
    
    # Create PDF
    doc = SimpleDocTemplate(
        filepath,
        pagesize=A4,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=18
    )
    
    elements = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#4F46E5'),
        spaceAfter=30,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#4F46E5'),
        spaceAfter=12,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )
    
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=6,
        alignment=TA_LEFT
    )
    
    # Header
    elements.append(Paragraph("MediVoice AI", title_style))
    elements.append(Paragraph("Medical Consultation Report", styles['Heading3']))
    elements.append(Spacer(1, 0.3*inch))
    
    # Report Info
    report_info = [
        ['Report ID:', report_data.get('report_id', 'N/A')],
        ['Date:', datetime.now().strftime('%B %d, %Y')],
        ['Time:', datetime.now().strftime('%I:%M %p')],
    ]
    
    report_table = Table(report_info, colWidths=[1.5*inch, 4*inch])
    report_table.setStyle(TableStyle([
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#4F46E5')),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(report_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # Patient Info
    elements.append(Paragraph("Patient Information", heading_style))
    
    patient_data = [
        ['Name:', patient_info.get('name', 'N/A')],
        ['Age:', f"{patient_info.get('age', 'N/A')} years"],
        ['Phone:', patient_info.get('phone', 'N/A')],
        ['Email:', patient_info.get('email', 'Not provided')],
    ]
    
    patient_table = Table(patient_data, colWidths=[1.5*inch, 4*inch])
    patient_table.setStyle(TableStyle([
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#1F2937')),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F3F4F6')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
    ]))
    elements.append(patient_table)
    elements.append(Spacer(1, 0.3*inch))
    
    # Medical Information
    medical_info = report_data.get('medical_information', {})
    
    # Diagnoses
    diagnoses = medical_info.get('diagnoses', [])
    if diagnoses:
        elements.append(Paragraph("Diagnoses", heading_style))
        for diagnosis in diagnoses:
            elements.append(Paragraph(f"• {diagnosis}", normal_style))
        elements.append(Spacer(1, 0.2*inch))
    
    # Symptoms
    symptoms = medical_info.get('symptoms', [])
    if symptoms:
        elements.append(Paragraph("Symptoms", heading_style))
        for symptom in symptoms:
            elements.append(Paragraph(f"• {symptom}", normal_style))
        elements.append(Spacer(1, 0.2*inch))
    
    # Medications
    medications = medical_info.get('medications', [])
    if medications:
        elements.append(Paragraph("Medications Prescribed", heading_style))
        
        for i, med in enumerate(medications, 1):
            med_text = f"<b>{i}. {med.get('name', 'N/A')}</b><br/>"
            med_text += f"   Dosage: {med.get('dosage', 'N/A')}<br/>"
            med_text += f"   Frequency: {med.get('frequency', 'N/A')}<br/>"
            med_text += f"   Duration: {med.get('duration', 'N/A')}<br/>"
            if med.get('instructions'):
                med_text += f"   Instructions: {med.get('instructions')}<br/>"
            
            elements.append(Paragraph(med_text, normal_style))
            elements.append(Spacer(1, 0.1*inch))
    
    # Prohibitions
    prohibitions = medical_info.get('prohibitions', [])
    if prohibitions:
        elements.append(Paragraph("Prohibitions / Things to Avoid", heading_style))
        for prohibition in prohibitions:
            elements.append(Paragraph(f"• {prohibition}", normal_style))
        elements.append(Spacer(1, 0.2*inch))
    
    # Recommendations
    recommendations = medical_info.get('recommendations', [])
    if recommendations:
        elements.append(Paragraph("Recommendations", heading_style))
        for recommendation in recommendations:
            elements.append(Paragraph(f"• {recommendation}", normal_style))
        elements.append(Spacer(1, 0.2*inch))
    
    # Follow-up
    follow_up = medical_info.get('follow_up', '')
    if follow_up:
        elements.append(Paragraph("Follow-up", heading_style))
        elements.append(Paragraph(follow_up, normal_style))
        elements.append(Spacer(1, 0.2*inch))
    
    # Transcription
    transcription = report_data.get('transcription', {}).get('full_text', '')
    if transcription:
        elements.append(Paragraph("Full Consultation Transcription", heading_style))
        elements.append(Paragraph(transcription, normal_style))
        elements.append(Spacer(1, 0.3*inch))
    
    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.grey,
        alignment=TA_CENTER
    )
    
    elements.append(Spacer(1, 0.3*inch))
    elements.append(Paragraph(
        "This report was generated by MediVoice AI - Where Conversations Become Care",
        footer_style
    ))
    elements.append(Paragraph(
        f"Generated on: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}",
        footer_style
    ))
    
    # Build PDF
    doc.build(elements)
    
    print(f"✅ PDF generated: {filename}")
    print(f"📁 Location: {filepath}")
    
    return filepath

print("✅ PDF generator module loaded!")