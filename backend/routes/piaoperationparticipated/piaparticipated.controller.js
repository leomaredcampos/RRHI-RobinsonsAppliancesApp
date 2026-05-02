// piaparticipated.controller.js - Controller para sa Participated feature
import {
  selectAllParticipated,
  selectParticipatedById,
  insertParticipated,
  updateParticipatedById,
  softDeleteParticipated
} from "./piaparticipated.model.js";

// ========== GET ALL RECORDS ==========
export const getAllParticipated = async (req, res) => {
  try {
    const result = await selectAllParticipated();
    
    res.status(200).json({
      success: true,
      message: "Participated records fetched successfully",
      data: result.rows,
      count: result.rowCount
    });
  } catch (error) {
    console.error("❌ Error in getAllParticipated:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch participated records",
      error: error.message
    });
  }
};

// ========== GET RECORD BY ID ==========
export const getParticipatedById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await selectParticipatedById(id);
    
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Participated record fetched successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Error in getParticipatedById:', error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch participated record",
      error: error.message
    });
  }
};

// ========== CREATE NEW RECORD ==========
export const createParticipated = async (req, res) => {
  const { 
    columnname,
    mopx,
    descx,
    triggeredby,
    triggeredby2,
    arrangex,
    arrangey,
    sheetname,
    conditionx,
    writeremail,
    writemade
  } = req.body;

  // Validate required fields
  if (!columnname || !mopx) {
    return res.status(400).json({
      success: false,
      message: "Column Name and MOP are required"
    });
  }

  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  try {
    const result = await insertParticipated({
      columnname,
      mopx,
      descx,
      triggeredby,
      triggeredby2,
      arrangex,
      arrangey,
      sheetname,
      conditionx,
      writeremail,
      writemade: writemade || "Insertion"
    });

    res.status(201).json({
      success: true,
      message: "Participated record created successfully",
      data: {
        id: result.rows[0].id,
        ...req.body
      }
    });
  } catch (error) {
    console.error("❌ Error in createParticipated:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create participated record",
      error: error.message
    });
  }
};

// ========== UPDATE RECORD ==========
export const updateParticipated = async (req, res) => {
  const { id } = req.params;
  const { 
    columnname,
    mopx,
    descx,
    triggeredby,
    triggeredby2,
    arrangex,
    arrangey,
    sheetname,
    conditionx,
    writeremail,
    writemade
  } = req.body;

  // Validate required fields
  if (!columnname || !mopx) {
    return res.status(400).json({
      success: false,
      message: "Column Name and MOP are required"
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
    const checkResult = await selectParticipatedById(id);
    if (checkResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }

    const result = await updateParticipatedById(id, {
      columnname,
      mopx,
      descx,
      triggeredby,
      triggeredby2,
      arrangex,
      arrangey,
      sheetname,
      conditionx,
      writeremail,
      writemade: writemade || "Update"
    });

    res.status(200).json({
      success: true,
      message: "Participated record updated successfully",
      data: {
        id: parseInt(id),
        ...req.body
      }
    });
  } catch (error) {
    console.error('❌ Error in updateParticipated:', error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update participated record",
      error: error.message
    });
  }
};

// ========== DELETE RECORDS (SOFT DELETE) ==========
export const deleteParticipated = async (req, res) => {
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
    const result = await softDeleteParticipated({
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
    console.error("❌ Error in deleteParticipated:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete participated records",
      error: error.message
    });
  }
};