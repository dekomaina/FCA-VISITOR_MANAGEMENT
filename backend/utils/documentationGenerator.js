import PDFDocument from "pdfkit";
import fs from "fs";

export function generateProjectDocumentation() {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  const output = fs.createWriteStream("project_documentation.pdf");
  doc.pipe(output);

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
    "2. Architecture",
    "3. Features",
    "4. Technical Stack",
    "5. API Documentation",
    "6. Database Schema",
    "7. Payment Integration",
    "8. Security"
  ];
  sections.forEach(section => {
    doc.fontSize(12).text(section);
    doc.moveDown(0.5);
  });

  doc.addPage();

  // System Overview
  doc.fontSize(16).text("1. System Overview");
  doc.moveDown();
  doc.fontSize(12).text(
    "Staff Manager is a comprehensive visitor management system designed to streamline " +
    "the process of tracking visitors in a facility. It includes features for visitor " +
    "registration, photo capture, payment processing, and reporting."
  );
  doc.moveDown(2);

  // Architecture
  doc.fontSize(16).text("2. Architecture");
  doc.moveDown();
  doc.fontSize(12).text("Frontend:");
  doc.moveDown(0.5);
  doc.list([
    "React for UI components",
    "Vite for build tooling",
    "Tailwind CSS for styling",
    "Axios for API communication"
  ]);
  doc.moveDown();
  doc.fontSize(12).text("Backend:");
  doc.moveDown(0.5);
  doc.list([
    "Express.js server",
    "MongoDB database",
    "JWT authentication",
    "PDFKit for report generation"
  ]);

  doc.addPage();

  // Features
  doc.fontSize(16).text("3. Features");
  doc.moveDown();
  const features = [
    {
      name: "Visitor Registration",
      details: "Capture visitor details including photo via webcam"
    },
    {
      name: "Check-in/Check-out",
      details: "Track visitor entry and exit times"
    },
    {
      name: "Payment Processing",
      details: "Integrated M-Pesa payment system"
    },
    {
      name: "Reporting",
      details: "Generate PDF reports with customizable date ranges"
    },
    {
      name: "Admin Dashboard",
      details: "Comprehensive management interface"
    }
  ];

  features.forEach(feature => {
    doc.fontSize(14).text(feature.name);
    doc.moveDown(0.5);
    doc.fontSize(12).text(feature.details);
    doc.moveDown();
  });

  doc.addPage();

  // Technical Stack
  doc.fontSize(16).text("4. Technical Stack");
  doc.moveDown();
  const stack = {
    "Frontend Framework": ["React", "Vite"],
    "Styling": ["Tailwind CSS"],
    "State Management": ["React Hooks", "Context API"],
    "Backend": ["Node.js", "Express.js"],
    "Database": ["MongoDB", "Mongoose ODM"],
    "Authentication": ["JWT", "bcrypt"],
    "APIs": ["RESTful API", "M-Pesa Daraja API"],
    "Development Tools": ["ESLint", "Prettier"]
  };

  Object.entries(stack).forEach(([category, items]) => {
    doc.fontSize(14).text(category);
    doc.moveDown(0.5);
    doc.fontSize(12).list(items);
    doc.moveDown();
  });

  doc.addPage();

  // API Documentation
  doc.fontSize(16).text("5. API Documentation");
  doc.moveDown();
  const endpoints = [
    {
      path: "/api/visitors",
      methods: ["GET", "POST"],
      description: "Fetch and create visitor records"
    },
    {
      path: "/api/visitors/:id",
      methods: ["PUT"],
      description: "Update visitor check-out time"
    },
    {
      path: "/api/visitors/pdf",
      methods: ["POST"],
      description: "Generate visitor report PDF"
    },
    {
      path: "/api/mpesa/stkpush",
      methods: ["POST"],
      description: "Initiate M-Pesa payment"
    }
  ];

  endpoints.forEach(endpoint => {
    doc.fontSize(14).text(`Endpoint: ${endpoint.path}`);
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Methods: ${endpoint.methods.join(", ")}`);
    doc.fontSize(12).text(`Description: ${endpoint.description}`);
    doc.moveDown();
  });

  doc.addPage();

  // Database Schema
  doc.fontSize(16).text("6. Database Schema");
  doc.moveDown();
  const schemas = [
    {
      name: "Visitor",
      fields: [
        "name: String (required)",
        "idNumber: String (required)",
        "phone: String (required)",
        "personToVisit: String (required)",
        "image: String",
        "timeIn: Date",
        "timeOut: Date",
        "paymentStatus: String (enum)",
        "transactionId: String",
        "amount: Number"
      ]
    },
    {
      name: "User",
      fields: [
        "username: String (required)",
        "password: String (required)",
        "role: String",
        "createdAt: Date"
      ]
    }
  ];

  schemas.forEach(schema => {
    doc.fontSize(14).text(`Schema: ${schema.name}`);
    doc.moveDown(0.5);
    doc.fontSize(12).list(schema.fields);
    doc.moveDown();
  });

  doc.addPage();

  // Payment Integration
  doc.fontSize(16).text("7. Payment Integration");
  doc.moveDown();
  doc.fontSize(12).text(
    "The system integrates with M-Pesa's Daraja API for payment processing. " +
    "It implements the STK Push feature that sends payment requests directly " +
    "to users' phones. The integration includes:"
  );
  doc.moveDown();
  doc.list([
    "OAuth authentication",
    "STK Push request generation",
    "Payment callback handling",
    "Transaction status tracking",
    "Payment status updates"
  ]);

  doc.addPage();

  // Security
  doc.fontSize(16).text("8. Security");
  doc.moveDown();
  doc.fontSize(12).text("Security measures implemented:");
  doc.moveDown();
  doc.list([
    "JWT-based authentication",
    "Password hashing using bcrypt",
    "CORS protection",
    "Input validation and sanitization",
    "Secure payment processing",
    "Environment variable protection",
    "Rate limiting on sensitive endpoints"
  ]);

  // Finalize the PDF
  doc.end();
  return new Promise((resolve, reject) => {
    output.on('finish', resolve);
    output.on('error', reject);
  });
}