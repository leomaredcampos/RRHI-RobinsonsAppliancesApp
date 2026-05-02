// piaformula.controller.js - Controller para sa Formula feature
import {
  selectAllFormula,
  selectFormulaById,
  insertFormula,
  updateFormulaById,
  softDeleteFormula
} from "./piaformula.model.js";

// ========== GET ALL RECORDS ==========
export const getAllFormula = async (req, res) => {
  try {
    const result = await selectAllFormula();
    
    res.status(200).json({
      success: true,
      message: "Formula records fetched successfully",
      data: result.rows,
      count: result.rowCount
    });
  } catch (error) {
    console.error("❌ Error in getAllFormula:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch formula records",
      error: error.message
    });
  }
};

// ========== GET RECORD BY ID ==========
export const getFormulaById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await selectFormulaById(id);
    
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Formula record fetched successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Error in getFormulaById:', error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch formula record",
      error: error.message
    });
  }
};

// ========== CREATE NEW RECORD ==========
export const createFormula = async (req, res) => {
  const { 
    descx,
    operationx,
    writeremail,
    writemade
  } = req.body;

  // Validate required fields
  if (!descx || !operationx) {
    return res.status(400).json({
      success: false,
      message: "Description and Operation are required"
    });
  }

  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  try {
    const result = await insertFormula({
      descx,
      operationx,
      writeremail,
      writemade: writemade || "Insertion"
    });

    res.status(201).json({
      success: true,
      message: "Formula record created successfully",
      data: {
        id: result.rows[0].id,
        ...req.body
      }
    });
  } catch (error) {
    console.error("❌ Error in createFormula:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create formula record",
      error: error.message
    });
  }
};

// ========== UPDATE RECORD ==========
export const updateFormula = async (req, res) => {
  const { id } = req.params;
  const { 
    descx,
    operationx,
    writeremail,
    writemade
  } = req.body;

  // Validate required fields
  if (!descx || !operationx) {
    return res.status(400).json({
      success: false,
      message: "Description and Operation are required"
    });
  }

  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  try {
    // Check if record exists
    const checkResult = await selectFormulaById(id);
    if (checkResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }

    const result = await updateFormulaById(id, {
      descx,
      operationx,
      writeremail,
      writemade: writemade || "Update"
    });

    res.status(200).json({
      success: true,
      message: "Formula record updated successfully",
      data: {
        id: parseInt(id),
        ...req.body
      }
    });
  } catch (error) {
    console.error('❌ Error in updateFormula:', error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update formula record",
      error: error.message
    });
  }
};

// ========== DELETE RECORDS (SOFT DELETE) ==========
export const deleteFormula = async (req, res) => {
  const { ids, writeremail, writemade } = req.body;

  // Validate required fields
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide an array of IDs to delete"
    });
  }

  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  try {
    const result = await softDeleteFormula({
      ids,
      writeremail,
      writemade: writemade || "deleted"
    });

    res.status(200).json({
      success: true,
      message: `${result.rowCount} record(s) deleted successfully`,
      deletedCount: result.rowCount
    });
  } catch (error) {
    console.error("❌ Error in deleteFormula:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete formula records",
      error: error.message
    });
  }
};