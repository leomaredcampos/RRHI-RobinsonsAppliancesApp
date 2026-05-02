// usePromoData.js - Custom hook for promo type, bundle, and MOP data fetching

import { useState } from "react";
import { API_BASE } from "./constants";

export default function usePromoData(getUserEmail, filterStoreCode) {
  // Promo type states
  const [availablePromoTypes, setAvailablePromoTypes] = useState([]);
  const [selectedPromoType, setSelectedPromoType] = useState("");
  
  // MOP states
  const [availableMOPs, setAvailableMOPs] = useState([]);
  const [selectedMOP, setSelectedMOP] = useState("");
  
  // Bundle states
  const [bundleGroupOptions, setBundleGroupOptions] = useState([]);
  const [selectedBundleGroup, setSelectedBundleGroup] = useState("");
  const [bundleGroupLoading, setBundleGroupLoading] = useState(false);
  
  const [bundleItemOptions, setBundleItemOptions] = useState([]);
  const [selectedBundleItem, setSelectedBundleItem] = useState("");
  const [bundleItemLoading, setBundleItemLoading] = useState(false);
  
  // Loading state
  const [loading, setLoading] = useState(false);

  // ===== FETCH PROMO TYPE SPECIFIC DATES =====
  const fetchPromoTypeDates = async (sku, setPromoStartDate, setPromoEndDate) => {
    try {
      const email = getUserEmail();
      
      const response = await fetch(`${API_BASE}/api/piamobile/get-product-by-sku`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sku: sku.trim(),
          email: email,
          storeCode: filterStoreCode,
          promotype: selectedPromoType   // OK to use state here (dates are for the selected promo type)
        })
      });

      const data = await response.json();

      if (data.success && data.found) {
        setPromoStartDate(data.data.startdate || "");
        setPromoEndDate(data.data.enddate || "");
        console.log(`✅ Dates updated for ${selectedPromoType}: Start=${data.data.startdate}, End=${data.data.enddate}`);
      }
    } catch (error) {
      console.error("Error fetching promo type dates:", error);
    }
  };

  // ===== FETCH BUNDLE GROUP OPTIONS (C238) =====
  // FIXED: Use the promoType parameter, not the state
  const fetchBundleGroupOptions = async (sku, promoType) => {
    console.log("🔍 fetchBundleGroupOptions received:", { sku, promoType });
    
    if (!sku || !promoType) {
      console.log("⚠️ fetchBundleGroupOptions: No SKU or Promo Type", { sku, promoType });
      return;
    }
    
    setBundleGroupLoading(true);
    console.log(`🔍 Fetching Bundle Group options for SKU: ${sku}, Promo: ${promoType}`);
    
    try {
      const url = `${API_BASE}/api/piamobile/get-c238-options?sku=${sku.trim()}&promotype=${promoType.trim()}&storeCode=${filterStoreCode}`;
      console.log(`📡 URL: ${url}`);
      
      const response = await fetch(url);
      const data = await response.json();
      console.log(`📦 Response:`, data);

      if (data.success && data.options && data.options.length > 0) {
        setBundleGroupOptions(data.options);
        console.log(`✅ Found ${data.options.length} Bundle Group options:`, data.options);
      } else {
        setBundleGroupOptions([]);
        console.log("⚠️ No Bundle Group options found");
      }
    } catch (error) {
      console.error("❌ Error fetching Bundle Group options:", error);
      setBundleGroupOptions([]);
    } finally {
      setBundleGroupLoading(false);
    }
  };

  // ===== FETCH BUNDLE ITEM OPTIONS (C215) =====
  // This is called after a bundle group is selected, so selectedPromoType should be up-to-date
  const fetchBundleItemOptions = async (sku, bundleGroupValue) => {
    if (!sku || !bundleGroupValue || !selectedPromoType) {
      console.log(`⚠️ fetchBundleItemOptions missing: sku=${sku}, bundleGroup=${bundleGroupValue}, promotype=${selectedPromoType}`);
      return;
    }
    
    setBundleItemLoading(true);
    setAvailableMOPs([]);
    setSelectedMOP("");
    
    console.log(`🔍 Fetching Bundle Item options for SKU: ${sku}, Bundle Group: ${bundleGroupValue}, Promo: ${selectedPromoType}`);
    
    try {
      const url = `${API_BASE}/api/piamobile/get-c215-options?sku=${sku.trim()}&c238=${bundleGroupValue.trim()}&promotype=${selectedPromoType.trim()}&storeCode=${filterStoreCode}`;
      console.log(`📡 URL: ${url}`);
      
      const response = await fetch(url);
      const data = await response.json();
      console.log(`📦 Response:`, data);

      if (data.success && data.c215Options && data.c215Options.length > 0) {
        const formattedOptions = data.c215Options.map(opt => ({
          value: opt.value || opt.description || `Item ${opt.sku}`,
          sku: opt.sku || opt.c215
        }));
        setBundleItemOptions(formattedOptions);
        console.log(`✅ Found ${formattedOptions.length} Bundle Item options:`, formattedOptions);
      } else {
        setBundleItemOptions([]);
        console.log("⚠️ No Bundle Item options found");
      }
    } catch (error) {
      console.error("❌ Error fetching Bundle Item options:", error);
      setBundleItemOptions([]);
    } finally {
      setBundleItemLoading(false);
    }
  };

  // ===== FETCH AVAILABLE MOPS =====
  const fetchAvailableMOPs = async (sku, promoType, bundleItemValue = null, setMessage, bundleGroupValue = null) => {
    if (!sku || !promoType) {
      console.log("⚠️ fetchAvailableMOPs: No SKU or Promo Type");
      return;
    }

    setLoading(true);
    
    try {
      const requestBody = { 
        sku: sku.trim(), 
        promotype: promoType,
        storeCode: filterStoreCode
      };
      
      if (promoType === 'Bundle' && bundleGroupValue) {
        requestBody.c238 = bundleGroupValue;
        console.log(`📦 Fetching MOPs for Bundle Group: ${bundleGroupValue}`);
      }
      
      if (promoType === 'Bundle' && bundleItemValue) {
        requestBody.c215 = bundleItemValue;
        console.log(`📦 Fetching MOPs for Bundle Item: ${bundleItemValue}`);
      }
      
      const response = await fetch(`${API_BASE}/api/piamobile/get-available-mops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (data.success && data.availableMOPs && data.availableMOPs.length > 0) {
        setAvailableMOPs(data.availableMOPs);
        console.log(`✅ Found ${data.availableMOPs.length} MOPs for ${promoType}${bundleItemValue ? ' (Bundle Item: ' + bundleItemValue + ')' : ''}`);
      } else {
        setAvailableMOPs([]);
        console.log("⚠️ No MOPs available");
        if (setMessage) {
          setMessage({ 
            show: true, 
            text: "No MOPs available", 
            type: "info" 
          });
        }
      }
    } catch (error) {
      console.error("Error fetching MOPs:", error);
      if (setMessage) {
        setMessage({ 
          show: true, 
          text: "Server error fetching MOPs", 
          type: "info" 
        });
      }
      setAvailableMOPs([]);
    } finally {
      setLoading(false);
    }
  };

  // ===== CLEAR PROMO DATA =====
  const clearPromoData = () => {
    setAvailablePromoTypes([]);
    setSelectedPromoType("");
    setAvailableMOPs([]);
    setSelectedMOP("");
    setBundleGroupOptions([]);
    setSelectedBundleGroup("");
    setBundleItemOptions([]);
    setSelectedBundleItem("");
  };

  // ===== EXPOSE =====
  return {
    // States
    availablePromoTypes,
    setAvailablePromoTypes,
    selectedPromoType,
    setSelectedPromoType,
    availableMOPs,
    setAvailableMOPs,
    selectedMOP,
    setSelectedMOP,
    bundleGroupOptions,
    setBundleGroupOptions,
    selectedBundleGroup,
    setSelectedBundleGroup,
    bundleGroupLoading,
    bundleItemOptions,
    setBundleItemOptions,
    selectedBundleItem,
    setSelectedBundleItem,
    bundleItemLoading,
    loading,
    setLoading,
    
    // Functions
    fetchPromoTypeDates,
    fetchBundleGroupOptions,
    fetchBundleItemOptions,
    fetchAvailableMOPs,
    clearPromoData
  };
}