// src/hooks/PIAPCView/FilterBar.js
// FULLY RESPONSIVE VERSION - Landscape single row, Portrait flexible columns
// FINAL: Auto-select store code for Store department and trigger data fetch
// Clear Filters = hindi ginagalaw ang StoreCode
// Clear All = lahat nirereset, tapos ibabalik ang StoreCode para sa Store department

import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";

// ========== CUSTOM MULTI-SELECT COMBO BOX WITH PORTAL ==========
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
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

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
      if (containerRef.current && !containerRef.current.contains(event.target) &&
          dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
        setFilterText("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!showDropdown || !containerRef.current) return;

    const updatePosition = () => {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [showDropdown]);

  const handleContainerClick = () => {
    if (!disabled) {
      setShowDropdown(!showDropdown);
      if (!showDropdown && inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  const handleOptionToggle = (optionValue, event) => {
    if (event) event.stopPropagation();
    
    const newSelected = selectedValues.includes(optionValue)
      ? selectedValues.filter(val => val !== optionValue)
      : [...selectedValues, optionValue];
    onChange(newSelected);
  };

  const handleSelectAll = (event) => {
    event.stopPropagation();
    if (selectedValues.length === options.length) onChange([]);
    else onChange(options.map(opt => opt.value));
  };

  const handleClearAll = (event) => {
    event.stopPropagation();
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

  const renderDropdown = () => {
    if (!showDropdown) return null;

    return ReactDOM.createPortal(
      <div
        ref={dropdownRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          top: dropdownPosition.top,
          left: dropdownPosition.left,
          width: dropdownPosition.width,
          maxWidth: "280px",
          backgroundColor: "white",
          border: "1px solid #ccc",
          borderRadius: "3px",
          zIndex: 2147483647,
          maxHeight: "250px",
          overflow: "hidden",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
          fontFamily: "'Robinsons', sans-serif !important",
          textAlign: "center"
        }}
      >
        <div style={{ padding: "4px 6px", backgroundColor: "#f5f5f5", borderBottom: "1px solid #eee" }}>
          <input
            ref={inputRef}
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Type to filter..."
            style={{
              width: "100%",
              padding: "3px 5px",
              fontSize: "10px",
              fontFamily: "'Robinsons', sans-serif !important",
              border: "1px solid #ccc",
              borderRadius: "3px",
              backgroundColor: "white",
              color: "black",
              boxSizing: "border-box",
              height: "24px",
              textAlign: "center"
            }}
            autoFocus
          />
        </div>

        <div style={{ display: "flex", borderBottom: "1px solid #eee" }}>
          <div
            onClick={handleSelectAll}
            style={{
              flex: 1,
              padding: "6px 8px",
              cursor: "pointer",
              backgroundColor: "#f5f5f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              borderRight: "1px solid #eee",
              fontFamily: "'Robinsons', sans-serif !important",
              textAlign: "center"
            }}
          >
            <input
              type="checkbox"
              checked={allSelected}
              onChange={() => null}
              onClick={(e) => e.stopPropagation()}
              style={{ marginRight: "5px", cursor: "pointer" }}
            />
            <span style={{ color: "black", fontWeight: "bold", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>
              {allSelected ? "Deselect All" : "Select All"}
            </span>
          </div>
          <div
            onClick={handleClearAll}
            style={{
              flex: 1,
              padding: "6px 8px",
              cursor: "pointer",
              backgroundColor: "#f5f5f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              fontFamily: "'Robinsons', sans-serif !important",
              textAlign: "center"
            }}
          >
            <span style={{ color: "#dc3545", fontWeight: "bold", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>Clear All</span>
          </div>
        </div>

        <div style={{ overflowY: "auto", maxHeight: "180px" }}>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <div
                key={index}
                onClick={(e) => handleOptionToggle(option.value, e)}
                style={{
                  padding: "5px 5px 5px 8px",
                  fontSize: "10px",
                  color: "black",
                  fontFamily: "'Robinsons', sans-serif !important",
                  cursor: "pointer",
                  backgroundColor: selectedValues.includes(option.value) ? "#e0e0e0" : "white",
                  borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "28px",
                  textAlign: "center"
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedValues.includes(option.value)}
                  onChange={() => null}
                  onClick={(e) => e.stopPropagation()}
                  style={{ marginRight: "5px", cursor: "pointer" }}
                />
                {option.label}
              </div>
            ))
          ) : (
            <div style={{ padding: "8px", textAlign: "center", color: "#666", fontSize: "10px", fontFamily: "'Robinsons', sans-serif !important" }}>
              {filterText ? "No matches" : "No options"}
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "3px 22px 3px 3px",
          fontSize: "10px",
          fontFamily: "'Robinsons', sans-serif !important",
          border: "1px solid #ccc",
          borderRadius: "3px",
          backgroundColor: disabled ? "#f0f0f0" : "white",
          color: selectedValues.length > 0 ? "black" : "#999",
          height: "24px",
          minHeight: "24px",
          boxSizing: "border-box",
          cursor: disabled ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          textAlign: "center"
        }}
      >
        {selectedValues.length === 0 ? (
          <span style={{ fontStyle: "italic", color: "#666", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>{placeholder}</span>
        ) : (
          <span style={{ color: "black", fontWeight: "500", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>{getDisplayText()}</span>
        )}
        
        {selectedValues.length > 0 && !disabled && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleClearAll(e); }}
            style={{
              position: "absolute", right: "3px", top: "50%",
              transform: "translateY(-50%)", background: "none", border: "none",
              color: "#666", fontSize: "14px", cursor: "pointer",
              padding: "0", width: "16px", height: "16px",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "50%"
            }}
          >×</button>
        )}
      </div>

      {renderDropdown()}
    </div>
  );
};

// ========== CUSTOM SINGLE-SELECT COMBO BOX WITH PORTAL ==========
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
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (filterText.trim() === "") setFilteredOptions(options || []);
    else setFilteredOptions((options || []).filter(opt => 
      opt.label.toLowerCase().includes(filterText.toLowerCase())
    ));
  }, [filterText, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target) &&
          dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
        setFilterText("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!showDropdown || !containerRef.current) return;

    const updatePosition = () => {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [showDropdown]);

  const handleContainerClick = () => {
    if (!disabled) {
      setShowDropdown(!showDropdown);
      if (!showDropdown && inputRef.current) setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleOptionSelect = (value, event) => {
    if (event) event.stopPropagation();
    onChange(value);
    setShowDropdown(false);
    setFilterText("");
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onChange("");
    setFilterText("");
  };

  const getDisplayText = () => {
    if (!selectedValue) return placeholder;
    const selected = options.find(opt => opt.value === selectedValue);
    return selected ? selected.label : placeholder;
  };

  const renderDropdown = () => {
    if (!showDropdown) return null;

    return ReactDOM.createPortal(
      <div
        ref={dropdownRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          top: dropdownPosition.top,
          left: dropdownPosition.left,
          width: dropdownPosition.width,
          maxWidth: "280px",
          backgroundColor: "white",
          border: "1px solid #ccc",
          borderRadius: "3px",
          zIndex: 2147483647,
          maxHeight: "250px",
          overflow: "hidden",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
          fontFamily: "'Robinsons', sans-serif !important",
          textAlign: "center"
        }}
      >
        <div style={{ padding: "4px 6px", backgroundColor: "#f5f5f5", borderBottom: "1px solid #eee" }}>
          <input
            ref={inputRef}
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Type to filter..."
            style={{
              width: "100%",
              padding: "3px 5px",
              fontSize: "10px",
              fontFamily: "'Robinsons', sans-serif !important",
              border: "1px solid #ccc",
              borderRadius: "3px",
              backgroundColor: "white",
              color: "black",
              boxSizing: "border-box",
              height: "24px",
              textAlign: "center"
            }}
            autoFocus
          />
        </div>

        <div style={{ display: "flex", borderBottom: "1px solid #eee" }}>
          <div
            onClick={handleClear}
            style={{
              flex: 1,
              padding: "6px 8px",
              cursor: "pointer",
              backgroundColor: "#f5f5f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              fontFamily: "'Robinsons', sans-serif !important",
              textAlign: "center"
            }}
          >
            <span style={{ color: "#dc3545", fontWeight: "bold", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>Clear</span>
          </div>
        </div>

        <div style={{ overflowY: "auto", maxHeight: "180px" }}>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <div
                key={index}
                onClick={(e) => handleOptionSelect(option.value, e)}
                style={{
                  padding: "5px 5px 5px 8px",
                  fontSize: "10px",
                  color: "black",
                  fontFamily: "'Robinsons', sans-serif !important",
                  cursor: "pointer",
                  backgroundColor: selectedValue === option.value ? "#e0e0e0" : "white",
                  borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "28px",
                  textAlign: "center"
                }}
              >
                <div style={{
                  width: "14px",
                  height: "14px",
                  marginRight: "5px",
                  border: "1px solid #ccc",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: selectedValue === option.value ? "#007bff" : "white"
                }}>
                  {selectedValue === option.value && (
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "white" }} />
                  )}
                </div>
                {option.label}
              </div>
            ))
          ) : (
            <div style={{ padding: "8px", textAlign: "center", color: "#666", fontSize: "10px", fontFamily: "'Robinsons', sans-serif !important" }}>
              {filterText ? "No matches" : "No options"}
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <div onClick={handleContainerClick} style={{
        width: "100%", padding: "3px 22px 3px 3px", fontSize: "10px",
        fontFamily: "'Robinsons', sans-serif !important",
        border: "1px solid #ccc", borderRadius: "3px",
        backgroundColor: disabled ? "#f0f0f0" : "white",
        color: selectedValue ? "black" : "#999", height: "24px", minHeight: "24px",
        boxSizing: "border-box", cursor: disabled ? "not-allowed" : "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
        overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis",
        textAlign: "center"
      }}>
        {!selectedValue ? (
          <span style={{ fontStyle: "italic", color: "#666", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>{placeholder}</span>
        ) : (
          <span style={{ color: "black", fontWeight: "500", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>{getDisplayText()}</span>
        )}
        
        {selectedValue && !disabled && (
          <button type="button" onClick={(e) => { e.stopPropagation(); handleClear(e); }}
            style={{ position: "absolute", right: "3px", top: "50%",
              transform: "translateY(-50%)", background: "none", border: "none",
              color: "#666", fontSize: "14px", cursor: "pointer", padding: "0",
              width: "16px", height: "16px", display: "flex", alignItems: "center",
              justifyContent: "center", borderRadius: "50%" }}>×</button>
        )}
      </div>

      {renderDropdown()}
    </div>
  );
};

// ========== MAIN FILTER BAR COMPONENT ==========
const FilterBar = ({ 
  user, 
  filters, 
  loading, 
  onApply, 
  onClearFiltersOnly, 
  onClearAll, 
  onRefresh, 
  isPortrait = false, 
  children,
  recordCount = 0,
  totalRecords = 0,
  currentPage = 1,
  rowsPerBatch = 50
}) => {
  const isStoreDept = user.deptType === "Store";

  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "deactivated", label: "Deactivated" },
    { value: "all", label: "All Status" }
  ];

  // ========== AUTO-SELECT STORE CODE FOR STORE DEPARTMENT AND TRIGGER FETCH ==========
  useEffect(() => {
    if (isStoreDept && user?.userStoreCode) {
      const currentSelected = filters.selectedStoreCodes || [];
      if (!currentSelected.includes(user.userStoreCode)) {
        console.log(`🏬 Store department detected, auto-selecting store code: ${user.userStoreCode}`);
        filters.setSelectedStoreCodes([user.userStoreCode]);
        
        // ✅ TRIGGER DATA FETCH WITH THE NEW STORE CODE
        if (filters.fetchData) {
          filters.fetchData(1, false);
        }
      }
    }
  }, [isStoreDept, user?.userStoreCode, filters.selectedStoreCodes, filters.setSelectedStoreCodes, filters.fetchData]);

  const itemFrameStyle = {
    border: isPortrait ? "none" : "1px solid #ccc",
    borderRadius: isPortrait ? "2px" : "4px",
    padding: isPortrait ? "2px" : "6px",
    backgroundColor: "#fff",
    boxSizing: "border-box",
    width: "100%"
  };

  return (
    <div style={{
      marginBottom: "8px",
      padding: isPortrait ? "6px" : "8px",
      backgroundColor: "#f8f9fa",
      borderRadius: "4px",
      border: "1px solid #dee2e6",
      fontFamily: "'Robinsons', sans-serif !important",
      textAlign: "left",
      width: "100%",
      boxSizing: "border-box"
    }}>
      {isPortrait ? (
        // ========== PORTRAIT LAYOUT - FLEXIBLE COLUMNS ==========
        <>
          {/* FILTER ITEMS - FLEXIBLE GRID WITH min-width */}
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "2px",
            marginBottom: "2px"
          }}>
            {/* Store Code (only for non‑store) */}
            {!isStoreDept && (
              <div style={{ ...itemFrameStyle, minWidth: "80px", flex: "1 1 80px" }}>
                <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                  Store Code
                </label>
                <CustomMultiComboBox
                  selectedValues={filters.selectedStoreCodes}
                  onChange={filters.setSelectedStoreCodes}
                  options={filters.storeCodes}
                  placeholder="Select store(s)"
                  disabled={loading}
                />
              </div>
            )}

            {/* Promo Type */}
            <div style={{ ...itemFrameStyle, minWidth: "80px", flex: "1 1 80px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                Promo Type
              </label>
              <CustomMultiComboBox
                selectedValues={filters.selectedPromoTypes}
                onChange={filters.setSelectedPromoTypes}
                options={filters.promoTypes}
                placeholder="Select type(s)"
                disabled={loading}
              />
            </div>

            {/* SKU */}
            <div style={{ ...itemFrameStyle, minWidth: "70px", flex: "1 1 70px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                SKU
              </label>
              <CustomSingleSelectComboBox
                selectedValue={filters.selectedSku}
                onChange={filters.setSelectedSku}
                options={filters.skuOptions}
                placeholder="Select SKU"
                disabled={loading}
              />
            </div>

            {/* Specification */}
            <div style={{ ...itemFrameStyle, minWidth: "80px", flex: "1 1 80px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                Specification
              </label>
              <CustomSingleSelectComboBox
                selectedValue={filters.selectedSpecification}
                onChange={filters.setSelectedSpecification}
                options={filters.specificationOptions}
                placeholder="Select Specification"
                disabled={loading}
              />
            </div>

            {/* Promo No */}
            <div style={{ ...itemFrameStyle, minWidth: "80px", flex: "1 1 80px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                Promo No
              </label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type="text"
                  value={filters.promoNoSearch}
                  onChange={(e) => filters.setPromoNoSearch(e.target.value)}
                  placeholder="Search promo no..."
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "2px 18px 2px 2px",
                    border: "1px solid #ccc",
                    borderRadius: "2px",
                    fontSize: "7px",
                    height: "18px",
                    backgroundColor: "white",
                    color: filters.promoNoSearch ? "black" : "#999",
                    textAlign: "left"
                  }}
                />
                {filters.promoNoSearch && (
                  <button
                    type="button"
                    onClick={() => filters.setPromoNoSearch("")}
                    style={{
                      position: "absolute", right: "2px", top: "50%",
                      transform: "translateY(-50%)", background: "none", border: "none",
                      color: "#666", fontSize: "12px", cursor: "pointer",
                      padding: "0", width: "14px", height: "14px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "50%"
                    }}
                  >×</button>
                )}
              </div>
            </div>

            {/* Start Date */}
            <div style={{ ...itemFrameStyle, minWidth: "70px", flex: "1 1 70px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                Start Date
              </label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => filters.setStartDate(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "2px 18px 2px 2px",
                    border: "1px solid #ccc",
                    borderRadius: "2px",
                    fontSize: "7px",
                    height: "18px",
                    backgroundColor: "white",
                    color: filters.startDate ? "black" : "#999",
                    textAlign: "left"
                  }}
                />
                {filters.startDate && (
                  <button
                    type="button"
                    onClick={() => filters.setStartDate("")}
                    style={{
                      position: "absolute", right: "2px", top: "50%",
                      transform: "translateY(-50%)", background: "none", border: "none",
                      color: "#666", fontSize: "12px", cursor: "pointer",
                      padding: "0", width: "14px", height: "14px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "50%"
                    }}
                  >×</button>
                )}
              </div>
            </div>

            {/* End Date */}
            <div style={{ ...itemFrameStyle, minWidth: "70px", flex: "1 1 70px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                End Date
              </label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => filters.setEndDate(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "2px 18px 2px 2px",
                    border: "1px solid #ccc",
                    borderRadius: "2px",
                    fontSize: "7px",
                    height: "18px",
                    backgroundColor: "white",
                    color: filters.endDate ? "black" : "#999",
                    textAlign: "left"
                  }}
                />
                {filters.endDate && (
                  <button
                    type="button"
                    onClick={() => filters.setEndDate("")}
                    style={{
                      position: "absolute", right: "2px", top: "50%",
                      transform: "translateY(-50%)", background: "none", border: "none",
                      color: "#666", fontSize: "12px", cursor: "pointer",
                      padding: "0", width: "14px", height: "14px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "50%"
                    }}
                  >×</button>
                )}
              </div>
            </div>

            {/* Status */}
            <div style={{ ...itemFrameStyle, minWidth: "60px", flex: "1 1 60px" }}>
              <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                Status
              </label>
              <CustomSingleSelectComboBox
                selectedValue={filters.selectedStatus}
                onChange={filters.setSelectedStatus}
                options={statusOptions}
                placeholder="Select status"
                disabled={loading}
              />
            </div>

            {/* Sheet Name (only for non‑store) */}
            {!isStoreDept && (
              <div style={{ ...itemFrameStyle, minWidth: "80px", flex: "1 1 80px" }}>
                <label style={{ fontSize: "7px", fontWeight: "600", marginBottom: "1px", display: "block", color: "#495057" }}>
                  Sheet Name
                </label>
                <CustomSingleSelectComboBox
                  selectedValue={filters.selectedSheetName}
                  onChange={filters.setSelectedSheetName}
                  options={filters.sheetNameOptions}
                  placeholder="Select sheet"
                  disabled={loading}
                />
              </div>
            )}

            {/* REFRESH BUTTON */}
            <div style={{ ...itemFrameStyle, minWidth: "50px", flex: "1 1 50px" }}>
              <button
                onClick={onRefresh}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "3px 4px",
                  backgroundColor: "#17a2b8",
                  color: "white",
                  border: "none",
                  borderRadius: "2px",
                  cursor: "pointer",
                  fontSize: "8px",
                  fontWeight: "600",
                  height: "20px",
                  textAlign: "center"
                }}
              >
                🔄
              </button>
            </div>
          </div>

          {/* Apply and Clear Buttons */}
          <div style={{
            display: "flex",
            gap: "2px",
            flexWrap: "wrap",
            marginBottom: "2px"
          }}>
            <div style={{ ...itemFrameStyle, minWidth: "50px", flex: "1 1 50px" }}>
              <button
                onClick={onApply}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "3px 4px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "2px",
                  cursor: loading ? "not-allowed" : "pointer",
                  fontSize: "8px",
                  fontWeight: "600",
                  height: "20px",
                  textAlign: "center"
                }}
              >
                {loading ? "..." : "Apply"}
              </button>
            </div>

            <div style={{ ...itemFrameStyle, minWidth: "50px", flex: "1 1 50px" }}>
              {isStoreDept ? (
                <button
                  onClick={onClearFiltersOnly}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "3px 4px",
                    backgroundColor: "#ffc107",
                    color: "black",
                    border: "none",
                    borderRadius: "2px",
                    cursor: "pointer",
                    fontSize: "8px",
                    fontWeight: "600",
                    height: "20px",
                    textAlign: "center"
                  }}
                >
                  Clear
                </button>
              ) : (
                <button
                  onClick={onClearAll}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "3px 4px",
                    backgroundColor: "#6c757d",
                    color: "white",
                    border: "none",
                    borderRadius: "2px",
                    cursor: "pointer",
                    fontSize: "8px",
                    fontWeight: "600",
                    height: "20px",
                    textAlign: "center"
                  }}
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* TABLE */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            width: '100%',
            marginTop: '2px'
          }}>
            <div style={{ 
              width: '100%',
              border: 'none',
              borderRadius: '2px',
              backgroundColor: '#fff',
              overflowX: 'auto'
            }}>
              {children}
            </div>
          </div>
        </>
      ) : (
        // ========== LANDSCAPE LAYOUT - ALL IN ONE ROW WITH REFRESH BUTTON ==========
        <>
          {/* Title and user badge - same row with buttons */}
          <div style={{ 
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              {/* Record info */}
              <div style={{ 
                display: "flex",
                gap: "12px",
                padding: "4px 8px",
                backgroundColor: "#e9ecef",
                borderRadius: "4px",
                fontSize: "10px",
                fontWeight: "600",
                color: "#495057",
                fontFamily: "'Robinsons', sans-serif !important"
              }}>
                <span>📊 Records: <strong>{recordCount}</strong> of <strong>{totalRecords}</strong></span>
                <span>Page <strong>{currentPage}</strong> • {rowsPerBatch} per batch</span>
              </div>

              {/* User badge */}
              <span style={{
                backgroundColor: isStoreDept ? "#d4edda" : "#e7f3ff",
                padding: "4px 12px",
                borderRadius: "16px",
                fontSize: "10px",
                fontWeight: "bold",
                color: isStoreDept ? "#155724" : "#0066cc",
                border: `1px solid ${isStoreDept ? "#c3e6cb" : "#b8daff"}`,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px"
              }}>
                <span>🏢</span>
                <span>
                  {user.isStore 
                    ? `${user.userStoreCode || 'N/A'} - ${user.storeDescription || ''} | ${user.bu || ''} | ${user.regionx || ''}` 
                    : `${user.deptType || 'Loading...'} | ${user.bu || ''} | ${user.regionx || ''}`}
                </span>
                {user.username && (
                  <span style={{
                    backgroundColor: "rgba(255,255,255,0.5)",
                    padding: "2px 6px",
                    borderRadius: "12px",
                    fontSize: "9px"
                  }}>
                    👤 {user.username}
                  </span>
                )}
              </span>
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={onApply}
                disabled={loading}
                style={{
                  padding: "4px 12px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "3px",
                  cursor: loading ? "not-allowed" : "pointer",
                  fontSize: "10px",
                  fontFamily: "'Robinsons', sans-serif !important",
                  fontWeight: "600",
                  height: "28px",
                  whiteSpace: "nowrap"
                }}
              >
                {loading ? "..." : "Apply"}
              </button>

              {isStoreDept ? (
                <button
                  onClick={onClearFiltersOnly}
                  disabled={loading}
                  style={{
                    padding: "4px 12px",
                    backgroundColor: "#ffc107",
                    color: "black",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                    fontSize: "10px",
                    fontFamily: "'Robinsons', sans-serif !important",
                    fontWeight: "600",
                    height: "28px",
                    whiteSpace: "nowrap"
                  }}
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={onClearAll}
                  disabled={loading}
                  style={{
                    padding: "4px 12px",
                    backgroundColor: "#6c757d",
                    color: "white",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                    fontSize: "10px",
                    fontFamily: "'Robinsons', sans-serif !important",
                    fontWeight: "600",
                    height: "28px",
                    whiteSpace: "nowrap"
                  }}
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* ===== FILTER ITEMS - SINGLE ROW WITH REFRESH BUTTON ===== */}
          <div style={{ 
            display: "flex", 
            gap: "6px", 
            flexWrap: "nowrap",
            overflowX: "auto",
            paddingBottom: "4px",
            alignItems: "flex-end"
          }}>
            {/* Store Code - conditional */}
            {!isStoreDept && (
              <div style={{ minWidth: "90px", flex: "1 1 90px" }}>
                <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                  Store Code
                </label>
                <CustomMultiComboBox
                  selectedValues={filters.selectedStoreCodes}
                  onChange={filters.setSelectedStoreCodes}
                  options={filters.storeCodes}
                  placeholder="Select"
                  disabled={loading}
                />
              </div>
            )}

            {/* Promo Type */}
            <div style={{ minWidth: "100px", flex: "1 1 100px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                Promo Type
              </label>
              <CustomMultiComboBox
                selectedValues={filters.selectedPromoTypes}
                onChange={filters.setSelectedPromoTypes}
                options={filters.promoTypes}
                placeholder="Select"
                disabled={loading}
              />
            </div>

            {/* SKU - reduced width */}
            <div style={{ minWidth: "80px", flex: "1 1 80px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                SKU
              </label>
              <CustomSingleSelectComboBox
                selectedValue={filters.selectedSku}
                onChange={filters.setSelectedSku}
                options={filters.skuOptions}
                placeholder="Select"
                disabled={loading}
              />
            </div>

            {/* Specification */}
            <div style={{ minWidth: "100px", flex: "1 1 100px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                Specification
              </label>
              <CustomSingleSelectComboBox
                selectedValue={filters.selectedSpecification}
                onChange={filters.setSelectedSpecification}
                options={filters.specificationOptions}
                placeholder="Select"
                disabled={loading}
              />
            </div>

            {/* Promo No */}
            <div style={{ minWidth: "90px", flex: "1 1 90px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                Promo No
              </label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type="text"
                  value={filters.promoNoSearch}
                  onChange={(e) => filters.setPromoNoSearch(e.target.value)}
                  placeholder="Search"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "3px 22px 3px 3px",
                    border: "1px solid #ccc",
                    borderRadius: "3px",
                    fontSize: "10px",
                    height: "24px",
                    backgroundColor: "white",
                    color: filters.promoNoSearch ? "black" : "#999",
                    textAlign: "left"
                  }}
                />
                {filters.promoNoSearch && (
                  <button
                    type="button"
                    onClick={() => filters.setPromoNoSearch("")}
                    style={{
                      position: "absolute", right: "3px", top: "50%",
                      transform: "translateY(-50%)", background: "none", border: "none",
                      color: "#666", fontSize: "14px", cursor: "pointer",
                      padding: "0", width: "16px", height: "16px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "50%"
                    }}
                  >×</button>
                )}
              </div>
            </div>

            {/* Start Date - reduced width */}
            <div style={{ minWidth: "80px", flex: "1 1 80px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                Start Date
              </label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => filters.setStartDate(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "3px 22px 3px 3px",
                    border: "1px solid #ccc",
                    borderRadius: "3px",
                    fontSize: "10px",
                    height: "24px",
                    backgroundColor: "white",
                    color: filters.startDate ? "black" : "#999",
                    textAlign: "left"
                  }}
                />
                {filters.startDate && (
                  <button
                    type="button"
                    onClick={() => filters.setStartDate("")}
                    style={{
                      position: "absolute", right: "3px", top: "50%",
                      transform: "translateY(-50%)", background: "none", border: "none",
                      color: "#666", fontSize: "14px", cursor: "pointer",
                      padding: "0", width: "16px", height: "16px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "50%"
                    }}
                  >×</button>
                )}
              </div>
            </div>

            {/* End Date - reduced width */}
            <div style={{ minWidth: "80px", flex: "1 1 80px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                End Date
              </label>
              <div style={{ position: "relative", width: "100%" }}>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => filters.setEndDate(e.target.value)}
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "3px 22px 3px 3px",
                    border: "1px solid #ccc",
                    borderRadius: "3px",
                    fontSize: "10px",
                    height: "24px",
                    backgroundColor: "white",
                    color: filters.endDate ? "black" : "#999",
                    textAlign: "left"
                  }}
                />
                {filters.endDate && (
                  <button
                    type="button"
                    onClick={() => filters.setEndDate("")}
                    style={{
                      position: "absolute", right: "3px", top: "50%",
                      transform: "translateY(-50%)", background: "none", border: "none",
                      color: "#666", fontSize: "14px", cursor: "pointer",
                      padding: "0", width: "16px", height: "16px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "50%"
                    }}
                  >×</button>
                )}
              </div>
            </div>

            {/* Status - reduced width */}
            <div style={{ minWidth: "70px", flex: "1 1 70px" }}>
              <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                Status
              </label>
              <CustomSingleSelectComboBox
                selectedValue={filters.selectedStatus}
                onChange={filters.setSelectedStatus}
                options={statusOptions}
                placeholder="Select"
                disabled={loading}
              />
            </div>

            {/* Sheet Name - conditional, with more flex grow */}
            {!isStoreDept && (
              <div style={{ minWidth: "100px", flex: "2 2 100px" }}>
                <label style={{ fontSize: "9px", fontWeight: "600", marginBottom: "2px", display: "block", color: "#495057" }}>
                  Sheet Name
                </label>
                <CustomSingleSelectComboBox
                  selectedValue={filters.selectedSheetName}
                  onChange={filters.setSelectedSheetName}
                  options={filters.sheetNameOptions}
                  placeholder="Select"
                  disabled={loading}
                />
              </div>
            )}

            {/* REFRESH BUTTON - now in the same row */}
            <div style={{ 
              minWidth: "70px", 
              flex: "0 0 auto",
              alignSelf: "flex-end",
              marginBottom: "0"
            }}>
              <button
                onClick={onRefresh}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "6px 12px",
                  backgroundColor: "#17a2b8",
                  color: "white",
                  border: "none",
                  borderRadius: "3px",
                  cursor: "pointer",
                  fontSize: "11px",
                  fontFamily: "'Robinsons', sans-serif !important",
                  fontWeight: "600",
                  height: "32px",
                  textAlign: "center",
                  whiteSpace: "nowrap"
                }}
              >
                🔄 Refresh
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FilterBar;