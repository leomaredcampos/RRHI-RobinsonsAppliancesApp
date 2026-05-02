// formatters.js - Currency, date, and display formatting functions

/**
 * Format number to Philippine Peso currency
 * @param {number} num - Number to format
 * @returns {string} - Formatted currency string (e.g., ₱1,234.56)
 */
export const formatCurrency = (num) => {
  if (!num && num !== 0) return '₱0.00';
  return `₱${parseFloat(num).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

/**
 * Format adjustment label
 * @param {object} adj - Adjustment object
 * @returns {string} - Formatted label
 */
export const formatAdjustmentLabel = (adj) => {
  return adj.adjustmentx || 'Adjustment';
};

/**
 * Get adjustment display with parentheses for deductions
 * @param {object} adj - Adjustment object
 * @returns {string} - Formatted adjustment display
 */
export const getAdjustmentDisplay = (adj) => {
  if (adj.calcx === 'Add') {
    return adj.formatted;
  } else {
    return `(${adj.formatted})`;
  }
};

/**
 * Format date to Philippine format (MM/DD/YYYY)
 * @param {string} dateString - Date string to format
 * @returns {string} - Formatted date
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch (e) {
    return dateString;
  }
};

/**
 * Format number with parentheses for negative values
 * @param {number} value - Value to format
 * @param {boolean} isNegative - Whether to force negative display
 * @returns {string} - Formatted value
 */
export const displayValue = (value, isNegative = false) => {
  if (value === undefined || value === null) return formatCurrency(0);
  if (isNegative && value > 0) {
    return `(${formatCurrency(value)})`;
  }
  return formatCurrency(value);
};

/**
 * Format product display string
 * @param {object} productInfo - Product information object
 * @returns {string} - Formatted product display
 */
export const formatProductDisplay = (productInfo) => {
  if (!productInfo) return '';
  
  let display = '';
  
  if (productInfo.c9) {
    display += productInfo.c9 + ' ';
  }
  
  if (productInfo.c221) {
    display += productInfo.c221;
  }
  
  if (productInfo.c221 && productInfo.c10) {
    display += ' | ';
  }
  
  if (productInfo.c10) {
    display += productInfo.c10;
  }
  
  return display;
};

/**
 * Format product sub-display (additional info)
 * @param {object} productInfo - Product information object
 * @returns {string} - Formatted product sub-display
 */
export const formatProductSubDisplay = (productInfo) => {
  if (!productInfo || !productInfo.c11) return '';
  return productInfo.c11;
};

/**
 * Format MOP display
 * @param {string} mop - MOP string
 * @returns {string} - Formatted MOP display
 */
export const formatMOP = (mop) => {
  if (!mop) return '';
  return mop;
};

/**
 * Format store code display
 * @param {string} storeCode - Store code
 * @param {string} userDeptType - User department type
 * @returns {object} - Store code display object with text and icon
 */
export const formatStoreCode = (storeCode, userDeptType) => {
  return {
    text: storeCode || 'No Store',
    icon: '🏬',
    showEdit: userDeptType !== 'Store'
  };
};

/**
 * Format footer text
 * @param {object} params - Footer parameters
 * @returns {string} - Formatted footer text
 */
export const formatFooter = ({ 
  sku, 
  filterStoreCode, 
  promoStartDate, 
  promoEndDate, 
  selectedPromoType, 
  selectedBundleItem 
}) => {
  const parts = [];
  
  // SKU part
  parts.push(`SKU: ${sku || "-----"}`);
  
  // Store part
  parts.push(`Store: ${filterStoreCode || "No Store"}`);
  
  // Date parts
  if (promoStartDate) {
    parts.push(`Start: ${formatDate(promoStartDate)}`);
  }
  
  if (promoEndDate) {
    parts.push(`End: ${formatDate(promoEndDate)}`);
  } else if (!promoStartDate && !promoEndDate) {
    parts.push(new Date().toLocaleDateString('en-PH'));
  }
  
  // Bundle item part
  if (selectedPromoType === 'Bundle' && selectedBundleItem) {
    parts.push(`Bundle Item: ${selectedBundleItem}`);
  }
  
  return parts.join(' • ');
};

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string} - Number with commas
 */
export const formatNumber = (num) => {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString('en-PH');
};

/**
 * Format percentage
 * @param {number} value - Percentage value (e.g., 0.15 for 15%)
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted percentage
 */
export const formatPercentage = (value, decimals = 2) => {
  if (value === undefined || value === null) return '0%';
  return `${(value * 100).toFixed(decimals)}%`;
};

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated text
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};