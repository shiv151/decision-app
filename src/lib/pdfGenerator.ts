import jsPDF from 'jspdf';
import { BankConfiguration } from '@/hooks/useBankConfiguration';

interface CaseData {
  caseId: string;
  referenceName: string | null;
  referenceIds: Array<{ id: string; value: string }>;
  decisionAppName: string;
  status: string;
  stakeholders: Array<{
    id: string;
    referenceName: string;
    role: string;
    referenceId: string | null;
  }>;
  collaterals: Array<{
    id: string;
    referenceName: string;
    collateralType: string;
    referenceId: string | null;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

interface PDFColors {
  primary: { r: number; g: number; b: number };
  secondary: { r: number; g: number; b: number };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : { r: 30, g: 64, b: 175 }; // Default blue
}

async function addHeader(
  doc: jsPDF,
  bankConfig: BankConfiguration | null,
  colors: PDFColors,
  title: string
): Promise<number> {
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 10;

  // Header background
  doc.setFillColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.rect(0, 0, pageWidth, 35, 'F');

  // Try to add logo if available
  if (bankConfig?.logo_url) {
    try {
      // For simplicity, we'll skip actual image loading and show text
      // In production, you'd use img.onload with canvas to convert to base64
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(bankConfig.bank_name || 'Bank', 15, 18);
    } catch (error) {
      console.warn('Failed to load logo:', error);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(bankConfig?.bank_name || 'Bank', 15, 18);
    }
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(bankConfig?.bank_name || 'Bank', 15, 18);
  }

  // Document title on the right
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(title, pageWidth - 15, 18, { align: 'right' });

  // Date
  doc.setFontSize(8);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 15, 28, { align: 'right' });

  yPos = 45;
  return yPos;
}

function addFooter(doc: jsPDF, bankConfig: BankConfiguration | null, pageNumber: number) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Footer line
  doc.setDrawColor(200, 200, 200);
  doc.line(15, pageHeight - 20, pageWidth - 15, pageHeight - 20);

  // Bank name and address
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(bankConfig?.bank_name || '', 15, pageHeight - 12);
  if (bankConfig?.bank_address) {
    doc.text(bankConfig.bank_address.replace(/\n/g, ' | '), 15, pageHeight - 7);
  }

