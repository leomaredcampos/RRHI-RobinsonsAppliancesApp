// useSkuSearch.js - Custom hook for SKU search and filtering

import { useState, useEffect } from "react";
import { API_BASE } from "./constants";

export default function useSkuSearch(filterStoreCode) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [skuList, setSkuList] = useState([]);
  const [filteredSkuList, setFilteredSkuList] = useState([]);

  // ===== FETCH SKU LIST =====
  useEffect(() => {
    console.log("🔍 useSkuSearch effect triggered with filterStoreCode:", filterStoreCode);
    
    if (!filterStoreCode || filterStoreCode.trim() === "") {
      console.log("⚠️ useSkuSearch: filterStoreCode is empty, clearing SKU list");
      setSkuList([]);
      setFilteredSkuList([]);
      return;
    }
    
    const fetchSkuList = async () => {
      try {
        console.log(`📡 Fetching SKUs for store: ${filterStoreCode}`);
        const response = await fetch(`${API_BASE}/api/piamobile/get-sku-list?storeCode=${filterStoreCode}`);
        const data = await response.json();
        
        if (data.success && data.skuList) {
          setSkuList(data.skuList);
          console.log(`✅ Loaded ${data.skuList.length} SKUs for store ${filterStoreCode}`);
        }
      } catch (error) {
        console.error("Error fetching SKU list:", error);
      }
    };
    
    fetchSkuList();
  }, [filterStoreCode]);

  // ===== FILTER SKU LIST BASED ON SEARCH TERM =====
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredSkuList([]);
      return;
    }
    
    const filtered = skuList.filter(item => 
      (item.displayfield && item.displayfield.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase()))
    ).slice(0, 10);
    
    setFilteredSkuList(filtered);
  }, [searchTerm, skuList]);

  // ===== HANDLE SEARCH CHANGE =====
  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setShowDropdown(true);
  };

  // ===== HANDLE SEARCH FOCUS =====
  const handleSearchFocus = () => {
    setShowDropdown(true);
  };

  // ===== HANDLE SKU SELECT =====
  const handleSkuSelect = (selectedSku, onSkuSelected) => {
    console.log("✅ SKU selected:", selectedSku);
    setSearchTerm("");
    setShowDropdown(false);
    
    if (onSkuSelected) {
      onSkuSelected(selectedSku);
    }
  };

  // ===== CLEAR SEARCH =====
  const clearSearch = () => {
    setSearchTerm("");
    setShowDropdown(false);
    setFilteredSkuList([]);
  };

  // ===== EXPOSE =====
  return {
    searchTerm,
    setSearchTerm,
    showDropdown,
    filteredSkuList,
    handleSearchChange,
    handleSearchFocus,
    handleSkuSelect,
    clearSearch
  };
}
