// mobileview.js - Main mobile view component with duplicate adjustment fix

import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useRouter } from "next/router";
import StoreDialog from "../../../hooks/PromoView/StoreDialog";
import SearchHeader from "../../../hooks/PromoView/SearchHeader";
import MessageDialog from "../../../hooks/PromoView/MessageDialog";
import PromoTypeSelector from "../../../hooks/PromoView/promo-type-selector";
import BundleSelector from "../../../hooks/PromoView/bundle-selector";
import MOPSelector from "../../../hooks/PromoView/mop-selector";
import ComputationCard from "../../../hooks/PromoView/computation-card";
import BundleItemCard from "../../../hooks/PromoView/bundle-item-card";
import FreeDisplay from "../../../hooks/PromoView/free-display";
import Footer from "../../../hooks/PromoView/footer";
import useUserInfo from "../../../hooks/PromoView/useUserInfo";
import useSkuSearch from "../../../hooks/PromoView/useSkuSearch";
import usePromoData from "../../../hooks/PromoView/usePromoData";
import useComputation from "../../../hooks/PromoView/useComputation";
import useOrientation from "../../../hooks/PromoView/useOrientation";
import { formatDate } from "../../../hooks/PromoView/formatters";

export default function MobileView({ onBack }) {
  const router = useRouter();
  
  // ===== STATE MANAGEMENT =====
  const [sku, setSku] = useState("");
  const [productInfo, setProductInfo] = useState(null);
  const [freedisplay, setFreedisplay] = useState("");
  const [promoStartDate, setPromoStartDate] = useState("");
  const [promoEndDate, setPromoEndDate] = useState("");
  const [message, setMessage] = useState({ show: false, text: "", type: "" });
  const [storeInputValue, setStoreInputValue] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [scannerLoading, setScannerLoading] = useState(false);
  const [scannerError, setScannerError] = useState("");
  const html5QrRef = useRef(null);
  const scannerRunningRef = useRef(false);
  const searchInputRef = useRef(null); // ✅ NEW: Ref for SKU search input

  // ===== CUSTOM HOOKS =====
  const orientation = useOrientation();
  const userInfo = useUserInfo();
  const skuSearch = useSkuSearch(userInfo.filterStoreCode);
  const promoData = usePromoData(userInfo.getUserEmail, userInfo.filterStoreCode);
  const computation = useComputation(userInfo.getUserEmail, userInfo.filterStoreCode);

  // ===== AUTO-FOCUS SKU SEARCH INPUT ON PAGE LOAD =====
  useEffect(() => {
    // Focus the search input after component mounts
    // BUT ONLY if user already has a store code set
    if (searchInputRef.current && userInfo.filterStoreCode) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300); // Small delay to ensure everything is rendered
    }
    // If no store code, the StoreDialog will show instead (handled by useUserInfo hook)
  }, [userInfo.filterStoreCode]);

  // ===== (removed duplicate MOP auto-select - handled below) =====

  // ===== AUTO-SELECT BUNDLE GROUP WHEN ONLY 1 =====
  useEffect(() => {
    if (promoData.bundleGroupOptions && promoData.bundleGroupOptions.length === 1 && !promoData.selectedBundleGroup) {
      const singleGroup = promoData.bundleGroupOptions[0].value;
      promoData.setSelectedBundleGroup(singleGroup);
      promoData.fetchBundleItemOptions(sku, singleGroup);
      promoData.fetchAvailableMOPs(sku, promoData.selectedPromoType, null, setMessage, singleGroup);
    }
  }, [promoData.bundleGroupOptions]);

  // ===== AUTO-SELECT BUNDLE ITEM WHEN ONLY 1 =====
  useEffect(() => {
    if (promoData.bundleItemOptions && promoData.bundleItemOptions.length === 1 && !promoData.selectedBundleItem) {
      promoData.setSelectedBundleItem(promoData.bundleItemOptions[0].value);
    }
  }, [promoData.bundleItemOptions]);

  // ===== AUTO-COMPUTE WHEN MOP IS SELECTED =====
  useEffect(() => {
    if (promoData.selectedPromoType && promoData.selectedMOP && sku && !promoData.loading) {
      const autoCompute = async () => {
        await computation.handleSeeComputation(
          sku,
          promoData.selectedPromoType,
          promoData.selectedMOP,
          promoData.selectedBundleGroup,
          promoData.selectedBundleItem,
          setMessage,
          promoData.setLoading,
          setFreedisplay
        );
      };
      autoCompute();
    }
  }, [promoData.selectedMOP]);

  // ===== PROMO TYPE CHANGE =====
  const handlePromoTypeChange = async (e) => {
    const promoType = e.target.value;
    
    console.log("🎯 handlePromoTypeChange:", { 
      promoType, 
      sku: sku, 
      hasSku: !!sku,
      skuValue: sku || "EMPTY"
    });
    
    // Set all states
    promoData.setSelectedPromoType(promoType);
    promoData.setAvailableMOPs([]);
    promoData.setSelectedMOP("");
    computation.clearComputations();
    
    promoData.setBundleGroupOptions([]);
    promoData.setSelectedBundleGroup("");
    promoData.setBundleItemOptions([]);
    promoData.setSelectedBundleItem("");
    
    if (promoType && sku) {
      console.log("✅ Condition passed, fetching data for:", { promoType, sku });
      await promoData.fetchPromoTypeDates(sku, setPromoStartDate, setPromoEndDate);
      
      if (promoType === 'Bundle') {
        setFreedisplay("");
        await promoData.fetchBundleGroupOptions(sku, promoType);
      } else {
        await promoData.fetchAvailableMOPs(sku, promoType, null, setMessage);
      }
    } else {
      console.log("❌ Condition failed:", { 
        hasPromoType: !!promoType, 
        hasSku: !!sku 
      });
    }
  };

  // ===== COMPUTED VALUE: SHOULD SHOW BUNDLE ITEM CARD =====
  const shouldShowBundleItemCard = computation.showBundleItemPanel &&
    computation.bundleItemCalculations &&
    computation.bundleItemProduct &&
    computation.bundleItemChildRelevant;

  // ===== AUTO-SELECT FIRST MOP AND AUTO-COMPUTE =====
  useEffect(() => {
    if (promoData.availableMOPs && promoData.availableMOPs.length === 1 && !promoData.selectedMOP) {
      const firstMOP = promoData.availableMOPs[0];
      const mopValue = firstMOP.mopx || firstMOP;
      promoData.setSelectedMOP(mopValue);
      
      setTimeout(async () => {
        await computation.handleSeeComputation(
          sku,
          promoData.selectedPromoType,
          mopValue,
          promoData.selectedBundleGroup,
          promoData.selectedBundleItem,
          setMessage,
          promoData.setLoading,
          setFreedisplay
        );
      }, 100);
    }
  }, [promoData.availableMOPs]);

  // ===== QR SCANNER =====
  const handleOpenScanner = () => {
    if (!userInfo.filterStoreCode) {
      setMessage({ show: true, text: "Please set a Store Code first before using the scanner", type: "info" });
      return;
    }
    console.log('📱 Opening scanner...');
    setScannerLoading(true);
    setScannerError("");
    setShowScanner(true);
  };

  const handleCloseScanner = () => {
    console.log('📱 Closing scanner...');
    if (html5QrRef.current && scannerRunningRef.current) {
      html5QrRef.current.stop()
        .catch((err) => console.error('Error stopping scanner:', err))
        .finally(() => {
          html5QrRef.current.clear();
          html5QrRef.current = null;
          scannerRunningRef.current = false;
          setScannerLoading(false);
          setScannerError("");
          setShowScanner(false);
        });
    } else {
      html5QrRef.current = null;
      scannerRunningRef.current = false;
      setScannerLoading(false);
      setScannerError("");
      setShowScanner(false);
    }
  };

  useEffect(() => {
    if (!showScanner) return;
    let timer;
    timer = setTimeout(() => {
      const scanner = new Html5Qrcode("qr-reader");
      html5QrRef.current = scanner;
      
      const startScanner = (facingMode) => {
        return scanner.start(
          { facingMode },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            const scannedSku = decodedText.trim();
            console.log('✅ QR Code scanned:', scannedSku);
            handleCloseScanner();
            setSku(scannedSku);
            skuSearch.setSearchTerm(scannedSku);
            setTimeout(() => {
              handleGoWithSku(scannedSku);
              skuSearch.clearSearch();
            }, 100);
          },
          () => {}
        );
      };
      
      startScanner("environment")
        .then(() => {
          console.log('📱 Scanner started successfully (rear camera)');
          scannerRunningRef.current = true;
          setScannerLoading(false);
        })
        .catch((err) => {
          console.warn('⚠️ Rear camera failed, trying front camera:', err);
          startScanner("user")
            .then(() => {
              console.log('📱 Scanner started successfully (front camera)');
              scannerRunningRef.current = true;
              setScannerLoading(false);
            })
            .catch((frontErr) => {
              console.error('❌ Scanner error (both cameras failed):', frontErr);
              scannerRunningRef.current = false;
              setScannerLoading(false);
              let errorMsg = "Unable to access camera";
              if (frontErr.name === "NotAllowedError") {
                errorMsg = "Camera permission denied. Please allow camera access in settings.";
              } else if (frontErr.name === "NotFoundError") {
                errorMsg = "No camera device found on this device.";
              } else if (frontErr.name === "NotSupportedError") {
                errorMsg = "Camera scanning is not supported on this browser.";
              }
              setScannerError(errorMsg);
            });
        });
    }, 100);
    return () => {
      clearTimeout(timer);
      if (html5QrRef.current && scannerRunningRef.current) {
        const s = html5QrRef.current;
        html5QrRef.current = null;
        scannerRunningRef.current = false;
        s.stop().catch(() => {}).finally(() => s.clear().catch(() => {}));
      }
    };
  }, [showScanner]);

  // ===== GO WITH SKU =====
  const handleGoWithSku = async (skuValue) => {
    if (!skuValue || skuValue.trim() === "") return;
    if (!userInfo.filterStoreCode) {
      setMessage({ show: true, text: "Please set a Store Code first", type: "info" });
      return;
    }
    promoData.setLoading(true);
    promoData.clearPromoData();
    computation.clearComputations();
    try {
      const email = userInfo.getUserEmail();
      const response = await fetch(`/api/piamobile/get-product-by-sku`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku: skuValue.trim(), email, storeCode: userInfo.filterStoreCode })
      });
      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { throw new Error('Server error'); }
      if (data.success && data.found) {
        setProductInfo(data.data);
        setFreedisplay("");
        promoData.setAvailablePromoTypes(data.availablePromoTypes || []);
        setPromoStartDate(data.data?.startdate || "");
        setPromoEndDate(data.data?.enddate || "");
        if (data.expiredMessage) setMessage({ show: true, text: data.expiredMessage, type: "info" });
        else if (data.availablePromoTypes.length === 0) setMessage({ show: true, text: `No promo types available for Store: ${userInfo.filterStoreCode}`, type: "info" });
        else {
          setMessage({ show: false, text: "", type: "" });
          if (data.availablePromoTypes.length === 1) {
            const singlePromo = data.availablePromoTypes[0];
            promoData.setSelectedPromoType(singlePromo);
            await promoData.fetchPromoTypeDates(skuValue.trim(), setPromoStartDate, setPromoEndDate);
            if (singlePromo === 'Bundle') {
              setFreedisplay("");
              await promoData.fetchBundleGroupOptions(skuValue.trim(), singlePromo);
            } else {
              await promoData.fetchAvailableMOPs(skuValue.trim(), singlePromo, null, setMessage);
            }
          }
        }
      } else {
        setProductInfo(null);
        promoData.setAvailablePromoTypes([]);
        setFreedisplay("");
        setPromoStartDate("");
        setPromoEndDate("");
        setMessage({ show: true, text: "Invalid SKU", type: "info" });
      }
    } catch (error) {
      setMessage({ show: true, text: "Server error", type: "info" });
    } finally {
      promoData.setLoading(false);
    }
  };

  // ===== HANDLE SKU SELECT =====
  const handleSkuSelect = (selectedSku) => {
    setSku(selectedSku);
    skuSearch.handleSkuSelect(selectedSku, () => {
      setTimeout(() => {
        handleGoClick(selectedSku); // ✅ Pass selectedSku directly
      }, 100);
    });
  };

  // ===== HANDLE STORE CODE SUBMIT =====
  const handleStoreCodeSubmit = () => {
    const success = userInfo.handleStoreCodeSubmit(storeInputValue, setMessage);
    if (success) {
      setStoreInputValue("");
      // ✅ Focus the search input after successfully setting store code
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300);
    }
  };

  // ===== BACK TO PC VIEW =====
  const handleBackToPCView = () => {
    if (onBack && typeof onBack === 'function') {
      onBack();
      return;
    }
    router.push('/dashboard#merch-Merch%20App-Merch');
  };

  // ===== GO BUTTON =====
  const handleGoClick = async (skuOverride) => {
    const searchValue = skuOverride || skuSearch.searchTerm || sku; // ✅ Use skuOverride first
    if (!searchValue || searchValue.trim() === "") {
      return;
    }

    if (!userInfo.filterStoreCode) {
      setMessage({ 
        show: true, 
        text: "Please set a Store Code first", 
        type: "info" 
      });
      return;
    }

    promoData.setLoading(true);
    promoData.clearPromoData();
    computation.clearComputations();
    
    try {
      const email = userInfo.getUserEmail();
      
      const response = await fetch(`/api/piamobile/get-product-by-sku`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sku: searchValue.trim(),
          email: email,
          storeCode: userInfo.filterStoreCode 
        })
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Server error');
      }
      console.log('🔍 API response data:', data.data);

      if (data.success && data.found) {
        setProductInfo(data.data);
        setFreedisplay("");
        promoData.setAvailablePromoTypes(data.availablePromoTypes || []);
        
        setPromoStartDate(data.data?.startdate || "");
        setPromoEndDate(data.data?.enddate || "");
        
        if (data.expiredMessage) {
          setMessage({ 
            show: true, 
            text: data.expiredMessage, 
            type: "info" 
          });
        }
        
        if (data.availablePromoTypes.length === 0 && !data.expiredMessage) {
          setMessage({ 
            show: true, 
            text: `No promo types available for Store: ${userInfo.filterStoreCode}`, 
            type: "info" 
          });
        } else if (data.availablePromoTypes.length > 0) {
          setMessage({ show: false, text: "", type: "" });
          if (data.availablePromoTypes.length === 1) {
            const singlePromo = data.availablePromoTypes[0];
            promoData.setSelectedPromoType(singlePromo);
            await promoData.fetchPromoTypeDates(searchValue.trim(), setPromoStartDate, setPromoEndDate);
            if (singlePromo === 'Bundle') {
              setFreedisplay("");
              await promoData.fetchBundleGroupOptions(searchValue.trim(), singlePromo);
            } else {
              await promoData.fetchAvailableMOPs(searchValue.trim(), singlePromo, null, setMessage);
            }
          }
        }
        
      } else {
        setProductInfo(null);
        promoData.setAvailablePromoTypes([]);
        setFreedisplay("");
        setPromoStartDate("");
        setPromoEndDate("");
        setMessage({ 
          show: true, 
          text: "Invalid SKU", 
          type: "info" 
        });
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setMessage({ 
        show: true, 
        text: "Server error", 
        type: "info" 
      });
    } finally {
      promoData.setLoading(false);
      setSku(searchValue.trim());
      skuSearch.clearSearch();
    }
  };

  // ===== CLEAR BUTTON =====
  const handleClearClick = () => {
    setSku("");
    setProductInfo(null);
    setFreedisplay("");
    setPromoStartDate("");
    setPromoEndDate("");
    setMessage({ show: false, text: "", type: "" });
    skuSearch.clearSearch();
    promoData.clearPromoData();
    computation.clearComputations();
    
    // ✅ Focus the search input after clearing
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };



  // ===== HANDLE BUNDLE GROUP SELECT =====
  const handleBundleGroupSelect = async (e) => {
    const value = e.target.value;
    promoData.setSelectedBundleGroup(value);
    promoData.setBundleItemOptions([]);
    promoData.setSelectedBundleItem("");
    promoData.setAvailableMOPs([]);
    promoData.setSelectedMOP("");
    computation.clearComputations();
    setFreedisplay("");
    
    if (value) {
      await promoData.fetchBundleItemOptions(sku, value);
      await promoData.fetchAvailableMOPs(sku, promoData.selectedPromoType, null, setMessage, value);
    }
  };

  // ===== HANDLE BUNDLE ITEM SELECT =====
  const handleBundleItemSelect = async (e) => {
    const value = e.target.value;
    promoData.setSelectedBundleItem(value);
    promoData.setSelectedMOP("");
    computation.clearComputations();
  };

  // ===== HANDLE MOP CHANGE =====
  const handleMOPChange = (e) => {
    promoData.setSelectedMOP(e.target.value);
    computation.clearComputations();
  };

  // ===== HANDLE COMPUTE =====
  const handleCompute = async () => {
    await computation.handleSeeComputation(
      sku,
      promoData.selectedPromoType,
      promoData.selectedMOP,
      promoData.selectedBundleGroup,
      promoData.selectedBundleItem,
      setMessage,
      promoData.setLoading,
      setFreedisplay
    );
  };

  // ===== CHECK IF PROMO TYPE SHOULD BE HIDDEN =====
  const shouldHidePromoType = () => {
    if (!userInfo.filterStoreCode) return true;
    if (!promoStartDate || !promoEndDate) return true;
    
    const today = new Date();
    const start = new Date(promoStartDate);
    const end = new Date(promoEndDate);
    
    today.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    
    return !(today >= start && today <= end);
  };

  // ===== DEDUPLICATE ADJUSTMENTS =====
  // Remove duplicate adjustments based on calcx, value, and description
  const uniqueAdjustments = (computation.adjustments || []).reduce((acc, curr) => {
    const key = `${curr.calcx}|${curr.amountx}|${curr.adjustmentx || ''}`;
    if (!acc.some(item => `${item.calcx}|${item.amountx}|${item.adjustmentx || ''}` === key)) {
      acc.push(curr);
    }
    return acc;
  }, []);

  // ===== RENDER =====
  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "#f5f5f5",
      fontFamily: "'Robinsons', monospace",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }}>
      
      {/* RESPONSIVE STYLES */}
      <style>{`
        .left-side-container {
          font-size: clamp(8px, 2.5vw, 14px);
        }
        
        .left-side-container select,
        .left-side-container input,
        .left-side-container button {
          font-size: clamp(8px, 2.5vw, 14px);
        }
        
        .left-side-container .label-text {
          font-size: clamp(8px, 2.5vw, 14px);
          font-weight: bold;
        }
        
        .dropdown-item:hover {
          background-color: #e3f2fd;
        }
        
        .bundle-item-badge {
          background-color: #4caf50;
          color: white;
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 10px;
        }
        
        .scrollable-panel {
          overflow-y: auto;
        }
        
        @media (orientation: portrait) {
          @media (max-width: 379px) {
            * { font-size: 10px !important; }
            .product-info-compact { min-height: 34px !important; padding: 3px 6px !important; font-size: 10px !important; }
            select, .compact-select, .go-button, .clear-button { height: 20px !important; font-size: 9px !important; }
            .go-button { width: 28px !important; }
            .clear-button { width: 35px !important; }
            .compact-label { font-size: 9px !important; margin-bottom: 1px !important; }
            .compute-button { height: 26px !important; font-size: 10px !important; }
            .computation-header { font-size: 11px !important; }
            .computation-row span:last-child { font-size: 11px !important; }
          }
          
          @media (min-width: 380px) and (max-width: 599px) {
            * { font-size: 11px !important; }
            .product-info-compact { min-height: 38px !important; padding: 4px 8px !important; font-size: 11px !important; }
            select, .compact-select, .go-button, .clear-button { height: 22px !important; font-size: 11px !important; }
            .go-button { width: 30px !important; }
            .clear-button { width: 38px !important; }
            .compact-label { font-size: 10px !important; }
            .compute-button { height: 28px !important; font-size: 11px !important; }
            .computation-header { font-size: 12px !important; }
          }
          
          @media (min-width: 600px) and (max-width: 899px) {
            * { font-size: 14px !important; }
            .product-info-compact { min-height: 48px !important; padding: 6px 12px !important; font-size: 14px !important; }
            select, .compact-select, .go-button, .clear-button { height: 30px !important; font-size: 14px !important; }
            .go-button { width: 45px !important; }
            .clear-button { width: 55px !important; }
            .compact-label { font-size: 13px !important; margin-bottom: 3px !important; }
            .compute-button { height: 36px !important; font-size: 14px !important; }
            .computation-header { font-size: 16px !important; }
            .frozen-green-frame { padding: 10px !important; margin: 0 12px 12px 12px !important; }
          }
          
          @media (min-width: 900px) {
            * { font-size: 16px !important; }
            .product-info-compact { min-height: 56px !important; padding: 8px 16px !important; font-size: 16px !important; }
            select, .compact-select, .go-button, .clear-button { height: 36px !important; font-size: 16px !important; }
            .go-button { width: 55px !important; }
            .clear-button { width: 65px !important; }
            .compact-label { font-size: 15px !important; margin-bottom: 4px !important; }
            .compute-button { height: 42px !important; font-size: 16px !important; }
            .computation-header { font-size: 18px !important; }
            .frozen-green-frame { padding: 14px !important; margin: 0 16px 16px 16px !important; }
          }
          
          select, .compact-select {
            border: 1px solid #000 !important;
            background-color: #fff !important;
            outline: none !important;
            box-sizing: border-box !important;
            width: 100% !important;
          }
          
          .go-button, .clear-button {
            background-color: #007bff;
            color: #fff;
            border: 1px solid #000 !important;
            font-weight: bold;
            cursor: pointer;
            flex-shrink: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          .clear-button {
            background-color: #6c757d !important;
          }
          
          .compute-button {
            width: 100%;
            background-color: #28a745;
            color: #fff;
            font-weight: bold;
            cursor: pointer;
            letter-spacing: 0.5px;
            border: 1px solid #000 !important;
          }
          
          .frozen-green-frame {
            border: 1px solid #4caf50 !important;
            border-radius: 3px !important;
            background-color: #f5f5f5 !important;
          }
          
          .single-scroll-panel {
            flex: 1;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: clamp(4px, 2vh, 12px);
          }
          
          /* PARA PANTAY ANG HEIGHT NG MGA CARD */
          .single-scroll-panel > div {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
          }
          
          .single-scroll-panel .computation-card,
          .single-scroll-panel .bundle-card {
            flex: 1;
            display: flex;
            flex-direction: column;
          }
          
          .computation-card {
            background-color: #fff;
            border: 1px solid #000;
            box-shadow: 2px 2px 0 rgba(0,0,0,0.1);
          }
          
          .bundle-card {
            background-color: #f1f8e9;
            border: 1px solid #4caf50;
            box-shadow: 2px 2px 0 rgba(0,0,0,0.1);
          }
          
          .computation-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: clamp(2px, 1vh, 8px);
            padding: clamp(1px, 0.5vh, 4px) 0;
          }
          
          .computation-header {
            font-weight: bold;
            margin-bottom: clamp(4px, 2vh, 12px);
            padding: clamp(2px, 1vh, 8px);
            text-align: center;
          }
        }
        
        @media (orientation: landscape) {
          * { font-size: 11px !important; }
          select, .landscape-select { height: 25px !important; font-size: 11px !important; padding: 0 4px !important; border: 1px solid #000 !important; background-color: #fff !important; outline: none !important; box-sizing: border-box !important; width: 100% !important; }
          .landscape-select-container { border: none !important; padding: 0 !important; margin-bottom: 8px !important; }
          .landscape-label { font-size: 10px !important; font-weight: bold; margin-bottom: 2px !important; }
          .landscape-left-panel { max-width: 380px; }
          .landscape-button { height: 30px !important; font-size: 11px !important; border: 1px solid #000 !important; }
          
          /* PARA PANTAY ANG HEIGHT SA LANDSCAPE */
          .scrollable-panel {
            display: flex;
            flex-direction: column;
            height: 100%;
          }
          
          .scrollable-panel > div {
            flex: 1;
            display: flex;
            flex-direction: column;
          }
        }
        
        .fixed-height-60 {
          height: 60px;
          min-height: 60px;
          max-height: 60px;
          overflow-y: auto;
          font-size: clamp(11px, 2.5vw, 14px);
          line-height: 1.4;
          padding: 8px 12px;
          box-sizing: border-box;
        }
        
        .sticky-header {
          position: sticky;
          top: 0;
          z-index: 1000;
          background-color: #fff;
        }
      `}</style>

      {/* QR SCANNER MODAL */}
      {showScanner && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.9)", zIndex: 9999,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          padding: "20px"
        }}>
          {scannerError ? (
            <div style={{
              backgroundColor: "#f8d7da",
              border: "1px solid #f5c6cb",
              color: "#721c24",
              padding: "20px",
              borderRadius: "8px",
              textAlign: "center",
              maxWidth: "400px",
              marginBottom: "20px"
            }}>
              <div style={{ fontSize: "16px", fontWeight: "bold", marginBottom: "10px" }}>❌ Camera Error</div>
              <div style={{ fontSize: "14px", marginBottom: "20px" }}>{scannerError}</div>
              <button
                onClick={handleCloseScanner}
                style={{
                  padding: "10px 30px",
                  backgroundColor: "#dc3545", color: "white",
                  border: "none", borderRadius: "4px",
                  fontSize: "14px", fontWeight: "bold", cursor: "pointer"
                }}
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <div style={{ color: "white", fontSize: "16px", marginBottom: "20px", fontWeight: "bold", textAlign: "center" }}>
                📱 Point camera at SKU barcode/QR code
              </div>
              <div style={{
                color: "#90ee90",
                fontSize: "12px",
                marginBottom: "12px",
                fontStyle: "italic",
                textAlign: "center"
              }}>
                (Auto-switching between rear and front camera)
              </div>
              {scannerLoading && (
                <div style={{
                  color: "#ffc107",
                  fontSize: "14px",
                  marginBottom: "12px",
                  fontStyle: "italic"
                }}>
                  ⏳ Initializing camera...
                </div>
              )}
              <div id="qr-reader" style={{
                width: "300px",
                height: "300px",
                borderRadius: "8px",
                overflow: "hidden",
                border: "3px solid #ffc107",
                backgroundColor: "#000"
              }} />
              <div style={{
                color: "#aaa",
                fontSize: "12px",
                marginTop: "16px",
                textAlign: "center"
              }}>
                Make sure the QR code is within the frame
              </div>
              <button
                onClick={handleCloseScanner}
                style={{
                  marginTop: "20px", padding: "12px 40px",
                  backgroundColor: "#dc3545", color: "white",
                  border: "none", borderRadius: "4px",
                  fontSize: "14px", fontWeight: "bold", cursor: "pointer"
                }}
              >
                Cancel Scan
              </button>
            </>
          )}
        </div>
      )}

      {/* Store Dialog */}
      <StoreDialog
        show={userInfo.showStoreDialog}
        storeInputValue={storeInputValue}
        onStoreInputChange={setStoreInputValue}
        onSubmit={handleStoreCodeSubmit}
        onCancel={() => {
          userInfo.setShowStoreDialog(false);
          setStoreInputValue("");
        }}
        isPortrait={orientation.isPortrait}
        screenSize={orientation.screenSize}
      />

      {/* Message Dialog */}
      <MessageDialog
        show={message.show}
        message={message.text}
        type={message.type}
        onClose={() => setMessage({ show: false, text: "", type: "" })}
        isPortrait={orientation.isPortrait}
        screenSize={orientation.screenSize}
      />

      {/* Sticky Header */}
      <SearchHeader
        searchTerm={skuSearch.searchTerm}
        onSearchChange={skuSearch.handleSearchChange}
        onSearchFocus={skuSearch.handleSearchFocus}
        showDropdown={skuSearch.showDropdown}
        filteredSkuList={skuSearch.filteredSkuList}
        onSkuSelect={(selectedSku) => handleSkuSelect(selectedSku)}
        onGoClick={handleGoClick}
        onClearClick={handleClearClick}
        loading={promoData.loading}
        filterStoreCode={userInfo.filterStoreCode}
        userDeptType={userInfo.userDeptType}
        onStoreCodeEdit={() => userInfo.setShowStoreDialog(true)}
        onLogoClick={handleBackToPCView}
        isPortrait={orientation.isPortrait}
        screenSize={orientation.screenSize}
        disabled={!userInfo.filterStoreCode || promoData.loading}
        onScanClick={handleOpenScanner}
        onEnterPress={handleGoClick}
        inputRef={searchInputRef}
      />

      {/* Hidden SKU input */}
      <input type="hidden" value={sku} readOnly />

      {/* ===== MAIN CONTENT ===== */}
      {orientation.isPortrait ? (
        /* ===== PORTRAIT MODE ===== */
        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          width: '100%',
        }}>
          
          {/* FROZEN GREEN FRAME */}
          {productInfo && (
            <div className="frozen-green-frame" style={{
              padding: orientation.getResponsiveValue('10px', '12px', '14px', '18px'),
              margin: orientation.getResponsiveValue('6px 4px 14px 4px', '8px 6px 16px 6px', '10px 10px 18px 10px', '12px 14px 20px 14px'),
              width: '100%',
              boxSizing: 'border-box',
            }}>
              
              {/* PRODUCT INFO */}
              <div style={{ 
                backgroundColor: "#fff3cd",
                border: "1px solid #ffeeba",
                textAlign: "center",
                padding: orientation.getResponsiveValue('6px 8px', '8px 10px', '10px 12px', '12px 16px'),
                fontSize: orientation.getResponsiveFontSize(),
                marginBottom: '8px',
                wordBreak: "break-word",
              }}>
                <div style={{ 
                  fontWeight: "bold",
                  color: "#856404",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word"
                }}>
                  {productInfo.c9 && <span>{productInfo.c9} </span>}
                  {productInfo.c221 && <span>{productInfo.c221}</span>}
                </div>
                {productInfo.c10 && (
                  <div style={{
                    fontWeight: "bold",
                    color: "#856404",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word"
                  }}>
                    {productInfo.c10}
                  </div>
                )}
                {productInfo.c11 && (
                  <div style={{ 
                    color: "#6c757d",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    borderTop: "1px solid #ffeeba",
                    marginTop: "2px",
                    paddingTop: "2px",
                  }}>
                    {productInfo.c11}
                  </div>
                )}
              </div>

              {/* PROMO TYPE SELECTOR */}
              <div style={{ marginBottom: '10px' }}>
                <PromoTypeSelector
                  availablePromoTypes={promoData.availablePromoTypes}
                  selectedPromoType={promoData.selectedPromoType}
                  onPromoTypeChange={handlePromoTypeChange}
                  shouldHide={shouldHidePromoType()}
                  loading={promoData.loading}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                />
              </div>

              {/* BUNDLE SELECTOR */}
              <div style={{ marginBottom: '10px' }}>
                <BundleSelector
                  bundleGroupOptions={promoData.bundleGroupOptions}
                  selectedBundleGroup={promoData.selectedBundleGroup}
                  onBundleGroupChange={handleBundleGroupSelect}
                  bundleGroupLoading={promoData.bundleGroupLoading}
                  bundleItemOptions={promoData.bundleItemOptions}
                  selectedBundleItem={promoData.selectedBundleItem}
                  onBundleItemChange={handleBundleItemSelect}
                  bundleItemLoading={promoData.bundleItemLoading}
                  selectedPromoType={promoData.selectedPromoType}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                />
              </div>

              {/* MOP SELECTOR */}
              <div style={{ marginBottom: '10px' }}>
                <MOPSelector
                  availableMOPs={promoData.availableMOPs}
                  selectedMOP={promoData.selectedMOP}
                  onMOPChange={handleMOPChange}
                  selectedPromoType={promoData.selectedPromoType}
                  selectedBundleItem={promoData.selectedBundleItem}
                  loading={promoData.loading}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                />
              </div>

              {/* COMPUTE BUTTON */}
              {false && promoData.selectedPromoType && promoData.selectedMOP && (
                <button
                  onClick={handleCompute}
                  disabled={promoData.loading}
                  className="compute-button"
                  style={{
                    width: "100%",
                    backgroundColor: "#28a745",
                    color: "#fff",
                    fontWeight: "bold",
                    cursor: "pointer",
                    letterSpacing: "0.5px",
                    opacity: promoData.loading ? 0.5 : 1,
                    border: "1px solid #000",
                    height: orientation.getResponsiveHeight(),
                    fontSize: orientation.getResponsiveFontSize(),
                    marginTop: orientation.getResponsiveMargin(),
                  }}
                >
                  🔍 COMPUTE
                </button>
              )}
            </div>
          )}

          {/* SINGLE SCROLLABLE PANEL - MAY FLEX PARA PANTAY ANG HEIGHT */}
          <div className="single-scroll-panel" style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            padding: `0 ${orientation.getResponsiveValue('4px', '6px', '10px', '14px')} ${orientation.getResponsiveValue('4px', '6px', '10px', '14px')}`,
            gap: orientation.getResponsiveValue('4px', '6px', '10px', '14px'),
          }}>
            
            {/* MAIN COMPUTATION CARD - Hide if child has content but parent doesn't */}
            {!(shouldShowBundleItemCard && !computation.calculations) && (
              <div style={{ flexShrink: 0 }}>
                <ComputationCard
                  calculations={computation.calculations}
                  adjustments={uniqueAdjustments}
                  selectedMOP={promoData.selectedMOP}
                  shouldShowMonthly={computation.shouldShowMonthly(promoData.selectedMOP, computation.calculations)}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                  productInfo={productInfo}
                />
              </div>
            )}

            {/* BUNDLE ITEM CARD - RENDER ONLY IF RELEVANT, takes parent position if parent has no content */}
            {shouldShowBundleItemCard && (
              <div style={{ flexShrink: 0 }}>
                <BundleItemCard
                  show={computation.showBundleItemPanel}
                  bundleItemProduct={computation.bundleItemProduct}
                  bundleItemCalculations={computation.bundleItemCalculations}
                  bundleItemAdjustments={computation.bundleItemAdjustments}
                  bundleItemFreedisplay={computation.bundleItemFreedisplay}
                  selectedMOP={promoData.selectedMOP}
                  shouldShowMonthly={computation.shouldShowBundleItemMonthly(promoData.selectedMOP, computation.bundleItemCalculations)}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                  childRelevant={computation.bundleItemChildRelevant || false}
                  childBreakdown={computation.bundleItemCalculations?.breakdown?.child}
                  parentBreakdown={computation.bundleItemCalculations?.breakdown?.parent}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ===== LANDSCAPE MODE ===== */
        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "row",
          padding: "14px",
          gap: "14px",
          overflow: "hidden",
        }}>
          
          {/* LEFT COLUMN */}
          <div className="landscape-left-panel" style={{
            width: "auto",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            maxWidth: "380px",
          }}>
            
            {/* GREEN FRAME */}
            {productInfo && (
              <div style={{
                border: "2px solid #4caf50",
                borderRadius: "4px",
                padding: "12px",
                backgroundColor: "#f5f5f5",
              }}>
                
                {/* PRODUCT INFO */}
                <div style={{ 
                  backgroundColor: "#fff3cd",
                  border: "1px solid #ffeeba",
                  padding: "8px 10px",
                  borderRadius: "4px",
                  textAlign: "center",
                  marginBottom: "10px",
                }}>
                  <div style={{ 
                    fontWeight: "bold",
                    color: "#856404",
                    fontSize: "11px",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word"
                  }}>
                    {productInfo.c9 && <span>{productInfo.c9} </span>}
                    {productInfo.c221 && <span>{productInfo.c221}</span>}
                  </div>
                  {productInfo.c10 && (
                    <div style={{
                      fontWeight: "bold",
                      color: "#856404",
                      fontSize: "11px",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word"
                    }}>
                      {productInfo.c10}
                    </div>
                  )}
                  {productInfo.c11 && (
                    <div style={{ 
                      color: "#6c757d",
                      fontSize: "11px",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      borderTop: "1px solid #ffeeba",
                      marginTop: "2px",
                      paddingTop: "2px",
                    }}>
                      {productInfo.c11}
                    </div>
                  )}
                </div>

                {/* PROMO TYPE SELECTOR */}
                <PromoTypeSelector
                  availablePromoTypes={promoData.availablePromoTypes}
                  selectedPromoType={promoData.selectedPromoType}
                  onPromoTypeChange={handlePromoTypeChange}
                  shouldHide={shouldHidePromoType()}
                  loading={promoData.loading}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                />

                {/* BUNDLE SELECTOR */}
                <BundleSelector
                  bundleGroupOptions={promoData.bundleGroupOptions}
                  selectedBundleGroup={promoData.selectedBundleGroup}
                  onBundleGroupChange={handleBundleGroupSelect}
                  bundleGroupLoading={promoData.bundleGroupLoading}
                  bundleItemOptions={promoData.bundleItemOptions}
                  selectedBundleItem={promoData.selectedBundleItem}
                  onBundleItemChange={handleBundleItemSelect}
                  bundleItemLoading={promoData.bundleItemLoading}
                  selectedPromoType={promoData.selectedPromoType}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                />

                {/* MOP SELECTOR */}
                <MOPSelector
                  availableMOPs={promoData.availableMOPs}
                  selectedMOP={promoData.selectedMOP}
                  onMOPChange={handleMOPChange}
                  selectedPromoType={promoData.selectedPromoType}
                  selectedBundleItem={promoData.selectedBundleItem}
                  loading={promoData.loading}
                  isPortrait={orientation.isPortrait}
                  screenSize={orientation.screenSize}
                />

                {/* COMPUTE BUTTON */}
                {false && promoData.selectedPromoType && promoData.selectedMOP && (
                  <button
                    onClick={handleCompute}
                    disabled={promoData.loading}
                    className="landscape-button"
                    style={{
                      width: "100%",
                      height: "30px",
                      backgroundColor: "#28a745",
                      color: "#fff",
                      fontSize: "11px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      letterSpacing: "0.5px",
                      opacity: promoData.loading ? 0.5 : 1,
                      border: "1px solid #000",
                      marginTop: "8px",
                    }}
                  >
                    🔍 COMPUTE
                  </button>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN - TWO PANELS */}
          <div style={{
            flex: 2,
            display: "flex",
            flexDirection: "row",
            gap: "14px",
            overflow: "hidden",
          }}>
            
            {/* PANEL 1: MAIN COMPUTATION */}
            {computation.calculations && (
              <div style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }}>
                <div className="scrollable-panel" style={{
                  flex: 1,
                  backgroundColor: "#fff",
                  border: "2px solid #000",
                  padding: "12px",
                  boxShadow: "4px 4px 0 rgba(0,0,0,0.1)",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                }}>
                  <ComputationCard
                    calculations={computation.calculations}
                    adjustments={uniqueAdjustments}
                    selectedMOP={promoData.selectedMOP}
                    shouldShowMonthly={computation.shouldShowMonthly(promoData.selectedMOP, computation.calculations)}
                    isPortrait={orientation.isPortrait}
                    screenSize={orientation.screenSize}
                    productInfo={productInfo}
                  />
                </div>
              </div>
            )}

            {/* PANEL 2: BUNDLE ITEM DETAILS - RENDER ONLY IF RELEVANT */}
            {shouldShowBundleItemCard && (
              <div style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }}>
                <div className="scrollable-panel" style={{
                  flex: 1,
                  backgroundColor: "#f1f8e9",
                  border: "2px solid #4caf50",
                  padding: "12px",
                  boxShadow: "4px 4px 0 rgba(0,0,0,0.1)",
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                }}>
                  <BundleItemCard
                    show={true}
                    bundleItemProduct={computation.bundleItemProduct}
                    bundleItemCalculations={computation.bundleItemCalculations}
                    bundleItemAdjustments={computation.bundleItemAdjustments}
                    bundleItemFreedisplay={computation.bundleItemFreedisplay}
                    selectedMOP={promoData.selectedMOP}
                    shouldShowMonthly={computation.shouldShowBundleItemMonthly(promoData.selectedMOP, computation.bundleItemCalculations)}
                    isPortrait={orientation.isPortrait}
                    screenSize={orientation.screenSize}
                    childRelevant={computation.bundleItemChildRelevant || false}
                    childBreakdown={computation.bundleItemCalculations?.breakdown?.child}
                    parentBreakdown={computation.bundleItemCalculations?.breakdown?.parent}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FREEDISPLAY (MAIN) */}
      <FreeDisplay
        freedisplay={freedisplay}
        isPortrait={orientation.isPortrait}
        screenSize={orientation.screenSize}
      />

      {/* FOOTER */}
      <Footer
        sku={sku}
        filterStoreCode={userInfo.filterStoreCode}
        promoStartDate={promoStartDate}
        promoEndDate={promoEndDate}
        selectedPromoType={promoData.selectedPromoType}
        selectedBundleItem={promoData.selectedBundleItem}
        isPortrait={orientation.isPortrait}
        screenSize={orientation.screenSize}
      />
    </div>
  );
}