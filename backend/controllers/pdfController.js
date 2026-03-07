
import Visitor from "../models/Visitor.js";
import { generateVisitorsPDF, generateSingleVisitorPDF } from "../utils/pdfGenerator.js";
export async function visitorsPdf(req, res) {
  try {
    // Set headers for binary PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=visitors.pdf');
    
    // Query setup
    const { from, to } = req.body || {};
    const q = {};
    if(from || to) {
      q.timeIn = {};
      if(from) q.timeIn.$gte = new Date(from);
      if(to) q.timeIn.$lte = new Date(to + "T23:59:59");
    }

    // Get visitors
    const visitors = await Visitor.find(q).sort({ timeIn: -1 });
    
    // Generate PDF
    generateVisitorsPDF(res, visitors, { from, to });
  } catch(err) {
    console.error('PDF Generation Error:', err);
    // Only send error if headers haven't been sent
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Failed to generate PDF',
        details: err.message 
      });
    }
  }
}

/**
 * Generate PDF for a single visitor.
 */
export async function singleVisitorPdf(req, res) {
  try {
    const visitorId = req.params.id;
    const visitor = await Visitor.findById(visitorId);
    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=visitor_${visitor.name}.pdf`);

    generateSingleVisitorPDF(res, visitor);
  } catch(err) {
    console.error('Single PDF Generation Error:', err);
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'Failed to generate PDF',
        details: err.message 
      });
    }
  }
}
