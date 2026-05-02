// src/hooks/PIAPCView/constants.js
// Centralized constants and utility functions for the PIAPCView module
// UPDATED: For Store department in portrait, hide StoreCode and add its width to PromoType

// ========== PAGINATION & SCROLL CONSTANTS ==========
export const VISIBLE_ROWS = 50;               // Number of records per fetch
export const SCROLL_THRESHOLD = 300;           // Distance from bottom to trigger next fetch (px)
export const MIN_FETCH_INTERVAL = 1000;        // Minimum time between fetches (ms)
export const MODULE_NAME = "merchapp";          // Module identifier for API calls
export const rowHeight = 28;                    // Height of each table row (px)

// ========== PORTRAIT MODE THRESHOLD (kept for reference) ==========
export const PORTRAIT_WIDTH_THRESHOLD = 768;    // Not used in detection

// ========== FILTER OPTIONS ==========
export const statusOptions = [
  { value: "active", label: "Active" },
  { value: "deactivated", label: "Deactivated" },
  { value: "all", label: "All Status" }
];

// ========== HELPER FUNCTIONS ==========
export const isValidValue = (value) => {
  if (!value && value !== 0) return false;
  const trimmed = value.toString().trim();
  return trimmed !== '' && 
         trimmed !== '-' && 
         trimmed !== '0' && 
         trimmed.toLowerCase() !== 'null' &&
         trimmed.toLowerCase() !== '- hets';
};

export const getDisplaySpecification = (row) => {
  const validLines = [];
  if (isValidValue(row.c10)) validLines.push(row.c10.toString().trim());
  if (isValidValue(row.c11)) validLines.push(row.c11.toString().trim());
  if (validLines.length === 0 && isValidValue(row.c222)) validLines.push(row.c222.toString().trim());
  return validLines.join('\n');
};

export const getPrintSpecification = (row) => getDisplaySpecification(row);

// ========== PORTRAIT DETECTION ==========
export const isPortraitMode = () => {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
};

// ========== COLUMN WIDTHS ==========
export const getColumnWidths = (deptType, isPortrait = false) => {
  const isStoreDept = deptType === "Store";
  
  if (isPortrait) {
    if (isStoreDept) {
      // Store department in portrait: hide StoreCode, add its width to PromoType
      return {
        numbering: 40,
        storecode: 0,                           // hidden
        sku: 55,
        specification: 0,
        promono: 0,
        promotype: 225,                          // 160 (original) + 65 (storecode) = 225
        sheetname: 0,
        startdate: 70,
        enddate: 70,
        actions: 70
      };
    } else {
      // Non-Store department in portrait
      return {
        numbering: 40,
        storecode: 65,
        sku: 55,
        specification: 0,
        promono: 0,
        promotype: 160,
        sheetname: 0,
        startdate: 70,
        enddate: 70,
        actions: 70
      };
    }
  }
  
  // Landscape mode
  if (isStoreDept) {
    return {
      numbering: 40,
      storecode: 0,
      sku: 70,
      specification: 450,
      promono: 70,
      promotype: 220,
      sheetname: 0,
      startdate: 80,
      enddate: 80,
      actions: 80
    };
  }
  
  // Default (Non-Store, Landscape)
  return {
    numbering: 40,
    storecode: 70,
    sku: 70,
    specification: 250,
    promono: 70,
    promotype: 150,
    sheetname: 190,
    startdate: 80,
    enddate: 80,
    actions: 80
  };
};

export const getFrozenLeftPosition = (columnName, columnWidths, deptType, isPortrait = false) => {
  const isStoreDept = deptType === "Store" && !isPortrait;
  let position = 0;
  
  if (columnName === 'numbering') {
    position = 0;
  } else if (columnName === 'storecode') {
    position = columnWidths.numbering;
  } else if (columnName === 'sku') {
    const storeCodeWidth = (isPortrait || !isStoreDept) ? columnWidths.storecode : 0;
    position = columnWidths.numbering + storeCodeWidth;
  }
  
  return position;
};