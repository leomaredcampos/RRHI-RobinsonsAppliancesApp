"use client";

import React, { useEffect, useState, useRef } from "react";
import * as XLSX from "xlsx";
import API_CONFIG from "../../../../config/api.config.js";

const BACKEND_URL = API_CONFIG.getBaseUrl();

// ==========================
// MESSAGE BOX COMPONENT
// ==========================
const MessageBox = ({ 
  type = 'info', 
  title, 
  message, 
  onClose, 
  show = false,
  onConfirm = null
}) => {
  if (!show) return null;

  const typeStyles = {
    success: { bg: '#d4edda', border: '#c3e6cb', color: '#155724', icon: '✅' },
    error: { bg: '#f8d7da', border: '#f5c6cb', color: '#721c24', icon: '❌' },
    warning: { bg: '#fff3cd', border: '#ffeaa7', color: '#856404', icon: '⚠️' },
    info: { bg: '#d1ecf1', border: '#bee5eb', color: '#0c5460', icon: 'ℹ️' }
  };

  const style = typeStyles[type] || typeStyles.info;

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        maxWidth: '500px',
        width: '100%',
        overflow: 'hidden'
      }}>
        <div style={{
          backgroundColor: style.bg,
          padding: '16px 20px',
          borderBottom: `2px solid ${style.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '20px' }}>{style.icon}</span>
          <span style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            color: style.color 
          }}>
            {title}
          </span>
        </div>
        
        <div style={{ padding: '20px', maxHeight: '300px', overflowY: 'auto' }}>
          <div style={{ 
            whiteSpace: 'pre-line',
            lineHeight: '1.5',
            color: '#333',
            fontSize: '14px'
          }}>
            {message}
          </div>
        </div>
        
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid #eee',
          display: 'flex',
          justifyContent: onConfirm ? 'space-between' : 'flex-end',
          gap: '10px'
        }}>
          {onConfirm && (
            <button
              onClick={onConfirm}
              style={{
                padding: '8px 20px',
                backgroundColor: type === 'error' ? '#dc3545' : 
                                type === 'warning' ? '#ffc107' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                minWidth: '80px'
              }}
            >
              OK
            </button>
          )}
          
          <button
            onClick={onClose}
            style={{
              padding: '8px 20px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              minWidth: '80px'
            }}
          >
            {onConfirm ? 'Cancel' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================
// COMBO BOX COMPONENTS
// ==========================
const CustomMultiComboBox = ({ 
  selectedValues = [], 
  onChange, 
  options = [], 
  placeholder = "Select...",
  disabled = false 
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [filteredOptions, setFilteredOptions] = useState([]);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (filterText.trim() === "") {
      setFilteredOptions(options || []);
    } else {
      const filtered = (options || []).filter(option =>
        option.label.toLowerCase().includes(filterText.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  }, [filterText, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
        setFilterText("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleContainerClick = () => {
    if (!disabled) {
      setShowDropdown(!showDropdown);
      if (!showDropdown && inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  const handleOptionToggle = (optionValue) => {
    const newSelected = selectedValues.includes(optionValue)
      ? selectedValues.filter(val => val !== optionValue)
      : [...selectedValues, optionValue];
    onChange(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedValues.length === options.length) onChange([]);
    else onChange(options.map(opt => opt.value));
  };

  const handleClearAll = () => {
    onChange([]);
    setFilterText("");
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) return placeholder;
    if (selectedValues.length === 1) {
      const selected = options.find(opt => opt.value === selectedValues[0]);
      return selected ? selected.label : "1 selected";
    }
    return `${selectedValues.length} selected`;
  };

  const allSelected = options.length > 0 && selectedValues.length === options.length;

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "4px 25px 4px 4px",
          fontSize: "11px",
          border: "1px solid #ccc",
          borderRadius: "3px",
          backgroundColor: disabled ? "#f0f0f0" : "white",
          color: selectedValues.length > 0 ? "black" : "#999",
          height: "28px",
          minHeight: "28px",
          boxSizing: "border-box",
          cursor: disabled ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis"
        }}
      >
        {selectedValues.length === 0 ? (
          <span style={{ fontStyle: "italic", color: "#666" }}>{placeholder}</span>
        ) : (
          <span style={{ color: "black", fontWeight: "500" }}>{getDisplayText()}</span>
        )}
        
        {selectedValues.length > 0 && !disabled && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleClearAll(); }}
            style={{
              position: "absolute", right: "5px", top: "50%",
              transform: "translateY(-50%)", background: "none", border: "none",
              color: "#666", fontSize: "16px", cursor: "pointer",
              padding: "0", width: "18px", height: "18px",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "50%"
            }}
          >×</button>
        )}
      </div>

      {showDropdown && (
        <div style={{
          position: "absolute", width: "100%", maxWidth: "280px",
          backgroundColor: "white", border: "1px solid #ccc", borderRadius: "3px",
          zIndex: 10050, maxHeight: "280px", overflow: "hidden",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)", marginTop: "2px",
          display: "flex", flexDirection: "column", fontSize: "11px"
        }}>
          <div style={{ padding: "6px 8px", backgroundColor: "#f5f5f5", borderBottom: "1px solid #eee" }}>
            <input
              ref={inputRef} type="text" value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Type to filter..."
              style={{
                width: "100%", padding: "4px 6px", fontSize: "11px",
                border: "1px solid #ccc", borderRadius: "3px",
                backgroundColor: "white", color: "black",
                boxSizing: "border-box", height: "28px"
              }}
              autoFocus
            />
          </div>

          <div style={{ display: "flex", borderBottom: "1px solid #eee", fontSize: "11px" }}>
            <div onClick={handleSelectAll} style={{ flex: 1, padding: "8px 10px", cursor: "pointer",
              backgroundColor: "#f5f5f5", display: "flex", alignItems: "center",
              fontSize: "11px", borderRight: "1px solid #eee" }}>
              <input type="checkbox" checked={allSelected} onChange={() => null} 
                style={{ marginRight: "6px", cursor: "pointer" }} />
              <span style={{ color: "black", fontWeight: "bold" }}>
                {allSelected ? "Deselect All" : "Select All"}
              </span>
            </div>
            <div onClick={handleClearAll} style={{ flex: 1, padding: "8px 10px", cursor: "pointer",
              backgroundColor: "#f5f5f5", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "11px" }}>
              <span style={{ color: "#dc3545", fontWeight: "bold" }}>Clear All</span>
            </div>
          </div>
          
          <div style={{ overflowY: "auto", maxHeight: "200px", fontSize: "11px" }}>
            {filteredOptions.length > 0 ? filteredOptions.map((option, index) => (
              <div key={index} onClick={() => handleOptionToggle(option.value)}
                style={{ padding: "6px 6px 6px 10px", fontSize: "11px", color: "black",
                  cursor: "pointer", backgroundColor: selectedValues.includes(option.value) ? "#e0e0e0" : "white",
                  borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                  display: "flex", alignItems: "center", minHeight: "32px" }}>
                <input type="checkbox" checked={selectedValues.includes(option.value)} 
                  onChange={() => null} style={{ marginRight: "6px", cursor: "pointer" }} />
                {option.label}
              </div>
            )) : (
              <div style={{ padding: "10px", textAlign: "center", color: "#666", fontSize: "11px" }}>
                {filterText ? "No matches" : "No options"}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================
// SINGLE SELECT COMBO BOX FOR PROMO TYPE
// ==========================
const CustomSingleSelectComboBox = ({ 
  selectedValue = "", 
  onChange, 
  options = [], 
  placeholder = "Select...",
  disabled = false 
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [filteredOptions, setFilteredOptions] = useState([]);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (filterText.trim() === "") {
      setFilteredOptions(options || []);
    } else {
      const filtered = (options || []).filter(option =>
        option.label.toLowerCase().includes(filterText.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  }, [filterText, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
        setFilterText("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleContainerClick = () => {
    if (!disabled) {
      setShowDropdown(!showDropdown);
      if (!showDropdown && inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  const handleOptionSelect = (optionValue) => {
    onChange(optionValue);
    setShowDropdown(false);
    setFilterText("");
  };

  const handleClear = () => {
    onChange("");
    setFilterText("");
  };

  const getDisplayText = () => {
    if (!selectedValue) return placeholder;
    const selected = options.find(opt => opt.value === selectedValue);
    return selected ? selected.label : placeholder;
  };

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "4px 25px 4px 4px",
          fontSize: "11px",
          border: "1px solid #ccc",
          borderRadius: "3px",
          backgroundColor: disabled ? "#f0f0f0" : "white",
          color: selectedValue ? "black" : "#999",
          height: "28px",
          minHeight: "28px",
          boxSizing: "border-box",
          cursor: disabled ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis"
        }}
      >
        {!selectedValue ? (
          <span style={{ fontStyle: "italic", color: "#666" }}>{placeholder}</span>
        ) : (
          <span style={{ color: "black", fontWeight: "500" }}>{getDisplayText()}</span>
        )}
        
        {selectedValue && !disabled && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleClear(); }}
            style={{
              position: "absolute", right: "5px", top: "50%",
              transform: "translateY(-50%)", background: "none", border: "none",
              color: "#666", fontSize: "16px", cursor: "pointer",
              padding: "0", width: "18px", height: "18px",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "50%"
            }}
          >×</button>
        )}
      </div>

      {showDropdown && (
        <div style={{
          position: "absolute", width: "100%", maxWidth: "280px",
          backgroundColor: "white", border: "1px solid #ccc", borderRadius: "3px",
          zIndex: 10050, maxHeight: "280px", overflow: "hidden",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)", marginTop: "2px",
          display: "flex", flexDirection: "column", fontSize: "11px"
        }}>
          <div style={{ padding: "6px 8px", backgroundColor: "#f5f5f5", borderBottom: "1px solid #eee" }}>
            <input
              ref={inputRef} type="text" value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Type to filter..."
              style={{
                width: "100%", padding: "4px 6px", fontSize: "11px",
                border: "1px solid #ccc", borderRadius: "3px",
                backgroundColor: "white", color: "black",
                boxSizing: "border-box", height: "28px"
              }}
              autoFocus
            />
          </div>
          
          <div style={{ overflowY: "auto", maxHeight: "220px", fontSize: "11px" }}>
            {filteredOptions.length > 0 ? filteredOptions.map((option, index) => (
              <div key={index} onClick={() => handleOptionSelect(option.value)}
                style={{ padding: "6px 6px 6px 10px", fontSize: "11px", color: "black",
                  cursor: "pointer", backgroundColor: selectedValue === option.value ? "#007bff" : "white",
                  color: selectedValue === option.value ? "white" : "black",
                  borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                  display: "flex", alignItems: "center", minHeight: "32px" }}>
                {option.label}
                {selectedValue === option.value && (
                  <span style={{ marginLeft: "auto", fontSize: "12px" }}>✓</span>
                )}
              </div>
            )) : (
              <div style={{ padding: "10px", textAlign: "center", color: "#666", fontSize: "11px" }}>
                {filterText ? "No matches" : "No options"}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================
// HELPER FUNCTIONS
// ==========================
const numberToExcelColumn = (num) => {
  let column = '';
  while (num > 0) {
    const remainder = (num - 1) % 26;
    column = String.fromCharCode(65 + remainder) + column;
    num = Math.floor((num - 1) / 26);
  }
  return column;
};

const preserveDecimalValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "0";
  }
  
  const strValue = value.toString().trim();
  if (strValue === "") return "0";
  
  const cleanValue = strValue.replace(/,/g, '');
  
  if (/^-?\d+(\.\d+)?$/.test(cleanValue) && !isNaN(parseFloat(cleanValue))) {
    return cleanValue;
  }
  
  return strValue;
};

const isNumeric = (value) => {
  if (value === null || value === undefined) return false;
  
  const strValue = value.toString().trim();
  if (strValue === '') return false;
  
  const cleanValue = strValue.replace(/,/g, '');
  const regex = /^-?\d+(\.\d+)?$/;
  const isValid = regex.test(cleanValue);
  const isNotNaN = !isNaN(parseFloat(cleanValue));
  
  return isValid && isNotNaN;
};

const getCellAlignment = (value, columnName = "") => {
  if (value === null || value === undefined || value === "") {
    return "center";
  }
  
  if (columnName.toLowerCase().includes('freebies')) {
    return "center";
  }
  
  const numeric = isNumeric(value);
  return numeric ? "right" : "center";
};

const getCellFontFamily = (value, columnName = "") => {
  if (columnName.toLowerCase().includes('freebies')) {
    return "inherit";
  }
  
  const numeric = isNumeric(value);
  return numeric ? "monospace" : "inherit";
};

const getCellColor = (value, columnName = "") => {
  if (columnName.toLowerCase().includes('freebies')) {
    return "#9b59b6";
  }
  
  const numeric = isNumeric(value);
  return numeric ? "#1a73e8" : "#495057";
};

const getCellBackground = (value, columnName = "") => {
  if (columnName.toLowerCase().includes('freebies')) {
    return "#f5f0fa";
  }
  
  if (columnName.toLowerCase().includes('free item')) {
    return "#fdf2e9";
  }
  
  return "inherit";
};

// ==========================
// DATE VALIDATION FUNCTION
// ==========================
const isDateValid = (start, end) => {
  if (!start || !end) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (startDate < today) return false;
  if (endDate < startDate) return false;

  return true;
};

const getDateValidationMessage = (start, end) => {
  if (!start || !end) return "Start date and end date are required";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(start);
  const endDate = new Date(end);

  if (startDate < today) {
    return "Start date cannot be in the past";
  }

  if (endDate < startDate) {
    return "End date cannot be earlier than start date";
  }

  return "";
};

// ==========================
// SIMPLIFIED SUMMARY COMPONENT - 2 LINES LANG!
// ==========================
const SimpleSummary = ({ insertResults, extractedData, batchConfigs }) => {
  // Get the first sheet name from batchConfigs or insertResults
  let sheetName = "—";
  if (batchConfigs && batchConfigs.length > 0) {
    sheetName = batchConfigs[0].sheetname;
  } else if (insertResults?.batchResults && insertResults.batchResults.length > 0) {
    sheetName = insertResults.batchResults[0].sheetname;
  }

  const extracted = extractedData?.length || 0;
  const inserted = insertResults?.summary?.inserted || 0;
  const duplicates = insertResults?.summary?.duplicatesSkipped || 0;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "2px",
      padding: "6px 10px",
      backgroundColor: "#f8f9fa",
      border: "1px solid #dee2e6",
      borderRadius: "4px",
      fontSize: "11px",
      minWidth: "300px"
    }}>
      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
        <span><strong>Extracted:</strong> {extracted}</span>
        <span><strong>Inserted:</strong> {inserted}</span>
        <span><strong>Duplicates:</strong> {duplicates}</span>
      </div>
      <div style={{ display: "flex", gap: "5px" }}>
        <span><strong>Sheet name:</strong></span>
        <span style={{ 
          color: "#007bff", 
          fontWeight: "500",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          maxWidth: "200px"
        }}>
          {sheetName}
        </span>
      </div>
    </div>
  );
};

// ==========================
// MAIN COMPONENT
// ==========================
export default function PIABody() {
  // ==================== EMAIL EXTRACTION ====================
  const getEmailFromSession = () => {
    if (typeof window !== 'undefined') {
      try {
        const userInfoStr = localStorage.getItem("userInfo");
        if (userInfoStr) {
          const userInfo = JSON.parse(userInfoStr);
          if (userInfo.EmailAddress) {
            return userInfo.EmailAddress;
          }
        }
        
        const savedEmail = localStorage.getItem("email");
        if (savedEmail) return savedEmail;
        
        const topBarEmail = 
          localStorage.getItem("loggedInUser") ||
          sessionStorage.getItem("userEmail") ||
          sessionStorage.getItem("EmailAddress");
        
        if (topBarEmail) return topBarEmail;
        
        const urlParams = new URLSearchParams(window.location.search);
        const urlEmail = urlParams.get('email');
        if (urlEmail) return urlEmail;
        
      } catch (err) {
        console.error("❌ Error parsing userInfo:", err);
      }
    }
    
    return "Leomared.Campos@robinsonsappliances.com.ph";
  };
  
  // ==================== STATE VARIABLES ====================
  const [email, setEmail] = useState("");
  const [showEmailDropdown, setShowEmailDropdown] = useState(false);
  const [status, setStatus] = useState("Ready");
  const [loading, setLoading] = useState(false);
  const [excelFile, setExcelFile] = useState(null);
  const [excelWorkbook, setExcelWorkbook] = useState(null);
  
  // MULTI-SHEET SELECTION
  const [availableSheets, setAvailableSheets] = useState([]);
  const [selectedSheets, setSelectedSheets] = useState([]);
  
  // BATCH CONFIGS
  const [batchConfigs, setBatchConfigs] = useState([]);
  const [globalNoxValues, setGlobalNoxValues] = useState([]);
  const [categoryxMap, setCategoryxMap] = useState({}); // sheetname -> categoryx
  
  // EXTRACTED DATA
  const [extractedData, setExtractedData] = useState([]);
  
  // PROMO FIELDS
  const [promoNo, setPromoNo] = useState("");
  const [selectedPromoType, setSelectedPromoType] = useState("");
  const [selectedBUs, setSelectedBUs] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [selectedStoreCodes, setSelectedStoreCodes] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  // OPTIONS
  const [promotypeOptions, setPromotypeOptions] = useState([]);
  const [promotypeLoading, setPromotypeLoading] = useState(false);
  const [buOptions, setBuOptions] = useState([]);
  const [regionOptions, setRegionOptions] = useState([]);
  const [storeCodeOptions, setStoreCodeOptions] = useState([]);
  
  const [filtersLoading, setFiltersLoading] = useState({
    bus: false,
    regions: false,
    storeCodes: false
  });

  const [messageBox, setMessageBox] = useState({
    show: false,
    type: 'info',
    title: '',
    message: '',
    onConfirm: null
  });

  const [insertResults, setInsertResults] = useState(null);
  const [saveCompleted, setSaveCompleted] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const fileInputRef = useRef(null);

  // ==================== EFFECT FOR REGION CHANGE ====================
  useEffect(() => {
    console.log("🔄 useEffect - selectedRegions CHANGED:", selectedRegions);
    if (selectedRegions.length > 0) {
      fetchStoreCodes();
    } else {
      setSelectedStoreCodes([]);
      setStoreCodeOptions([]);
    }
  }, [selectedRegions]);

  // ==================== HELPER FUNCTIONS ====================
  const showMessage = (type, title, message, onConfirm = null) => {
    setMessageBox({
      show: true,
      type,
      title,
      message,
      onConfirm: onConfirm ? () => {
        setMessageBox(prev => ({ ...prev, show: false }));
        onConfirm();
      } : null
    });
  };

  const closeMessageBox = () => {
    setMessageBox(prev => ({ ...prev, show: false }));
  };

  // ==================== FETCH FUNCTIONS ====================
  
  const fetchPromotypeOptions = async () => {
    if (!email) {
      showMessage('info', 'Email Confirmation', 'Email confirmation. Please check your email.');
      setStatus("Email checking");
      return;
    }
    
    setPromotypeLoading(true);
    setStatus(`Loading promotype options for ${email}...`);
    
    try {
      const encodedEmail = encodeURIComponent(email);
      const url = `${BACKEND_URL}/api/pia-promotype/promotype-options?email=${encodedEmail}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        if (data.options && data.options.length > 0) {
          setPromotypeOptions(data.options);
          setStatus(`Loaded ${data.options.length} promotype option(s) from backend`);
        } else {
          setPromotypeOptions([]);
          setStatus(`No promotype options found in PIASETUP`);
          showMessage('info', 'No Promotype Options', 
            `No promotype configuration found for user: ${email}.\n\nPlease setup promotype configuration first in PIASETUP.`);
        }
      } else {
        setPromotypeOptions([]);
        setStatus(`Error: ${data.message}`);
        showMessage('error', 'Server Error', data.message || 'Failed to load promotype options.');
      }
    } catch (error) {
      console.error('❌ Error fetching promotype options:', error);
      setStatus(`Error: ${error.message}`);
      setPromotypeOptions([]);
      showMessage('error', 'Connection Error', 
        `Failed to load promotype options:\n${error.message}\n\nPlease check:\n1. Backend server is running\n2. Network connection`);
    } finally {
      setPromotypeLoading(false);
    }
  };
  
  const fetchAvailableSheets = async (promoType) => {
    if (!email) {
      showMessage('info', 'Email confirmation', 'Email confirmation. Please check your session.');
      setStatus("Email checking");
      return;
    }
    
    if (!promoType) {
      showMessage('warning', 'No Promo Type', 'Please select a Promo Type first.');
      return;
    }
    
    console.log("🎯 Fetching sheets for:", { email, promoType });
    
    setLoading(true);
    setStatus(`Loading sheets for ${promoType}...`);
    setSelectedSheets([]);
    setBatchConfigs([]);
    setExtractedData([]);
    setInsertResults(null);
    setSaveCompleted(false); // Reset save state kapag nagpalit ng promo type
    
    try {
      const encodedEmail = encodeURIComponent(email);
      const encodedPromoType = encodeURIComponent(promoType);
      
      const url = `${BACKEND_URL}/api/pia-promotype/sheets-with-config?email=${encodedEmail}&promotype=${encodedPromoType}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        if (data.sheets && data.sheets.length > 0) {
          setAvailableSheets(data.sheets);
          setStatus(`Loaded ${data.sheets.length} sheet(s) for ${promoType}`);
        } else {
          setAvailableSheets([]);
          setStatus(`No sheets found for ${promoType}`);
          showMessage('info', 'No Sheets', 
            `No sheet configuration found for Promo Type: ${promoType}.\n\nPlease setup sheet configuration first in PIASETUP.`);
        }
      } else {
        setAvailableSheets([]);
        setStatus(`Error: ${data.message}`);
        showMessage('error', 'Server Error', data.message || 'Failed to load sheets.');
      }
    } catch (error) {
      console.error('❌ Error fetching sheets:', error);
      setStatus(`Error: ${error.message}`);
      setAvailableSheets([]);
      showMessage('error', 'Connection Error', 
        `Failed to load sheets:\n${error.message}\n\nPlease check:\n1. Backend server is running\n2. Network connection`);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchBatchExcelConfigs = async () => {
    if (selectedSheets.length === 0) {
      showMessage('warning', 'No Sheets Selected', 'Please select at least one sheet.');
      return;
    }
    
    if (!selectedPromoType) {
      showMessage('warning', 'No Promo Type', 'Please select a Promo Type first.');
      return;
    }
    
    if (!excelWorkbook) {
      showMessage('warning', 'No Excel File', 'Please upload an Excel file first.');
      return;
    }
    
    const excelSheetNames = excelWorkbook.SheetNames;
    const missingSheets = selectedSheets.filter(sheet => !excelSheetNames.includes(sheet));
    
    if (missingSheets.length > 0) {
      showMessage('warning', 'Sheets Not Found', 
        `The following sheets were not found in Excel file:\n\n${missingSheets.join('\n')}\n\nAvailable sheets:\n${excelSheetNames.join('\n')}`);
      return;
    }
    
    setLoading(true);
    setStatus(`Loading batch configs for ${selectedSheets.length} sheet(s)...`);
    setBatchConfigs([]);
    setExtractedData([]);
    setInsertResults(null);
    setSaveCompleted(false); // Reset save state kapag nag-load ng bagong configs
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/piacaller/batch-excel-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          sheetnames: selectedSheets,
          promotype: selectedPromoType
        })
      });
      
      if (!response.ok) {
        console.warn('⚠️ fetchBatchExcelConfigs failed silently (no backend connection)');
        setStatus(`⚠️ Config load skipped - proceeding without backend configs`);
        setLoading(false);
        return;
      }
      
      const data = await response.json();
      
      if (data.success) {
        setBatchConfigs(data.batchResults || []);
        setGlobalNoxValues(data.globalConfig?.noxValues || []);
        
        // Build categoryx map: sheetname -> categoryx
        const catMap = {};
        data.batchResults?.forEach(result => {
          if (result.sheetname && result.configs?.[0]?.categoryx) {
            catMap[result.sheetname] = result.configs[0].categoryx;
          }
        });
        setCategoryxMap(catMap);
        
        let message = `✅ BATCH CONFIGS LOADED!\n\n`;
        message += `• Sheets Requested: ${data.summary?.totalSheetsRequested || 0}\n`;
        message += `• Sheets Loaded: ${data.summary?.sheetsLoaded || 0}\n`;
        message += `• Sheets Failed: ${data.summary?.sheetsFailed || 0}\n`;
        message += `• Total Configs: ${data.summary?.totalConfigsLoaded || 0}\n`;
        message += `• NOX Values: ${data.globalConfig?.noxCount || 0}\n\n`;
        
        message += `📋 LOADED SHEETS:\n`;
        data.batchResults?.forEach((result, index) => {
          message += `${index + 1}. ${result.sheetname} (${result.configCount} configs)\n`;
        });
        
        if (data.errors && data.errors.length > 0) {
          message += `\n⚠️ ERRORS:\n`;
          data.errors.forEach(error => {
            message += `• ${error.sheetname}: ${error.error}\n`;
          });
        }
        
        showMessage('success', 'Batch Config Loaded', message);
        setStatus(`✅ Loaded ${data.batchResults?.length || 0} sheet(s) with ${data.summary?.totalConfigsLoaded || 0} config(s)`);
        
      } else {
        console.warn('⚠️ fetchBatchExcelConfigs server error (silent fail):', data.message);
        setStatus(`⚠️ Config load skipped - ${data.message}`);
      }
      
    } catch (error) {
      console.log('ℹ️ fetchBatchExcelConfigs caught error (silent fail):', error.message);
      setStatus(`⚠️ Config load skipped - using manual extraction`);
    } finally {
      setLoading(false);
    }
  };
  
  const handleBatchExtract = () => {
    if (selectedSheets.length === 0) {
      showMessage('warning', 'No Sheets', 'Please select at least one sheet first.');
      return;
    }

    if (!excelWorkbook) {
      showMessage('warning', 'No File', 'Please upload an Excel file first.');
      return;
    }

    if (batchConfigs.length === 0) {
      showMessage('warning', 'No Configs', 'Please load batch configurations first.');
      return;
    }

    if (globalNoxValues.length === 0) {
      showMessage('warning', 'No NOX Values', 'Global NOX configuration not loaded.');
      return;
    }

    setLoading(true);
    setStatus(`Batch extracting data from ${batchConfigs.length} sheet(s)...`);
    setExtractedData([]);
    setInsertResults(null);
    setSaveCompleted(false); // Reset save state kapag nag-extract ng bagong data

    setTimeout(() => {
      try {
        const allExtractedData = [];
        const extractionSummary = [];
        let totalRows = 0;
        let totalNoxColumnsFound = 0;
        const missingNoxPerSheet = {};

        console.log("🔍 Starting batch extraction for sheets:", batchConfigs.map(b => b.sheetname));
        console.log("📋 Global NOX Values:", globalNoxValues);

        for (const batchItem of batchConfigs) {
          const { sheetname, configs } = batchItem;
          
          console.log(`📊 Processing sheet ${sheetname}:`, { 
            configCount: configs?.length || 0,
            configs: configs?.map(c => ({ 
              configId: c.configId, 
              rowstart: c.rowstart, 
              rowwithnumber: c.rowwithnumber 
            }))
          });
          
          if (!configs || configs.length === 0) {
            console.log(`⚠️ No configs found for sheet: ${sheetname}`);
            extractionSummary.push({ sheetname, status: 'No configs found', rows: 0 });
            continue;
          }

          // ✅ Process ALL configs for this sheet, not just the first one
          for (const config of configs) {
            console.log(`✅ Using config for ${sheetname}:`, {
              configId: config.configId,
              rowstart: config.rowstart,
              rowwithnumber: config.rowwithnumber
            });
            
            const worksheet = excelWorkbook.Sheets[sheetname];
            
            if (!worksheet) {
              console.log(`❌ Worksheet not found: ${sheetname}`);
              extractionSummary.push({ sheetname, status: 'Sheet not found in Excel', rows: 0 });
              // Skip to next config
            } else {
            const sheetRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
            const startRow = config.rowstart || 1;
            const rowwithnumber = config.rowwithnumber || 0;
            const maxRow = sheetRange.e.r + 1;
            const maxCol = sheetRange.e.c + 1;
            
            console.log(`📊 Sheet ${sheetname} (Config ${config.configId}) details:`, {
              startRow,
              rowwithnumber,
              configId: config.configId,
              totalRows: maxRow - (startRow - 1),
              totalCols: maxCol
            });

            const headerRowIndex = rowwithnumber > 0 ? rowwithnumber : startRow;
            const foundNoxColumns = [];
            const missingNoxColumns = [];
            
            console.log(`🔍 Looking for NOX columns in header row ${headerRowIndex} for ${sheetname}`);
            console.log(`📋 Expected NOX values:`, globalNoxValues);
            console.log(`📊 Sheet range:`, { startCol: 0, endCol: sheetRange.e.c, startRow: 0, endRow: sheetRange.e.r });
            
            // 🔍 FIRST: Log ALL cells in the header row to see what's there
            console.log(`\n🔎 SCANNING HEADER ROW ${headerRowIndex} (0-indexed: ${headerRowIndex - 1}):`);
            for (let c = 0; c <= Math.min(sheetRange.e.c, 50); c++) {
              const cellAddr = XLSX.utils.encode_cell({ r: headerRowIndex - 1, c });
              const cell = worksheet[cellAddr];
              const cellValue = cell ? String(cell.v).trim() : "";
              const cellType = cell ? cell.t : "empty";
              console.log(`  [${c}] ${cellAddr}: "${cellValue}" (type: ${cellType})`);
            }
            console.log(`\n`);
            
            for (const nox of globalNoxValues) {
              let columnFound = false;
              let foundColIndex = -1;
              
              for (let c = 0; c <= sheetRange.e.c; c++) {
                if (columnFound) break;
                const cellAddr = XLSX.utils.encode_cell({ r: headerRowIndex - 1, c });
                const cell = worksheet[cellAddr];
                const cellValue = cell ? String(cell.v).trim() : "";
                
                // ✅ Log first 20 columns to see what's in the header row
                if (c < 20) {
                  console.log(`  Cell ${cellAddr} (col ${c}): "${cellValue}"`);
                }
                
                // ✅ Try exact match AND numeric match
                const noxStr = nox.toString().trim();
                const cellStr = cellValue.trim();
                
                if (cellStr === noxStr || parseFloat(cellStr) === parseFloat(noxStr)) {
                  const columnLetter = numberToExcelColumn(c + 1);
                  columnFound = true;
                  foundColIndex = c;
                  foundNoxColumns.push({
                    nox,
                    excelCol: columnLetter,
                    colIndex: c,
                    excelRow: headerRowIndex
                  });
                  console.log(`✅ Found NOX ${nox} at column ${columnLetter} (index: ${c}, row: ${headerRowIndex})`);
                }
              }
              
              if (!columnFound) {
                console.log(`❌ NOX ${nox} not found in sheet ${sheetname}`);
                missingNoxColumns.push(`NOX ${nox}`);
              }
            }

            if (foundNoxColumns.length === 0) {
              console.log(`❌ No NOX columns found for sheet ${sheetname}`);
              extractionSummary.push({ 
                sheetname, 
                status: 'No NOX columns found', 
                rows: 0,
                missingNox: missingNoxColumns
              });
              missingNoxPerSheet[sheetname] = missingNoxColumns;
              // Skip to next config instead of continue
            } else {

            console.log(`✅ Found ${foundNoxColumns.length} NOX columns in ${sheetname}`);
            
            let rowCount = 0;
            let emptyRowCount = 0;
            const maxRows = 500;
            
            console.log(`📥 Extracting data from sheet ${sheetname} (start row: ${startRow})`);
            
            for (let excelRow = startRow; excelRow <= maxRow; excelRow++) {
              if (rowCount >= maxRows) {
                console.log(`⚠️ Reached row limit (${maxRows}) for sheet: ${sheetname}`);
                break;
              }
              
              const rowData = {
                id: allExtractedData.length + 1,
                _sheet: sheetname,
                _row: excelRow,
                _configId: config.configId,
                _startRow: startRow,
                _rowWithNumber: rowwithnumber
              };
              
              let rowHasData = false;
              for (const { nox, colIndex } of foundNoxColumns) {
                const cellAddr = XLSX.utils.encode_cell({ r: excelRow - 1, c: colIndex });
                const cell = worksheet[cellAddr];
                let value = "";
                if (cell !== undefined && cell !== null) {
                  value = cell.w || String(cell.v) || "";
                }
                
                const preservedValue = preserveDecimalValue(value);
                rowData[`NOX_${nox}`] = preservedValue;
                
                if (preservedValue !== "" && preservedValue !== "0" && 
                    preservedValue !== "0.0" && preservedValue !== "0.00" &&
                    preservedValue !== "-" && preservedValue !== "N/A" &&
                    !isNaN(parseFloat(preservedValue)) && parseFloat(preservedValue) !== 0) {
                  rowHasData = true;
                }
              }
              
              if (rowHasData) {
                allExtractedData.push(rowData);
                rowCount++;
                totalRows++;
                emptyRowCount = 0;
                
                if (rowCount <= 3) {
                  console.log(`📝 Row ${excelRow} data:`, rowData);
                }
              } else {
                emptyRowCount++;
                
                if (emptyRowCount >= 5 && excelRow > startRow) {
                  console.log(`⏹️ Stopping extraction for ${sheetname} after ${emptyRowCount} consecutive empty rows`);
                  break;
                }
              }
              
              if (excelRow % 100 === 0 && excelRow > startRow) {
                console.log(`  Processed ${excelRow - startRow} rows for ${sheetname}`);
              }
            }
            
            totalNoxColumnsFound += foundNoxColumns.length;
            extractionSummary.push({ 
              sheetname, 
              status: 'Success', 
              rows: rowCount,
              noxFound: foundNoxColumns.length,
              noxMissing: missingNoxColumns.length,
              configUsed: {
                startRow,
                rowwithnumber,
                configId: config.configId
              }
            });
            
            if (missingNoxColumns.length > 0) {
              missingNoxPerSheet[sheetname] = missingNoxColumns;
            }
            
            console.log(`✅ Config ${config.configId} for sheet ${sheetname} completed: ${rowCount} rows extracted`);
            } // End of else block for foundNoxColumns check
            } // End of else block for worksheet check
          } // End of configs loop
        } // End of batchItems loop
        
        console.log("🎯 Batch extraction complete:", {
          totalSheets: batchConfigs.length,
          totalRows: allExtractedData.length,
          extractionSummary
        });
        
        if (allExtractedData.length === 0) {
          let errorMsg = `No data extracted from any sheet.\n\n`;
          errorMsg += `Sheets processed: ${batchConfigs.length}\n`;
          errorMsg += `Global NOX columns: ${globalNoxValues.length}\n\n`;
          
          extractionSummary.forEach(summary => {
            errorMsg += `• ${summary.sheetname}: ${summary.status}\n`;
            if (summary.missingNox) {
              errorMsg += `  Missing NOX: ${summary.missingNox.slice(0, 5).join(', ')}${summary.missingNox.length > 5 ? '...' : ''}\n`;
            }
          });
          
          showMessage('warning', 'No Data Found', errorMsg);
          setStatus("No data found");
        } else {
          setExtractedData(allExtractedData);
          
          let message = `✅ BATCH EXTRACTION COMPLETE!\n\n`;
          message += `📊 SUMMARY:\n`;
          message += `• Total Sheets Processed: ${batchConfigs.length}\n`;
          message += `• Total Rows Extracted: ${allExtractedData.length}\n`;
          message += `• NOX Columns Found: ${totalNoxColumnsFound}\n`;
          message += `• Global NOX Columns: ${globalNoxValues.length}\n\n`;
          
          message += `📋 SHEET DETAILS:\n`;
          extractionSummary.forEach((summary, index) => {
            message += `${index + 1}. ${summary.sheetname}: ${summary.rows} rows`;
            if (summary.noxFound !== undefined) {
              message += ` (${summary.noxFound}/${globalNoxValues.length} NOX)`;
            }
            if (summary.configUsed) {
              message += ` [Start: ${summary.configUsed.startRow}, Row#: ${summary.configUsed.rowwithnumber}]`;
            }
            message += `\n`;
          });
          
          const sheetsWithMissingNox = Object.keys(missingNoxPerSheet);
          if (sheetsWithMissingNox.length > 0) {
            message += `\n⚠️ MISSING NOX COLUMNS:\n`;
            sheetsWithMissingNox.forEach(sheetname => {
              const missing = missingNoxPerSheet[sheetname];
              if (missing.length > 0) {
                message += `• ${sheetname}: ${missing.slice(0, 3).join(', ')}${missing.length > 3 ? `... (${missing.length} total)` : ''}\n`;
              }
            });
          }
          
          message += `\n⚙️ CONFIGURATIONS USED:\n`;
          batchConfigs.forEach((config, index) => {
            if (config.configs && config.configs.length > 0) {
              message += `${index + 1}. ${config.sheetname}: Multiple configs (${config.configCount})\n`;
            }
          });
          
          showMessage('success', 'Batch Extraction Complete', message);
          setStatus(`✅ Extracted ${allExtractedData.length} rows from ${extractionSummary.filter(s => s.rows > 0).length} sheet(s)`);
        }
        
      } catch (error) {
        console.error("❌ Batch extraction error:", error);
        setStatus(`Error: ${error.message}`);
        showMessage('error', 'Batch Extraction Failed', 
          `Failed to extract batch data:\n\n${error.message}\n\nStack trace: ${error.stack}`);
      } finally {
        setLoading(false);
      }
    }, 100);
  };
  
  const handleBatchSave = async () => {
    if (extractedData.length === 0) {
      showMessage('warning', 'No Data', 'No data to save.');
      return;
    }
    
    if (!promoNo || !selectedPromoType || selectedStoreCodes.length === 0 || !startDate || !endDate) {
      showMessage('warning', 'Missing Information', 
        "Please fill all required promo fields:\n\n" +
        (!promoNo ? "• Promo Number\n" : "") +
        (!selectedPromoType ? "• Promo Type\n" : "") +
        (selectedStoreCodes.length === 0 ? "• Store Code(s)\n" : "") +
        (!startDate ? "• Start Date\n" : "") +
        (!endDate ? "• End Date\n" : ""));
      return;
    }
    
    if (!isAdmin && !isDateValid(startDate, endDate)) {
      const validationMessage = getDateValidationMessage(startDate, endDate);
      showMessage('warning', 'Invalid Dates', 
        `Cannot save with invalid dates:\n\n${validationMessage}\n\nPlease correct the date selection.`);
      return;
    }
    
    if (!email) {
      showMessage('error', 'Email Error', 'User email not found. Please login again.');
      return;
    }
    
    if (selectedSheets.length === 0) {
      showMessage('error', 'Sheet Error', 'No sheets selected. Please select at least one sheet.');
      return;
    }
    
    setLoading(true);
    setStatus(`Saving batch data (${extractedData.length} rows) to piamaintbl...`);
    setInsertResults(null);

    try {
      const dataBySheet = {};
      extractedData.forEach(row => {
        const sheetname = row._sheet;
        if (!dataBySheet[sheetname]) {
          dataBySheet[sheetname] = [];
        }
        dataBySheet[sheetname].push(row);
      });

      const batchResults = [];
      let totalInserted = 0;
      let totalDuplicates = 0;
      let totalErrors = 0;

      console.log("💾 Starting batch save for sheets:", Object.keys(dataBySheet));

      for (const [sheetname, sheetData] of Object.entries(dataBySheet)) {
        console.log(`💾 Processing sheet ${sheetname} with ${sheetData.length} rows`);
        
        try {
          const storeCodesResponse = await fetch(`${BACKEND_URL}/api/pia-transactions/insert-store-codes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              promoNo: parseInt(promoNo),
              promoType: selectedPromoType,
              storeCodes: selectedStoreCodes,
              email: email,
              sheetname: sheetname,
              isAdmin: isAdmin
            })
          });
          
          const storeCodesResult = await storeCodesResponse.json();
          console.log(`📋 Store codes result for ${sheetname}:`, storeCodesResult);
          
          const submissionData = {
            email: email,
            sheetname: sheetname,
            datagridData: sheetData,
            promoNo: parseInt(promoNo),
            promoType: selectedPromoType,
            storeCodes: selectedStoreCodes,
            startDate: startDate,
            endDate: endDate,
            categoryx: categoryxMap[sheetname] || "",
            isAdmin: isAdmin
          };
          
          console.log(`📤 Sending ${sheetData.length} rows for sheet: ${sheetname}`);
          
          const response = await fetch(`${BACKEND_URL}/api/pia-transactions/insert-pia-data`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(submissionData)
          });
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          const result = await response.json();
          console.log(`✅ Save result for ${sheetname}:`, result);
          
          if (result.success) {
            batchResults.push({
              sheetname,
              success: true,
              inserted: result.summary?.inserted || 0,
              duplicates: result.summary?.duplicatesSkipped || 0,
              errors: result.summary?.errors || 0
            });
            
            totalInserted += result.summary?.inserted || 0;
            totalDuplicates += result.summary?.duplicatesSkipped || 0;
            totalErrors += result.summary?.errors || 0;
            
          } else {
            batchResults.push({
              sheetname,
              success: false,
              error: result.message
            });
            totalErrors++;
          }
          
        } catch (sheetError) {
          console.error(`❌ Error saving sheet ${sheetname}:`, sheetError);
          batchResults.push({
            sheetname,
            success: false,
            error: sheetError.message
          });
          totalErrors++;
        }
      }
      
      const results = {
        success: true,
        batchResults: batchResults,
        summary: {
          totalSheets: Object.keys(dataBySheet).length,
          totalRowsAttempted: extractedData.length,
          inserted: totalInserted,
          duplicatesSkipped: totalDuplicates,
          errors: totalErrors,
          userEmail: email,
          sheetnames: selectedSheets,
          promoNo: promoNo,
          promoType: selectedPromoType
        }
      };
      
      setInsertResults(results);
      setSaveCompleted(true); // ⚠️ I-disable ang Save button pagkatapos mag-save
      
      let message = `✅ BATCH DATA SAVED!\n\n`;
      message += `📊 BATCH SUMMARY:\n`;
      message += `• Sheets Processed: ${batchResults.length}\n`;
      message += `• Total Rows Attempted: ${extractedData.length}\n`;
      message += `• ✅ Inserted: ${totalInserted}\n`;
      message += `• ⚠️ Duplicates Skipped: ${totalDuplicates}\n`;
      message += `• ❌ Errors: ${totalErrors}\n\n`;
      
      message += `👤 USER INFORMATION:\n`;
      message += `• User Email: ${email}\n`;
      message += `• Promo Number: ${promoNo}\n`;
      message += `• Promo Type: ${selectedPromoType}\n`;
      message += `• Store Codes: ${selectedStoreCodes.length}\n`;
      message += `• Date Range: ${startDate} to ${endDate}\n\n`;
      
      message += `📋 SHEET RESULTS:\n`;
      batchResults.forEach((result, index) => {
        message += `${index + 1}. ${result.sheetname}: `;
        if (result.success) {
          message += `✅ ${result.inserted} inserted, ⚠️ ${result.duplicates} duplicates`;
        } else {
          message += `❌ ${result.error}`;
        }
        message += `\n`;
      });
      
      showMessage('success', 'Batch Save Complete', message);
      setStatus(`✅ Batch saved: ${totalInserted} inserted, ${totalDuplicates} duplicates, ${totalErrors} errors`);
      
    } catch (error) {
      console.error('❌ Batch save error:', error);
      showMessage('error', 'Batch Save Error', error.message);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  // ==================== FILTER FUNCTIONS ====================
  const fetchBUs = async () => {
    setFiltersLoading(prev => ({ ...prev, bus: true }));
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/pia-filters/bus`,
        {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      if (data.success) {
        setBuOptions(data.options || []);
      }
    } catch (error) {
      console.error('Error fetching BUs:', error);
      showMessage('error', 'Load Error', `Failed to load BUs:\n${error.message}`);
    } finally {
      setFiltersLoading(prev => ({ ...prev, bus: false }));
    }
  };
  
  const fetchRegions = async () => {
    setFiltersLoading(prev => ({ ...prev, regions: true }));
    try {
      let url = `${BACKEND_URL}/api/pia-filters/regions`;
      
      if (selectedBUs.length > 0) {
        const busParam = selectedBUs.join(',');
        url += `?bus=${encodeURIComponent(busParam)}`;
      }
      
      const response = await fetch(url, {
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      if (data.success) {
        setRegionOptions(data.options || []);
      }
    } catch (error) {
      console.error('Error fetching regions:', error);
      showMessage('error', 'Load Error', `Failed to load regions:\n${error.message}`);
    } finally {
      setFiltersLoading(prev => ({ ...prev, regions: false }));
    }
  };
  
  const fetchStoreCodes = async () => {
  console.log("🔍 FETCH STORE CODES - CURRENT STATE:");
  console.log("  - selectedBUs:", selectedBUs);
  console.log("  - selectedRegions:", selectedRegions);
  
  setFiltersLoading(prev => ({ ...prev, storeCodes: true }));
  try {
    let url = `${BACKEND_URL}/api/pia-filters/store-codes`;
    const params = new URLSearchParams();
    
    if (selectedBUs?.length > 0) {
      params.append('bus', selectedBUs.join(','));
    }
    
    if (selectedRegions?.length > 0) {
      params.append('regions', selectedRegions.join(','));
    }
    
    const fullUrl = url + (params.toString() ? `?${params.toString()}` : '');
    console.log("  🔗 FINAL URL:", fullUrl);
    
    const response = await fetch(fullUrl, {
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    console.log("  ✅ API Response:", data);
    
    if (data.success) {
      console.log("  ✅ Setting storeCodeOptions to:", data.options);
      setStoreCodeOptions(data.options || []);
      console.log(`  ✅ Loaded ${data.options?.length || 0} stores`);
    } else {
      console.warn("  ⚠️ API success false:", data);
      setStoreCodeOptions([]);
    }
  } catch (error) {
    console.error('❌ Error:', error);
    showMessage('error', 'Load Error', error.message);
    setStoreCodeOptions([]);
  } finally {
    setFiltersLoading(prev => ({ ...prev, storeCodes: false }));
  }
};
  
  // ==================== FILE HANDLERS ====================
  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const fileExt = file.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(fileExt)) {
      showMessage('error', 'Invalid File Type', 
        'Please select a valid Excel file (.xlsx, .xls) or CSV file.');
      return;
    }
    
    setExcelFile(file);
    setExtractedData([]);
    setBatchConfigs([]);
    setInsertResults(null);
    setSaveCompleted(false); // Reset save state kapag pumili ng bagong file
    
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array', cellText: true, cellDates: true });
      setExcelWorkbook(workbook);
      
      const excelSheetNames = workbook.SheetNames;
      setStatus(`Excel loaded: ${file.name} (${excelSheetNames.length} sheets)`);
      
      showMessage('success', 'File Loaded', 
        `✅ Excel file loaded:\n\n` +
        `• Filename: ${file.name}\n` +
        `• Sheets: ${excelSheetNames.length}\n` +
        `• Size: ${(file.size / 1024 / 1024).toFixed(2)} MB\n` +
        `• User: ${email}\n` +
        `• Selected Sheets: ${selectedSheets.length}\n\n` +
        `Ready for sheet selection.`);
      
    } catch (error) {
      console.error('File load error:', error);
      setStatus(`Error: ${error.message}`);
      setExcelWorkbook(null);
      showMessage('error', 'File Load Error', 
        `Failed to load Excel file:\n\n${error.message}`);
    }
  };
  
  const handleDragOver = (e) => e.preventDefault();
  
  const handleDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect({ target: { files } });
    }
  };
  
  const handleClear = () => {
    if (extractedData.length > 0 || selectedSheets.length > 0) {
      showMessage('warning', 'Clear All', 
        'Are you sure you want to clear all data and selections?',
        () => {
          setExcelFile(null);
          setExcelWorkbook(null);
          setExtractedData([]);
          setBatchConfigs([]);
          setSelectedSheets([]);
          setInsertResults(null);
          setSaveCompleted(false); // ✅ Clear ang mag-e-enable ulit ng Save button
          if (fileInputRef.current) fileInputRef.current.value = "";
          setStatus("Cleared");
        }
      );
    } else {
      setExcelFile(null);
      setExcelWorkbook(null);
      setExtractedData([]);
      setBatchConfigs([]);
      setSelectedSheets([]);
      setInsertResults(null);
      setSaveCompleted(false); // ✅ Clear ang mag-e-enable ulit ng Save button
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStatus("Cleared");
    }
  };
  
  const handlePromoNoChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d+$/.test(value)) {
      setPromoNo(value);
    }
    // ❌ HINDI na nirereset ang saveCompleted dito
  };
  
  const handlePromoTypeChange = (value) => {
    console.log("🎯 Promo Type Changed:", value);
    
    setSelectedSheets([]);
    setAvailableSheets([]);
    setBatchConfigs([]);
    setExtractedData([]);
    setInsertResults(null);
    setSaveCompleted(false); // ✅ Ito ay major change, kaya pwede i-reset
    
    setSelectedPromoType(value);
    
    if (value && email) {
      fetchAvailableSheets(value);
    }
  };
  
  const handleBUChange = (values) => {
    setSelectedBUs(values);
    // ❌ HINDI na nirereset ang saveCompleted dito
    if (values.length === 0) {
      setSelectedRegions([]);
      setSelectedStoreCodes([]);
      setRegionOptions([]);
      setStoreCodeOptions([]);
    } else {
      fetchRegions();
    }
  };
  
  const handleRegionChange = (values) => {
    console.log("🔍 REGION CHANGED - SELECTED VALUES:", values);
    setSelectedRegions(values);
    // ❌ HINDI na nirereset ang saveCompleted dito
  };
  
  const handleStoreCodeChange = (values) => {
    setSelectedStoreCodes(values);
    // ❌ HINDI na nirereset ang saveCompleted dito
  };
  
  // ==================== DATE HANDLERS ====================
  const getTodayString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);
    // ❌ HINDI na nirereset ang saveCompleted dito
    
    if (!newStartDate) {
      setEndDate("");
      return;
    }

    if (endDate) {
      const start = new Date(newStartDate);
      const end = new Date(endDate);
      if (end < start) {
        setEndDate("");
      }
    }
  };
  
  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value;
    // ❌ HINDI na nirereset ang saveCompleted dito
    
    if (!startDate) {
      showMessage('warning', 'Start Date Required', 'Please select a start date first.');
      return;
    }
    
    const start = new Date(startDate);
    const end = new Date(newEndDate);
    
    if (end < start) {
      showMessage('warning', 'Invalid End Date', 'End date cannot be earlier than start date.');
      return;
    }
    
    setEndDate(newEndDate);
  };
  
  // ==================== UTILITY FUNCTIONS ====================
  const getColumnHeaders = () => {
    if (extractedData.length === 0) return [];
    
    const firstRow = extractedData[0];
    
    const noxColumns = Object.keys(firstRow)
      .filter(key => key.startsWith('NOX_') && !key.startsWith('_'))
      .map(key => ({
        key,
        label: key.substring(4),
        isNox: true,
        noxValue: key.substring(4)
      }));
    
    return noxColumns;
  };
  
  // ==================== INITIALIZATION ====================
  useEffect(() => {
    const initializeComponent = async () => {
      const extractedEmail = getEmailFromSession();
      console.log("🔑 Initializing with email:", extractedEmail);
      
      if (extractedEmail) {
        setEmail(extractedEmail);
        setStatus(`Email: ${extractedEmail}`);
      } else {
        setStatus("No email found. Please login.");
        showMessage('error', 'Login Required', 'Please login to access this feature.');
      }
    };
    
    initializeComponent();
  }, []);

  // Bagong useEffect na tatakbo kapag nagbago ang email
  useEffect(() => {
    if (email) {
      fetchBUs();
      fetchPromotypeOptions();
      // Check if user is Admin
      const checkAdmin = async () => {
        try {
          const res = await fetch(`${BACKEND_URL}/api/pc-view/user-info?email=${encodeURIComponent(email)}&module=PIA`);
          const data = await res.json();
          if (data.success && data.display?.deptx === 'Admin') {
            setIsAdmin(true);
          }
        } catch (err) {
          console.error('Admin check failed:', err);
        }
      };
      checkAdmin();
    }
  }, [email]);
  
  // ==================== RENDER LOGIC ====================
  const isConfigReady = selectedSheets.length > 0 && excelWorkbook;
  const isExtractReady = selectedSheets.length > 0 && excelWorkbook && batchConfigs.length > 0;
  const isSaveReady = extractedData.length > 0;
  
  const isDateValidForSave = isAdmin ? (startDate && endDate && new Date(endDate) >= new Date(startDate)) : isDateValid(startDate, endDate);
  const dateValidationMessage = getDateValidationMessage(startDate, endDate);
  
  const allFieldsFilled = promoNo && 
    selectedPromoType && 
    selectedStoreCodes.length > 0 && 
    startDate && 
    endDate && 
    isDateValidForSave;
  
  // Save button disabled if:
  // - Not ready (!isSaveReady)
  // - Fields not filled (!allFieldsFilled)
  // - Loading
  // - Save completed (saveCompleted = true) - ito ang bagong rule
  const isSaveDisabled = !isSaveReady || !allFieldsFilled || loading || saveCompleted;
  
  const columnHeaders = getColumnHeaders();
  const totalNoxColumns = columnHeaders.length;
  const uniqueSheetsInData = [...new Set(extractedData.map(row => row._sheet))];
  const totalRows = extractedData.length;

  const todayStr = getTodayString();

  return (
    <>
      <MessageBox
        show={messageBox.show}
        type={messageBox.type}
        title={messageBox.title}
        message={messageBox.message}
        onClose={closeMessageBox}
        onConfirm={messageBox.onConfirm}
      />
      
      <div style={{ 
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        padding: "10px",
        backgroundColor: "#ffffff",
        fontFamily: "Segoe UI, Arial, sans-serif",
        overflow: "hidden"
      }}>
        {/* STATUS BAR - HIDDEN */}
        
        {/* FILTERS ROW */}
        <div style={{ 
          display: "flex",
          gap: "8px",
          marginBottom: "10px",
          flexWrap: "wrap",
          alignItems: "flex-start"
        }}>
          <div style={{ width: "90px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              Promo No *
            </div>
            <input
              type="text"
              value={promoNo}
              onChange={handlePromoNoChange}
              placeholder="Required"
              style={{
                width: "100%",
                padding: "4px 6px",
                fontSize: "11px",
                border: "1px solid #ced4da",
                borderRadius: "3px",
                boxSizing: "border-box",
                textAlign: "right",
                height: "28px"
              }}
            />
          </div>
          
          <div style={{ width: "120px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              Promo Type *
            </div>
            <CustomSingleSelectComboBox
              selectedValue={selectedPromoType}
              onChange={handlePromoTypeChange}
              options={promotypeOptions}
              placeholder={promotypeLoading ? "Loading..." : "Select from backend"}
              disabled={promotypeLoading || promotypeOptions.length === 0}
            />
          </div>
          
          <div style={{ width: "180px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              Sheet Names *
            </div>
            <CustomMultiComboBox
              selectedValues={selectedSheets}
              onChange={setSelectedSheets}
              options={availableSheets}
              placeholder={!selectedPromoType ? "Select Promo Type first" : availableSheets.length === 0 ? "No sheets" : "Select sheets"}
              disabled={!selectedPromoType || availableSheets.length === 0}
            />
          </div>
          
          <div style={{ width: "120px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              BU
            </div>
            <CustomMultiComboBox
              selectedValues={selectedBUs}
              onChange={handleBUChange}
              options={buOptions}
              placeholder={filtersLoading.bus ? "Loading..." : "Select..."}
              disabled={filtersLoading.bus}
            />
          </div>
          
          <div style={{ width: "120px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              Region
            </div>
            <CustomMultiComboBox
              selectedValues={selectedRegions}
              onChange={handleRegionChange}
              options={regionOptions}
              placeholder={filtersLoading.regions ? "Loading..." : "Select..."}
              disabled={filtersLoading.regions || selectedBUs.length === 0}
            />
          </div>
          
          <div style={{ width: "120px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              Store Code *
            </div>
            <CustomMultiComboBox
              selectedValues={selectedStoreCodes}
              onChange={handleStoreCodeChange}
              options={storeCodeOptions}
              placeholder={filtersLoading.storeCodes ? "Loading..." : "Required"}
              disabled={filtersLoading.storeCodes || selectedRegions.length === 0}
            />
          </div>
          
          <div style={{ width: "110px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              Start Date *
            </div>
            <input
              type="date"
              value={startDate}
              onChange={handleStartDateChange}
              min={isAdmin ? undefined : todayStr}
              style={{
                width: "100%",
                padding: "4px 6px",
                fontSize: "11px",
                border: `1px solid ${
                  startDate && endDate && !isDateValid(startDate, endDate) 
                    ? "#dc3545" 
                    : "#ced4da"
                }`,
                borderRadius: "3px",
                boxSizing: "border-box",
                height: "28px"
              }}
            />
            {startDate && endDate && !isDateValid(startDate, endDate) && !isAdmin && (
              <div style={{ fontSize: "8px", color: "#dc3545", marginTop: "2px" }}>
                {dateValidationMessage}
              </div>
            )}
          </div>
          
          <div style={{ width: "110px" }}>
            <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "3px", color: "#495057" }}>
              End Date *
            </div>
            <input
              type="date"
              value={endDate}
              onChange={handleEndDateChange}
              min={isAdmin ? undefined : (startDate || todayStr)}
              disabled={!startDate}
              style={{
                width: "100%",
                padding: "4px 6px",
                fontSize: "11px",
                border: `1px solid ${
                  endDate && !isDateValid(startDate, endDate)
                    ? "#dc3545" 
                    : "#ced4da"
                }`,
                borderRadius: "3px",
                boxSizing: "border-box",
                height: "28px",
                backgroundColor: !startDate ? "#f0f0f0" : "white"
              }}
            />
            {endDate && !isDateValid(startDate, endDate) && !isAdmin && (
              <div style={{ fontSize: "8px", color: "#dc3545", marginTop: "2px" }}>
                {dateValidationMessage}
              </div>
            )}
          </div>
        </div>
        
        {/* EXCEL CONTROLS + SIMPLE SUMMARY IN ONE ROW */}
        <div style={{ 
          display: "flex",
          gap: "10px",
          marginBottom: "10px",
          alignItems: "center",
          flexWrap: "wrap"
        }}>
          {/* Excel File Box */}
          <div style={{ 
            width: "300px",
            border: "1px solid #dee2e6",
            borderRadius: "4px",
            padding: "8px",
            backgroundColor: "#fff"
          }}>
            <div style={{ fontSize: "12px", fontWeight: "600", color: "#495057", marginBottom: "6px" }}>
              Excel File
            </div>
            
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: "1px dashed #ced4da",
                borderRadius: "3px",
                padding: "6px",
                textAlign: "center",
                cursor: "pointer",
                backgroundColor: "#f8f9fa",
                fontSize: "11px",
                height: "30px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {excelFile ? (
                <div style={{ 
                  color: "#28a745", 
                  fontSize: "10px", 
                  overflow: "hidden", 
                  textOverflow: "ellipsis", 
                  whiteSpace: "nowrap" 
                }}>
                  ✓ {excelFile.name}
                </div>
              ) : (
                <div style={{ color: "#6c757d", fontSize: "11px" }}>
                  📎 Click or drop Excel file
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              accept=".xlsx,.xls,.csv" 
              style={{ display: "none" }} 
            />
          </div>
          
          {/* Batch Actions */}
          <div style={{ 
            display: "flex",
            flexDirection: "column",
            gap: "6px"
          }}>
            <div style={{ fontSize: "12px", fontWeight: "600", color: "#495057", height: "20px" }}>
              Batch Actions
            </div>
            
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                onClick={fetchBatchExcelConfigs}
                disabled={!isConfigReady || loading}
                style={{
                  padding: "5px 12px",
                  backgroundColor: isConfigReady && !loading ? "#6f42c1" : "#e9ecef",
                  color: isConfigReady && !loading ? "white" : "#6c757d",
                  border: "none",
                  borderRadius: "3px",
                  cursor: isConfigReady && !loading ? "pointer" : "not-allowed",
                  fontSize: "11px",
                  fontWeight: "600",
                  height: "30px",
                  minWidth: "60px"
                }}
              >
                {loading ? "..." : "Load"}
              </button>
              
              <button
                onClick={handleBatchExtract}
                disabled={!isExtractReady || loading}
                style={{
                  padding: "5px 12px",
                  backgroundColor: isExtractReady && !loading ? "#28a745" : "#e9ecef",
                  color: isExtractReady && !loading ? "white" : "#6c757d",
                  border: "none",
                  borderRadius: "3px",
                  cursor: isExtractReady && !loading ? "pointer" : "not-allowed",
                  fontSize: "11px",
                  fontWeight: "600",
                  height: "30px",
                  minWidth: "70px"
                }}
              >
                {loading ? "..." : "Extract"}
              </button>
              
              <button
                onClick={handleBatchSave}
                disabled={isSaveDisabled}
                title={isSaveDisabled ? (saveCompleted ? "Save already completed - click Clear to save again" : (dateValidationMessage || "Fill all required fields")) : ""}
                style={{
                  padding: "5px 12px",
                  backgroundColor: !isSaveDisabled ? "#28a745" : "#e9ecef",
                  color: !isSaveDisabled ? "white" : "#6c757d",
                  border: "none",
                  borderRadius: "3px",
                  cursor: !isSaveDisabled ? "pointer" : "not-allowed",
                  fontSize: "11px",
                  fontWeight: "600",
                  height: "30px",
                  minWidth: "70px"
                }}
              >
                {loading ? "..." : "Save"}
              </button>
              
              <button
                onClick={handleClear}
                style={{
                  padding: "5px 12px",
                  backgroundColor: "transparent",
                  color: "#6c757d",
                  border: "1px solid #dee2e6",
                  borderRadius: "3px",
                  cursor: "pointer",
                  fontSize: "11px",
                  height: "30px",
                  minWidth: "60px"
                }}
              >
                Clear
              </button>
            </div>
          </div>
          
          {/* Simple Summary - 2 lines lang! Pwede ilagay sa kanan */}
          {(insertResults || extractedData.length > 0) && (
            <div style={{ 
              marginLeft: "auto"
            }}>
              <SimpleSummary 
                insertResults={insertResults}
                extractedData={extractedData}
                batchConfigs={batchConfigs}
              />
            </div>
          )}
        </div>
        
        {/* DATA GRID */}
        <div style={{ 
          flex: 1,
          display: "flex",
          flexDirection: "column",
          border: "1px solid #dee2e6",
          borderRadius: "4px",
          backgroundColor: "#fff",
          overflow: "hidden"
        }}>
          <div style={{ 
            padding: "8px 12px",
            backgroundColor: "#f8f9fa",
            borderBottom: "1px solid #dee2e6",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#495057" }}>
              Batch Extracted Data
              {extractedData.length > 0 && ` (${totalRows} rows, ${uniqueSheetsInData.length} sheets, ${totalNoxColumns} NOX columns)`}
            </div>
            {extractedData.length > 0 && (
              <div style={{ fontSize: "10px", color: "#6c757d", display: "flex", gap: "10px" }}>
                <span>Promo Type: {selectedPromoType}</span>
                <span>Sheets: {uniqueSheetsInData.length}</span>
                <span>User: {email.substring(0, 10)}...</span>
                <span>NOX Columns: {totalNoxColumns}</span>
                <span>Promo No: {promoNo}</span>
                <span>Stores: {selectedStoreCodes.length}</span>
              </div>
            )}
          </div>
          
          <div style={{ flex: 1, overflow: "auto" }}>
            {extractedData.length > 0 ? (
              <div style={{ minWidth: "100%" }}>
                <table style={{ 
                  width: "100%", 
                  borderCollapse: "collapse",
                  fontSize: "11px"
                }}>
                  <thead>
                    <tr style={{ backgroundColor: "#e9ecef", position: "sticky", top: 0 }}>
                      <th style={{ 
                        padding: "8px 6px",
                        border: "1px solid #dee2e6",
                        textAlign: "center",
                        fontWeight: "600",
                        width: "50px",
                        backgroundColor: "#dee2e6",
                        fontSize: "10px"
                      }}>
                        #
                      </th>
                      <th style={{ 
                        padding: "8px 6px",
                        border: "1px solid #dee2e6",
                        textAlign: "center",
                        fontWeight: "600",
                        width: "100px",
                        backgroundColor: "#e3f2fd",
                        fontSize: "10px"
                      }}>
                        Sheet
                      </th>
                      <th style={{ 
                        padding: "8px 6px",
                        border: "1px solid #dee2e6",
                        textAlign: "center",
                        fontWeight: "600",
                        width: "60px",
                        backgroundColor: "#e3f2fd",
                        fontSize: "10px"
                      }}>
                        Row
                      </th>
                      <th style={{ 
                        padding: "8px 6px",
                        border: "1px solid #dee2e6",
                        textAlign: "center",
                        fontWeight: "600",
                        width: "80px",
                        backgroundColor: "#f0e6ff",
                        fontSize: "10px"
                      }}>
                        Start Row
                      </th>
                      <th style={{ 
                        padding: "8px 6px",
                        border: "1px solid #dee2e6",
                        textAlign: "center",
                        fontWeight: "600",
                        width: "80px",
                        backgroundColor: "#f0e6ff",
                        fontSize: "10px"
                      }}>
                        Row #
                      </th>
                      
                      {columnHeaders.map((header, index) => (
                        <th key={index} style={{ 
                          padding: "8px 6px",
                          border: "1px solid #dee2e6",
                          textAlign: "center",
                          fontWeight: "600",
                          minWidth: "80px",
                          backgroundColor: "#e8f5e8",
                          fontSize: "10px"
                        }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                            <span style={{ fontWeight: "bold" }}>No. {header.label}</span>
                            <div style={{ 
                              fontSize: "6px",
                              fontWeight: "bold",
                              padding: "1px 3px",
                              borderRadius: "2px",
                              backgroundColor: "#28a745",
                              color: "white"
                            }}>
                              NOX
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  
                  <tbody>
                    {extractedData.map((row, rowIndex) => (
                      <tr key={rowIndex} style={{ 
                        backgroundColor: rowIndex % 2 === 0 ? "#fff" : "#f8f9fa"
                      }}>
                        <td style={{ 
                          padding: "6px",
                          border: "1px solid #dee2e6",
                          textAlign: "center",
                          fontFamily: "monospace",
                          fontWeight: "500",
                          backgroundColor: rowIndex % 2 === 0 ? "#f8f9fa" : "#fff",
                          fontSize: "10px"
                        }}>
                          {row.id}
                        </td>
                        <td style={{ 
                          padding: "6px",
                          border: "1px solid #dee2e6",
                          textAlign: "center",
                          fontWeight: "500",
                          fontSize: "10px",
                          backgroundColor: "#e3f2fd",
                          fontFamily: "monospace"
                        }}>
                          {row._sheet}
                        </td>
                        <td style={{ 
                          padding: "6px",
                          border: "1px solid #dee2e6",
                          textAlign: "center",
                          fontFamily: "monospace",
                          fontWeight: "bold",
                          fontSize: "10px",
                          backgroundColor: "#e3f2fd"
                        }}>
                          {row._row}
                        </td>
                        <td style={{ 
                          padding: "6px",
                          border: "1px solid #dee2e6",
                          textAlign: "center",
                          fontFamily: "monospace",
                          fontSize: "10px",
                          backgroundColor: "#f0e6ff"
                        }}>
                          {row._startRow}
                        </td>
                        <td style={{ 
                          padding: "6px",
                          border: "1px solid #dee2e6",
                          textAlign: "center",
                          fontFamily: "monospace",
                          fontSize: "10px",
                          backgroundColor: "#f0e6ff"
                        }}>
                          {row._rowWithNumber}
                        </td>
                        
                        {columnHeaders.map((header, colIndex) => {
                          const value = row[header.key] || "0";
                          const alignment = getCellAlignment(value, header.label);
                          const fontFamily = getCellFontFamily(value, header.label);
                          const color = getCellColor(value, header.label);
                          const backgroundColor = rowIndex % 2 === 0 ? "#f8fff8" : "#f0f8f0";
                          const paddingRight = isNumeric(value) ? "12px" : "6px";
                          
                          return (
                            <td key={colIndex} style={{ 
                              padding: "6px",
                              border: "1px solid #dee2e6",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100px",
                              fontFamily: fontFamily,
                              textAlign: alignment,
                              paddingRight: paddingRight,
                              fontSize: "10px",
                              color: color,
                              backgroundColor: backgroundColor
                            }}>
                              {value}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ 
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "300px",
                color: "#adb5bd",
                textAlign: "center"
              }}>
                <div style={{ fontSize: "42px", marginBottom: "12px", opacity: 0.3 }}>📊</div>
                <div style={{ fontSize: "13px", color: "#6c757d", marginBottom: "5px" }}>
                  {!selectedPromoType 
                    ? "Select a Promo Type first"
                    : selectedSheets.length === 0
                    ? "Select one or more Sheet Names"
                    : !excelWorkbook
                    ? "Upload an Excel file"
                    : batchConfigs.length === 0
                    ? "Click 'Load' to get NOX configurations"
                    : "Click 'Extract' to get data using NOX columns"}
                </div>
                <div style={{ fontSize: "11px", maxWidth: "400px", marginTop: "10px" }}>
                  <strong>Batch Workflow:</strong><br/>
                  1. Select Promo Type → 2. Select Sheet Names → 3. Upload Excel → 4. Load → 5. Extract → 6. Save<br/>
                  <strong>Batch Features:</strong><br/>
                  • Multiple sheets with multiple configs<br/>
                  • Batch extraction & processing<br/>
                  • User: {email}<br/>
                  • Promo Type: {selectedPromoType || "Not selected"}<br/>
                  • Selected Sheets: {selectedSheets.length}
                </div>
              </div>
            )}
          </div>
          
          {extractedData.length > 0 && (
            <div style={{ 
              padding: "6px 12px",
              backgroundColor: "#f8f9fa",
              borderTop: "1px solid #dee2e6",
              fontSize: "10px",
              color: "#6c757d",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div>
                Showing {extractedData.length} rows • 
                Sheets: {uniqueSheetsInData.join(', ')} • 
                User: {email.substring(0, 12)}... • 
                Promo Type: {selectedPromoType} • 
                NOX Columns: {totalNoxColumns} • 
                Promo No: {promoNo || "Not set"} • 
                Stores: {selectedStoreCodes.length}
                {!isDateValidForSave && startDate && endDate && (
                  <span style={{ color: "#dc3545", marginLeft: "10px" }}>
                    ⚠️ {dateValidationMessage}
                  </span>
                )}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={handleBatchSave}
                  disabled={isSaveDisabled}
                  title={isSaveDisabled ? (saveCompleted ? "Save already completed - click Clear to save again" : (dateValidationMessage || "Fill all required fields")) : ""}
                  style={{
                    padding: "3px 12px",
                    backgroundColor: !isSaveDisabled ? "#28a745" : "#e9ecef",
                    color: !isSaveDisabled ? "white" : "#6c757d",
                    border: "none",
                    borderRadius: "4px",
                    cursor: !isSaveDisabled ? "pointer" : "not-allowed",
                    fontSize: "10px",
                    fontWeight: "600",
                    width: "60px"
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div style={{ 
          marginTop: "6px",
          fontSize: "9px",
          color: "#6c757d",
          textAlign: "center",
          padding: "4px"
        }}>
          🗂️ BATCH PROCESSING • Sheets: {selectedSheets.length} • Configs: {batchConfigs.length} • 
          Rows: {extractedData.length} • User: {email.substring(0, 20)}... • 
          All * fields required • 
          {!isDateValidForSave && startDate && endDate && (
            <span style={{ color: "#dc3545" }}>⚠️ {dateValidationMessage} • </span>
          )}
          Data saved with: writeremail (email) + sheetname column
        </div>
      </div>
    </>
  );
}