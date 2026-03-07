import PDFDocument from "pdfkit";

/** Helper to draw base64 images safely */
function drawBase64Image(doc, dataUrl, x, y, options = {}) {
  try {
    if (!dataUrl) return;
    const parts = dataUrl.split(",");
    if (parts.length !== 2) return;
    const buf = Buffer.from(parts[1], "base64");
    doc.image(buf, x, y, options);
  } catch (e) {
    console.error("Image processing error:", e);
  }
}

/** Main PDF generation function */
export function generateVisitorsPDF(res, visitors = [], { from, to } = {}) {
  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 20 });
  let isFinished = false;
  let cleanup = null;

  // Handle errors
  doc.on("error", (err) => {
    console.error("PDF generation error:", err);
    if (!res.headersSent) res.status(500).json({ error: "PDF generation failed" });
    if (cleanup) cleanup();
  });

  // Response headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=visitors.pdf");

  // Stream the PDF
  const stream = doc.pipe(res);
  cleanup = () => {
    try {
      if (stream && !stream.closed) stream.end();
      if (!isFinished && !doc.closed) doc.end();
    } catch (e) {
      console.error("Cleanup error:", e);
    }
  };
  res.on("close", cleanup);
  res.on("error", cleanup);

  try {
    // Title
    doc.fontSize(18).text("Visitor Report", { align: "center" });
    doc.moveDown(0.5);

    // Date box
    const margin = doc.page.margins.left;
    const contentWidth = doc.page.width - margin * 2;
    const dateBoxY = doc.y;
    const dateBoxHeight = 60;
    doc.rect(margin, dateBoxY, contentWidth, dateBoxHeight).stroke();

    // Current date + range
    doc.fontSize(10).font("Helvetica-Bold")
      .text("Report Generated:", margin + 20, dateBoxY + 15)
      .font("Helvetica")
      .text(new Date().toLocaleString(), margin + 140, dateBoxY + 15);

    doc.font("Helvetica-Bold")
      .text("Date Range:", margin + 20, dateBoxY + 35)
      .font("Helvetica")
      .text(`From: ${from || "All"} To: ${to || "All"}`, margin + 140, dateBoxY + 35);

    doc.moveDown(3);

    /** --- Column setup --- */
    const colWidths = {
      image: 80,
      name: 100,
      idNumber: 70,
      personToVisit: 100,
      date: 80,
      timeIn: 60,
      timeOut: 60,
      phone: 80,
      car: 60,
      payment: 80,
    };
    const rowHeight = 75;
    let cursorY = doc.y;

    /** --- Table Header --- */
    function drawTableHeader() {
      doc.fontSize(9).font("Helvetica-Bold");
      let x = margin;
      const headers = [
        "Photo", "Name", "ID Number", "Person to Visit", "Date",
        "Time In", "Time Out", "Phone", "Car", "Payment"
      ];

      for (const key in colWidths) {
        const width = colWidths[key];
        doc.rect(x, cursorY, width, 25).stroke();
        doc.text(headers.shift(), x + 4, cursorY + 7, { width: width - 8, align: "left" });
        x += width;
      }
      cursorY += 25;
      doc.font("Helvetica");
    }

    drawTableHeader();

    /** --- Table Rows --- */
    visitors.forEach((v) => {
      if (cursorY + rowHeight > doc.page.height - margin) {
        doc.addPage({ layout: "landscape", margin: 20 });
        cursorY = margin;
        drawTableHeader();
      }

      let x = margin;
      doc.fontSize(8);

      // PHOTO
      doc.rect(x, cursorY, colWidths.image, rowHeight).stroke();
      if (v.image) {
        drawBase64Image(doc, v.image, x + 5, cursorY + 5, {
          width: colWidths.image - 10,
          height: rowHeight - 10,
        });
      }
      x += colWidths.image;

      // NAME
      doc.rect(x, cursorY, colWidths.name, rowHeight).stroke();
      doc.text(v.name || "-", x + 4, cursorY + 4, { width: colWidths.name - 8 });
      x += colWidths.name;

      // ID NUMBER
      doc.rect(x, cursorY, colWidths.idNumber, rowHeight).stroke();
      doc.text(v.idNumber || "-", x + 4, cursorY + 4, { width: colWidths.idNumber - 8 });
      x += colWidths.idNumber;

      // PERSON TO VISIT
      doc.rect(x, cursorY, colWidths.personToVisit, rowHeight).stroke();
      doc.text(v.personToVisit || "-", x + 4, cursorY + 4, { width: colWidths.personToVisit - 8 });
      x += colWidths.personToVisit;

      // DATE
      doc.rect(x, cursorY, colWidths.date, rowHeight).stroke();
      doc.text(v.timeIn ? new Date(v.timeIn).toLocaleDateString() : "-", x + 4, cursorY + 4, {
        width: colWidths.date - 8,
      });
      x += colWidths.date;

      // TIME IN
      doc.rect(x, cursorY, colWidths.timeIn, rowHeight).stroke();
      doc.text(v.timeIn ? new Date(v.timeIn).toLocaleTimeString() : "-", x + 4, cursorY + 4, {
        width: colWidths.timeIn - 8,
      });
      x += colWidths.timeIn;

      // TIME OUT
      doc.rect(x, cursorY, colWidths.timeOut, rowHeight).stroke();
      doc.text(v.timeOut ? new Date(v.timeOut).toLocaleTimeString() : "-", x + 4, cursorY + 4, {
        width: colWidths.timeOut - 8,
      });
      x += colWidths.timeOut;

      // PHONE
      doc.rect(x, cursorY, colWidths.phone, rowHeight).stroke();
      doc.text(v.phone || "-", x + 4, cursorY + 4, { width: colWidths.phone - 8 });
      x += colWidths.phone;

      // CAR
      doc.rect(x, cursorY, colWidths.car, rowHeight).stroke();
      doc.text(v.carNumber || "-", x + 4, cursorY + 4, { width: colWidths.car - 8 });
      x += colWidths.car;

      // PAYMENT
      doc.rect(x, cursorY, colWidths.payment, rowHeight).stroke();
      const paymentStatus = (v.paymentStatus || v.payment || "Pending").toLowerCase();
      const transactionId = v.transactionId || v.mpesaCode || "-";

      // Set color by payment state
      if (paymentStatus.includes("paid")) doc.fillColor("green");
      else if (paymentStatus.includes("fail")) doc.fillColor("red");
      else doc.fillColor("orange");

      doc.font("Helvetica-Bold")
        .text(paymentStatus.toUpperCase(), x + 4, cursorY + 4, {
          width: colWidths.payment - 8,
          align: "left",
        });

      doc.fillColor("black")
        .font("Helvetica")
        .text(transactionId, x + 4, doc.y + 2, {
          width: colWidths.payment - 8,
          align: "left",
        });

      cursorY += rowHeight;
    });

    isFinished = true;
    doc.end();

  } catch (err) {
    console.error("PDF Generation Error:", err);
    if (!isFinished && !res.headersSent) {
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  }
}