  // Page number
  doc.text(`Page ${pageNumber}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
}

function addSection(
  doc: jsPDF,
  title: string,
  yPos: number,
  colors: PDFColors
): number {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Section header with secondary color
  doc.setFillColor(colors.secondary.r, colors.secondary.g, colors.secondary.b);
  doc.rect(15, yPos, pageWidth - 30, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 18, yPos + 5.5);

  return yPos + 12;
}

function addField(
  doc: jsPDF,
  label: string,
  value: string,
  xPos: number,
  yPos: number,
  labelWidth: number = 50
): number {
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(label + ':', xPos, yPos);

  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.text(value || 'N/A', xPos + labelWidth, yPos);

  return yPos + 6;
}

export async function generateCAMPdf(
  caseData: CaseData,
  bankConfig: BankConfiguration | null,
  indicatorData?: Record<string, Record<string, string>>
): Promise<void> {
  const doc = new jsPDF();
  const colors: PDFColors = {
    primary: hexToRgb(bankConfig?.primary_color || '#1e40af'),
    secondary: hexToRgb(bankConfig?.secondary_color || '#3b82f6'),
  };

  let yPos = await addHeader(doc, bankConfig, colors, 'Credit Appraisal Memorandum');

  // Case Information Section
  yPos = addSection(doc, 'CASE INFORMATION', yPos, colors);
  yPos = addField(doc, 'Case ID', caseData.caseId, 18, yPos);
  yPos = addField(doc, 'Reference Name', caseData.referenceName || 'N/A', 18, yPos);
  yPos = addField(doc, 'Decision App', caseData.decisionAppName, 18, yPos);
  yPos = addField(doc, 'Status', caseData.status.toUpperCase(), 18, yPos);
  yPos = addField(doc, 'Created', caseData.createdAt.toLocaleDateString(), 18, yPos);
  yPos += 5;

  // Reference IDs
  if (caseData.referenceIds.length > 0) {
    yPos = addSection(doc, 'REFERENCE IDS', yPos, colors);
    caseData.referenceIds.forEach((ref, index) => {
      yPos = addField(doc, `Reference ${index + 1}`, ref.value, 18, yPos);
    });
    yPos += 5;
  }

  // Stakeholders Section
  if (caseData.stakeholders.length > 0) {
    yPos = addSection(doc, 'STAKEHOLDERS', yPos, colors);
    caseData.stakeholders.forEach((stakeholder) => {
      const roleLabel = stakeholder.role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      yPos = addField(doc, roleLabel, stakeholder.referenceName, 18, yPos);
      if (stakeholder.referenceId) {
        yPos = addField(doc, '  ID', stakeholder.referenceId, 18, yPos);
      }
    });
    yPos += 5;
  }

  // Collaterals Section
  if (caseData.collaterals.length > 0) {
    yPos = addSection(doc, 'COLLATERALS', yPos, colors);
    caseData.collaterals.forEach((collateral) => {
      const typeLabel = collateral.collateralType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      yPos = addField(doc, typeLabel, collateral.referenceName, 18, yPos);
      if (collateral.referenceId) {
        yPos = addField(doc, '  ID', collateral.referenceId, 18, yPos);
      }
    });
    yPos += 5;
  }

  // Add disclaimer
  yPos += 10;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'italic');
  const disclaimer = 'This is a system-generated document. The information contained herein is subject to verification.';
  doc.text(disclaimer, 15, yPos);

  addFooter(doc, bankConfig, 1);

  // Save the PDF
  doc.save(`CAM_${caseData.caseId}_${new Date().toISOString().split('T')[0]}.pdf`);
}

export async function generateAppraisalNotePdf(
  caseData: CaseData,
  bankConfig: BankConfiguration | null,
  noteContent?: string
): Promise<void> {
  const doc = new jsPDF();
  const colors: PDFColors = {
    primary: hexToRgb(bankConfig?.primary_color || '#1e40af'),
    secondary: hexToRgb(bankConfig?.secondary_color || '#3b82f6'),
  };

  let yPos = await addHeader(doc, bankConfig, colors, 'Credit Appraisal Note');

  // Case Summary Section
  yPos = addSection(doc, 'CASE SUMMARY', yPos, colors);
  yPos = addField(doc, 'Case ID', caseData.caseId, 18, yPos);
  yPos = addField(doc, 'Reference Name', caseData.referenceName || 'N/A', 18, yPos);
  yPos = addField(doc, 'Decision App', caseData.decisionAppName, 18, yPos);
  yPos = addField(doc, 'Status', caseData.status.toUpperCase(), 18, yPos);
  yPos += 10;

  // Appraisal Note Content
  yPos = addSection(doc, 'APPRAISAL NOTES', yPos, colors);
  
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'normal');

  if (noteContent) {
    const pageWidth = doc.internal.pageSize.getWidth();
    const lines = doc.splitTextToSize(noteContent, pageWidth - 36);
    doc.text(lines, 18, yPos + 2);
    yPos += lines.length * 5;
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text('No appraisal notes have been added for this case.', 18, yPos + 2);
    yPos += 10;
  }

  addFooter(doc, bankConfig, 1);

  doc.save(`AppraisalNote_${caseData.caseId}_${new Date().toISOString().split('T')[0]}.pdf`);
}

export async function generateApplicationFormPdf(
  caseData: CaseData,
  bankConfig: BankConfiguration | null
): Promise<void> {
  const doc = new jsPDF();
  const colors: PDFColors = {
    primary: hexToRgb(bankConfig?.primary_color || '#1e40af'),
    secondary: hexToRgb(bankConfig?.secondary_color || '#3b82f6'),
  };

  let yPos = await addHeader(doc, bankConfig, colors, 'Application Form');

  // Application Details
  yPos = addSection(doc, 'APPLICATION DETAILS', yPos, colors);
  yPos = addField(doc, 'Application ID', caseData.caseId, 18, yPos);
  yPos = addField(doc, 'Reference Name', caseData.referenceName || 'N/A', 18, yPos);
  yPos = addField(doc, 'Product/Program', caseData.decisionAppName, 18, yPos);
  yPos = addField(doc, 'Application Date', caseData.createdAt.toLocaleDateString(), 18, yPos);
  yPos = addField(doc, 'Last Updated', caseData.updatedAt.toLocaleDateString(), 18, yPos);
  yPos = addField(doc, 'Current Status', caseData.status.toUpperCase(), 18, yPos);
  yPos += 10;

  // Applicant Information
  yPos = addSection(doc, 'APPLICANT INFORMATION', yPos, colors);
  const applicant = caseData.stakeholders.find(s => s.role === 'applicant');
  if (applicant) {
    yPos = addField(doc, 'Name', applicant.referenceName, 18, yPos);
    yPos = addField(doc, 'Reference ID', applicant.referenceId || 'N/A', 18, yPos);
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text('No applicant information available.', 18, yPos);
    yPos += 6;
  }
  yPos += 5;

  // Co-Applicants
  const coApplicants = caseData.stakeholders.filter(s => s.role === 'co_applicant');
  if (coApplicants.length > 0) {
    yPos = addSection(doc, 'CO-APPLICANTS', yPos, colors);
    coApplicants.forEach((ca, index) => {
      yPos = addField(doc, `Co-Applicant ${index + 1}`, ca.referenceName, 18, yPos);
      if (ca.referenceId) {
        yPos = addField(doc, '  Reference ID', ca.referenceId, 18, yPos);
      }
    });
    yPos += 5;
  }

  // Collateral Details
  if (caseData.collaterals.length > 0) {
    yPos = addSection(doc, 'COLLATERAL DETAILS', yPos, colors);
    caseData.collaterals.forEach((collateral, index) => {
      const typeLabel = collateral.collateralType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      yPos = addField(doc, `Collateral ${index + 1}`, collateral.referenceName, 18, yPos);
      yPos = addField(doc, '  Type', typeLabel, 18, yPos);
      if (collateral.referenceId) {
        yPos = addField(doc, '  Reference ID', collateral.referenceId, 18, yPos);
      }
    });
  }

  addFooter(doc, bankConfig, 1);

  doc.save(`ApplicationForm_${caseData.caseId}_${new Date().toISOString().split('T')[0]}.pdf`);
}
