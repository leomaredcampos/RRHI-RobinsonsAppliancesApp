import React, { useState, useEffect, useRef } from "react";

// ==========================
// CUSTOM COMBO BOX COMPONENTS
// ==========================

// SINGLE SELECT COMBO BOX
const CustomSingleComboBox = ({ 
  value, 
  onChange, 
  options, 
  placeholder = "Select or type...",
  disabled = false 
}) => {
  const [inputValue, setInputValue] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (value) {
      setInputValue(value);
    } else {
      setInputValue("");
    }
  }, [value]);

  useEffect(() => {
    if (inputValue.trim() === "") {
      setFilteredOptions(options || []);
    } else {
      const filtered = (options || []).filter(option =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  }, [inputValue, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
        if (inputValue !== value) {
          onChange(inputValue);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [inputValue, value, onChange]);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    setShowDropdown(true);
  };

  const handleOptionClick = (optionValue, optionLabel) => {
    setInputValue(optionLabel);
    onChange(optionValue);
    setShowDropdown(false);
  };

  const handleInputFocus = () => {
    setShowDropdown(true);
    if (!inputValue) {
      setFilteredOptions(options || []);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === "Enter") {
      setShowDropdown(false);
      onChange(inputValue);
    }
  };

  const handleClear = () => {
    setInputValue("");
    onChange("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <div style={{ position: "relative" }}>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleInputKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            width: "100%",
            padding: "4px 25px 4px 4px",
            fontSize: "10pt",
            fontFamily: "Calibri, sans-serif",
            border: "1px solid #ccc",
            borderRadius: "3px",
            backgroundColor: disabled ? "#f0f0f0" : "white",
            color: "black",
            height: "32px",
            boxSizing: "border-box",
            cursor: disabled ? "not-allowed" : "text"
          }}
        />
        
        {inputValue && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: "absolute",
              right: "5px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "#666",
              fontSize: "16px",
              cursor: "pointer",
              padding: "0",
              width: "20px",
              height: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%"
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e0e0e0"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
          >
            ×
          </button>
        )}
      </div>
      
      {showDropdown && filteredOptions.length > 0 && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          backgroundColor: "white",
          border: "1px solid #ccc",
          borderTop: "none",
          borderRadius: "0 0 3px 3px",
          zIndex: 9999,
          maxHeight: "200px",
          overflowY: "auto",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)"
        }}>
          {filteredOptions.map((option, index) => (
            <div
              key={index}
              onClick={() => handleOptionClick(option.value, option.label)}
              style={{
                padding: "8px",
                fontSize: "10pt",
                fontFamily: "Calibri, sans-serif",
                color: "black",
                cursor: "pointer",
                backgroundColor: inputValue === option.label ? "#e0e0e0" : "white",
                borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none"
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f0f0f0"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 
                inputValue === option.label ? "#e0e0e0" : "white"}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// MULTI-SELECT COMBO BOX WITH 3-LINE VIEW
const CustomMultiComboBox = ({ 
  selectedValues = [], 
  onChange, 
  options = [], 
  placeholder = "Select or type to filter...",
  disabled = false 
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [filteredOptions, setFilteredOptions] = useState([]);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const labels = selectedValues.map(val => {
      const option = options.find(opt => opt.value === val);
      return option ? option.label : val;
    });
    setSelectedLabels(labels);
  }, [selectedValues, options]);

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
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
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
    if (selectedValues.length === options.length) {
      onChange([]);
    } else {
      const allValues = options.map(opt => opt.value);
      onChange(allValues);
    }
  };

  const handleClearAll = () => {
    onChange([]);
    setFilterText("");
  };

  const handleFilterChange = (e) => {
    setFilterText(e.target.value);
  };

  const handleFilterKeyDown = (e) => {
    if (e.key === "Escape") {
      setShowDropdown(false);
      setFilterText("");
    }
  };

  // 3-LINE VIEW - SHOWS ONLY FIRST 3 ITEMS
  const getDisplayText = () => {
    if (selectedLabels.length === 0) return placeholder;
    
    if (selectedLabels.length <= 3) {
      return selectedLabels.join(", ");
    }
    
    // For more than 3 items, show first 3 with count
    const firstThree = selectedLabels.slice(0, 3);
    return `${firstThree.join(", ")} +${selectedLabels.length - 3} more`;
  };

  const allSelected = options.length > 0 && selectedValues.length === options.length;

  return (
    <div ref={containerRef} style={{ width: "100%" }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "4px 25px 4px 4px",
          fontSize: "10pt",
          fontFamily: "Calibri, sans-serif",
          border: "1px solid #ccc",
          borderRadius: "3px",
          backgroundColor: disabled ? "#f0f0f0" : "white",
          color: selectedLabels.length > 0 ? "black" : "#999",
          height: "32px", // FIXED HEIGHT - SAME AS BEFORE
          minHeight: "32px",
          boxSizing: "border-box",
          cursor: disabled ? "not-allowed" : "pointer",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis"
        }}
        title={selectedLabels.length > 0 ? selectedLabels.join(", ") : placeholder}
      >
        {selectedLabels.length === 0 ? (
          <span style={{ fontStyle: "italic", color: "#666" }}>{placeholder}</span>
        ) : (
          <span style={{ color: "black" }}>{getDisplayText()}</span>
        )}
        
        {selectedValues.length > 0 && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClearAll();
            }}
            style={{
              position: "absolute",
              right: "5px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "#666",
              fontSize: "16px",
              cursor: "pointer",
              padding: "0",
              width: "20px",
              height: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%"
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e0e0e0"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
          >
            ×
          </button>
        )}
      </div>

      {showDropdown && (
        <div style={{
          position: "absolute",
          width: "100%",
          maxWidth: "300px",
          backgroundColor: "white",
          border: "1px solid #ccc",
          borderRadius: "3px",
          zIndex: 9999,
          maxHeight: "300px",
          overflow: "hidden",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          marginTop: "2px",
          display: "flex",
          flexDirection: "column"
        }}>
          <div style={{
            padding: "8px",
            backgroundColor: "#f5f5f5",
            borderBottom: "1px solid #eee"
          }}>
            <input
              ref={inputRef}
              type="text"
              value={filterText}
              onChange={handleFilterChange}
              onKeyDown={handleFilterKeyDown}
              placeholder="Type to filter options..."
              style={{
                width: "100%",
                padding: "6px 8px",
                fontSize: "10pt",
                fontFamily: "Calibri, sans-serif",
                border: "1px solid #ccc",
                borderRadius: "3px",
                backgroundColor: "white",
                color: "black",
                boxSizing: "border-box",
                height: "32px"
              }}
              autoFocus
            />
          </div>

          <div style={{
            display: "flex",
            borderBottom: "1px solid #eee"
          }}>
            <div
              onClick={handleSelectAll}
              style={{
                flex: 1,
                padding: "10px 12px",
                cursor: "pointer",
                backgroundColor: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                fontSize: "10pt",
                fontFamily: "Calibri, sans-serif",
                borderRight: "1px solid #eee"
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e0e0e0"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#f5f5f5"}
            >
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => null}
                style={{ 
                  marginRight: "8px",
                  cursor: "pointer"
                }}
              />
              <span style={{ color: "black", fontWeight: "bold" }}>
                {allSelected ? "Deselect All" : "Select All"}
              </span>
            </div>
            
            <div
              onClick={handleClearAll}
              style={{
                flex: 1,
                padding: "10px 12px",
                cursor: "pointer",
                backgroundColor: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "10pt",
                fontFamily: "Calibri, sans-serif"
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e0e0e0"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#f5f5f5"}
            >
              <span style={{ color: "#dc3545", fontWeight: "bold" }}>
                Clear All
              </span>
            </div>
          </div>
          
          <div style={{
            overflowY: "auto",
            maxHeight: "200px"
          }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={index}
                  onClick={() => handleOptionToggle(option.value)}
                  style={{
                    padding: "8px 8px 8px 12px",
                    fontSize: "10pt",
                    fontFamily: "Calibri, sans-serif",
                    color: "black",
                    cursor: "pointer",
                    backgroundColor: selectedValues.includes(option.value) ? "#e0e0e0" : "white",
                    borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                    display: "flex",
                    alignItems: "center",
                    minHeight: "36px"
                  }}
                  onMouseEnter={(e) => {
                    if (!selectedValues.includes(option.value)) {
                      e.currentTarget.style.backgroundColor = "#f5f5f5";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!selectedValues.includes(option.value)) {
                      e.currentTarget.style.backgroundColor = "white";
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={() => null}
                    style={{ 
                      marginRight: "8px",
                      cursor: "pointer"
                    }}
                  />
                  {option.label}
                </div>
              ))
            ) : (
              <div style={{
                padding: "12px",
                textAlign: "center",
                color: "#666",
                fontSize: "10pt",
                fontFamily: "Calibri, sans-serif"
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
// DATA GRID COMPONENT WITH FIXED HEADERS AND COLUMNS
// ==========================
const DataGrid = ({ 
  data, 
  onDeleteSelected, 
  searchText, 
  setSearchText 
}) => {
  const [selectedRows, setSelectedRows] = useState([]);
  
  const filteredData = data.filter(item => 
    Object.values(item).some(value => 
      String(value).toLowerCase().includes(searchText.toLowerCase())
    )
  );

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIndices = filteredData.map((_, index) => index);
      setSelectedRows(allIndices);
    } else {
      setSelectedRows([]);
    }
  };

  const handleRowSelect = (index) => {
    if (selectedRows.includes(index)) {
      setSelectedRows(selectedRows.filter(i => i !== index));
    } else {
      setSelectedRows([...selectedRows, index]);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedRows.length === 0) {
      alert("Please select at least one entry to delete.");
      return;
    }
    
    if (window.confirm(`Are you sure you want to delete ${selectedRows.length} selected entries?`)) {
      const selectedIds = selectedRows.map(index => {
        const item = filteredData[index];
        return item ? item.id : null;
      }).filter(id => id !== null);
      
      onDeleteSelected(selectedIds);
      setSelectedRows([]);
    }
  };

  useEffect(() => {
    setSelectedRows([]);
  }, [data]);

  return (
    <div style={{
      marginTop: "10px",
      border: "1px solid #555",
      borderRadius: "3px",
      backgroundColor: "white",
      overflow: "hidden"
    }}>
      {/* HEADER WITH SEARCH AND DELETE BUTTON */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "5px 10px",
        backgroundColor: "#333",
        borderBottom: "1px solid #555"
      }}>
        <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
          <span style={{
            color: "white",
            fontSize: "10pt",
            fontFamily: "Calibri, sans-serif",
            fontWeight: "bold",
            marginRight: "10px"
          }}>
            Collected Entries ({data.length})
          </span>
          
          {/* DELETE SELECTED BUTTON */}
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={selectedRows.length === 0}
            style={{
              marginRight: "10px",
              padding: "4px 12px",
              fontSize: "10pt",
              fontFamily: "Calibri, sans-serif",
              backgroundColor: selectedRows.length > 0 ? "#dc3545" : "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "3px",
              cursor: selectedRows.length > 0 ? "pointer" : "not-allowed",
              fontWeight: "bold",
              height: "30px"
            }}
            onMouseEnter={(e) => {
              if (selectedRows.length > 0) {
                e.currentTarget.style.backgroundColor = "#c82333";
              }
            }}
            onMouseLeave={(e) => {
              if (selectedRows.length > 0) {
                e.currentTarget.style.backgroundColor = "#dc3545";
              }
            }}
          >
            Delete Selected ({selectedRows.length})
          </button>
          
          <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
            <input
              type="text"
              placeholder="Search entries..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                padding: "4px 8px",
                fontSize: "10pt",
                fontFamily: "Calibri, sans-serif",
                border: "1px solid #666",
                borderRadius: "3px",
                backgroundColor: "#f0f0f0",
                color: "black",
                width: "250px",
                height: "30px"
              }}
            />
            
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText("")}
                style={{
                  position: "absolute",
                  right: "5px",
                  background: "none",
                  border: "none",
                  color: "#666",
                  cursor: "pointer",
                  fontSize: "12pt",
                  padding: "0",
                  width: "20px",
                  height: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* DATA GRID WITH SCROLLING */}
      <div style={{
        maxHeight: "300px",
        overflow: "auto",
        backgroundColor: "white"
      }}>
        {filteredData.length > 0 ? (
          <div style={{ 
            minWidth: "1250px",
            overflowX: "auto",
            backgroundColor: "white"
          }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "10pt",
              fontFamily: "Calibri, sans-serif",
              tableLayout: "fixed",
              backgroundColor: "white"
            }}>
              <thead>
                <tr style={{
                  backgroundColor: "#e0e0e0",
                  position: "sticky",
                  top: 0,
                  zIndex: 10
                }}>
                  {/* Checkbox Column - 50px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "center",
                    width: "50px",
                    minWidth: "50px",
                    position: "sticky",
                    left: 0,
                    backgroundColor: "#e0e0e0",
                    zIndex: 20,
                    height: "35px"
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedRows.length === filteredData.length && filteredData.length > 0}
                      onChange={handleSelectAll}
                      style={{
                        cursor: "pointer",
                        transform: "scale(1.2)"
                      }}
                    />
                  </th>
                  
                  {/* Fixed Numbering Column - 60px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "center",
                    width: "60px",
                    minWidth: "60px",
                    position: "sticky",
                    left: "50px",
                    backgroundColor: "#e0e0e0",
                    zIndex: 20,
                    height: "35px"
                  }}>#</th>
                  
                  {/* Fixed Store Code Column - 80px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "80px",
                    minWidth: "80px",
                    position: "sticky",
                    left: "110px",
                    backgroundColor: "#e0e0e0",
                    zIndex: 20,
                    height: "35px"
                  }}>Store Code</th>
                  
                  {/* Ticket Type Column - 80px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "80px",
                    minWidth: "80px",
                    height: "35px"
                  }}>Ticket Type</th>
                  
                  {/* Issue Column - 80px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "80px",
                    minWidth: "80px",
                    height: "35px"
                  }}>Issue</th>
                  
                  {/* Concern Column - 130px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "130px",
                    minWidth: "130px",
                    height: "35px"
                  }}>Concern</th>
                  
                  {/* Condition Column - 130px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "130px",
                    minWidth: "130px",
                    height: "35px"
                  }}>Condition</th>
                  
                  {/* Remarks Column - 200px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "200px",
                    minWidth: "200px",
                    height: "30px"
                  }}>Remarks</th>
                  
                  {/* Email Column - 250px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "left",
                    width: "250px",
                    minWidth: "250px",
                    height: "35px"
                  }}>Email</th>
                  
                  {/* Attachment Column - 85px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "center",
                    width: "85px",
                    minWidth: "85px",
                    height: "35px"
                  }}>Attachment</th>
                  
                  {/* Apps Column - 60px */}
                  <th style={{
                    padding: "8px 5px",
                    border: "1px solid #ccc",
                    color: "black",
                    fontWeight: "bold",
                    textAlign: "center",
                    width: "60px",
                    minWidth: "60px",
                    height: "35px"
                  }}>Apps</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item, index) => (
                  <tr key={item.id} style={{
                    backgroundColor: selectedRows.includes(index) ? "#d1ecf1" : (index % 2 === 0 ? "white" : "#f9f9f9"),
                    borderBottom: "1px solid #eee"
                  }}>
                    {/* Checkbox Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      textAlign: "center",
                      position: "sticky",
                      left: 0,
                      backgroundColor: selectedRows.includes(index) ? "#d1ecf1" : (index % 2 === 0 ? "white" : "#f9f9f9"),
                      zIndex: 5,
                      height: "35px"
                    }}>
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(index)}
                        onChange={() => handleRowSelect(index)}
                        style={{
                          cursor: "pointer",
                          transform: "scale(1.2)"
                        }}
                      />
                    </td>
                    
                    {/* Fixed Numbering Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      textAlign: "center",
                      position: "sticky",
                      left: "50px",
                      backgroundColor: selectedRows.includes(index) ? "#d1ecf1" : (index % 2 === 0 ? "white" : "#f9f9f9"),
                      zIndex: 5,
                      height: "35px"
                    }}>{index + 1}</td>
                    
                    {/* Fixed Store Code Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      position: "sticky",
                      left: "110px",
                      backgroundColor: selectedRows.includes(index) ? "#d1ecf1" : (index % 2 === 0 ? "white" : "#f9f9f9"),
                      zIndex: 5,
                      fontWeight: "bold",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.storeCode}>
                      {item.storeCode}
                    </td>
                    
                    {/* Ticket Type Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.ticketType}>
                      {item.ticketType}
                    </td>
                    
                    {/* Issue Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.issue}>
                      {item.issue}
                    </td>
                    
                    {/* Concern Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.concern}>
                      {item.concern}
                    </td>
                    
                    {/* Condition Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: item.condition ? "black" : "#666",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.condition || "No condition"}>
                      {item.condition || "-"}
                    </td>
                    
                    {/* Remarks Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: item.remarks ? "black" : "#666",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.remarks || "No remarks"}>
                      {item.remarks || "-"}
                    </td>
                    
                    {/* Email Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "blue",
                      fontSize: "10pt",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      height: "35px"
                    }} title={item.email}>
                      {item.email}
                    </td>
                    
                    {/* Attachment Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      textAlign: "center",
                      height: "35px"
                    }}>
                      {item.attachmentCount > 0 ? `📎 ${item.attachmentCount}` : "-"}
                    </td>
                    
                    {/* Apps Cell */}
                    <td style={{
                      padding: "8px 5px",
                      border: "1px solid #ccc",
                      color: "black",
                      fontWeight: "bold",
                      textAlign: "center",
                      height: "35px"
                    }}>
                      {item.apps}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{
            padding: "20px",
            textAlign: "center",
            color: "black",
            fontSize: "10pt",
            fontFamily: "Calibri, sans-serif",
            minWidth: "1250px",
            backgroundColor: "white"
          }}>
            {searchText ? "No matching entries found" : "No entries collected yet"}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================
// MAIN COMPONENT
// ==========================
export default function ITNew({ userInfo, department, selectedModule, onDashboardClick }) {
  // ==========================
  // State
  // ==========================
  const [ticketTypes, setTicketTypes] = useState([]);
  const [issues, setIssues] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [storeOptions, setStoreOptions] = useState([]);
  const [regionOptions, setRegionOptions] = useState([]);
  const [buOptions, setBuOptions] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [selectedBUs, setSelectedBUs] = useState([]);
  const [selectedStores, setSelectedStores] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userType, setUserType] = useState("");
  const [accessTblData, setAccessTblData] = useState(null);
  const [storeNameCache, setStoreNameCache] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("info");
  
  // DATA GRID STATE
  const [collectedData, setCollectedData] = useState([]);
  const [searchText, setSearchText] = useState("");
  
  const [formData, setFormData] = useState({
    requestorName: "",
    email: "",
    bu: "",
    storeCode: "",
    storeDescription: "",
    region: "",
    ticketType: "",
    issue: "",
    concern: "",
    condition: "",
    remarks: "",
    attachment: [],
  });

  // ==========================
  // Get email from userInfo props (MainLayout.js)
  // ==========================
  useEffect(() => {
    if (userInfo) {
      const userEmail = userInfo.EmailAddress || "";
      
      setFormData(prev => ({
        ...prev,
        email: userEmail,
        requestorName: userInfo.username || userInfo.EmailAddress?.split('@')[0] || ""
      }));
    }
  }, [userInfo, department]);

  // ==========================
  // Fetch user data from accesstbl directly
  // ==========================
  useEffect(() => {
    if (!userInfo?.EmailAddress) return;

    const fetchAccessTblData = async () => {
      setLoading(true);
      try {
        const apiUrl = `http://127.0.0.1:3001/api/userinfo?email=${encodeURIComponent(userInfo.EmailAddress)}`;

        const res = await fetch(apiUrl);
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`API status: ${res.status} - ${errorText}`);
        }
        const data = await res.json();
        
        if (data.display) {
          setAccessTblData(data.display);
          
          const userTypeFromDB = data.usertype || "";
          setUserType(userTypeFromDB);
          
          // Determine if user has full access (SuperAdmin, Admin, FES)
          const fullAccessTypes = ["SuperAdmin", "Admin", "FES"];
          const hasFullAccess = fullAccessTypes.includes(userTypeFromDB.trim());
          setIsAdmin(hasFullAccess);
          
          setFormData(prev => ({ 
            ...prev,
            requestorName: data.display.username || prev.requestorName,
            // DO NOT SET bu and region here - leave them blank
            bu: "",
            region: "",
            storeCode: "",
            storeDescription: "",
          }));
          
          if (hasFullAccess) {
            // Full access users see everything - leave selections empty initially
            setSelectedRegions([]);
            setSelectedBUs([]);
            setSelectedStores([]);
          } else {
            // Regular users - set their assigned values
            if (data.display.bu) {
              setSelectedBUs([data.display.bu]);
              setFormData(prev => ({ ...prev, bu: data.display.bu }));
            }
            if (data.display.regionx) {
              setSelectedRegions([data.display.regionx]);
              setFormData(prev => ({ ...prev, region: data.display.regionx }));
            }
            if (data.display.StoreCode) {
              setSelectedStores([data.display.StoreCode]);
            }
          }
        }
      } catch (err) {
        console.error("❌ Failed to fetch user info from accesstbl:", err);
        setAccessTblData(null);
        setIsAdmin(false);
        setUserType("");
      } finally {
        setLoading(false);
      }
    };

    fetchAccessTblData();
  }, [userInfo?.EmailAddress]);

  // ==========================
  // Update Store Name when selected stores change
  // ==========================
  useEffect(() => {
    if (selectedStores.length > 0) {
      const lastStoreCode = selectedStores[selectedStores.length - 1];
      
      let storeDescription = storeNameCache[lastStoreCode];
      if (!storeDescription) {
        const storeData = storeOptions.find(s => s.storecode === lastStoreCode);
        storeDescription = storeData?.storename || lastStoreCode;
        
        if (storeData?.storename) {
          setStoreNameCache(prev => ({
            ...prev,
            [lastStoreCode]: storeData.storename
          }));
        }
      }
      
      setFormData(prev => ({ 
        ...prev, 
        storeDescription: storeDescription
      }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        storeDescription: ""
      }));
    }
  }, [selectedStores, storeOptions, storeNameCache]);

  // ==========================
  // Update formData when selections change
  // ==========================
  useEffect(() => {
    if (selectedStores.length > 0) {
      const storeCode = selectedStores.join(", ");
      setFormData(prev => ({ 
        ...prev, 
        storeCode: storeCode,
      }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        storeCode: ""
      }));
    }
  }, [selectedStores]);

  useEffect(() => {
    if (selectedRegions.length > 0) {
      const regionValues = selectedRegions.join(", ");
      setFormData(prev => ({ ...prev, region: regionValues }));
    } else {
      setFormData(prev => ({ ...prev, region: "" }));
    }
  }, [selectedRegions]);

  useEffect(() => {
    if (selectedBUs.length > 0) {
      const buValues = selectedBUs.join(", ");
      setFormData(prev => ({ ...prev, bu: buValues }));
    } else {
      setFormData(prev => ({ ...prev, bu: "" }));
    }
  }, [selectedBUs]);

  // ==========================
  // Fetch dropdowns
  // ==========================
  useEffect(() => {
    if (!department) return;

    const fetchDropdown = async (endpoint, setter) => {
      try {
        const res = await fetch(`http://127.0.0.1:3001/api/${department}/${endpoint}`);
        if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
        const data = await res.json();
        setter(data.options || []);
      } catch (err) {
        console.error(`❌ Failed to fetch ${endpoint}:`, err);
        setter([]);
      }
    };

    fetchDropdown("tickettype", setTicketTypes);
    fetchDropdown("issue", setIssues);
  }, [department]);

  // ==========================
  // FETCH FILTERED STORES based on grouptbl.accessx and access3
  // ==========================
  useEffect(() => {
    if (!department || !userInfo?.EmailAddress) return;

    const fetchFilteredStores = async () => {
      try {
        let url = `http://127.0.0.1:3001/api/${department}/filtered-stores`;
        const params = new URLSearchParams();
        
        params.append('email', userInfo.EmailAddress);
        
        // Add user type for special access
        if (userType) {
          params.append('userType', userType);
        }
        
        // Add selected filters if any
        if (selectedRegions.length > 0) {
          selectedRegions.forEach(region => {
            params.append('regions', region);
          });
        }
        
        if (selectedBUs.length > 0) {
          selectedBUs.forEach(bu => {
            params.append('bus', bu);
          });
        }
        
        const queryString = params.toString();
        if (queryString) {
          url += `?${queryString}`;
        }
        
        console.log('🔍 Fetching stores from:', url);
        
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch filtered stores: ${res.status}`);
        const data = await res.json();
        
        console.log('📦 Stores response:', data);
        
        if (data.success) {
          const stores = data.stores || [];
          const uniqueStores = stores.filter((store, index, self) =>
            index === self.findIndex(s => s.storecode === store.storecode)
          );
          
          setStoreOptions(uniqueStores);
          
          // Update cache
          const newCache = { ...storeNameCache };
          uniqueStores.forEach(store => {
            if (store.storename && !newCache[store.storecode]) {
              newCache[store.storecode] = store.storename;
            }
          });
          setStoreNameCache(newCache);
        } else {
          console.warn('⚠️ No stores found or API returned error');
          setStoreOptions([]);
        }
        
      } catch (err) {
        console.error("❌ Failed to fetch filtered stores:", err);
        setStoreOptions([]);
      }
    };

    fetchFilteredStores();
  }, [department, userInfo?.EmailAddress, userType, selectedRegions, selectedBUs]);

  // ==========================
  // FETCH FILTERED REGIONS based on grouptbl.accessx and access3
  // ==========================
  useEffect(() => {
    if (!department || !userInfo?.EmailAddress) return;

    const fetchFilteredRegions = async () => {
      try {
        let url = `http://127.0.0.1:3001/api/${department}/filtered-regions`;
        const params = new URLSearchParams();
        
        params.append('email', userInfo.EmailAddress);
        
        if (userType) {
          params.append('userType', userType);
        }
        
        if (selectedBUs.length > 0) {
          selectedBUs.forEach(bu => {
            params.append('bus', bu);
          });
        }
        
        const queryString = params.toString();
        if (queryString) {
          url += `?${queryString}`;
        }
        
        console.log('🔍 Fetching regions from:', url);
        
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch filtered regions: ${res.status}`);
        const data = await res.json();
        
        console.log('📦 Regions response:', data);
        
        if (data.success) {
          const regions = data.regions || [];
          const uniqueRegions = Array.from(new Set(regions.filter(r => r && r.trim() !== ""))).sort();
          
          setRegionOptions(uniqueRegions.map(region => ({ 
            value: region, 
            label: region 
          })));
        } else {
          console.warn('⚠️ No regions found or API returned error');
          setRegionOptions([]);
        }
        
      } catch (err) {
        console.error("❌ Failed to fetch filtered regions:", err);
        setRegionOptions([]);
      }
    };

    fetchFilteredRegions();
  }, [department, userInfo?.EmailAddress, userType, selectedBUs]);

  // ==========================
  // FETCH FILTERED BUs based on grouptbl.accessx and access3
  // ==========================
  useEffect(() => {
    if (!department || !userInfo?.EmailAddress) return;

    const fetchFilteredBUs = async () => {
      try {
        let url = `http://127.0.0.1:3001/api/${department}/filtered-bus`;
        const params = new URLSearchParams();
        
        params.append('email', userInfo.EmailAddress);
        
        if (userType) {
          params.append('userType', userType);
        }
        
        if (selectedRegions.length > 0) {
          selectedRegions.forEach(region => {
            params.append('regions', region);
          });
        }
        
        const queryString = params.toString();
        if (queryString) {
          url += `?${queryString}`;
        }
        
        console.log('🔍 Fetching BUs from:', url);
        
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch filtered BUs: ${res.status}`);
        const data = await res.json();
        
        console.log('📦 BUs response:', data);
        
        if (data.success) {
          const bus = data.bus || [];
          const uniqueBUs = Array.from(new Set(bus.filter(b => b && b.trim() !== ""))).sort();
          
          setBuOptions(uniqueBUs.map(bu => ({ 
            value: bu, 
            label: bu 
          })));
        } else {
          console.warn('⚠️ No BUs found or API returned error');
          setBuOptions([]);
        }
        
      } catch (err) {
        console.error("❌ Failed to fetch filtered BUs:", err);
        setBuOptions([]);
      }
    };

    fetchFilteredBUs();
  }, [department, userInfo?.EmailAddress, userType, selectedRegions]);

  // ==========================
  // Update concerns and conditions
  // ==========================
  useEffect(() => {
    if (!formData.issue || !department) {
      setConcerns([]);
      setConditions([]);
      return;
    }
    const fetchConcerns = async () => {
      try {
        const res = await fetch(
          `http://127.0.0.1:3001/api/${department}/concern?issue=${encodeURIComponent(formData.issue)}`
        );
        if (!res.ok) throw new Error(`Failed to fetch concerns: ${res.status}`);
        const data = await res.json();
        setConcerns(data.options || []);
        setFormData((prev) => ({ ...prev, concern: "", condition: "" }));
        setConditions([]);
      } catch (err) {
        console.error("❌ Failed to fetch concerns:", err);
        setConcerns([]);
      }
    };
    fetchConcerns();
  }, [formData.issue, department]);

  useEffect(() => {
    if (!formData.concern || !department) {
      setConditions([]);
      return;
    }
    const fetchConditions = async () => {
      try {
        const res = await fetch(
          `http://127.0.0.1:3001/api/${department}/condition?concern=${encodeURIComponent(formData.concern)}`
        );
        if (!res.ok) throw new Error(`Failed to fetch conditions: ${res.status}`);
        const data = await res.json();
        setConditions(data.options || []);
        setFormData((prev) => ({ ...prev, condition: "" }));
      } catch (err) {
        console.error("❌ Failed to fetch conditions:", err);
        setConditions([]);
      }
    };
    fetchConditions();
  }, [formData.concern, department]);

  // ==========================
  // FUNCTION TO CHECK IF ENTRY ALREADY EXISTS IN DATA GRID
  // ==========================
  const checkIfEntryExists = (storeCode, issue, concern, condition) => {
    return collectedData.some(entry => 
      entry.storeCode === storeCode &&
      entry.issue === issue &&
      entry.concern === concern &&
      entry.condition === condition
    );
  };

  // ==========================
  // SHOW ALERT FUNCTION
  // ==========================
  const showAlertMessage = (message, type = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    
    setTimeout(() => {
      setShowAlert(false);
    }, 5000);
  };

  // ==========================
  // DATA GRID HANDLERS
  // ==========================
  const handleAdd = () => {
    if (!formData.ticketType || !formData.issue || !formData.concern || selectedStores.length === 0) {
      showAlertMessage("Please complete all required fields: Store Code, Ticket Type, Issue, and Concern.", "warning");
      return;
    }

    const selectedStoreCodes = selectedStores;
    const validEntries = [];
    const currentAttachments = formData.attachment || [];
    const duplicateEntries = [];
    
    selectedStoreCodes.forEach((storeCode, index) => {
      const isDuplicate = checkIfEntryExists(
        storeCode,
        formData.issue,
        formData.concern,
        formData.condition || ""
      );
      
      if (isDuplicate) {
        duplicateEntries.push(storeCode);
        return;
      }
      
      let storeDescription = storeNameCache[storeCode];
      
      if (!storeDescription) {
        const storeData = storeOptions.find(s => s.storecode === storeCode);
        storeDescription = storeData?.storename || storeCode;
      }
      
      const uniqueId = `${storeCode}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${index}`;
      
      const entryAttachments = [...currentAttachments];
      
      validEntries.push({
        id: uniqueId,
        storeCode: storeCode,
        storeDescription: storeDescription,
        ticketType: formData.ticketType,
        issue: formData.issue,
        concern: formData.concern,
        condition: formData.condition || "",
        remarks: formData.remarks || "",
        attachmentCount: currentAttachments.length,
        attachmentFiles: entryAttachments,
        email: formData.email,
        apps: department,
        bu: formData.bu,
        region: formData.region,
        requestorName: formData.requestorName,
        timestamp: new Date().toISOString()
      });
    });

    if (validEntries.length === 0) {
      if (duplicateEntries.length > 0) {
        showAlertMessage(`All selected stores (${duplicateEntries.join(", ")}) already exist in the grid with the same issue, concern, and condition.`, "warning");
      } else {
        showAlertMessage("No new entries to add.", "info");
      }
      return;
    }

    setCollectedData(prev => [...prev, ...validEntries]);

    setFormData(prev => ({
      ...prev,
      ticketType: "",
      issue: "",
      concern: "",
      condition: "",
      remarks: "",
    }));

    setConcerns([]);
    setConditions([]);
    setSelectedStores([]);
    
    let successMessage = `Successfully added ${validEntries.length} entries to the grid!`;
    if (duplicateEntries.length > 0) {
      successMessage += ` Skipped ${duplicateEntries.length} duplicate(s).`;
    }
    
    showAlertMessage(successMessage, "success");
  };

  const handleDeleteSelectedEntries = (selectedIds) => {
    if (selectedIds.length === 0) return;
    
    setCollectedData(prev => 
      prev.filter(entry => !selectedIds.includes(entry.id))
    );
    
    showAlertMessage(`Successfully deleted ${selectedIds.length} selected entries.`, "success");
  };

  // ==========================
  // MODIFIED SAVE HANDLER
  // ==========================
  const handleSubmit = async () => {
    if (!department) {
      showAlertMessage("Department not selected.", "warning");
      return;
    }

    if (collectedData.length === 0) {
      showAlertMessage("No entries to save. Please add at least one entry.", "warning");
      return;
    }

    const invalidEntries = collectedData.filter(entry => 
      !entry.ticketType || !entry.issue || !entry.concern || !entry.storeCode
    );
    
    if (invalidEntries.length > 0) {
      showAlertMessage("Some entries are missing required fields. Please check all entries.", "warning");
      return;
    }

    setIsSaving(true);
    
    try {
      const savedTickets = [];
      const errors = [];
      
      for (const entry of collectedData) {
        try {
          const formDataObj = new FormData();
          
          formDataObj.append('storecode', entry.storeCode || "");
          formDataObj.append('tickettype', entry.ticketType || "");
          formDataObj.append('issuex', entry.issue || "");
          formDataObj.append('concernx', entry.concern || "");
          formDataObj.append('conditionissue', entry.condition || "");
          formDataObj.append('logs', entry.remarks || "");
          formDataObj.append('emailx', entry.email || "");
          formDataObj.append('appx', entry.apps || department);
          
          if (entry.attachmentFiles && entry.attachmentFiles.length > 0) {
            entry.attachmentFiles.forEach((file, index) => {
              if (file instanceof File) {
                formDataObj.append('attachment', file);
              }
            });
          }

          const res = await fetch(`http://127.0.0.1:3001/api/${department}/save-ticket`, {
            method: "POST",
            body: formDataObj,
          });
          
          if (!res.ok) {
            const errorData = await res.json().catch(() => ({ message: "Unknown error" }));
            throw new Error(errorData.message || `Failed to save entry for ${entry.storeCode}`);
          }
          
          const result = await res.json();
          savedTickets.push({
            storeCode: entry.storeCode,
            id: result.id || "Unknown"
          });
          
        } catch (err) {
          console.error(`Error saving entry for ${entry.storeCode}:`, err);
          errors.push(`Failed to save ${entry.storeCode}: ${err.message}`);
        }
      }

      if (errors.length > 0) {
        showAlertMessage(`Some entries failed to save:\n${errors.join('\n')}`, "error");
      }

      if (savedTickets.length > 0) {
        showAlertMessage(`Successfully saved ${savedTickets.length} ticket(s) to the database!`, "success");
        
        setCollectedData([]);
        setSearchText("");
        
        setFormData(prev => ({
          ...prev,
          ticketType: "",
          issue: "",
          concern: "",
          condition: "",
          remarks: "",
          attachment: [],
        }));
        
        setConcerns([]);
        setConditions([]);
        setSelectedStores([]);
        
        if (onDashboardClick) {
          onDashboardClick();
        }
      }
      
    } catch (err) {
      console.error("Submit error:", err);
      showAlertMessage("Save failed: " + err.message, "error");
    } finally {
      setIsSaving(false);
    }
  };

  // ==========================
  // Other handlers
  // ==========================
  const handleStoreSelect = (selectedStoreCodes) => {
    setSelectedStores(selectedStoreCodes || []);
  };

  const handleRegionSelect = (selectedRegionValues) => {
    setSelectedRegions(selectedRegionValues || []);
  };

  const handleBUSelect = (selectedBUValues) => {
    setSelectedBUs(selectedBUValues || []);
  };

  const handleSingleSelect = (value, field) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "attachment") {
      if (files.length > 3) {
        showAlertMessage("You can only upload up to 3 files.", "warning");
        return;
      }
      for (let f of files) {
        if (f.size > 10 * 1024 * 1024) {
          showAlertMessage(`${f.name} exceeds 10 MB.`, "warning");
          return;
        }
      }
      setFormData({ ...formData, attachment: Array.from(files) });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  // ==========================
  // Prepare options
  // ==========================
  const storeOptionsFormatted = storeOptions.map(store => ({
    value: store.storecode,
    label: store.storecode
  }));

  const ticketTypeOptions = ticketTypes.map(t => ({ 
    value: t.typex, 
    label: t.typex 
  }));
  
  const issueOptions = issues.map(i => ({ 
    value: i.typex, 
    label: i.typex 
  }));
  
  const concernOptions = concerns.map(c => ({ 
    value: c.descx, 
    label: c.descx 
  }));
  
  const conditionOptions = conditions.map(c => ({ 
    value: c.concerntype, 
    label: c.concerntype 
  }));

  // ==========================
  // ALERT COMPONENT
  // ==========================
  const Alert = ({ message, type, onClose }) => {
    const backgroundColor = {
      success: "#d4edda",
      error: "#f8d7da",
      warning: "#fff3cd",
      info: "#d1ecf1"
    }[type];
    
    const textColor = {
      success: "#155724",
      error: "#721c24",
      warning: "#856404",
      info: "#0c5460"
    }[type];
    
    const borderColor = {
      success: "#c3e6cb",
      error: "#f5c6cb",
      warning: "#ffeaa7",
      info: "#bee5eb"
    }[type];

    return (
      <div style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        padding: "12px 20px",
        backgroundColor: backgroundColor,
        color: textColor,
        border: `1px solid ${borderColor}`,
        borderRadius: "4px",
        zIndex: 9999,
        minWidth: "300px",
        maxWidth: "400px",
        boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        animation: "slideIn 0.3s ease-out"
      }}>
        <span style={{ fontSize: "10pt", fontFamily: "Calibri, sans-serif" }}>
          {message}
        </span>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: textColor,
            fontSize: "16px",
            cursor: "pointer",
            marginLeft: "10px"
          }}
        >
          ×
        </button>
      </div>
    );
  };

  // ==========================
  // Styles
  // ==========================
  const fontSize = "10pt";
  const colWidth250 = 300;
  const colWidth200 = 200;
  const colWidth150 = 150;
  const colWidthRemarks = colWidth250 + colWidth150 + 10;
  const standardHeight = "32px";
  const remarksHeight = 92;
  
  const labelStyle = { 
    display: "block", 
    fontWeight: "bold", 
    color: "black",
    marginBottom: "3px", 
    fontSize,
    fontFamily: "Calibri, sans-serif"
  };
  
  const inputStyle = { 
    width: "100%", 
    padding: "4px", 
    fontSize, 
    border: "1px solid #ccc", 
    borderRadius: "3px", 
    backgroundColor: "white",
    color: "black",
    height: standardHeight, 
    boxSizing: "border-box",
    fontFamily: "Calibri, sans-serif"
  };
  
  const buttonStyle = { 
    padding: "5px 8px", 
    background: "#007bff", 
    color: "white", 
    border: "none", 
    borderRadius: "3px", 
    cursor: "pointer", 
    fontSize,
    fontFamily: "Calibri, sans-serif",
    height: "32px",
    fontWeight: "bold",
    minWidth: "65px"
  };

  // ==========================
  // CSS Animation
  // ==========================
  const animationStyle = `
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
  `;

  // ==========================
  // Render
  // ==========================
  return (
    <div style={{ padding: "5px", color: "black", fontFamily: "Calibri, sans-serif", fontSize }}>
      <style>{animationStyle}</style>
      
      {showAlert && (
        <Alert 
          message={alertMessage} 
          type={alertType} 
          onClose={() => setShowAlert(false)} 
        />
      )}
      
      {loading && <div style={{ textAlign: "center", padding: "10px", color: "black" }}>Loading user data...</div>}
      
      {!department && (
        <div style={{ textAlign: "center", padding: "10px", color: "black" }}>
          Please select a department first.
        </div>
      )}
      
      <form>
        {/* ROW 1: Requestor Name | Store Code | Buttons */}
        <div style={{ display: "flex", marginBottom: "8px", alignItems: "flex-end" }}>
          <div style={{ width: colWidth250 }}>
            <label style={labelStyle}>Requestor Name</label>
            <input 
              type="text" 
              readOnly 
              style={inputStyle} 
              value={formData.requestorName} 
            />
          </div>
          
          <div style={{ marginLeft: "10px", width: colWidth200 }}>
            <label style={labelStyle}>Store Code</label>
            <CustomMultiComboBox
              selectedValues={selectedStores}
              onChange={handleStoreSelect}
              options={storeOptionsFormatted}
              placeholder={storeOptionsFormatted.length === 0 ? "No stores available" : "Select Store"}
              disabled={!department || storeOptionsFormatted.length === 0}
            />
            {storeOptionsFormatted.length === 0 && department && (
              <div style={{ fontSize: "8pt", color: "#dc3545", marginTop: "2px" }}>
                ⚠️ No stores available for this selection
              </div>
            )}
          </div>
          
          <div style={{ marginLeft: "10px", display: "flex", gap: "5px", alignItems: "flex-end" }}>
            <button 
              type="button" 
              style={{...buttonStyle, width: "65px"}} 
              onClick={handleAdd}
              disabled={storeOptionsFormatted.length === 0}
            >
              Add
            </button>
            <button 
              type="button" 
              style={{
                ...buttonStyle, 
                width: "65px",
                backgroundColor: collectedData.length === 0 ? "#6c757d" : "#28a745",
                cursor: collectedData.length === 0 ? "not-allowed" : "pointer"
              }} 
              onClick={collectedData.length === 0 ? null : handleSubmit}
              disabled={collectedData.length === 0 || isSaving}
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        {/* ROW 2: Store Name | Region | BU */}
        <div style={{ display: "flex", marginBottom: "8px" }}>
          <div style={{ width: colWidth250 }}>
            <label style={labelStyle}>Store Name</label>
            <input 
              type="text" 
              readOnly 
              style={inputStyle} 
              value={formData.storeDescription} 
              placeholder="Last selected store name will appear here"
            />
          </div>
          
          <div style={{ marginLeft: "10px", width: colWidth250 }}>
            <label style={labelStyle}>Region</label>
            <CustomMultiComboBox
              selectedValues={selectedRegions}
              onChange={handleRegionSelect}
              options={regionOptions}
              placeholder={regionOptions.length === 0 ? "No regions available" : "Select Region"}
              disabled={!department || regionOptions.length === 0}
            />
          </div>
          
          <div style={{ marginLeft: "10px", width: colWidth150 }}>
            <label style={labelStyle}>BU</label>
            <CustomMultiComboBox
              selectedValues={selectedBUs}
              onChange={handleBUSelect}
              options={buOptions}
              placeholder={buOptions.length === 0 ? "No BUs available" : "Select BU"}
              disabled={!department || buOptions.length === 0}
            />
          </div>
        </div>

        {/* ROW 3: Email Address | TICKET TYPE | ISSUE/REQUEST CATEGORY */}
        <div style={{ display: "flex", marginBottom: "8px" }}>
          <div style={{ width: colWidth250 }}>
            <label style={labelStyle}>Email Address</label>
            <input 
              type="text" 
              readOnly 
              style={inputStyle} 
              value={formData.email} 
              placeholder="Email from MainLayout"
            />
          </div>
          
          <div style={{ marginLeft: "10px", width: colWidth250 }}>
            <label style={labelStyle}>Ticket Type</label>
            <CustomSingleComboBox
              value={formData.ticketType}
              onChange={(value) => handleSingleSelect(value, "ticketType")}
              options={ticketTypeOptions}
              placeholder="Select or type ticket type"
              disabled={!department}
            />
          </div>
          
          <div style={{ marginLeft: "10px", width: colWidth150 }}>
            <label style={labelStyle}>Issue/Request Category</label>
            <CustomSingleComboBox
              value={formData.issue}
              onChange={(value) => handleSingleSelect(value, "issue")}
              options={issueOptions}
              placeholder="Select or type issue"
              disabled={!department}
            />
          </div>
        </div>

        {/* ROW 4: Concern | Remarks */}
        <div style={{ display: "flex", marginBottom: "8px" }}>
          <div style={{ width: colWidth250 }}>
            <label style={labelStyle}>Concern</label>
            <CustomSingleComboBox
              value={formData.concern}
              onChange={(value) => handleSingleSelect(value, "concern")}
              options={concernOptions}
              placeholder={concerns.length === 0 ? "Select issue first" : "Select or type concern"}
              disabled={concerns.length === 0 || !department}
            />
            
            {/* Condition DIRECTLY BELOW Concern */}
            <div style={{ marginTop: "8px" }}>
              <label style={labelStyle}>Condition</label>
              <CustomSingleComboBox
                value={formData.condition}
                onChange={(value) => handleSingleSelect(value, "condition")}
                options={conditionOptions}
                placeholder={conditions.length === 0 ? "Select concern first" : "Select or type condition"}
                disabled={conditions.length === 0 || !department}
              />
            </div>
          </div>
          
          <div style={{ marginLeft: "10px", width: colWidthRemarks }}>
            <label style={labelStyle}>Remarks</label>
            <textarea 
              name="remarks" 
              value={formData.remarks} 
              onChange={handleChange} 
              style={{ 
                ...inputStyle, 
                width: "100%", 
                height: `${remarksHeight}px`,
                resize: "none",
                padding: "6px"
              }} 
              placeholder="Enter additional remarks..."
            />
          </div>
        </div>

        {/* ROW 5: Attachment */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
          <label style={{ ...labelStyle, marginRight: "10px", width: "250px" }}>
            Attachment (Max 3 files, 10MB each)
          </label>
          <input 
            type="file" 
            name="attachment" 
            onChange={handleChange} 
            multiple 
            style={{ 
              color: "black",
              fontSize: "10pt", 
              fontFamily: "Calibri, sans-serif",
              width: "300px"
            }} 
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
          />
          {formData.attachment.length > 0 && (
            <span style={{ fontSize: "9pt", color: "black", fontFamily: "Calibri, sans-serif", marginLeft: "10px" }}>
              {formData.attachment.length} file(s) selected - will be added to next entries
            </span>
          )}
        </div>

        {/* DATA GRID FOR COLLECTED ENTRIES */}
        <DataGrid 
          data={collectedData}
          onDeleteSelected={handleDeleteSelectedEntries}
          searchText={searchText}
          setSearchText={setSearchText}
        />
      </form>
    </div>
  );
}