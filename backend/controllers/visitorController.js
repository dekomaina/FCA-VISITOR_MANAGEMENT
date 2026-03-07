import Visitor from "../models/Visitor.js";
import { initiateStk } from "./mpesaController.js";

/**
 * Create a new visitor and optionally trigger M-Pesa STK push.
 */
export async function createVisitor(req, res) {
  try {
    let { name, idNumber, carNumber, personToVisit, reason, phone, image, voiceConversation } = req.body;

    // Default fallback phone (for testing)
    phone = phone || "0743524067";

    if (!name || !idNumber || !personToVisit) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const amount = Number(req.body.amount || 10);

    // Create visitor record with payment pending
    const v = await Visitor.create({
      name,
      idNumber,
      carNumber,
      personToVisit,
      reason,
      phone,
      image,
      paymentStatus: "Pending",
      amount,
      voiceConversation: voiceConversation || []
    });

    // Attempt M-Pesa STK push (non-blocking)
    try {
      const stkResult = await initiateStk(phone, amount, v._id);
      return res.status(201).json({ visitor: v, mpesa: stkResult });
    } catch (mpErr) {
      // Continue even if M-Pesa fails
      return res
        .status(201)
        .json({
          visitor: v,
          mpesaError:
            mpErr.response?.data || mpErr.message || String(mpErr),
        });
    }
  } catch (e) {
    console.error("Create visitor error:", e);
    res.status(500).json({ message: e.message });
  }
}

/**
 * List all visitors.
 */
export async function listVisitors(req, res) {
  try {
    const list = await Visitor.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

/**
 * Get a single visitor by ID.
 */
export async function getVisitor(req, res) {
  try {
    const v = await Visitor.findById(req.params.id);
    if (!v) return res.status(404).json({ message: "Not found" });
    res.json(v);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

/**
 * Update visitor info.
 */
export async function updateVisitor(req, res) {
  try {
    const v = await Visitor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!v) return res.status(404).json({ message: "Not found" });
    res.json(v);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

/**
 * Delete visitor record.
 */
export async function removeVisitor(req, res) {
  try {
    const v = await Visitor.findByIdAndDelete(req.params.id);
    if (!v) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

/**
 * Mark a visitor as Paid (manual or after successful payment)
 */
export async function markVisitorAsPaid(req, res) {
  try {
    const { id } = req.params;
    const { transactionId, amount } = req.body;

    // Find visitor
    const visitor = await Visitor.findById(id);
    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    // Update payment info
    visitor.paymentStatus = "Paid";
    visitor.transactionId = transactionId || "MPESA-" + Math.floor(Math.random() * 1000000);
    // Store the paid amount in the canonical `amount` field so it appears in listings/PDF
    visitor.amount = Number(amount || visitor.amount || 5);
    visitor.paymentDate = new Date();

    await visitor.save();

    res.json({
      message: "Payment updated successfully",
      visitor,
    });
  } catch (err) {
    console.error("Error marking payment as paid:", err);
    res.status(500).json({ message: "Server error updating payment" });
  }
}
