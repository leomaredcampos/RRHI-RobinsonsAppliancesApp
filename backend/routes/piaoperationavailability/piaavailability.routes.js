// piaavailability.routes.js - Routes para sa PIA Availability
import express from "express";
import {
  getAllAvailability,
  getAvailabilityById,
  createAvailability,
  updateAvailability,
  deleteAvailability
} from "./piaavailability.controller.js";

const router = express.Router();

// ========== TEST ROUTE ==========
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA Availability test route is working! ✅",
    timestamp: new Date().toISOString()
  });
});

// ========== GET ROUTES ==========
router.get("/", getAllAvailability);
router.get("/:id", getAvailabilityById);

// ========== POST ROUTES ==========
router.post("/", createAvailability);

// ========== PUT ROUTES ==========
router.put("/:id", updateAvailability);

// ========== DELETE ROUTES ==========
router.delete("/", deleteAvailability);

export default router;  // <--- DAPAT MAY GANITO!