// piaavailability.controller.js - Controller para sa PIA Availability
import {
  selectAllAvailability,
  selectAvailabilityById,
  insertAvailability,
  updateAvailabilityById,
  softDeleteAvailability
} from "./piaavailability.model.js";

// ========== GET ALL RECORDS ==========
export const getAllAvailability = async (req, res) => {
  try {
    const result = await selectAllAvailability();
    
    res.status(200).json({
      success: true,
      message: "Availability records fetched successfully",
      data: result.rows,
      count: result.rowCount
    });
  } catch (error) {
    console.error("❌ Error in getAllAvailability:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch availability records",
      error: error.message
    });
  }
};

// ========== GET RECORD BY ID ==========
export const getAvailabilityById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await selectAvailabilityById(id);
    
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Availability record fetched successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("❌ Error in getAvailabilityById:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch availability record",
      error: error.message
    });
  }
};

// ========== CREATE NEW RECORD ==========
export const createAvailability = async (req, res) => {
  const { 
    columnname, 
    mopx, 
    purposex, 
    notapplied, 
    appliedto, 
    stoperx, 
    writeremail, 
    writemade 
  } = req.body;

  // Validate required fields
  if (!columnname || !mopx) {
    return res.status(400).json({
      success: false,
      message: "Column Name and Mode of Payment are required"
    });
  }

  // Validate writer email
  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  try {
    const result = await insertAvailability({
      columnname,
      mopx,
      purposex: purposex || null,
      notapplied: notapplied || null,
      appliedto: appliedto || null,
      stoperx: stoperx || null,
      writeremail,
      writemade: writemade || "Insertion"
    });

    res.status(201).json({
      success: true,
      message: "Availability record created successfully",
      data: {
        id: result.rows[0].id,
        ...req.body
      }
    });
  } catch (error) {
    console.error("❌ Error in createAvailability:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create availability record",
      error: error.message
    });
  }
};

// ========== UPDATE RECORD ==========
export const updateAvailability = async (req, res) => {
  const { id } = req.params;
  const { 
    columnname, 
    mopx, 
    purposex, 
    notapplied, 
    appliedto, 
    stoperx, 
    writeremail, 
    writemade 
  } = req.body;

  // Validate required fields
  if (!columnname || !mopx) {
    return res.status(400).json({
      success: false,
      message: "Column Name and Mode of Payment are required"
    });
  }

  // Validate writer email
  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  try {
    // Check if record exists
    const checkResult = await selectAvailabilityById(id);
    if (checkResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }

    const result = await updateAvailabilityById(id, {
      columnname,
      mopx,
      purposex: purposex || null,
      notapplied: notapplied || null,
      appliedto: appliedto || null,
      stoperx: stoperx || null,
      writeremail,
      writemade: writemade || "Update"
    });

    res.status(200).json({
      success: true,
      message: "Availability record updated successfully",
      data: {
        id: parseInt(id),
        ...req.body
      }
    });
  } catch (error) {
    console.error("❌ Error in updateAvailability:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update availability record",
      error: error.message
    });
  }
};

// ========== DELETE RECORDS (SOFT DELETE) ==========
export const deleteAvailability = async (req, res) => {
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
    // ✅ Gumamit ng lowercase "deleted" para sa writemade
    const result = await softDeleteAvailability({
      ids,
      writeremail,
      writemade: "deleted"  // ← PINALITAN: "Deleted" → "deleted"
    });

    res.status(200).json({
      success: true,
      message: `${result.rowCount} record(s) deleted successfully`,
      deletedCount: result.rowCount
    });
  } catch (error) {
    console.error("❌ Error in deleteAvailability:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete availability records",
      error: error.message
    });
  }
};