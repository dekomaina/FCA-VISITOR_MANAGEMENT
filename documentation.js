import PDFDocument from "pdfkit";
import fs from "fs";

const doc = new PDFDocument({ size: "A4", margin: 50 });
doc.pipe(fs.createWriteStream("project_documentation.pdf"));

// Title Page
doc.fontSize(24).text("Staff Manager", { align: "center" });
doc.moveDown();
doc.fontSize(16).text("Visitor Management System", { align: "center" });
doc.moveDown();
doc.fontSize(12).text("Technical Documentation", { align: "center" });
doc.moveDown(2);
doc.text(`Generated: ${new Date().toLocaleDateString()}`, { align: "center" });

doc.addPage();

// Table of Contents
doc.fontSize(16).text("Table of Contents", { align: "left" });
doc.moveDown();
const sections = [
  "1. System Overview",
  "2. Project Structure",
  "3. Features & Functionality",
  "4. Technical Implementation",
  "5. M-Pesa Integration",
  "6. Frontend Components",
  "7. Backend API Endpoints",
  "8. Database Models"
];
sections.forEach(section => {
  doc.fontSize(12).text(section);
  doc.moveDown(0.5);
});

doc.addPage();

// 1. System Overview
doc.fontSize(16).text("1. System Overview");
doc.moveDown();
doc.fontSize(12).text(
  "The Staff Manager is a comprehensive visitor management system built with modern web technologies. " +
  "It handles visitor registration, payment processing via M-Pesa, and generates detailed reports. " +
  "The system uses React for the frontend and Express.js for the backend, with MongoDB as the database."
);
doc.moveDown(2);

// 2. Project Structure
doc.fontSize(16).text("2. Project Structure");
doc.moveDown();
doc.fontSize(12).text("Frontend (/frontend):");
doc.list([
  "src/App.jsx - Main application component",
  "src/components/ - Reusable UI components",
  "src/pages/ - Page components (Admin, Login, etc.)",
  "src/lib/ - Utility functions and API client"
]);
doc.moveDown();
doc.fontSize(12).text("Backend (/backend):");
doc.list([
  "routes/ - API route definitions",
  "controllers/ - Business logic handlers",
  "models/ - MongoDB schema definitions",
  "utils/ - Helper functions",
  "middleware/ - Express middlewares"
]);

doc.addPage();

// 3. Features & Functionality
doc.fontSize(16).text("3. Features & Functionality");
doc.moveDown();
const features = [
  {
    name: "Visitor Management",
    details: "Register visitors, capture photos, track entry/exit times"
  },
  {
    name: "Payment Processing",
    details: "M-Pesa integration for collecting payments"
  },
  {
    name: "Photo Capture",
    details: "Webcam integration for visitor photos"
  },
  {
    name: "Reporting",
    details: "Generate PDF reports with customizable filters"
  },
  {
    name: "User Authentication",
    details: "Secure login system for administrators"
  }
];

features.forEach(feature => {
  doc.fontSize(14).text(feature.name);
  doc.fontSize(12).text(feature.details);
  doc.moveDown();
});

doc.addPage();

// 4. Technical Implementation
doc.fontSize(16).text("4. Technical Implementation");
doc.moveDown();
doc.fontSize(12).text("Frontend Technologies:");
doc.list([
  "React - UI framework",
  "Tailwind CSS - Styling",
  "Axios - API client",
  "React Webcam - Photo capture"
]);
doc.moveDown();
doc.fontSize(12).text("Backend Technologies:");
doc.list([
  "Express.js - Web framework",
  "MongoDB - Database",
  "JWT - Authentication",
  "PDFKit - PDF generation"
]);

doc.addPage();

// 5. M-Pesa Integration
doc.fontSize(16).text("5. M-Pesa Integration");
doc.moveDown();
doc.fontSize(12).text("The system integrates with M-Pesa's Daraja API for payments:");
doc.moveDown();
doc.list([
  "OAuth authentication for secure API access",
  "STK Push for payment initiation",
  "Real-time payment status updates",
  "Automatic transaction recording"
]);
doc.moveDown(2);
doc.fontSize(12).text("Payment Flow:");
doc.list([
  "1. Admin initiates payment in dashboard",
  "2. System sends STK Push to visitor's phone",
  "3. Visitor enters M-Pesa PIN",
  "4. Payment status updated in real-time",
  "5. Transaction recorded in database"
]);

doc.addPage();

// 6. Frontend Components
doc.fontSize(16).text("6. Frontend Components");
doc.moveDown();
const components = [
  {
    name: "Admin.jsx",
    purpose: "Main dashboard for visitor management"
  },
  {
    name: "WebcamCapture.jsx",
    purpose: "Handles visitor photo capture"
  },
  {
    name: "TextInput.jsx",
    purpose: "Reusable form input component"
  },
  {
    name: "ProtectedRoute.jsx",
    purpose: "Authentication wrapper component"
  }
];

components.forEach(comp => {
  doc.fontSize(14).text(comp.name);
  doc.fontSize(12).text(comp.purpose);
  doc.moveDown();
});

doc.addPage();

// 7. Backend API Endpoints
doc.fontSize(16).text("7. Backend API Endpoints");
doc.moveDown();
const endpoints = [
  {
    path: "POST /api/visitors",
    desc: "Create new visitor record"
  },
  {
    path: "GET /api/visitors",
    desc: "Fetch all visitor records"
  },
  {
    path: "PUT /api/visitors/:id",
    desc: "Update visitor checkout time"
  },
  {
    path: "POST /api/mpesa/stkpush",
    desc: "Initiate M-Pesa payment"
  },
  {
    path: "POST /api/visitors/pdf",
    desc: "Generate visitor report"
  }
];

endpoints.forEach(endpoint => {
  doc.fontSize(14).text(endpoint.path);
  doc.fontSize(12).text(endpoint.desc);
  doc.moveDown();
});

doc.addPage();

// 8. Database Models
doc.fontSize(16).text("8. Database Models");
doc.moveDown();
doc.fontSize(14).text("Visitor Model");
doc.moveDown();
doc.fontSize(12).text("Fields:");
doc.list([
  "name: String (required)",
  "idNumber: String (required)",
  "phone: String (required)",
  "personToVisit: String (required)",
  "image: String (base64)",
  "timeIn: Date",
  "timeOut: Date",
  "paymentStatus: String",
  "transactionId: String",
  "amount: Number"
]);

doc.moveDown(2);
doc.fontSize(14).text("User Model");
doc.moveDown();
doc.fontSize(12).text("Fields:");
doc.list([
  "username: String (required)",
  "password: String (hashed)",
  "role: String",
  "createdAt: Date"
]);

// Finalize the PDF
doc.end();