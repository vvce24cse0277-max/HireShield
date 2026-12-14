const PDFDocument = require('pdfkit');

/**
 * Generate a formatted HireShield PDF analysis report and pipe it to an Express response stream.
 */
const streamAnalysisPdf = (analysis, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  const safeTitle = (analysis.snapshot?.title || 'Opportunity').replace(/[^a-z0-9]+/gi, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="HireShield_Analysis_${safeTitle}_${analysis._id}.pdf"`
  );

  doc.pipe(res);

  const riskColor =
    analysis.riskLevel === 'High Risk'
      ? '#dc2626'
      : analysis.riskLevel === 'Medium Risk'
      ? '#d97706'
      : '#059669';

  // Header Banner
  doc.rect(0, 0, doc.page.width, 92).fill('#0b152c');
  doc
    .fillColor('#2dd4bf')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('HIRESHIELD', 50, 26);
  doc
    .fillColor('#cbd5e1')
    .fontSize(10)
    .font('Helvetica')
    .text('Smart Job & Internship Fraud Detection Platform  |  Risk Assessment Report', 50, 54);

  doc.moveDown(3);
  doc.fillColor('#0f172a');

  // Opportunity Summary Box
  const startY = 112;
  doc
    .roundedRect(50, startY, 495, 92, 6)
    .fillAndStroke('#f8fafc', '#cbd5e1');

  doc
    .fillColor('#0f172a')
    .fontSize(14)
    .font('Helvetica-Bold')
    .text(analysis.snapshot?.title || 'Untitled Opportunity', 66, startY + 14, { width: 320 });

  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor('#334155')
    .text(`Company: ${analysis.snapshot?.companyName || 'Not specified'}`, 66, startY + 36)
    .text(
      `Type: ${analysis.snapshot?.jobType || 'N/A'}  |  Location: ${
        analysis.snapshot?.location || 'N/A'
      }`,
      66,
      startY + 52
    )
    .text(
      `Analysis Date: ${new Date(analysis.createdAt).toLocaleString()}`,
      66,
      startY + 68
    );

  // Score Badge on right side of summary box
  doc.roundedRect(405, startY + 14, 125, 64, 6).fill(riskColor);
  doc
    .fillColor('#ffffff')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text(`${analysis.riskScore}/100`, 405, startY + 24, { width: 125, align: 'center' });
  doc
    .fontSize(10)
    .font('Helvetica-Bold')
    .text(analysis.riskLevel.toUpperCase(), 405, startY + 52, { width: 125, align: 'center' });

  doc.y = startY + 112;

  // Company & Technical Checks Summary
  doc
    .fillColor('#0b152c')
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('Verification & Technical Context');
  doc.moveDown(0.3);
  doc
    .fontSize(9.5)
    .font('Helvetica')
    .fillColor('#334155')
    .text(
      `Company Registry Status: ${analysis.companyVerification?.status || 'Unverified'} — ${
        analysis.companyVerification?.note || ''
      }`
    );
  doc.moveDown(0.2);
  doc.text(
    `Recruiter Email: ${analysis.snapshot?.recruiterEmail || 'Not provided'} (${
      analysis.emailAnalysis?.flags?.join('; ') || 'No flags'
    })`
  );
  doc.moveDown(0.2);
  doc.text(
    `Application URL: ${analysis.snapshot?.applicationUrl || 'Not provided'} (${
      analysis.urlAnalysis?.flags?.join('; ') || 'No flags'
    })`
  );
  if (analysis.duplicateMatch?.isDuplicate) {
    doc.moveDown(0.2);
    doc
      .fillColor('#b45309')
      .text(
        `Duplicate Check: ${analysis.duplicateMatch.note} (Matched: ${analysis.duplicateMatch.matchedTitle} at ${analysis.duplicateMatch.matchedCompany})`
      );
  }

  doc.moveDown(1);

  // Detected Warning Indicators
  doc
    .fillColor('#0b152c')
    .fontSize(12)
    .font('Helvetica-Bold')
    .text(`Detected Warning Indicators (${analysis.indicators?.length || 0})`);
  doc.moveDown(0.4);

  if (!analysis.indicators || analysis.indicators.length === 0) {
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#475569')
      .text('No automated warning indicators were triggered for this submission.');
  } else {
    analysis.indicators.forEach((ind, idx) => {
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#991b1b')
        .text(`${idx + 1}. ${ind.title} (+${ind.weightApplied} pts) [${ind.category}]`);
      doc
        .fontSize(9.5)
        .font('Helvetica')
        .fillColor('#334155')
        .text(ind.explanation, { indent: 14 });
      doc.moveDown(0.4);
    });
  }

  doc.moveDown(0.6);

  // Positive Trust Indicators
  doc
    .fillColor('#0b152c')
    .fontSize(12)
    .font('Helvetica-Bold')
    .text(`Positive Trust Indicators (${analysis.positiveIndicators?.length || 0})`);
  doc.moveDown(0.4);

  if (!analysis.positiveIndicators || analysis.positiveIndicators.length === 0) {
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#475569')
      .text('No verified positive trust indicators were matched.');
  } else {
    analysis.positiveIndicators.forEach((pos, idx) => {
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#065f46')
        .text(`${idx + 1}. ${pos.title} (${pos.weightApplied} pts)`);
      doc
        .fontSize(9.5)
        .font('Helvetica')
        .fillColor('#334155')
        .text(pos.explanation, { indent: 14 });
      doc.moveDown(0.4);
    });
  }

  doc.moveDown(0.6);

  // Recommended Precautions
  doc
    .fillColor('#0b152c')
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('Recommended Precautions');
  doc.moveDown(0.4);

  (analysis.recommendations || []).forEach((rec) => {
    doc
      .fontSize(9.5)
      .font('Helvetica')
      .fillColor('#1e293b')
      .text(`• ${rec}`, { indent: 8 });
    doc.moveDown(0.25);
  });

  doc.moveDown(1);

  // Disclaimer Box
  const discY = doc.y;
  doc
    .roundedRect(50, discY, 495, 68, 5)
    .fillAndStroke('#fffbeb', '#fcd34d');
  doc
    .fillColor('#92400e')
    .fontSize(9)
    .font('Helvetica-Bold')
    .text('IMPORTANT DISCLAIMER', 62, discY + 10);
  doc
    .font('Helvetica')
    .fillColor('#78350f')
    .text(
      analysis.disclaimer ||
        'This report is generated by an automated rule-based risk assessment engine and local verification records. A high risk score indicates suspicious signals requiring caution and does not constitute conclusive proof of fraud.',
      62,
      discY + 24,
      { width: 470 }
    );

  doc.end();
};

module.exports = { streamAnalysisPdf };
