// src/hooks/PIAPCView/usePCData.js
// Custom hook for all data fetching, filtering, and pagination logic
// AUTO-SET: Store department automatically selects user's store code
// UPDATED: Accepts user object as parameter

import { useState, useCallback, useRef, useEffect } from "react";
import API_CONFIG from '../../../config/api.config.js';
import { VISIBLE_ROWS, MIN_FETCH_INTERVAL, MODULE_NAME } from './constants';

const usePCData = (user) => {
  // ========== DATA STATES ==========
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [error, setError] = useState(null);

  // ========== FILTER OPTIONS STATES ==========
  const [storeCodes, setStoreCodes] = useState([]);
  const [promoTypes, setPromoTypes] = useState([]);
  const [skuOptions, setSkuOptions] = useState([]);
  const [specificationOptions, setSpecificationOptions] = useState([]);
  const [sheetNameOptions, setSheetNameOptions] = useState([]);
  const [currentDate, setCurrentDate] = useState("");

  // ========== SELECTED FILTERS ==========
  const [selectedStoreCodes, setSelectedStoreCodes] = useState([]);
  const [selectedPromoTypes, setSelectedPromoTypes] = useState([]);
  const [selectedSku, setSelectedSku] = useState("");
  const [selectedSpecification, setSelectedSpecification] = useState("");
  const [promoNoSearch, setPromoNoSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("active");
  const [selectedSheetName, setSelectedSheetName] = useState("");

  // ========== REFS FOR FETCH CONTROL ==========
  const isFetchingRef = useRef(false);
  const abortControllerRef = useRef(null);
  const lastFetchTimeRef = useRef(0);

  // ========== HELPER FUNCTIONS ==========
  const isValidValue = (value) => {
    if (!value && value !== 0) return false;
    const trimmed = value.toString().trim();
    return trimmed !== '' && 
           trimmed !== '-' && 
           trimmed !== '0' && 
           trimmed.toLowerCase() !== 'null' &&
           trimmed.toLowerCase() !== '- hets';
  };

  const getUserEmail = () => {
    // Try from user prop first, then localStorage
    if (user?.email) return user.email;
    
    try {
      const possibleKeys = ['userInfo', 'currentUser', 'user'];
      for (const key of possibleKeys) {
        const saved = localStorage.getItem(key);
        if (saved) {
          const user = JSON.parse(saved);
          return user.email || user.EmailAddress || user.mail || user.username || '';
        }
      }
    } catch (e) {
      console.log('Error parsing user info from localStorage', e);
    }
    return '';
  };

  // ========== AUTO-SELECT STORE CODE ON MOUNT ==========
  useEffect(() => {
    if (user?.deptType === "Store" && user?.userStoreCode && selectedStoreCodes.length === 0) {
      console.log(`🏬 Store department detected, auto-selecting store code: ${user.userStoreCode}`);
      setSelectedStoreCodes([user.userStoreCode]);
    }
  }, [user, selectedStoreCodes.length]);

  // ========== FETCH FILTER OPTIONS ==========
  const fetchFilterOptions = useCallback(async () => {
    try {
      const email = getUserEmail();
      console.log(`📡 Fetching filter options with email: ${email}`);
      
      const url = API_CONFIG.buildDirectUrl(
        'FILTER_OPTIONS',
        {},
        {
          email: email,
          module: MODULE_NAME
        }
      );
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn(`❌ Filter options HTTP ${response.status}`);
        return;
      }
      
      const result = await response.json();
      if (result.success) {
        const storeOptions = (result.storeCodes || []).map(code => ({
          value: code,
          label: code
        }));
        
        const promoTypeOptions = (result.promoTypes || []).map(type => ({
          value: type,
          label: type
        }));
        
        const skuOptions = (result.c9Options || []).map(c9 => ({
          value: c9,
          label: c9
        }));
        
        setStoreCodes(storeOptions);
        setPromoTypes(promoTypeOptions);
        setSkuOptions(skuOptions);
        setCurrentDate(result.currentDate || "");
        
        console.log("✅ Filter options loaded, deptType:", result.deptType);

        // Trigger initial data fetch after options are loaded
        setTimeout(() => {
          fetchData(1, false);
        }, 100);
      }
    } catch (error) {
      console.error("❌ Error fetching filter options:", error);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ========== FETCH SPECIFICATION OPTIONS ==========
  const fetchSpecificationOptions = useCallback(async () => {
    try {
      const email = getUserEmail();
      
      const url = API_CONFIG.buildDirectUrl(
        'c222_OPTIONS',
        {},
        {
          storeCodes: selectedStoreCodes.length > 0 ? selectedStoreCodes.join(',') : undefined,
          promoNo: promoNoSearch.trim() || undefined,
          promoTypes: selectedPromoTypes.length > 0 ? selectedPromoTypes.join(',') : undefined,
          status: selectedStatus !== "active" ? selectedStatus : undefined,
          email: email,
          module: MODULE_NAME
        }
      );

      const response = await fetch(url);
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const specOptions = (result.c222Values || []).map(value => ({
            value: value,
            label: value
          }));
          setSpecificationOptions(specOptions);
        }
      }
    } catch (error) {
      console.log("⚠️ Specification options fetch error (silently ignored):", error.message);
    }
  }, [selectedStoreCodes, selectedPromoTypes, promoNoSearch, selectedStatus]);

  // ========== MAIN DATA FETCH ==========
  const fetchData = useCallback(async (page, isAppend = false) => {
    const now = Date.now();
    if (now - lastFetchTimeRef.current < MIN_FETCH_INTERVAL) {
      console.log('⏳ Skipping fetch - cooldown period');
      return;
    }
    
    if (isFetchingRef.current) return;

    try {
      isFetchingRef.current = true;
      lastFetchTimeRef.current = now;
      
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();
      
      if (isAppend) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      
      setError(null);

      const email = getUserEmail();
      
      const url = API_CONFIG.buildDirectUrl(
        'PC_DATA',
        {},
        {
          page: page.toString(),
          limit: VISIBLE_ROWS.toString(),
          email: email || '',
          module: MODULE_NAME,
          storeCodes: selectedStoreCodes.length > 0 ? selectedStoreCodes.join(',') : undefined,
          promoNo: promoNoSearch.trim() || undefined,
          promoTypes: selectedPromoTypes.length > 0 ? selectedPromoTypes.join(',') : undefined,
          c9: selectedSku.trim() || undefined,
          c222: selectedSpecification.trim() || undefined,
          status: selectedStatus !== "active" ? selectedStatus : undefined,
          sheetname: selectedSheetName.trim() || undefined
        }
      );

      console.log(`📡 Fetching page ${page} (${VISIBLE_ROWS} records) - Append: ${isAppend}`);
      
      let response;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          response = await fetch(url, {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            signal: abortControllerRef.current.signal
          });
          break;
        } catch (fetchError) {
          retryCount++;
          if (retryCount === maxRetries) {
            console.log('⚠️ Max retries reached, continuing silently');
            isFetchingRef.current = false;
            setLoading(false);
            setLoadingMore(false);
            return;
          }
          console.log(`🔄 Retry ${retryCount}/${maxRetries} - Connection issue`);
          await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
        }
      }
      
      if (!response || !response.ok) {
        console.log('⚠️ Server response error, continuing silently');
        isFetchingRef.current = false;
        setLoading(false);
        setLoadingMore(false);
        return;
      }
      
      const result = await response.json();
      
      if (result.success) {
        const newData = result.data || [];
        
        console.log(`✅ Received ${newData.length} records from backend`);
        
        if (isAppend) {
          setAllData(prev => [...prev, ...newData]);
          setCurrentPage(page);
        } else {
          setAllData(newData);
          setCurrentPage(1);
        }
        
        setTotalRecords(result.pagination?.totalRecords || 0);
        
        // Update dynamic filter options from new data
        const specValues = [...new Set(
          newData
            .flatMap(row => {
              const specs = [];
              if (isValidValue(row.c222)) specs.push(row.c222.toString().trim());
              if (isValidValue(row.c10)) specs.push(row.c10.toString().trim());
              if (isValidValue(row.c11)) specs.push(row.c11.toString().trim());
              return specs;
            })
            .filter(spec => spec !== undefined && spec !== null && spec !== '')
            .sort()
        )].map(value => ({ value, label: value }));
        
        const skuValues = [...new Set(
          newData
            .map(row => row.c9)
            .filter(c9 => isValidValue(c9))
            .sort()
        )].map(value => ({ value, label: value }));
        
        const sheetNames = [...new Set(
          newData
            .map(row => row.sheetname)
            .filter(name => isValidValue(name))
            .sort()
        )].map(value => ({ value, label: value }));
        
        setSpecificationOptions(prev => {
          const combined = [...prev, ...specValues];
          const unique = Array.from(new Map(combined.map(item => [item.value, item])).values());
          return unique;
        });
        
        setSkuOptions(prev => {
          const combined = [...prev, ...skuValues];
          const unique = Array.from(new Map(combined.map(item => [item.value, item])).values());
          return unique;
        });
        
        setSheetNameOptions(sheetNames);
        
        console.log(`✅ Loaded ${newData.length} records, total in memory: ${allData.length + newData.length}`);
        
      } else {
        console.log('⚠️ Server returned unsuccessful response, continuing silently');
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('✅ Request cancelled - new scroll detected');
        return;
      }
      
      console.log('⚠️ Fetch error silently swallowed:', error.message);
      
      if (!isAppend) {
        setAllData([]);
      }
    } finally {
      if (isAppend) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
      
      setTimeout(() => {
        isFetchingRef.current = false;
      }, 500);
    }
  }, [selectedStoreCodes, selectedPromoTypes, selectedSku, selectedSpecification, promoNoSearch, selectedStatus, selectedSheetName]);

  // ========== FILTER ACTIONS ==========
  const applyFilters = useCallback(() => {
    console.log('🔍 Applying filters...');
    fetchData(1, false);
  }, [fetchData]);

  const clearFiltersOnly = useCallback(() => {
    setSelectedPromoTypes([]);
    setSelectedSku("");
    setSelectedSpecification("");
    setPromoNoSearch("");
    setStartDate("");
    setEndDate("");
    setSelectedStatus("active");
    setSelectedSheetName("");
    
    // Keep store code selection for Store Department
    if (user?.deptType !== "Store") {
      setSelectedStoreCodes([]);
    }
    
    fetchData(1, false);
  }, [fetchData, user]);

  const clearAllFilters = useCallback(() => {
    setSelectedStoreCodes([]);
    setSelectedPromoTypes([]);
    setSelectedSku("");
    setSelectedSpecification("");
    setPromoNoSearch("");
    setStartDate("");
    setEndDate("");
    setSelectedStatus("active");
    setSelectedSheetName("");
    
    // Re-apply store code for Store Department after clearing all
    if (user?.deptType === "Store" && user?.userStoreCode) {
      setSelectedStoreCodes([user.userStoreCode]);
    }
    
    fetchData(1, false);
  }, [fetchData, user]);

  const handleRefresh = useCallback(() => {
    console.log('🔄 Refreshing data...');
    fetchData(1, false);
  }, [fetchData]);

  const testConnection = useCallback(async () => {
    try {
      const email = getUserEmail();
      
      const url = API_CONFIG.buildDirectUrl(
        'TEST_CONNECTION',
        {},
        {
          email: email,
          module: MODULE_NAME
        }
      );
      
      const response = await fetch(url);
      const result = await response.json();
      console.log("🔗 Connection test:", result);
      alert(`Connection Test:\n- Total Records: ${totalRecords}\n- Loaded in Memory: ${allData.length}`);
    } catch (error) {
      console.error("Connection test failed:", error);
      alert("Connection failed. Check backend.");
    }
  }, [allData.length, totalRecords]);

  // ========== DERIVED VALUES ==========
  const hasMoreRecords = allData.length < totalRecords;

  return {
    // Data
    allData,
    loading,
    loadingMore,
    currentPage,
    totalRecords,
    error,
    hasMoreRecords,
    
    // Filter options
    storeCodes,
    promoTypes,
    skuOptions,
    specificationOptions,
    sheetNameOptions,
    currentDate,
    
    // Selected filters
    selectedStoreCodes,
    setSelectedStoreCodes,
    selectedPromoTypes,
    setSelectedPromoTypes,
    selectedSku,
    setSelectedSku,
    selectedSpecification,
    setSelectedSpecification,
    promoNoSearch,
    setPromoNoSearch,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    selectedStatus,
    setSelectedStatus,
    selectedSheetName,
    setSelectedSheetName,
    
    // Functions
    fetchData,
    fetchFilterOptions,
    fetchSpecificationOptions,
    applyFilters,
    clearFiltersOnly,
    clearAllFilters,
    handleRefresh,
    testConnection
  };
};

export default usePCData;