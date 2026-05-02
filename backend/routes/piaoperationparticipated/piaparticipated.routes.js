// piaparticipated.routes.js - Routes para sa Participated feature
import express from "express";
import {
  getAllParticipated,
  getParticipatedById,
  createParticipated,
  updateParticipated,
  deleteParticipated
} from "./piaparticipated.controller.js";

const router = express.Router();

// ========== TEST ROUTE ==========
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA Participated test route is working! ✅",
    timestamp: new Date().toISOString()
  });
});

// ========== GET ROUTES ==========
router.get("/", getAllParticipated);
router.get("/:id", getParticipatedById);

// ========== POST ROUTES ==========
router.post("/", createParticipated);

// ========== PUT ROUTES ==========
router.put("/:id", updateParticipated);

// ========== DELETE ROUTES ==========
router.delete("/", deleteParticipated);

export default router;