"use client";

import React, { useState, useEffect, useRef } from 'react';

const BACKEND_URL = "";

// ==========================
// CUSTOM MULTI SELECT COMBO BOX - FIXED FOR APPLICATION ACCESS
// ==========================
const CustomMultiSelectComboBox = ({ 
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
    
    const selectedLabels = [];
    for (let i = 0; i < Math.min(selectedValues.length, 3); i++) {
      const option = options.find(opt => opt.value === selectedValues[i]);
      if (option) {
        let label = option.label;
        if (label.length > 20) {
          label = label.substring(0, 20) + "...";
        }
        selectedLabels.push(label);
      }
    }
    
    if (selectedValues.length === 1) {
      return selectedLabels[0];
    }
    
    let displayText = selectedLabels.join(", ");
    if (selectedValues.length > 3) {
      displayText += ` +${selectedValues.length - 3} more`;
    }
    
    return displayText;
  };

  const allSelected = options.length > 0 && selectedValues.length === options.length;

  const sortedOptions = [...filteredOptions].sort((a, b) => {
    const aSelected = selectedValues.includes(a.value);
    const bSelected = selectedValues.includes(b.value);
    const aMatched = a.isMatched;
    const bMatched = b.isMatched;
    
    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    
    if (aMatched && !bMatched) return -1;
    if (!aMatched && bMatched) return 1;
    
    return a.label.localeCompare(b.label);
  });

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "4px 25px 4px 12px",
          fontSize: "11px",
          border: "1px solid #d1d5db",
          borderRadius: "6px",
          backgroundColor: disabled ? "#f9fafb" : "white",
          color: selectedValues.length > 0 ? "#111827" : "#6b7280",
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
          <span style={{ fontStyle: "italic", color: "#6b7280", fontSize: "11px" }}>{placeholder}</span>
        ) : (
          <span style={{ 
            color: "#111827", 
            fontWeight: "500", 
            fontSize: "11px",
            display: "flex",
            alignItems: "center",
            gap: "4px"
          }}>
            <span style={{ 
              fontSize: "9px",
              color: "#ffffff",
              fontWeight: "700",
              backgroundColor: "#3b82f6",
              padding: "1px 4px",
              borderRadius: "4px"
            }}>
              {selectedValues.length} SELECTED
            </span>
            {getDisplayText()}
          </span>
        )}
        
        <span style={{
          position: "absolute",
          right: "10px",
          fontSize: "10px",
          color: "#9ca3af"
        }}>▼</span>
      </div>

      {showDropdown && (
        <div style={{
          position: "absolute",
          width: "100%",
          maxWidth: "350px",
          backgroundColor: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "6px",
          zIndex: 1000,
          maxHeight: "250px",
          overflow: "hidden", display: "flex", flexDirection: "column",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          marginTop: "4px",
          top: "100%"
        }}>
          <div style={{ padding: "6px", backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
            <input
              ref={inputRef}
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Type to filter..."
              style={{
                width: "100%",
                padding: "4px 12px",
                fontSize: "11px",
                border: "1px solid #d1d5db",
                borderRadius: "4px",
                backgroundColor: "white",
                color: "#111827",
                boxSizing: "border-box",
                height: "28px"
              }}
              autoFocus
            />
          </div>

          <div style={{ display: "flex", borderBottom: "1px solid #e5e7eb" }}>
            <div 
              onClick={handleSelectAll} 
              style={{ 
                flex: 1, 
                padding: "6px 12px",
                cursor: "pointer",
                backgroundColor: "#f5f5f5", 
                display: "flex", 
                alignItems: "center",
                fontSize: "11px",
                borderRight: "1px solid #e5e7eb",
                height: "28px"
              }}
            >
              <input 
                type="checkbox" 
                checked={allSelected} 
                readOnly 
                style={{ 
                  marginRight: "8px", 
                  cursor: "pointer",
                  accentColor: "#3b82f6"
                }} 
              />
              <span style={{ color: "#374151", fontWeight: "600", fontSize: "11px" }}>
                {allSelected ? "Deselect All" : "Select All"}
              </span>
            </div>
            <div 
              onClick={handleClearAll} 
              style={{ 
                flex: 1, 
                padding: "6px 12px",
                cursor: "pointer",
                backgroundColor: "#f5f5f5", 
                display: "flex", 
                alignItems: "center",
                justifyContent: "center", 
                fontSize: "11px",
                height: "28px"
              }}
            >
              <span style={{ color: "#dc3545", fontWeight: "600", fontSize: "11px" }}>Clear All</span>
            </div>
          </div>
          
          <div style={{ 
            overflowY: "auto", flex: 1, 
            maxHeight: "140px",
            minHeight: "40px"
          }}>
            {sortedOptions.length > 0 ? sortedOptions.map((option, index) => {
              const isSelected = selectedValues.includes(option.value);
              const isMatched = option.isMatched;
              const isChecked = isSelected || isMatched;
              
              return (
                <div 
                  key={index} 
                  onClick={() => handleOptionToggle(option.value)}
                  style={{ 
                    padding: "6px 12px",
                    fontSize: "11px",
                    color: isChecked ? "#1e40af" : "#374151",
                    cursor: "pointer", 
                    backgroundColor: isChecked ? "#eff6ff" : "white",
                    borderBottom: index < sortedOptions.length - 1 
                      ? "1px solid #f3f4f6" 
                      : "none",
                    display: "flex", 
                    alignItems: "center",
                    minHeight: "28px",
                    height: "28px",
                    borderLeft: isChecked ? "3px solid #3b82f6" : "none",
                    fontWeight: isChecked ? "600" : "400"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isChecked ? "#eff6ff" : "white"}
                >
                  <input 
                    type="checkbox" 
                    checked={isChecked}
                    readOnly 
                    style={{ 
                      marginRight: "10px", 
                      cursor: "pointer",
                      accentColor: "#3b82f6"
                    }} 
                  />
                  <span style={{ flex: 1 }}>{option.label}</span>
                  {isChecked && (
                    <span style={{
                      marginLeft: "6px",
                      fontSize: "9px",
                      color: "#ffffff",
                      fontWeight: "700",
                      backgroundColor: isSelected ? "#3b82f6" : "#10b981",
                      padding: "1px 4px",
                      borderRadius: "4px",
                      whiteSpace: "nowrap"
                    }}>
                      ✓
                    </span>
                  )}
                </div>
              );
            }) : (
              <div style={{ 
                padding: "12px",
                textAlign: "center", 
                color: "#6b7280", 
                fontSize: "11px",
                minHeight: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {filterText ? "No matches found" : "No options available"}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================
// CUSTOM MULTI SELECT COMBO BOX - FOR STORE ACCESS
// ==========================
const StoreMultiSelectComboBox = ({ 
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
    
    const selectedLabels = [];
    for (let i = 0; i < Math.min(selectedValues.length, 3); i++) {
      const option = options.find(opt => opt.value === selectedValues[i]);
      if (option) {
        let label = option.label;
        if (label.length > 20) {
          label = label.substring(0, 20) + "...";
        }
        selectedLabels.push(label);
      }
    }
    
    if (selectedValues.length === 1) {
      return selectedLabels[0];
    }
    
    let displayText = selectedLabels.join(", ");
    if (selectedValues.length > 3) {
      displayText += ` +${selectedValues.length - 3} more`;
    }
    
    return displayText;
  };

  const allSelected = options.length > 0 && selectedValues.length === options.length;

  const sortedOptions = [...filteredOptions].sort((a, b) => {
    const aSelected = selectedValues.includes(a.value);
    const bSelected = selectedValues.includes(b.value);
    const aMatched = a.isMatched;
    const bMatched = b.isMatched;
    
    if (aSelected && !bSelected) return -1;
    if (!aSelected && bSelected) return 1;
    
    if (aMatched && !bMatched) return -1;
    if (!aMatched && bMatched) return 1;
    
    return a.label.localeCompare(b.label);
  });

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "4px 25px 4px 12px",
          fontSize: "11px",
          border: "1px solid #d1d5db",
          borderRadius: "6px",
          backgroundColor: disabled ? "#f9fafb" : "white",
          color: selectedValues.length > 0 ? "#111827" : "#6b7280",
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
          <span style={{ fontStyle: "italic", color: "#6b7280", fontSize: "11px" }}>{placeholder}</span>
        ) : (
          <span style={{ 
            color: "#111827", 
            fontWeight: "500", 
            fontSize: "11px",
            display: "flex",
            alignItems: "center",
            gap: "4px"
          }}>
            <span style={{ 
              fontSize: "9px",
              color: "#ffffff",
              fontWeight: "700",
              backgroundColor: "#3b82f6",
              padding: "1px 4px",
              borderRadius: "4px"
            }}>
              {selectedValues.length} SELECTED
            </span>
            {getDisplayText()}
          </span>
        )}
        
        <span style={{
          position: "absolute",
          right: "10px",
          fontSize: "10px",
          color: "#9ca3af"
        }}>▼</span>
      </div>

      {showDropdown && (
        <div style={{
          position: "absolute",
          width: "100%",
          maxWidth: "350px",
          backgroundColor: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "6px",
          zIndex: 1000,
          maxHeight: "250px",
          overflow: "hidden",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          marginTop: "4px",
          top: "100%"
        }}>
          <div style={{ padding: "6px", backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
            <input
              ref={inputRef}
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Type to filter..."
              style={{
                width: "100%",
                padding: "4px 12px",
                fontSize: "11px",
                border: "1px solid #d1d5db",
                borderRadius: "4px",
                backgroundColor: "white",
                color: "#111827",
                boxSizing: "border-box",
                height: "28px"
              }}
              autoFocus
            />
          </div>

          <div style={{ display: "flex", borderBottom: "1px solid #e5e7eb" }}>
            <div 
              onClick={handleSelectAll} 
              style={{ 
                flex: 1, 
                padding: "6px 12px",
                cursor: "pointer",
                backgroundColor: "#f5f5f5", 
                display: "flex", 
                alignItems: "center",
                fontSize: "11px",
                borderRight: "1px solid #e5e7eb",
                height: "28px"
              }}
            >
              <input 
                type="checkbox" 
                checked={allSelected} 
                readOnly 
                style={{ 
                  marginRight: "8px", 
                  cursor: "pointer",
                  accentColor: "#3b82f6"
                }} 
              />
              <span style={{ color: "#374151", fontWeight: "600", fontSize: "11px" }}>
                {allSelected ? "Deselect All" : "Select All"}
              </span>
            </div>
            <div 
              onClick={handleClearAll} 
              style={{ 
                flex: 1, 
                padding: "6px 12px",
                cursor: "pointer",
                backgroundColor: "#f5f5f5", 
                display: "flex", 
                alignItems: "center",
                justifyContent: "center", 
                fontSize: "11px",
                height: "28px"
              }}
            >
              <span style={{ color: "#dc3545", fontWeight: "600", fontSize: "11px" }}>Clear All</span>
            </div>
          </div>
          
          <div style={{ 
            overflowY: "auto", 
            maxHeight: "140px",
            minHeight: "40px"
          }}>
            {sortedOptions.length > 0 ? sortedOptions.map((option, index) => {
              const isSelected = selectedValues.includes(option.value);
              const isMatched = option.isMatched;
              
              return (
                <div 
                  key={index} 
                  onClick={() => handleOptionToggle(option.value)}
                  style={{ 
                    padding: "6px 12px",
                    fontSize: "11px",
                    color: isSelected ? "#1e40af" : (isMatched ? "#1e40af" : "#374151"),
                    cursor: "pointer", 
                    backgroundColor: isSelected 
                      ? (isMatched ? "#e0f2fe" : "#eff6ff") 
                      : "white",
                    borderBottom: index < sortedOptions.length - 1 
                      ? "1px solid #f3f4f6" 
                      : "none",
                    display: "flex", 
                    alignItems: "center",
                    minHeight: "28px",
                    height: "28px",
                    borderLeft: isSelected || isMatched ? "3px solid #3b82f6" : "none",
                    fontWeight: isSelected || isMatched ? "600" : "400"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f9fafb"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isSelected 
                    ? (isMatched ? "#e0f2fe" : "#eff6ff") 
                    : "white"}
                >
                  <input 
                    type="checkbox" 
                    checked={isSelected} 
                    readOnly 
                    style={{ 
                      marginRight: "10px", 
                      cursor: "pointer",
                      accentColor: isSelected || isMatched ? "#3b82f6" : "#6b7280"
                    }} 
                  />
                  <span style={{ flex: 1 }}>{option.label}</span>
                  {isMatched && !isSelected && (
                    <span style={{
                      marginLeft: "6px",
                      fontSize: "9px",
                      color: "#3b82f6",
                      fontWeight: "700",
                      backgroundColor: "#dbeafe",
                      padding: "1px 4px",
                      borderRadius: "4px"
                    }}>
                      {option.matchType === 'email_match' ? 'EMAIL' : 'OMEMAIL'}
                    </span>
                  )}
                  {isSelected && (
                    <span style={{
                      marginLeft: "6px",
                      fontSize: "9px",
                      color: "#ffffff",
                      fontWeight: "700",
                      backgroundColor: "#3b82f6",
                      padding: "1px 4px",
                      borderRadius: "4px",
                      whiteSpace: "nowrap"
                    }}>
                      SELECTED
                    </span>
                  )}
                </div>
              );
            }) : (
              <div style={{ 
                padding: "12px",
                textAlign: "center", 
                color: "#6b7280", 
                fontSize: "11px",
                minHeight: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {filterText ? "No matches found" : "No options available"}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================
// MESSAGE BOX COMPONENT
// ==========================
const MessageBox = ({ message, type = "info", onClose }) => {
  const typeStyles = {
    info: {
      bg: '#dbeafe',
      border: '#93c5fd',
      text: '#1e40af',
      icon: 'ℹ️'
    },
    success: {
      bg: '#d1fae5',
      border: '#6ee7b7',
      text: '#065f46',
      icon: '✅'
    },
    warning: {
      bg: '#fef3c7',
      border: '#fcd34d',
      text: '#92400e',
      icon: '⚠️'
    },
    error: {
      bg: '#fee2e2',
      border: '#fca5a5',
      text: '#991b1b',
      icon: '❌'
    }
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      background: style.bg,
      border: `1px solid ${style.border}`,
      borderRadius: '8px',
      padding: '16px',
      minWidth: '300px',
      maxWidth: '400px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 9999,
      animation: 'slideIn 0.3s ease-out',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px'
    }}>
      <div style={{ fontSize: '18px', flexShrink: 0 }}>{style.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ 
          fontSize: '14px', 
          fontWeight: '600', 
          color: style.text,
          marginBottom: '4px'
        }}>
          {type === 'success' ? 'Existing Account' : 
           type === 'warning' ? 'New Email' : 
           'Notification'}
        </div>
        <div style={{ 
          fontSize: '13px', 
          color: style.text,
          opacity: 0.9,
          lineHeight: '1.4'
        }}>
          {message}
        </div>
      </div>
      <button
        onClick={onClose}
        style={{
          background: 'transparent',
          border: 'none',
          color: style.text,
          cursor: 'pointer',
          fontSize: '18px',
          padding: '0',
          opacity: 0.7,
          flexShrink: 0,
          width: '20px',
          height: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '4px'
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = '1'}
        onMouseLeave={e => e.currentTarget.style.opacity = '0.7'}
      >
        ×
      </button>
    </div>
  );
};

// ==========================
// MAIN FORM - UPDATED WITH PERMISSION CONTROL AND WRITEREMAIL
// ==========================
export default function RegistrationForm({ onBack }) {
  const [formData, setFormData] = useState({
    userCode: "",
    userEmail: "",
    department: "",
    storeCodes: [],
    apps: []
  });

  const [options, setOptions] = useState({
    storeCodes: [],
    apps: [],
    departments: []
  });

  const [loading, setLoading] = useState({
    emailCheck: false,
    storeCodes: false,
    apps: false,
    departments: false,
    submit: false
  });

  const [emailStatus, setEmailStatus] = useState({
    validated: false,
    existing: false,
    isOmemailMatch: false,
    userData: null,
    hasPermission: false
  });

  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageBoxContent, setMessageBoxContent] = useState({
    message: "",
    type: "info"
  });

  const [currentUserEmail, setCurrentUserEmail] = useState("");

  // Kunin ang current user email
  useEffect(() => {
    const getLoggedInUserEmail = () => {
      const savedEmail = localStorage.getItem("email");
      
      let emailFromUserInfo = "";
      try {
        const userInfoStr = localStorage.getItem("userInfo");
        if (userInfoStr) {
          const userInfo = JSON.parse(userInfoStr);
          emailFromUserInfo = userInfo.EmailAddress || "";
        }
      } catch (err) {
        console.error("Error parsing userInfo:", err);
      }
      
      const topBarEmail = 
        localStorage.getItem("loggedInUser") ||
        sessionStorage.getItem("userEmail");
      
      let finalEmail = savedEmail || emailFromUserInfo || topBarEmail || "";
      
      setCurrentUserEmail(finalEmail);
      
      if (finalEmail) {
        fetchDepartmentOptions(finalEmail);
        fetchAppOptions(null, null, finalEmail); // Initial load ng apps
      }
      
      console.log("📧 Current user email from localStorage:", finalEmail);
    };

    getLoggedInUserEmail();
    fetchStoreCodes();
  }, []);

  // ==========================
  // FETCH FUNCTIONS
  // ==========================

  const fetchDepartmentOptions = async (writerEmail) => {
    if (!writerEmail) return;
    
    setLoading(prev => ({ ...prev, departments: true }));
    
    try {
      const url = `${BACKEND_URL}/api/registration/department-options?writerEmail=${encodeURIComponent(writerEmail)}`;
      console.log(`📋 Fetching department options from: ${url}`);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const result = await response.json();
      
      if (result.success) {
        const deptOptions = result.options.map(opt => ({
          value: opt.value,
          label: opt.label
        }));
        setOptions(prev => ({ ...prev, departments: deptOptions }));
        console.log(`✅ Loaded ${deptOptions.length} department options`);
      }
    } catch (error) {
      console.error('❌ Error fetching department options:', error);
      showMessage("Failed to load department options", "error");
    } finally {
      setLoading(prev => ({ ...prev, departments: false }));
    }
  };

  const fetchStoreCodes = async (userEmail = "") => {
    try {
      setLoading(prev => ({ ...prev, storeCodes: true }));
      
      let url = `${BACKEND_URL}/api/registration/store-options`;
      if (userEmail) {
        url += `?userEmail=${encodeURIComponent(userEmail)}`;
      }
      
      console.log(`📋 Fetching store codes from: ${url}`);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const result = await response.json();
      
      if (result.success) {
        const storeOptions = (result.options || []).map(option => ({
          value: option.value || option.StoreCode || option.storeCode,
          label: option.label || `${option.StoreCode || option.storeCode} - ${option.StoreDescription || option.storeDescription || option.StoreCode || option.storeCode}`,
          isMatched: option.isMatched || false,
          matchType: option.matchType || 'no_match'
        }));
        
        setOptions(prev => ({
          ...prev,
          storeCodes: storeOptions
        }));
      }
    } catch (error) {
      console.error('❌ Error fetching store codes:', error);
      showMessage("Failed to load store options: " + error.message, "error");
    } finally {
      setLoading(prev => ({ ...prev, storeCodes: false }));
    }
  };

  // UPDATED: May writerEmail parameter
  const fetchAppOptions = async (department = null, userEmail = null, writerEmail = null) => {
    try {
      setLoading(prev => ({ ...prev, apps: true }));
      
      let url = `${BACKEND_URL}/api/registration/app-options`;
      
      const params = new URLSearchParams();
      if (department) params.append('department', department);
      if (userEmail) params.append('userEmail', userEmail);
      if (writerEmail) params.append('writerEmail', writerEmail); // BAGO
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      console.log(`📋 Fetching app options from: ${url}`);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const result = await response.json();
      
      if (result.success) {
        const appOptions = (result.options || []).map(option => ({
          value: option.value || option.buttonname,
          label: option.label || option.buttonname,
          isMatched: option.isMatched || false
        })).filter(opt => opt.value !== 'Developer App' && opt.label !== 'Developer App');
        
        setOptions(prev => ({
          ...prev,
          apps: appOptions
        }));
        
      }
    } catch (error) {
      console.error('❌ Error fetching app options:', error);
      showMessage("Failed to load application options", "error");
    } finally {
      setLoading(prev => ({ ...prev, apps: false }));
    }
  };

  // ==========================
  // EMAIL CHECK
  // ==========================
  const checkEmail = async () => {
    if (!formData.userEmail) {
      showMessage("Please enter email address", "error");
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.userEmail)) {
      showMessage("Please enter a valid email address", "error");
      return;
    }
    
    setLoading(prev => ({ ...prev, emailCheck: true }));
    
    try {
      const url = `${BACKEND_URL}/api/registration/check-email?email=${encodeURIComponent(formData.userEmail)}&writerEmail=${encodeURIComponent(currentUserEmail)}`;
      console.log(`📧 Checking email with writer: ${currentUserEmail}`);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const result = await response.json();
      
      console.log('📊 Email check result:', result);
      
      if (result.success) {
        const newEmailStatus = { 
          validated: true, 
          existing: result.exists,
          isOmemailMatch: result.isOmemailMatch,
          userData: result.userData || null,
          hasPermission: result.hasPermission || false
        };
        
        setEmailStatus(newEmailStatus);
        
        if (result.userData) {
          console.log('🔄 User data found:', result.userData);
          
          let userCode = "";
          if (result.isOmemailMatch) {
            userCode = result.userData?.omcode || result.userData?.originalUserCode || result.userData?.userCode || "";
          } else {
            userCode = result.userData?.userCode || "";
          }
          
          const department = result.userData?.department || "";
          const storeCodes = result.userData?.storeCodes || [];
          const apps = [];
          
          const newFormData = {
            userCode: userCode,
            userEmail: formData.userEmail,
            department: department,
            storeCodes: storeCodes,
            apps: apps
          };
          
          console.log('📝 New form data:', newFormData);
          setFormData(newFormData);
          
          await fetchStoreCodes(formData.userEmail);
          
          if (department) {
            await fetchAppOptions(department, formData.userEmail, currentUserEmail);
            // Auto-select matched apps after Verify
            setTimeout(() => {
              setFormData(prev => {
                const currentApps = options.apps || [];
                const matchedApps = currentApps.filter(opt => opt.isMatched).map(opt => opt.value);
                if (matchedApps.length > 0) {
                  const merged = [...new Set([...prev.apps, ...matchedApps])];
                  return { ...prev, apps: merged };
                }
                return prev;
              });
            }, 500);
          }
          
          if (result.hasPermission) {
            showMessage(
              `Existing user loaded. Please manually select applications.`,
              "success"
            );
          } else {
            showMessage(
              `You don't have permission to modify this user (${department} department).`,
              "warning"
            );
          }
          
        } else {
          setFormData(prev => ({
            userCode: "",
            userEmail: prev.userEmail,
            department: "",
            storeCodes: [],
            apps: []
          }));
          
          await fetchStoreCodes(formData.userEmail);
          await fetchAppOptions(null, formData.userEmail, currentUserEmail);
          
          showMessage(
            "This email is new. You can proceed with registration.",
            "warning"
          );
        }
      } else {
        showMessage(result.message || "Error checking email", "error");
      }
      
    } catch (error) {
      console.error('❌ Error checking email:', error);
      showMessage("Failed to check email. Please try again.", "error");
    } finally {
      setLoading(prev => ({ ...prev, emailCheck: false }));
    }
  };

  // ==========================
  // SUBMIT FUNCTIONS
  // ==========================
  const registerUserPiareg = async (userData) => {
    try {
      const endpoint = `${BACKEND_URL}/api/registration/register-user`;
      
      console.log('📤 Registering user via registration:', userData);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Registration response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Registration successful:', result);
        return result;
      } else {
        throw new Error(result.message || "Registration failed");
      }
    } catch (error) {
      console.error('❌ Error in registration:', error);
      throw error;
    }
  };

  const updateUserPermissionsPiareg = async (userData) => {
    try {
      const endpoint = `${BACKEND_URL}/api/registration/update-user-permissions`;
      
      console.log('🔄 Updating user permissions via registration:', userData);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Update response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Update successful:', result);
        return result;
      } else {
        throw new Error(result.message || "Update failed");
      }
    } catch (error) {
      console.error('❌ Error in update:', error);
      throw error;
    }
  };

  // ==========================
  // HANDLE SUBMIT
  // ==========================
  const handleSubmit = async () => {
    if (!formData.userCode || !formData.userEmail || !formData.department) {
      showMessage("Please fill all required fields (*)", "error");
      return;
    }
    
    if (formData.storeCodes.length === 0) {
      showMessage("Please select at least one store", "error");
      return;
    }
    
    if (formData.apps.length === 0) {
      showMessage("Please select at least one application", "error");
      return;
    }
    
    if (!emailStatus.validated) {
      showMessage("Please verify email first", "error");
      return;
    }
    
    if (!emailStatus.hasPermission) {
      showMessage("You don't have permission to modify this user", "error");
      return;
    }
    
    setLoading(prev => ({ ...prev, submit: true }));
    
    try {
      const writerEmail = currentUserEmail || 'system@unknown.com';
      
      let userData = {
        userCode: formData.userCode,
        userEmail: formData.userEmail,
        department: formData.department,
        storeCodes: formData.storeCodes,
        apps: formData.apps,
        writerEmail
      };
      
      let result;
      
      if (emailStatus.existing) {
        result = await updateUserPermissionsPiareg(userData);
        showMessage(
          `User permissions updated successfully! ${result.data ? `Updated ${result.data.updatedRecords} records.` : ''}`,
          "success"
        );
      } else {
        userData = {
          ...userData,
          userCode: formData.userCode,
          department: formData.department,
          isOmemailMatch: emailStatus.isOmemailMatch
        };
        
        result = await registerUserPiareg(userData);
        
        let successMessage = "";
        if (emailStatus.isOmemailMatch) {
          successMessage = `User registered successfully! (omemail converted to regular user) ${result.data ? `Registered for ${result.data.storeCount} stores.` : ''}`;
        } else {
          successMessage = `User registered successfully! ${result.data ? `Registered for ${result.data.storeCount} stores.` : ''}`;
        }
        
        showMessage(successMessage, "success");
        
        setFormData({
          userCode: "",
          userEmail: "",
          department: "",
          storeCodes: [],
          apps: []
        });
        setEmailStatus({ validated: false, existing: false, isOmemailMatch: false, userData: null, hasPermission: false });
      }
      
      setTimeout(() => {
        refreshAllData();
      }, 1000);
      
    } catch (error) {
      console.error('❌ Error submitting form:', error);
      showMessage(`Failed to submit: ${error.message}`, "error");
    } finally {
      setLoading(prev => ({ ...prev, submit: false }));
    }
  };

  // ==========================
  // OTHER FUNCTIONS
  // ==========================
  const refreshAllData = async () => {
    console.log('🔄 Refreshing all data...');
    setLoading(prev => ({ ...prev, storeCodes: true, apps: true, departments: true }));
    
    try {
      await Promise.all([
        fetchStoreCodes(formData.userEmail),
        fetchAppOptions(formData.department, formData.userEmail, currentUserEmail),
        fetchDepartmentOptions(currentUserEmail)
      ]);
      
      showMessage("Data refreshed successfully!", "success");
    } catch (error) {
      console.error('❌ Error refreshing data:', error);
      showMessage("Failed to refresh data", "error");
    } finally {
      setLoading(prev => ({ ...prev, storeCodes: false, apps: false, departments: false }));
    }
  };

  const showMessage = (message, type = "info") => {
    setMessageBoxContent({ message, type });
    setShowMessageBox(true);
    
    setTimeout(() => {
      setShowMessageBox(false);
    }, 5000);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === "userEmail") {
      setEmailStatus({ validated: false, existing: false, isOmemailMatch: false, userData: null, hasPermission: false });
      if (showMessageBox) setShowMessageBox(false);
      
      if (value) {
        fetchStoreCodes(value);
        fetchAppOptions(formData.department, value, currentUserEmail);
      } else {
        fetchStoreCodes();
        fetchAppOptions(formData.department, null, currentUserEmail);
      }
    } else if (field === "department") {
      if (value) {
        fetchAppOptions(value, formData.userEmail, currentUserEmail);
      } else {
        fetchAppOptions(null, formData.userEmail, currentUserEmail);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      userCode: "",
      userEmail: "",
      department: "",
      storeCodes: [],
      apps: []
    });
    setEmailStatus({ validated: false, existing: false, isOmemailMatch: false, userData: null, hasPermission: false });
    showMessage("Form has been reset", "info");
  };

  const getEmailStatusDisplay = () => {
    if (!emailStatus.validated) return null;
    
    if (emailStatus.existing) {
      return { 
        text: 'EXISTING USER', 
        color: '#10b981', 
        bgColor: '#f0fdf4', 
        borderColor: '#10b981' 
      };
    } else if (emailStatus.isOmemailMatch) {
      return { 
        text: 'OMEMAIL MATCH', 
        color: '#f59e0b', 
        bgColor: '#fffbeb', 
        borderColor: '#f59e0b' 
      };
    } else {
      return { 
        text: 'NEW EMAIL', 
        color: '#3b82f6', 
        bgColor: '#eff6ff', 
        borderColor: '#3b82f6' 
      };
    }
  };

  const statusDisplay = getEmailStatusDisplay();
  const isSubmitDisabled = loading.submit || (emailStatus.validated && !emailStatus.hasPermission);

  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto', // removed top/bottom margin to reduce spacing
      background: 'white',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      overflow: 'visible',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>

      {/* HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
        padding: '8px 20px', // reduced padding from 12px 30px
        color: 'white',
        height: '44px', // reduced height from 52px
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>
            User Registration System
          </div>
          <div style={{
            fontSize: '10px',
            background: 'rgba(255,255,255,0.2)',
            padding: '2px 6px',
            borderRadius: '10px',
            fontWeight: '500'
          }}>
            v2.0
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            onClick={refreshAllData}
            style={{
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: '500',
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.15)',
              transition: 'all 0.2s',
              border: '1px solid rgba(255,255,255,0.2)',
              height: '32px'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <span style={{ fontSize: '14px' }}>↻</span>
            <span style={{ fontSize: '12px' }}>Refresh</span>
          </div>
          
          {onBack && (
            <div
              onClick={onBack}
              style={{
                color: 'white',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: '500',
                padding: '6px 12px',
                borderRadius: '6px',
                background: 'rgba(255,255,255,0.15)',
                transition: 'all 0.2s',
                border: '1px solid rgba(255,255,255,0.2)',
                height: '32px'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span style={{ fontSize: '14px' }}>←</span>
              <span style={{ fontSize: '12px' }}>Back</span>
            </div>
          )}
        </div>
      </div>

      {/* FORM BODY */}
      <div style={{ padding: '20px', minHeight: 'auto', overflow: 'visible' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          alignItems: 'start',
          overflow: 'visible'
        }}>
          
          {/* COLUMN 1 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflow: 'visible', position: 'relative', zIndex: 100 }}> {/* reduced gap from 12px */}
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
                display: 'block',
                height: '16px',
                lineHeight: '16px'
              }}>
                User Code *
              </label>
              <input
                type="text"
                value={formData.userCode}
                onChange={e => updateField('userCode', e.target.value)}
                placeholder="Enter user code"
                style={{
                  width: '100%',
                  padding: '4px 12px',
                  fontSize: '11px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  height: '28px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  backgroundColor: emailStatus.existing ? '#f0fdf4' : 'white',
                  borderColor: emailStatus.existing ? '#10b981' : '#d1d5db'
                }}
                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => {
                  if (emailStatus.existing) {
                    e.target.style.borderColor = '#10b981';
                  } else {
                    e.target.style.borderColor = '#d1d5db';
                  }
                }}
              />
              {emailStatus.userData && (
                <div style={{
                  fontSize: '9px',
                  color: '#6b7280',
                  marginTop: '2px',
                  fontStyle: 'italic',
                  height: '14px'
                }}>
                  {emailStatus.isOmemailMatch 
                    ? `From omcode: ${emailStatus.userData.omcode || 'Using original user code'}`
                    : `Existing user code loaded`}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
                display: 'block',
                height: '16px',
                lineHeight: '16px'
              }}>
                Department *
              </label>
              <div style={{ position: 'relative', width: '100%' }}>
                <select
                  value={formData.department}
                  onChange={e => updateField('department', e.target.value)}
                  disabled={loading.departments}
                  style={{
                    width: '100%',
                    padding: '4px 25px 4px 12px',
                    fontSize: '11px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    height: '28px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    backgroundColor: emailStatus.existing ? '#f0fdf4' : 'white',
                    color: formData.department ? '#111827' : '#6b7280',
                    appearance: 'none',
                    cursor: loading.departments ? 'wait' : 'pointer',
                    borderColor: emailStatus.existing ? '#10b981' : '#d1d5db'
                  }}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => {
                    if (emailStatus.existing) {
                      e.target.style.borderColor = '#10b981';
                    } else {
                      e.target.style.borderColor = '#d1d5db';
                    }
                  }}
                >
                  <option value="">{loading.departments ? "Loading departments..." : "Select department"}</option>
                  {options.departments.map(dept => (
                    <option key={dept.value} value={dept.value} style={{ fontSize: '11px' }}>
                      {dept.label}
                    </option>
                  ))}
                </select>
                <span style={{
                  position: "absolute",
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '10px',
                  color: '#9ca3af',
                  pointerEvents: 'none'
                }}>▼</span>
              </div>
              {emailStatus.userData && (
                <div style={{
                  fontSize: '9px',
                  color: '#6b7280',
                  marginTop: '2px',
                  fontStyle: 'italic',
                  height: '14px'
                }}>
                  {emailStatus.existing 
                    ? `Existing department loaded: ${emailStatus.userData.department}`
                    : emailStatus.isOmemailMatch
                    ? `From omemail record: ${emailStatus.userData.department}`
                    : ''}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
                display: 'block',
                height: '16px',
                lineHeight: '16px'
              }}>
                Application Access *
              </label>
              <CustomMultiSelectComboBox
                selectedValues={formData.apps}
                onChange={values => updateField('apps', values)}
                options={options.apps}
                placeholder={loading.apps ? "Loading..." : "Select applications"}
                disabled={loading.apps}
              />
              <div style={{
                fontSize: '9px',
                color: '#6b7280',
                marginTop: '2px',
                fontStyle: 'italic',
                minHeight: '14px'
              }}>
                {formData.department 
                  ? `Showing apps for ${formData.department}`
                  : "Select department to see relevant apps"}
                {options.apps.length > 0 && ` (${options.apps.length} available)`}
              </div>
            </div>
          </div>

          {/* COLUMN 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}> {/* reduced gap from 12px */}
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '4px',
                height: '16px'
              }}>
                <label style={{
                  fontSize: '11px',
                  fontWeight: '500',
                  color: '#374151',
                  display: 'block',
                  lineHeight: '16px'
                }}>
                  User Email *
                </label>
                
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginTop: '-1px'
                }}>
                  {formData.userEmail && !emailStatus.validated && (
                    <span
                      onClick={checkEmail}
                      style={{
                        fontSize: '10px',
                        color: loading.emailCheck ? '#9ca3af' : '#3b82f6',
                        cursor: loading.emailCheck ? 'not-allowed' : 'pointer',
                        fontWeight: '600',
                        textDecoration: 'underline',
                        textDecorationThickness: '1px',
                        textUnderlineOffset: '2px',
                        transition: 'all 0.2s',
                        whiteSpace: 'nowrap',
                        padding: '0',
                        lineHeight: '1',
                        height: '16px',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      onMouseEnter={e => {
                        if (!loading.emailCheck) {
                          e.currentTarget.style.color = '#1e40af';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!loading.emailCheck) {
                          e.currentTarget.style.color = '#3b82f6';
                        }
                      }}
                    >
                      {loading.emailCheck ? 'Checking...' : 'Verify'}
                    </span>
                  )}
                  
                  {statusDisplay && (
                    <span style={{
                      fontSize: '10px',
                      fontWeight: '700',
                      color: statusDisplay.color,
                      background: statusDisplay.bgColor,
                      padding: '1px 6px 2px 6px',
                      borderRadius: '10px',
                      border: `1px solid ${statusDisplay.borderColor}`,
                      whiteSpace: 'nowrap',
                      letterSpacing: '0.3px',
                      lineHeight: '14px',
                      height: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: '-1px'
                    }}>
                      {statusDisplay.text}
                    </span>
                  )}
                </div>
              </div>
              
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={formData.userEmail}
                  onChange={e => updateField('userEmail', e.target.value)}
                  placeholder="user@company.com"
                  style={{
                    width: '100%',
                    padding: '4px 25px 4px 12px',
                    fontSize: '11px',
                    border: emailStatus.validated 
                      ? (statusDisplay ? `1px solid ${statusDisplay.borderColor}` : '1px solid #f59e0b') 
                      : '1px solid #d1d5db',
                    borderRadius: '6px',
                    height: '28px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    transition: 'all 0.2s',
                    background: emailStatus.validated && statusDisplay 
                      ? statusDisplay.bgColor 
                      : 'white'
                  }}
                  onFocus={e => {
                    if (!emailStatus.validated) {
                      e.target.style.borderColor = '#3b82f6';
                    }
                  }}
                  onBlur={e => {
                    if (!emailStatus.validated) {
                      e.target.style.borderColor = '#d1d5db';
                    }
                  }}
                />
                
                {emailStatus.validated && statusDisplay && (
                  <div style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '12px',
                    color: statusDisplay.color,
                    fontWeight: 'bold'
                  }}>
                    {emailStatus.existing ? '✓' : '⚠'}
                  </div>
                )}
              </div>
              
              {emailStatus.userData && (
                <div style={{
                  fontSize: '9px',
                  color: '#6b7280',
                  marginTop: '2px',
                  fontStyle: 'italic',
                  height: '14px'
                }}>
                  {emailStatus.isOmemailMatch 
                    ? `Found in omemail field - will convert to regular user`
                    : emailStatus.existing
                    ? `Registered user - loaded existing permissions`
                    : ''}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{
                fontSize: '11px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
                display: 'block',
                height: '16px',
                lineHeight: '16px'
              }}>
                Store Access *
              </label>
              <StoreMultiSelectComboBox
                selectedValues={formData.storeCodes}
                onChange={values => updateField('storeCodes', values)}
                options={options.storeCodes}
                placeholder={loading.storeCodes ? "Loading..." : "Select stores"}
                disabled={loading.storeCodes}
              />
              <div style={{
                fontSize: '9px',
                color: '#6b7280',
                marginTop: '2px',
                fontStyle: 'italic',
                minHeight: '14px'
              }}>
                {formData.userEmail ? (
                  emailStatus.isOmemailMatch 
                    ? `Loaded ${formData.storeCodes.length} stores from omemail records` 
                    : emailStatus.existing
                    ? `Loaded ${formData.storeCodes.length} existing stores`
                    : emailStatus.validated
                    ? "Showing all stores (selected at top)"
                    : "Type email and click Verify"
                ) : (
                  "Enter email to see associated stores"
                )}
                {options.storeCodes.length > 0 && ` (${options.storeCodes.length} available)`}
              </div>
            </div>

            <div style={{
              background: '#f9fafb',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              marginTop: '0px'
            }}>
              <div style={{ fontSize: '11px', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>
                Auto-fill Status
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    background: formData.userCode ? '#10b981' : '#f3f4f6',
                    border: formData.userCode ? 'none' : '1px solid #d1d5db'
                  }} />
                  <span style={{ fontSize: '11px', color: '#6b7280' }}>
                    {emailStatus.existing ? 'User Code ✓' : 'User Code'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    background: emailStatus.validated ? '#10b981' : '#f3f4f6',
                    border: emailStatus.validated ? 'none' : '1px solid #d1d5db'
                  }} />
                  <span style={{ fontSize: '11px', color: '#6b7280' }}>
                    {emailStatus.validated ? 'Email Verified ✓' : 'Email Verified'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    background: formData.department ? '#10b981' : '#f3f4f6',
                    border: formData.department ? 'none' : '1px solid #d1d5db'
                  }} />
                  <span style={{ fontSize: '11px', color: '#6b7280' }}>
                    {emailStatus.existing ? 'Department ✓' : 'Department'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    background: formData.apps.length > 0 ? '#10b981' : '#f3f4f6',
                    border: formData.apps.length > 0 ? 'none' : '1px solid #d1d5db'
                  }} />
                  <span style={{ fontSize: '11px', color: '#6b7280' }}>
                    Apps ({formData.apps.length})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '20px', // reduced from 30px
          marginTop: '12px', // reduced from 20px
          borderTop: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={resetForm}
              style={{
                padding: '6px 16px',
                background: 'white',
                color: '#6b7280',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '500',
                transition: 'all 0.2s',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#f9fafb';
                e.currentTarget.style.borderColor = '#9ca3af';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.borderColor = '#d1d5db';
              }}
            >
              <span style={{ fontSize: '12px' }}>↺</span>
              <span>Reset</span>
            </button>
            
            <div style={{ fontSize: '11px', color: '#6b7280', display: 'flex', alignItems: 'center' }}>
              * Required fields
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            {onBack && (
              <button
                onClick={onBack}
                style={{
                  padding: '6px 16px',
                  background: 'white',
                  color: '#6b7280',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: '500',
                  transition: 'all 0.2s',
                  height: '28px'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#f9fafb';
                  e.currentTarget.style.borderColor = '#9ca3af';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'white';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
              >
                Cancel
              </button>
            )}
            
            <button
              onClick={handleSubmit}
              disabled={isSubmitDisabled}
              style={{
                padding: '6px 20px',
                background: isSubmitDisabled ? '#9ca3af' : 
                          (emailStatus.existing ? '#3b82f6' : 
                          (emailStatus.isOmemailMatch ? '#f59e0b' : '#10b981')),
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: isSubmitDisabled ? 'not-allowed' : 'pointer',
                fontSize: '11px',
                fontWeight: '600',
                transition: 'all 0.2s',
                height: '28px',
                minWidth: '160px'
              }}
              onMouseEnter={e => {
                if (!loading.submit && emailStatus.hasPermission) {
                  if (emailStatus.existing) {
                    e.currentTarget.style.background = '#2563eb';
                  } else if (emailStatus.isOmemailMatch) {
                    e.currentTarget.style.background = '#d97706';
                  } else {
                    e.currentTarget.style.background = '#059669';
                  }
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={e => {
                if (!loading.submit && emailStatus.hasPermission) {
                  if (emailStatus.existing) {
                    e.currentTarget.style.background = '#3b82f6';
                  } else if (emailStatus.isOmemailMatch) {
                    e.currentTarget.style.background = '#f59e0b';
                  } else {
                    e.currentTarget.style.background = '#10b981';
                  }
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              {loading.submit 
                ? 'Processing...' 
                : emailStatus.validated && !emailStatus.hasPermission
                  ? 'No Permission to Modify'
                  : emailStatus.existing 
                    ? 'Update User Permissions' 
                    : emailStatus.isOmemailMatch
                    ? 'Register (Convert omemail)'
                    : 'Register New User'}
            </button>
          </div>
        </div>
      </div>

      {/* MESSAGE BOX */}
      {showMessageBox && (
        <MessageBox
          message={messageBoxContent.message}
          type={messageBoxContent.type}
          onClose={() => setShowMessageBox(false)}
        />
      )}

      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}