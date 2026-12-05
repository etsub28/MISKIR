import { jsPDF } from 'jspdf';
import { formatBytes, sha256Hex } from './hash.js';

export async function generateReportPdf({
  reportTitle,
  incident,
  selectedFields,
  selectedEvidence,
  summary,
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  function ensureSpace(needed = 24) {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  }

  function addHeading(text, size = 14) {
    ensureSpace(size + 14);
    doc.setFont('times', 'bold');
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * (size + 4) + 6;
  }

  function addParagraph(text, size = 10, style = 'normal') {
    if (!text) return;
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(String(text), maxWidth);
    for (const line of lines) {
      ensureSpace(size + 6);
      doc.text(line, margin, y);
      y += size + 4;
    }
    y += 4;
  }

  addHeading('Miskir — Personal Incident Documentation Summary', 16);
  addParagraph(`Report Title: ${reportTitle || 'Untitled Report'}`, 10, 'bold');
  addParagraph(`Generated: ${new Date().toISOString()}`, 9);

  addHeading('Limitations Note', 12);
  addParagraph(
    'This document is a survivor-compiled summary for personal records or voluntary sharing. SHA-256 values listed below are file integrity fingerprints that detect byte changes only; they do not verify authorship, when an event occurred, or whether content is authentic.',
    9
  );

  addHeading('Selected Incident Details', 12);
  if (selectedFields.title && incident?.title) {
    addParagraph(`Label: ${incident.title}`);
  }
  if (selectedFields.incident_type && incident?.incident_type) {
    addParagraph(`Category: ${incident.incident_type}`);
  }
  if (selectedFields.occurred_at && incident?.occurred_at) {
    addParagraph(`Date & Time: ${new Date(incident.occurred_at).toLocaleString()}`);
  }
  if (selectedFields.platform && incident?.platform) {
    addParagraph(`Platform: ${incident.platform}`);
  }
  if (selectedFields.perpetrator_handle && incident?.perpetrator_handle) {
    addParagraph(`Account / Links: ${incident.perpetrator_handle}`);
  }
  if (selectedFields.description && incident?.description) {
    addParagraph(`Narrative: ${incident.description}`);
  }
  if (selectedFields.impact_notes && incident?.impact_notes) {
    addParagraph(`Impact Notes: ${incident.impact_notes}`);
  }
  if (summary) {
    addParagraph(`Additional Summary: ${summary}`);
  }

  addHeading(`Selected Evidence Metadata (${selectedEvidence.length})`, 12);
  if (selectedEvidence.length === 0) {
    addParagraph('No evidence items selected.');
  } else {
    selectedEvidence.forEach((ev, idx) => {
      addParagraph(
        `${idx + 1}. ${ev.file_name} (${formatBytes(Number(ev.byte_size))}, ${ev.mime_type})`,
        10,
        'bold'
      );
      addParagraph(`File integrity fingerprint (original): ${ev.sha256_original}`, 8);
      if (ev.sha256_redacted) {
        addParagraph(`File integrity fingerprint (redacted copy): ${ev.sha256_redacted}`, 8);
      }
      addParagraph(
        `Redaction boxes applied: ${ev.redaction_count ?? 0} | Redacted copy recorded: ${
          ev.has_redacted_copy ? 'Yes' : 'No'
        }`,
        9
      );
      if (ev.notes) {
        addParagraph(`Notes: ${ev.notes}`, 9);
      }
    });
  }

  const safeSlug = (reportTitle || 'miskir-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const filename = `${safeSlug || 'miskir-report'}.pdf`;

  const arrayBuffer = doc.output('arraybuffer');
  const reportHash = await sha256Hex(arrayBuffer);
  doc.save(filename);

  return { filename, reportHash };
}
