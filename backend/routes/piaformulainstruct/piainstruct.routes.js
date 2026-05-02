// piainstruct.routes.js - Routes para sa Instruct feature
import express from "express";
import {
  getAllInstruct,
  getInstructById,
  createInstruct,
  updateInstruct,
  deleteInstruct
} from "./piainstruct.controller.js";

const router = express.Router();

// ========== TEST ROUTE ==========
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "PIA Instruct test route is working! ✅",
    timestamp: new Date().toISOString()
  });
});

// ========== GET ROUTES ==========
router.get("/", getAllInstruct);
router.get("/:id", getInstructById);

// ========== POST ROUTES ==========
router.post("/", createInstruct);

// ========== PUT ROUTES ==========
router.put("/:id", updateInstruct);

// ========== DELETE ROUTES ==========
router.delete("/", deleteInstruct);

export default router;