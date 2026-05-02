// useComputation.js - Custom hook for computation logic

import { useState } from "react";
import { API_BASE } from "./constants";
import { gracefulFetch } from "./api";

export default function useComputation(getUserEmail, filterStoreCode) {
  // Main computation states
  const [calculations, setCalculations] = useState(null);
  const [adjustments, setAdjustments] = useState([]);
  
  // Bundle item computation states
  const [bundleItemProduct, setBundleItemProduct] = useState(null);
  const [bundleItemCalculations, setBundleItemCalculations] = useState(null);
  const [bundleItemAdjustments, setBundleItemAdjustments] = useState([]);
  const [bundleItemFreedisplay, setBundleItemFreedisplay] = useState("");
  const [showBundleItemPanel, setShowBundleItemPanel] = useState(false);
  const [bundleItemComputationLoading, setBundleItemComputationLoading] = useState(false);
  const [bundleItemChildRelevant, setBundleItemChildRelevant] = useState(false);

  // ===== SEE COMPUTATION =====
  const handleSeeComputation = async (
    sku,
    selectedPromoType,
    selectedMOP,
    selectedBundleGroup,
    selectedBundleItem,
    setMessage,
    setLoading,
    setFreedisplay
  ) => {
    // Validations
    if (!selectedPromoType) {
      setMessage({ 
        show: true, 
        text: "Please select a promo type", 
        type: "info" 
      });
      return false;
    }
    
    if (!selectedMOP) {
      setMessage({ 
        show: true, 
        text: "Please select a MOP", 
        type: "info" 
      });
      return false;
    }

    setLoading(true);
    setMessage({ show: false, text: "", type: "" });
    
    try {
      const email = getUserEmail();
      
      // 1. Get main computation
      const mainResult = await gracefulFetch(
        `${API_BASE}/api/piamobile/get-computation`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            sku: sku.trim(), 
            promotype: selectedPromoType,
            mopcall: selectedMOP,
            storeCode: filterStoreCode,
            email: email,
            c238: selectedBundleGroup,
            c215: selectedBundleItem
          })
        },
        1
      );

      if (mainResult.success && mainResult.data?.success && mainResult.data.found === true) {
        setCalculations(mainResult.data.data.calculations);
        setAdjustments(mainResult.data.data.adjustments || []);
        
        if (setFreedisplay) {
          setFreedisplay(mainResult.data.data.product?.freedisplay || "");
        }
      } else {
        setCalculations(null);
        setAdjustments([]);
      }

      // 2. If Bundle and has selected Bundle Group and Bundle Item
      if (selectedPromoType === 'Bundle' && selectedBundleGroup && selectedBundleItem) {
        setBundleItemComputationLoading(true);
        
        const bundleGroupDisplayName = selectedBundleGroup;
        const bundleItemDisplayName = selectedBundleItem;
        
        console.log("📦 Sending bundle computation with:", {
          c238: bundleGroupDisplayName,
          c215: bundleItemDisplayName
        });

        const bundleResult = await gracefulFetch(
          `${API_BASE}/api/piamobile/get-bundle-computation`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              sku: sku.trim(), 
              promotype: selectedPromoType,
              mopcall: selectedMOP,
              c238: bundleGroupDisplayName,
              c215: bundleItemDisplayName,
              storeCode: filterStoreCode,
              email: email
            })
          },
          1
        );

        // ✅ Check if this is Cash MOP
        const isCashMOP = selectedMOP === 'Cash / Straight' || selectedMOP.startsWith('Cash / Straight');

        // 🔍 DEBUG: Log the bundle result to see what we're getting
        console.log("📦 Bundle result:", bundleResult);

        if (bundleResult.success && 
            bundleResult.data?.success && 
            bundleResult.data.found === true) {
          
          // 🔍 DEBUG: Log the calculations object
          console.log("📦 Bundle calculations:", bundleResult.data.data.calculations);
          
          setBundleItemProduct(bundleResult.data.data.product);
          setBundleItemCalculations(bundleResult.data.data.calculations);
          setBundleItemAdjustments(bundleResult.data.data.adjustments || []);
          setBundleItemFreedisplay(bundleResult.data.data.product?.freedisplay || "");
          setShowBundleItemPanel(true);
          
          // 🔥 PARA SA CASH MOP, FORCE TRUE ANG childRelevant
          if (isCashMOP) {
            setBundleItemChildRelevant(true);
            console.log("💰 Cash MOP – forcing childRelevant = true");
          } else {
            setBundleItemChildRelevant(bundleResult.data.data.childRelevant || false);
          }
          
          console.log("✅ Bundle computation successful, childRelevant:", bundleItemChildRelevant);
          
        } else if (isCashMOP) {
          // 💰 For Cash MOP, always show the bundle item even without computation
          console.log("💰 Cash MOP – showing bundle item even without computation");
          
          // Create a minimal product object using the selected bundle item name
          setBundleItemProduct({
            sku: sku,
            description: selectedBundleItem || 'Bundle Item',
            c215: selectedBundleItem
          });
          setBundleItemCalculations(null);
          setBundleItemAdjustments([]);
          setBundleItemFreedisplay("");
          setShowBundleItemPanel(true);
          setBundleItemChildRelevant(true); // <-- I-SET SA TRUE PARA SA CASH MOP
          
          // Optionally suppress the error message for Cash MOP
          if (bundleResult.data?.message) {
            console.log("ℹ️ Bundle computation note:", bundleResult.data.message);
          }
          
        } else {
          // No computation and not Cash MOP → hide the panel
          setBundleItemProduct(null);
          setBundleItemCalculations(null);
          setBundleItemAdjustments([]);
          setBundleItemFreedisplay("");
          setShowBundleItemPanel(false);
          setBundleItemChildRelevant(false);
          
          if (bundleResult.data?.message) {
            console.log("❌ Bundle computation failed:", bundleResult.data.message);
            setMessage({ show: true, text: bundleResult.data.message, type: "info" });
          }
        }
        setBundleItemComputationLoading(false);
      }

      return true;

    } catch (error) {
      console.log("❌ Error:", error.message);
      setCalculations(null);
      setAdjustments([]);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ===== CLEAR COMPUTATIONS =====
  const clearComputations = () => {
    setCalculations(null);
    setAdjustments([]);
    setBundleItemProduct(null);
    setBundleItemCalculations(null);
    setBundleItemAdjustments([]);
    setBundleItemFreedisplay("");
    setShowBundleItemPanel(false);
    setBundleItemChildRelevant(false);
  };

  // ===== DETERMINE IF MONTHLY SHOULD BE DISPLAYED =====
  const shouldShowMonthly = (selectedMOP, calculations) => {
    if (!selectedMOP) return false;
    const mopString = typeof selectedMOP === 'string' ? selectedMOP : (selectedMOP.value || selectedMOP.label || '');
    if (mopString.includes('Cash') || mopString.includes('Straight')) {
      return false;
    }
    return calculations?.months > 0 && calculations?.monthly !== undefined;
  };

  // ===== DETERMINE IF MONTHLY SHOULD BE DISPLAYED FOR BUNDLE ITEM =====
  const shouldShowBundleItemMonthly = (selectedMOP, bundleItemCalculations) => {
    if (!selectedMOP) return false;
    const mopString = typeof selectedMOP === 'string' ? selectedMOP : (selectedMOP.value || selectedMOP.label || '');
    if (mopString.includes('Cash') || mopString.includes('Straight')) {
      return false;
    }
    return bundleItemCalculations?.months > 0 && bundleItemCalculations?.monthly !== undefined;
  };

  // ===== EXPOSE =====
  return {
    // Main computation states
    calculations,
    adjustments,
    setCalculations,
    setAdjustments,
    
    // Bundle item computation states
    bundleItemProduct,
    bundleItemCalculations,
    bundleItemAdjustments,
    bundleItemFreedisplay,
    showBundleItemPanel,
    setShowBundleItemPanel,
    bundleItemComputationLoading,
    bundleItemChildRelevant, // <-- I-EXPORT PARA MAGAMIT SA MOBILEVIEW
    
    // Functions
    handleSeeComputation,
    clearComputations,
    shouldShowMonthly,
    shouldShowBundleItemMonthly
  };
}