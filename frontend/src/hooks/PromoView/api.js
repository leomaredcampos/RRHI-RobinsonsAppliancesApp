// api.js - API calls and gracefulFetch utility

import { API_BASE } from "./constants";

/**
 * Graceful fetch with retry mechanism and timeout
 * @param {string} url - The URL to fetch
 * @param {object} options - Fetch options
 * @param {number} maxRetries - Maximum number of retries (default: 2)
 * @returns {Promise<object>} - Returns { success: true, data } or { success: false, error }
 */
export const gracefulFetch = async (url, options, maxRetries = 2) => {
  for (let i = 0; i <= maxRetries; i++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`);
      }
      return { success: true, data };
      
    } catch (error) {
      console.log(`🔄 Retry ${i + 1}/${maxRetries + 1} failed:`, error.message);
      
      if (i === maxRetries) {
        return { 
          success: false, 
          error: error.name === 'AbortError' ? 'Request timeout' : error.message 
        };
      }
      
      // Exponential backoff: wait longer between retries
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  return { success: false, error: 'Max retries exceeded' };
};

/**
 * Get product by SKU
 * @param {string} sku - SKU to search
 * @param {string} email - User email
 * @param {string} storeCode - Store code
 * @returns {Promise<object>} - Product data
 */
export const getProductBySku = async (sku, email, storeCode) => {
  try {
    const response = await fetch(`${API_BASE}/api/piamobile/get-product-by-sku`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        sku: sku.trim(),
        email: email,
        storeCode: storeCode 
      })
    });

    return await response.json();
  } catch (error) {
    console.error("Error fetching product by SKU:", error);
    throw error;
  }
};

/**
 * Get SKU list for a store
 * @param {string} storeCode - Store code
 * @returns {Promise<object>} - SKU list data
 */
export const getSkuList = async (storeCode) => {
  try {
    const response = await fetch(`${API_BASE}/api/piamobile/get-sku-list?storeCode=${storeCode}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching SKU list:", error);
    throw error;
  }
};

/**
 * Get user info by email
 * @param {string} email - User email
 * @returns {Promise<object>} - User info data
 */
export const getUserInfo = async (email) => {
  try {
    const response = await fetch(`${API_BASE}/api/piamobile/get-user-info?email=${email}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching user info:", error);
    throw error;
  }
};

/**
 * Get bundle group options (C238)
 * @param {string} sku - SKU
 * @param {string} promoType - Promo type
 * @param {string} storeCode - Store code
 * @returns {Promise<object>} - Bundle group options
 */
export const getBundleGroupOptions = async (sku, promoType, storeCode) => {
  try {
    const url = `${API_BASE}/api/piamobile/get-c238-options?sku=${sku.trim()}&promotype=${promoType.trim()}&storeCode=${storeCode}`;
    const response = await fetch(url);
    return await response.json();
  } catch (error) {
    console.error("Error fetching bundle group options:", error);
    throw error;
  }
};

/**
 * Get bundle item options (C215)
 * @param {string} sku - SKU
 * @param {string} bundleGroup - Bundle group value (C238)
 * @param {string} promoType - Promo type
 * @param {string} storeCode - Store code
 * @returns {Promise<object>} - Bundle item options
 */
export const getBundleItemOptions = async (sku, bundleGroup, promoType, storeCode) => {
  try {
    const url = `${API_BASE}/api/piamobile/get-c215-options?sku=${sku.trim()}&c238=${bundleGroup.trim()}&promotype=${promoType.trim()}&storeCode=${storeCode}`;
    const response = await fetch(url);
    return await response.json();
  } catch (error) {
    console.error("Error fetching bundle item options:", error);
    throw error;
  }
};

/**
 * Get available MOPs
 * @param {string} sku - SKU
 * @param {string} promoType - Promo type
 * @param {string} storeCode - Store code
 * @param {string} bundleItemValue - Bundle item value (for Bundle promos, optional)
 * @returns {Promise<object>} - Available MOPs
 */
export const getAvailableMOPs = async (sku, promoType, storeCode, bundleItemValue = null) => {
  try {
    const requestBody = { 
      sku: sku.trim(), 
      promotype: promoType,
      storeCode: storeCode
    };
    
    // Add c215 for Bundle promotions to filter MOPs
    if (promoType === 'Bundle' && bundleItemValue) {
      requestBody.c215 = bundleItemValue;
    }
    
    const response = await fetch(`${API_BASE}/api/piamobile/get-available-mops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    return await response.json();
  } catch (error) {
    console.error("Error fetching MOPs:", error);
    throw error;
  }
};

/**
 * Get main computation
 * @param {object} params - Computation parameters
 * @returns {Promise<object>} - Computation result
 */
export const getComputation = async (params) => {
  try {
    const response = await fetch(`${API_BASE}/api/piamobile/get-computation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    return await response.json();
  } catch (error) {
    console.error("Error fetching computation:", error);
    throw error;
  }
};

/**
 * Get bundle computation
 * @param {object} params - Bundle computation parameters
 * @returns {Promise<object>} - Bundle computation result
 */
export const getBundleComputation = async (params) => {
  try {
    const response = await fetch(`${API_BASE}/api/piamobile/get-bundle-computation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    return await response.json();
  } catch (error) {
    console.error("Error fetching bundle computation:", error);
    throw error;
  }
};

/**
 * Check if promo is active based on dates
 * @param {string} startDate - Promo start date
 * @param {string} endDate - Promo end date
 * @returns {boolean} - True if promo is active
 */
export const isPromoActive = (startDate, endDate) => {
  if (!startDate || !endDate) return false;
  
  const today = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  return today >= start && today <= end;
};