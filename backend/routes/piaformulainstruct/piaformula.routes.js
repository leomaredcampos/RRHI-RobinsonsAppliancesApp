// piaformula.routes.js - Routes para sa Formula feature
import express from "express";
import {
  getAllFormula,
  getFormulaById,
  createFormula,
  updateFormula,
  deleteFormula
} from "./piaformula.controller.js";

const router = express.Router();

// ========== TEST ROUTE ==========
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA Formula test route is working! ✅",
    timestamp: new Date().toISOString()
  });
});

// ========== GET ROUTES ==========
router.get("/", getAllFormula);
router.get("/:id", getFormulaById);

// ========== POST ROUTES ==========
router.post("/", createFormula);

// ========== PUT ROUTES ==========
router.put("/:id", updateFormula);

// ========== DELETE ROUTES ==========
router.delete("/", deleteFormula);

export default router;