/** Generate PDF for a single visitor */
export function generateSingleVisitorPDF(res, visitor) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  let isFinished = false;
  let cleanup = null;

  doc.on("error", (err) => {
    console.error("PDF generation error:", err);
    if (!res.headersSent) res.status(500).json({ error: "PDF generation failed" });
    if (cleanup) cleanup();
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=visitor_${visitor.name}.pdf`);

  const stream = doc.pipe(res);
  cleanup = () => {
    try {
      if (stream && !stream.closed) stream.end();
      if (!isFinished && !doc.closed) doc.end();
    } catch (e) {
      console.error("Cleanup error:", e);
    }
  };
  res.on("close", cleanup);
  res.on("error", cleanup);

  try {
    // Title
    doc.fontSize(20).text("Visitor Pass", { align: "center" });
    doc.moveDown(1);

    // Visitor details
    doc.fontSize(14).font("Helvetica-Bold").text("Name:", 50, doc.y);
    doc.font("Helvetica").text(visitor.name, 150, doc.y);
    doc.moveDown(0.5);

    doc.font("Helvetica-Bold").text("ID Number:", 50, doc.y);
    doc.font("Helvetica").text(visitor.idNumber, 150, doc.y);
    doc.moveDown(0.5);

    doc.font("Helvetica-Bold").text("Phone:", 50, doc.y);
    doc.font("Helvetica").text(visitor.phone, 150, doc.y);
    doc.moveDown(0.5);

    doc.font("Helvetica-Bold").text("Person to Visit:", 50, doc.y);
    doc.font("Helvetica").text(visitor.personToVisit, 150, doc.y);
    doc.moveDown(0.5);

    doc.font("Helvetica-Bold").text("Reason:", 50, doc.y);
    doc.font("Helvetica").text(visitor.reason || "N/A", 150, doc.y);
    doc.moveDown(0.5);

    doc.font("Helvetica-Bold").text("Time In:", 50, doc.y);
    doc.font("Helvetica").text(new Date(visitor.timeIn).toLocaleString(), 150, doc.y);
    doc.moveDown(0.5);

    doc.font("Helvetica-Bold").text("Payment Status:", 50, doc.y);
    doc.font("Helvetica").text(visitor.paymentStatus, 150, doc.y);
    doc.moveDown(1);

    // Image if available
    if (visitor.image) {
      drawBase64Image(doc, visitor.image, 400, 100, { width: 150, height: 150 });
    }

    // Voice conversation if available
    if (visitor.voiceConversation && visitor.voiceConversation.length > 0) {
      doc.moveDown(2);
      doc.fontSize(16).font("Helvetica-Bold").text("Voice Conversation Log:", { underline: true });
      doc.moveDown(0.5);
      visitor.voiceConversation.forEach((entry, index) => {
        doc.fontSize(12).font("Helvetica-Bold").text(`Q${index + 1}: ${entry.question}`);
        doc.font("Helvetica").text(`A: ${entry.response}`);
        doc.moveDown(0.5);
      });
    }

    isFinished = true;
    doc.end();
  } catch (err) {
    console.error("PDF Generation Error:", err);
    if (!isFinished && !res.headersSent) {
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  }
}
