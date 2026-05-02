// piainstruct.controller.js - Controller para sa Instruct feature
import {
  selectAllInstruct,
  selectInstructById,
  insertInstruct,
  updateInstructById,
  softDeleteInstruct
} from "./piainstruct.model.js";

// ========== GET ALL RECORDS ==========
export const getAllInstruct = async (req, res) => {
  try {
    const result = await selectAllInstruct();
    
    res.status(200).json({
      success: true,
      message: "Instruct records fetched successfully",
      data: result.rows,
      count: result.rowCount
    });
  } catch (error) {
    console.error("❌ Error in getAllInstruct:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch instruct records",
      error: error.message
    });
  }
};

// ========== GET RECORD BY ID ==========
export const getInstructById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await selectInstructById(id);
    
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Instruct record fetched successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("❌ Error in getInstructById:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch instruct record",
      error: error.message
    });
  }
};

// ========== CREATE NEW RECORD (with DUPLICATE CHECK) ==========
export const createInstruct = async (req, res) => {
  const { 
    columnname,
    termsx,
    mopmaster,
    writeremail,
    writemade
  } = req.body;

  // Validate required fields
  if (!columnname) {
    return res.status(400).json({
      success: false,
      message: "Column Name is required"
    });
  }

  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  if (!mopmaster) {
    return res.status(400).json({
      success: false,
      message: "MOP Master is required"
    });
  }

  try {
    const result = await insertInstruct({
      columnname,
      termsx,
      mopmaster,
      writeremail,
      writemade: writemade || "Insertion"
    });

    res.status(201).json({
      success: true,
      message: "Instruct record created successfully",
      data: {
        id: result.rows[0].id,
        columnname,
        termsx: termsx || null,
        mopmaster,
        writeremail,
        writemade: writemade || "Insertion"
      }
    });
  } catch (error) {
    console.error("❌ Error in createInstruct:", error.message);
    
    // 🎯 HANDLE CUSTOM DUPLICATE MOPMASTER ERROR
    if (error.code === 'DUPLICATE_MOPMASTER') {
      return res.status(409).json({
        success: false,
        message: error.message,
        field: 'mopmaster'
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Failed to create instruct record",
      error: error.message
    });
  }
};

// ========== UPDATE RECORD ==========
export const updateInstruct = async (req, res) => {
  const { id } = req.params;
  const { 
    columnname,
    termsx,
    mopmaster,
    writeremail,
    writemade
  } = req.body;

  // Validate required fields
  if (!columnname) {
    return res.status(400).json({
      success: false,
      message: "Column Name is required"
    });
  }

  if (!writeremail) {
    return res.status(400).json({
      success: false,
      message: "Writer email is required"
    });
  }

  if (!mopmaster) {
    return res.status(400).json({
      success: false,
      message: "MOP Master is required"
    });
  }

  try {
    // Check if record exists
    const checkResult = await selectInstructById(id);
    if (checkResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Record with ID ${id} not found`
      });
    }

    const result = await updateInstructById(id, {
      columnname,
      termsx,
      mopmaster,
      writeremail,
      writemade: writemade || "Update"
    });

    res.status(200).json({
      success: true,
      message: "Instruct record updated successfully",
      data: {
        id: parseInt(id),
        columnname,
        termsx: termsx || null,
        mopmaster,
        writeremail,
        writemade: writemade || "Update"
      }
    });
  } catch (error) {
    console.error("❌ Error in updateInstruct:", error.message);
    
    // 🎯 HANDLE CUSTOM DUPLICATE MOPMASTER ERROR
    if (error.code === 'DUPLICATE_MOPMASTER') {
      return res.status(409).json({
        success: false,
        message: error.message,
        field: 'mopmaster'
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Failed to update instruct record",
      error: error.message
    });
  }
};

// ========== DELETE RECORDS (SOFT DELETE) ==========
export const deleteInstruct = async (req, res) => {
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
    const result = await softDeleteInstruct({
      ids,
      writeremail,
      writemade: writemade || "deleted"
    });

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No records found with the provided IDs"
      });
    }

    res.status(200).json({
      success: true,
      message: `${result.rowCount} record(s) deleted successfully`,
      deletedCount: result.rowCount,
      deletedIds: result.rows.map(row => row.id)
    });
  } catch (error) {
    console.error("❌ Error in deleteInstruct:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete instruct records",
      error: error.message
    });
  }
};