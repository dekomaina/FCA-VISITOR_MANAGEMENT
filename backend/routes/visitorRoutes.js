import { Router } from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import {
  createVisitor,
  listVisitors,
  getVisitor,
  updateVisitor,
  removeVisitor,
  markVisitorAsPaid, // ✅ added
} from "../controllers/visitorController.js";
import { visitorsPdf, singleVisitorPdf } from "../controllers/pdfController.js";

const router = Router();

// Routes
router.post("/", authRequired, createVisitor);
router.get("/", authRequired, listVisitors);
router.get("/:id", authRequired, getVisitor);
router.put("/:id", authRequired, updateVisitor);
router.delete("/:id", authRequired, removeVisitor);
router.post("/pdf", authRequired, visitorsPdf);
router.get("/:id/pdf", authRequired, singleVisitorPdf);

// ✅ New route to mark payment as Paid
router.post("/:id/mark-paid", authRequired, markVisitorAsPaid);

export default router;
