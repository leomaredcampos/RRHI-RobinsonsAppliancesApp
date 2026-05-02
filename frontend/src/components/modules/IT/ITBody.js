// ITBody.js - OPTIMIZED COMPACT VERSION
import React, { useState, useEffect, useRef } from "react";

// ==========================
// CUSTOM COMBO BOX COMPONENTS FOR FILTERING
// ==========================

// MULTI-SELECT COMBOBOX (for Location/Issue, Status, Priority, Support)
const CustomMultiFilter = ({ 
  selectedValues = [], 
  onChange, 
  options = [], 
  placeholder = "Filter...",
  width = "100%"
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [filteredOptions, setFilteredOptions] = useState([]);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setSelectedLabels(selectedValues);
  }, [selectedValues]);

  useEffect(() => {
    if (filterText.trim() === "") {
      setFilteredOptions(options || []);
    } else {
      const filtered = (options || []).filter(option =>
        String(option).toLowerCase().includes(filterText.toLowerCase())
      );
      setFilteredOptions(filtered);
    }
  }, [filterText, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleContainerClick = () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  const handleOptionToggle = (optionValue) => {
    const newSelected = selectedValues.includes(optionValue)
      ? selectedValues.filter(val => val !== optionValue)
      : [...selectedValues, optionValue];
    
    onChange(newSelected);
  };

  const handleSelectAllFiltered = () => {
    const currentlySelected = selectedValues;
    const filteredItems = filteredOptions;
    
    const allFilteredSelected = filteredItems.every(item => 
      currentlySelected.includes(item)
    );
    
    if (allFilteredSelected) {
      const newSelected = currentlySelected.filter(item => 
        !filteredItems.includes(item)
      );
      onChange(newSelected);
    } else {
      const newSelected = [...new Set([...currentlySelected, ...filteredItems])];
      onChange(newSelected);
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
    if (e.key === "Enter") {
      setShowDropdown(false);
    }
    if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  const getDisplayText = () => {
    const selectedCount = selectedValues.length;
    
    if (filterText && filterText.trim() !== "") {
      return `${filterText} (${selectedCount} selected)`;
    }
    
    if (selectedCount === 0) return placeholder;
    if (selectedCount === 1) return selectedValues[0];
    return `${selectedCount} selected`;
  };

  const allFilteredSelected = filteredOptions.length > 0 && 
    filteredOptions.every(item => selectedValues.includes(item));

  return (
    <div ref={containerRef} style={{ width: width }}>
      <div
        onClick={handleContainerClick}
        style={{
          width: "100%",
          padding: "2px 20px 2px 4px",
          fontSize: "clamp(6pt, 0.7vw, 8pt)",
          fontFamily: "'Robinsons', sans-serif",
          border: "1px solid #ccc",
          borderRadius: "2px",
          backgroundColor: "white",
          color: selectedValues.length > 0 ? "black" : "#999",
          height: "clamp(20px, 2.2vw, 25px)",
          minHeight: "20px",
          boxSizing: "border-box",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          lineHeight: "1.2"
        }}
      >
        <span style={{ 
          color: selectedValues.length > 0 ? "black" : "#666",
          fontStyle: selectedValues.length === 0 && !filterText ? "italic" : "normal",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap"
        }}>
          {getDisplayText()}
        </span>
        
        {selectedValues.length > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClearAll();
            }}
            style={{
              position: "absolute",
              right: "3px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "#666",
              fontSize: "clamp(8px, 0.9vw, 12px)",
              cursor: "pointer",
              padding: "0",
              width: "clamp(12px, 1.3vw, 16px)",
              height: "clamp(12px, 1.3vw, 16px)",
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
          width: "clamp(220px, 28vw, 320px)",
          backgroundColor: "white",
          border: "1px solid #ccc",
          borderRadius: "2px",
          zIndex: 9999,
          maxHeight: "300px",
          overflow: "hidden",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          marginTop: "1px",
          display: "flex",
          flexDirection: "column"
        }}>
          <div style={{
            padding: "clamp(3px, 0.4vw, 6px) clamp(6px, 0.8vw, 10px)",
            backgroundColor: "#f8f9fa",
            borderBottom: "1px solid #eee",
            fontSize: "clamp(6pt, 0.7vw, 8pt)",
            fontFamily: "'Robinsons', sans-serif",
            color: "#495057"
          }}>
            {filterText ? (
              <div>
                <strong>Filtering for:</strong> "{filterText}"
                <div style={{ 
                  fontSize: "clamp(5.5pt, 0.65vw, 7pt)",
                  color: "#6c757d", 
                  marginTop: "1px" 
                }}>
                  Found {filteredOptions.length} matches
                </div>
              </div>
            ) : (
              <div>
                <strong>All options:</strong> {options.length} items
              </div>
            )}
          </div>

          <div style={{
            padding: "4px",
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
                padding: "3px 5px",
                fontSize: "clamp(6pt, 0.7vw, 8pt)",
                fontFamily: "'Robinsons', sans-serif",
                border: "1px solid #ccc",
                borderRadius: "2px",
                backgroundColor: "white",
                color: "black",
                boxSizing: "border-box",
                height: "clamp(20px, 2.2vw, 25px)"
              }}
              autoFocus
            />
          </div>

          <div style={{
            display: "flex",
            borderBottom: "1px solid #eee",
            backgroundColor: "#f5f5f5"
          }}>
            <div
              onClick={handleSelectAllFiltered}
              style={{
                flex: 1,
                padding: "clamp(3px, 0.4vw, 6px) clamp(5px, 0.7vw, 8px)",
                cursor: "pointer",
                backgroundColor: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                fontSize: "clamp(6pt, 0.7vw, 8pt)",
                fontFamily: "'Robinsons', sans-serif",
                borderRight: "1px solid #eee",
                whiteSpace: "nowrap"
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e0e0e0"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#f5f5f5"}
            >
              <input
                type="checkbox"
                checked={allFilteredSelected && filteredOptions.length > 0}
                onChange={() => null}
                style={{ 
                  marginRight: "5px",
                  cursor: "pointer",
                  transform: "scale(0.8)"
                }}
              />
              <span style={{ color: "black", fontWeight: "bold" }}>
                {filterText ? (
                  <>
                    Select Filtered
                    <span style={{ 
                      fontSize: "clamp(5.5pt, 0.65vw, 7pt)",
                      color: "#3498db",
                      marginLeft: "3px",
                      fontWeight: "normal"
                    }}>
                      ({filteredOptions.length})
                    </span>
                  </>
                ) : allFilteredSelected ? "Deselect All" : "Select All"}
              </span>
            </div>
            
            <div
              onClick={() => {
                handleClearAll();
                setFilterText("");
              }}
              style={{
                flex: 1,
                padding: "clamp(3px, 0.4vw, 6px) clamp(5px, 0.7vw, 8px)",
                cursor: "pointer",
                backgroundColor: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "clamp(6pt, 0.7vw, 8pt)",
                fontFamily: "'Robinsons', sans-serif",
                whiteSpace: "nowrap"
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
            maxHeight: "180px"
          }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const optionStr = String(option);
                const lowerOption = optionStr.toLowerCase();
                const lowerFilter = filterText.toLowerCase();
                const matchIndex = lowerOption.indexOf(lowerFilter);
                
                return (
                  <div
                    key={index}
                    onClick={() => handleOptionToggle(option)}
                    style={{
                      padding: "clamp(3px, 0.4vw, 6px) clamp(3px, 0.4vw, 6px) clamp(3px, 0.4vw, 6px) clamp(6px, 0.8vw, 10px)",
                      fontSize: "clamp(6pt, 0.7vw, 8pt)",
                      fontFamily: "'Robinsons', sans-serif",
                      color: "black",
                      cursor: "pointer",
                      backgroundColor: selectedValues.includes(option) ? "#e0e0e0" : "white",
                      borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                      display: "flex",
                      alignItems: "center",
                      minHeight: "clamp(22px, 2.5vw, 28px)",
                      whiteSpace: "normal",
                      wordWrap: "break-word",
                      overflowWrap: "break-word",
                      lineHeight: "1.2"
                    }}
                    onMouseEnter={(e) => {
                      if (!selectedValues.includes(option)) {
                        e.currentTarget.style.backgroundColor = "#f5f5f5";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!selectedValues.includes(option)) {
                        e.currentTarget.style.backgroundColor = "white";
                      }
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedValues.includes(option)}
                      onChange={() => null}
                      style={{ 
                        marginRight: "6px",
                        cursor: "pointer",
                        transform: "scale(0.8)",
                        flexShrink: 0
                      }}
                    />
                    <span style={{
                      flex: 1,
                      overflow: "hidden"
                    }}>
                      {filterText && matchIndex !== -1 ? (
                        <>
                          {optionStr.substring(0, matchIndex)}
                          <span style={{
                            backgroundColor: "#fff3cd",
                            color: "#856404",
                            fontWeight: "bold",
                            padding: "0 1px",
                            borderRadius: "1px"
                          }}>
                            {optionStr.substring(matchIndex, matchIndex + filterText.length)}
                          </span>
                          {optionStr.substring(matchIndex + filterText.length)}
                        </>
                      ) : (
                        optionStr
                      )}
                    </span>
                  </div>
                );
              })
            ) : (
              <div style={{
                padding: "8px",
                textAlign: "center",
                color: "#666",
                fontSize: "clamp(6pt, 0.7vw, 8pt)",
                fontFamily: "'Robinsons', sans-serif",
                whiteSpace: "normal"
              }}>
                {filterText ? (
                  <div>
                    No matches found for: "<strong>{filterText}</strong>"
                    <div style={{ 
                      fontSize: "clamp(5.5pt, 0.65vw, 7pt)",
                      marginTop: "3px", 
                      color: "#6c757d" 
                    }}>
                      Try a different search term
                    </div>
                  </div>
                ) : "No options available"}
              </div>
            )}
          </div>
          
          {filteredOptions.length > 0 && (
            <div style={{
              padding: "clamp(3px, 0.4vw, 6px) clamp(6px, 0.8vw, 10px)",
              backgroundColor: "#f8f9fa",
              borderTop: "1px solid #eee",
              fontSize: "clamp(5.5pt, 0.65vw, 7pt)",
              fontFamily: "'Robinsons', sans-serif",
              color: "#495057",
              textAlign: "center"
            }}>
              <div>
                <strong>Selection:</strong> {selectedValues.filter(v => 
                  filteredOptions.includes(v)
                ).length} of {filteredOptions.length} filtered items
              </div>
              {filterText && (
                <div style={{ 
                  fontSize: "clamp(5pt, 0.6vw, 6.5pt)",
                  color: "#6c757d", 
                  marginTop: "1px" 
                }}>
                  "Select Filtered" will choose only items containing: "{filterText}"
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// SINGLE SELECT COMBOBOX (for Ticket No, Requestor Name)
const CustomSingleFilter = ({ 
  value, 
  onChange, 
  options = [], 
  placeholder = "Filter...",
  width = "100%"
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
        String(option).toLowerCase().includes(inputValue.toLowerCase())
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

  const handleOptionClick = (optionValue) => {
    setInputValue(optionValue);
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
    if (e.key === "Escape") {
      setShowDropdown(false);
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
    <div ref={containerRef} style={{ position: "relative", width: width }}>
      <div style={{ position: "relative" }}>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleInputKeyDown}
          placeholder={placeholder}
          style={{
            width: "100%",
            padding: "2px 20px 2px 4px",
            fontSize: "clamp(6pt, 0.7vw, 8pt)",
            fontFamily: "'Robinsons', sans-serif",
            border: "1px solid #ccc",
            borderRadius: "2px",
            backgroundColor: "white",
            color: "black",
            height: "clamp(20px, 2.2vw, 25px)",
            boxSizing: "border-box",
            cursor: "text"
          }}
        />
        
        {inputValue && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: "absolute",
              right: "3px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "#666",
              fontSize: "clamp(8px, 0.9vw, 12px)",
              cursor: "pointer",
              padding: "0",
              width: "clamp(12px, 1.3vw, 16px)",
              height: "clamp(12px, 1.3vw, 16px)",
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
          borderRadius: "0 0 2px 2px",
          zIndex: 9999,
          maxHeight: "180px",
          overflowY: "auto",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
        }}>
          {inputValue && (
            <div style={{
              padding: "clamp(2px, 0.3vw, 5px) clamp(5px, 0.7vw, 8px)",
              backgroundColor: "#f8f9fa",
              borderBottom: "1px solid #eee",
              fontSize: "clamp(5.5pt, 0.65vw, 7pt)",
              fontFamily: "'Robinsons', sans-serif",
              color: "#495057"
            }}>
              Showing {filteredOptions.length} matches for: "<strong>{inputValue}</strong>"
            </div>
          )}
          
          {filteredOptions.map((option, index) => {
            const optionStr = String(option);
            const lowerOption = optionStr.toLowerCase();
            const lowerFilter = inputValue.toLowerCase();
            const matchIndex = lowerOption.indexOf(lowerFilter);
            
            return (
              <div
                key={index}
                onClick={() => handleOptionClick(option)}
                style={{
                  padding: "clamp(3px, 0.4vw, 6px) clamp(5px, 0.7vw, 8px)",
                  fontSize: "clamp(6pt, 0.7vw, 8pt)",
                  fontFamily: "'Robinsons', sans-serif",
                  color: "black",
                  cursor: "pointer",
                  backgroundColor: inputValue === option ? "#e0e0e0" : "white",
                  borderBottom: index < filteredOptions.length - 1 ? "1px solid #eee" : "none",
                  whiteSpace: "normal",
                  wordWrap: "break-word",
                  overflowWrap: "break-word",
                  lineHeight: "1.2",
                  minHeight: "clamp(22px, 2.5vw, 28px)",
                  display: "flex",
                  alignItems: "center"
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f0f0f0"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 
                  inputValue === option ? "#e0e0e0" : "white"}
              >
                {inputValue && matchIndex !== -1 ? (
                  <>
                    {optionStr.substring(0, matchIndex)}
                    <span style={{
                      backgroundColor: "#fff3cd",
                      color: "#856404",
                      fontWeight: "bold",
                      padding: "0 1px",
                      borderRadius: "1px"
                    }}>
                      {optionStr.substring(matchIndex, matchIndex + inputValue.length)}
                    </span>
                    {optionStr.substring(matchIndex + inputValue.length)}
                  </>
                ) : (
                  optionStr
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// DATE FILTER COMPONENT
const DateFilter = ({ value, onChange, placeholder = "Date..." }) => {
  const [inputValue, setInputValue] = useState(value || "");

  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  const handleChange = (e) => {
    setInputValue(e.target.value);
    onChange(e.target.value);
  };

  const handleClear = () => {
    setInputValue("");
    onChange("");
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        type="text"
        value={inputValue}
        onChange={handleChange}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "2px 20px 2px 4px",
          fontSize: "clamp(6pt, 0.7vw, 8pt)",
          fontFamily: "'Robinsons', sans-serif",
          border: "1px solid #ccc",
          borderRadius: "2px",
          backgroundColor: "white",
          color: "black",
          height: "clamp(20px, 2.2vw, 25px)",
          boxSizing: "border-box"
        }}
      />
      
      {inputValue && (
        <button
          type="button"
          onClick={handleClear}
          style={{
            position: "absolute",
            right: "3px",
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            color: "#666",
            fontSize: "clamp(8px, 0.9vw, 12px)",
            cursor: "pointer",
            padding: "0",
            width: "clamp(12px, 1.3vw, 16px)",
            height: "clamp(12px, 1.3vw, 16px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%"
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e0e0f0"}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
        >
          ×
        </button>
      )}
    </div>
  );
};

// ==========================
// MAIN ITBody COMPONENT - SUPER COMPACT
// ==========================
export default function ITBody({ userInfo, department, selectedModule, onNavigate, onTicketClick }) {
  const [activeModule, setActiveModule] = useState(selectedModule);
  const [accessx, setAccessx] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accessError, setAccessError] = useState(null);
  
  const [filters, setFilters] = useState({
    ticketno: '',
    requestorname: '',
    location: [],
    daterequested: '',
    status: [],
    statusdate: '',
    priorityx: [],
    support: []
  });
  
  const [sortConfig, setSortConfig] = useState({
    key: 'daterequested',
    direction: 'desc'
  });
  
  const [visibleFilters, setVisibleFilters] = useState({
    ticketno: false,
    requestorname: false,
    location: false,
    daterequested: false,
    status: false,
    statusdate: false,
    priorityx: false,
    support: false
  });
  
  const [filteredTickets, setFilteredTickets] = useState([]);
  
  const [visibleCount, setVisibleCount] = useState(20);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const tableContainerRef = useRef(null);
  
  const [uniqueValues, setUniqueValues] = useState({
    ticketno: [],
    requestorname: [],
    location: [],
    status: ['Open', 'In-Progress', 'Handled', 'Resolved', 'Cancelled', 'Rejected', 'Pending', 'Closing', 'Closed'],
    priorityx: ['P1', 'P2', 'P3', 'P4'],
    support: []
  });

  const [userStoreCount, setUserStoreCount] = useState(0);
  const [storeLoading, setStoreLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    console.log("ITBody - Module changed to:", selectedModule);
    setActiveModule(selectedModule);
  }, [selectedModule]);

  useEffect(() => {
    const fetchUserStoreCount = async () => {
      if (!userInfo?.EmailAddress || !department) {
        console.log("Missing user data for store count check");
        setStoreLoading(false);
        return;
      }

      try {
        const url = `http://127.0.0.1:3001/api/userinfo-from-grouptbl?email=${
          encodeURIComponent(userInfo.EmailAddress)
        }&modulex=${encodeURIComponent(department)}`;
        
        const response = await fetch(url);

        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Store count response error:", errorText);
          setUserStoreCount(0);
          return;
        }

        const data = await response.json();
        
        if (data.success && data.display) {
          const userAccess = data.display?.accessx || '';
          const isAdminOrMulti = userAccess.toLowerCase().includes('admin') || 
                                 userAccess.toLowerCase().includes('all') ||
                                 userAccess.toLowerCase().includes('multiple');
          
          if (isAdminOrMulti) {
            setUserStoreCount(2);
          } else {
            setUserStoreCount(1);
          }
        } else {
          setUserStoreCount(1);
        }
      } catch (err) {
        console.error("❌ Failed to fetch store count:", err.message);
        setUserStoreCount(1);
      } finally {
        setStoreLoading(false);
      }
    };

    if (isClient) {
      fetchUserStoreCount();
    }
  }, [userInfo, department, isClient]);

  useEffect(() => {
    const fetchAccessRights = async () => {
      if (!userInfo?.EmailAddress || !department) {
        console.log("Missing required data:", { 
          email: userInfo?.EmailAddress, 
          department 
        });
        return;
      }

      try {
        const url = `http://127.0.0.1:3001/api/userinfo-from-grouptbl?email=${
          encodeURIComponent(userInfo.EmailAddress)
        }&modulex=${encodeURIComponent(department)}`;

        const response = await fetch(url);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Response error text:", errorText);
          throw new Error(`Failed to fetch access rights: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.success) {
          setAccessx(data.display?.accessx || null);
          setAccessError(null);
        } else {
          setAccessx(null);
          setAccessError(data.message || "No access rights found");
        }
      } catch (err) {
        console.error("❌ Failed to fetch access rights:", err.message);
        setAccessError(err.message);
        setAccessx(null);
      }
    };

    if (isClient) {
      fetchAccessRights();
    }
  }, [userInfo, department, isClient]);

  useEffect(() => {
    const fetchTickets = async () => {
      if (!userInfo?.EmailAddress || !department) {
        console.log("Cannot fetch tickets - missing data:", { 
          email: userInfo?.EmailAddress, 
          department 
        });
        setLoading(false);
        return;
      }

      if (accessError && !accessError.includes("404") && !accessError.includes("not found")) {
        console.log("Skipping ticket fetch due to access error:", accessError);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      
      try {
        const url = `http://127.0.0.1:3001/api/tickets?department=${
          encodeURIComponent(department)
        }&email=${encodeURIComponent(userInfo.EmailAddress)}&accessx=${
          encodeURIComponent(accessx || "")
        }`;

        const response = await fetch(url);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Tickets response error:", errorText);
          throw new Error(`Failed to fetch tickets: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
          const ticketsData = data.tickets || [];
          setTickets(ticketsData);
          setFilteredTickets(ticketsData);
          
          const uniqueTicketNos = [...new Set(ticketsData.map(t => t.ticketno).filter(Boolean))];
          const uniqueRequestors = [...new Set(ticketsData.map(t => t.requestorname).filter(Boolean))];
          
          const uniqueLocations = [...new Set(ticketsData.map(t => 
            `${t.bu || ''} ${t.storecode || ''} ${t.storename || ''}`.trim()
          ).filter(Boolean))];
          
          const uniqueIssues = [...new Set(ticketsData.map(t => t.issuex).filter(Boolean))];
          
          const uniqueStatus = [...new Set(ticketsData.map(t => t.status).filter(Boolean))];
          const uniquePriority = [...new Set(ticketsData.map(t => t.priorityx).filter(Boolean))];
          const uniqueSupport = [...new Set(ticketsData.map(t => t.support || t.assignto).filter(Boolean))];
          
          const defaultStatus = ['Open', 'In-Progress', 'Handled', 'Resolved', 'Cancelled', 'Rejected', 'Pending', 'Closing', 'Closed'];
          const defaultPriority = ['P1', 'P2', 'P3', 'P4'];
          
          setUniqueValues({
            ticketno: uniqueTicketNos,
            requestorname: uniqueRequestors,
            location: userStoreCount > 1 || accessx?.toLowerCase().includes('admin') ? uniqueLocations : uniqueIssues,
            status: [...new Set([...uniqueStatus, ...defaultStatus])],
            priorityx: [...new Set([...uniquePriority, ...defaultPriority])],
            support: uniqueSupport
          });
        } else {
          setTickets([]);
          setFilteredTickets([]);
          setError(data.message || "No tickets found");
        }
      } catch (err) {
        console.error("❌ Failed to fetch tickets:", err.message);
        setError(err.message);
        setTickets([]);
        setFilteredTickets([]);
      } finally {
        setLoading(false);
      }
    };

    if (isClient) {
      const timer = setTimeout(() => {
        fetchTickets();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [userInfo, department, accessx, accessError, userStoreCount, isClient]);

  useEffect(() => {
    if (tickets.length === 0) return;

    let result = [...tickets];

    Object.keys(filters).forEach(key => {
      const filterValue = filters[key];
      
      if (Array.isArray(filterValue)) {
        if (filterValue.length > 0) {
          result = result.filter(ticket => {
            const value = getTicketValue(ticket, key, userStoreCount);
            if (!value) return false;
            
            return filterValue.some(filterVal => {
              if (key === 'location') {
                return value.toLowerCase().includes(filterVal.toLowerCase());
              }
              return String(value).toLowerCase() === String(filterVal).toLowerCase();
            });
          });
        }
      } else {
        if (filterValue) {
          result = result.filter(ticket => {
            const value = getTicketValue(ticket, key, userStoreCount);
            if (!value) return false;
            
            if (key === 'daterequested' || key === 'statusdate') {
              const filterDate = filterValue;
              const ticketDate = new Date(value).toLocaleDateString();
              return ticketDate.includes(filterDate);
            }
            
            return value.toString().toLowerCase().includes(filterValue.toLowerCase());
          });
        }
      }
    });

    if (sortConfig.key) {
      result.sort((a, b) => {
        const aValue = getTicketValue(a, sortConfig.key, userStoreCount);
        const bValue = getTicketValue(b, sortConfig.key, userStoreCount);
        
        if (sortConfig.key === 'daterequested' || sortConfig.key === 'statusdate') {
          const dateA = aValue ? new Date(aValue).getTime() : 0;
          const dateB = bValue ? new Date(bValue).getTime() : 0;
          return sortConfig.direction === 'asc' ? dateA - dateB : dateB - dateA;
        }
        
        if (sortConfig.key === 'ticketno') {
          return sortConfig.direction === 'asc' 
            ? (aValue || '').localeCompare(bValue || '')
            : (bValue || '').localeCompare(aValue || '');
        }
        
        const compareResult = (aValue || '').toString().localeCompare((bValue || '').toString());
        return sortConfig.direction === 'asc' ? compareResult : -compareResult;
      });
    }

    setFilteredTickets(result);
    setVisibleCount(20);
  }, [tickets, filters, sortConfig, userStoreCount]);

  useEffect(() => {
    const handleScroll = () => {
      if (!tableContainerRef.current || isLoadingMore) return;
      
      const { scrollTop, scrollHeight, clientHeight } = tableContainerRef.current;
      
      if (scrollHeight - scrollTop - clientHeight < 50) {
        if (visibleCount < filteredTickets.length) {
          setIsLoadingMore(true);
          
          setTimeout(() => {
            setVisibleCount(prev => {
              const nextCount = Math.min(prev + 20, filteredTickets.length);
              return nextCount;
            });
            setIsLoadingMore(false);
          }, 300);
        }
      }
    };

    const tableContainer = tableContainerRef.current;
    if (tableContainer) {
      tableContainer.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (tableContainer) {
        tableContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, [filteredTickets.length, visibleCount, isLoadingMore]);

  const visibleTickets = filteredTickets.slice(0, visibleCount);

  const getTicketValue = (ticket, key, storeCount) => {
    switch(key) {
      case 'location':
        if (storeCount > 1 || accessx?.toLowerCase().includes('admin')) {
          return `${ticket.bu || ''} ${ticket.storecode || ''} ${ticket.storename || ''}`.trim();
        } else {
          return ticket.issuex || "N/A";
        }
      case 'support':
        return ticket.support || ticket.assignto || '';
      default:
        return ticket[key] || '';
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilter = (key) => {
    setFilters(prev => ({
      ...prev,
      [key]: Array.isArray(prev[key]) ? [] : ''
    }));
    setVisibleFilters(prev => ({
      ...prev,
      [key]: false
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      ticketno: '',
      requestorname: '',
      location: [],
      daterequested: '',
      status: [],
      statusdate: '',
      priorityx: [],
      support: []
    });
    
    setVisibleFilters({
      ticketno: false,
      requestorname: false,
      location: false,
      daterequested: false,
      status: false,
      statusdate: false,
      priorityx: false,
      support: false
    });
  };

  const toggleFilterVisibility = (key) => {
    setVisibleFilters(prev => {
      const newState = {
        ticketno: false,
        requestorname: false,
        location: false,
        daterequested: false,
        status: false,
        statusdate: false,
        priorityx: false,
        support: false
      };
      newState[key] = !prev[key];
      return newState;
    });
  };

  const handleSortClick = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return "↕️";
    }
    return sortConfig.direction === 'asc' ? '⬆️' : '⬇️';
  };

  const hasActiveFilter = (key) => {
    const filterValue = filters[key];
    if (Array.isArray(filterValue)) {
      return filterValue.length > 0;
    }
    return filterValue && filterValue.trim() !== '';
  };

  const getColumnLabel = (key) => {
    switch(key) {
      case 'daterequested':
        return 'Date Concerned';
      case 'statusdate':
        return 'Status Date';
      case 'ticketno':
        return 'Ticket No';
      case 'requestorname':
        return 'Concerned by';
      case 'location':
        if (userStoreCount > 1 || accessx?.toLowerCase().includes('admin')) {
          return 'Location';
        } else {
          return 'Issue/Concern';
        }
      case 'status':
        return 'Status';
      case 'priorityx':
        return 'Priority';
      case 'support':
        return 'Assign To';
      default:
        return key;
    }
  };

  const renderColumnHeader = (key, width = "auto", isFrozen = false) => {
    const isFilterVisible = visibleFilters[key];
    const hasFilter = hasActiveFilter(key);
    const label = getColumnLabel(key);
    const isTwoLine = key === 'daterequested' || key === 'statusdate';
    
    const headerHeight = isFilterVisible ? 'clamp(55px, 6vw, 65px)' : 'clamp(35px, 4vw, 45px)';
    const topSectionHeight = isFilterVisible ? 'clamp(25px, 3vw, 35px)' : 'clamp(35px, 4vw, 45px)';
    const filterSectionHeight = isFilterVisible ? 'clamp(30px, 3.5vw, 40px)' : '0px';
    
    // WIDER TICKET NO COLUMN
    const responsiveWidths = {
      'ticketno': 'clamp(180px, 22vw, 250px)', // WIDER
      'requestorname': 'clamp(130px, 15vw, 180px)',
      'location': 'clamp(200px, 25vw, 300px)', // WIDER
      'daterequested': 'clamp(70px, 8vw, 100px)',
      'status': 'clamp(80px, 9vw, 110px)',
      'statusdate': 'clamp(70px, 8vw, 100px)',
      'priorityx': 'clamp(60px, 7vw, 85px)',
      'support': 'clamp(120px, 14vw, 170px)'
    };
    
    return (
      <th 
        key={key}
        style={{ 
          padding: "0",
          borderRight: "1px solid #ddd", 
          color: "#333",
          fontWeight: "bold",
          width: responsiveWidths[key] || width,
          whiteSpace: "nowrap",
          verticalAlign: "top",
          position: isFrozen ? "sticky" : "relative",
          left: isFrozen ? getFrozenLeftPosition(key) : "auto",
          zIndex: isFrozen ? 25 : 1,
          backgroundColor: "#f5f5f5",
          height: headerHeight,
          minHeight: headerHeight,
          minWidth: '60px',
          boxShadow: isFrozen ? "2px 0 5px rgba(0,0,0,0.1)" : "none"
        }}
      >
        <div style={{ 
          display: "flex", 
          flexDirection: "column",
          height: "100%",
          minHeight: headerHeight
        }}>
          <div style={{ 
            padding: isTwoLine ? "clamp(4px, 0.5vw, 8px)" : "clamp(6px, 0.7vw, 10px)", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "space-between",
            backgroundColor: "#f5f5f5",
            borderBottom: isFilterVisible ? "1px solid #ddd" : "none",
            height: topSectionHeight,
            minHeight: topSectionHeight,
            maxHeight: topSectionHeight,
            boxSizing: "border-box",
            flexShrink: 0
          }}>
            <div style={{ 
              flex: 1, 
              textAlign: "center",
              display: "flex",
              flexDirection: isTwoLine ? "column" : "row",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              paddingRight: "3px"
            }}>
              <div style={{
                whiteSpace: isTwoLine ? "normal" : "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                padding: "0 1px",
                fontSize: "clamp(8pt, 0.9vw, 10pt)", // SAME SIZE FOR ALL
                fontWeight: "bold",
                fontFamily: "'Robinsons', sans-serif",
                lineHeight: isTwoLine ? "1.1" : "1.3",
                textAlign: "center",
                display: isTwoLine ? "flex" : "block",
                flexDirection: isTwoLine ? "column" : "row",
                alignItems: "center",
                justifyContent: "center",
                color: "#2c3e50"
              }}>
                {isTwoLine ? (
                  <>
                    <div style={{ fontSize: "clamp(7pt, 0.8vw, 9pt)" }}>{key === 'daterequested' ? 'Date' : 'Status'}</div>
                    <div style={{ fontSize: "clamp(7pt, 0.8vw, 9pt)" }}>{key === 'daterequested' ? 'Concerned' : 'Date'}</div>
                  </>
                ) : (
                  label
                )}
              </div>
            </div>
            
            <div style={{ 
              display: "flex", 
              alignItems: "center",
              gap: "2px",
              flexShrink: 0
            }}>
              <button
                onClick={() => toggleFilterVisibility(key)}
                style={{
                  padding: "clamp(1px, 0.15vw, 2px) clamp(2px, 0.25vw, 3px)",
                  fontSize: "clamp(4.5pt, 0.55vw, 6.5pt)",
                  backgroundColor: hasFilter ? "#3498db" : "#f0f0f0",
                  color: hasFilter ? "white" : "#333",
                  border: "none",
                  borderRadius: "1px",
                  cursor: "pointer",
                  minWidth: "clamp(10px, 1.2vw, 14px)",
                  height: "clamp(10px, 1.2vw, 14px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s"
                }}
                title={hasFilter ? `Filter active` : "Show filter"}
              >
                {hasFilter ? '✓' : '▼'}
              </button>
              
              <span 
                onClick={() => handleSortClick(key)}
                style={{ 
                  cursor: "pointer",
                  fontSize: "clamp(5pt, 0.6vw, 7pt)",
                  padding: "clamp(1px, 0.15vw, 2px) clamp(2px, 0.25vw, 3px)",
                  backgroundColor: sortConfig.key === key ? "#e74c3c" : "#f0f0f0",
                  color: sortConfig.key === key ? "white" : "#333",
                  borderRadius: "1px",
                  minWidth: "clamp(10px, 1.2vw, 14px)",
                  height: "clamp(10px, 1.2vw, 14px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Robinsons', sans-serif"
                }}
                title={`Sort by ${label} ${sortConfig.key === key ? `(${sortConfig.direction})` : ''}`}
              >
                {getSortIcon(key)}
              </span>
            </div>
          </div>
          
          {isFilterVisible && (
            <div style={{ 
              padding: "clamp(2px, 0.3vw, 5px) clamp(3px, 0.4vw, 6px)", 
              backgroundColor: "white",
              borderBottom: "1px solid #ddd",
              height: filterSectionHeight,
              minHeight: filterSectionHeight,
              maxHeight: filterSectionHeight,
              boxSizing: "border-box",
              flexShrink: 0
            }}>
              {renderFilterInput(key)}
            </div>
          )}
        </div>
      </th>
    );
  };

  const getFrozenLeftPosition = (key) => {
    const widths = {
      'ticketno': 0,
      'requestorname': 'clamp(180px, 22vw, 250px)', // UPDATED
      'location': 'calc(clamp(180px, 22vw, 250px) + clamp(130px, 15vw, 180px))',
      'daterequested': 'calc(clamp(180px, 22vw, 250px) + clamp(130px, 15vw, 180px) + clamp(200px, 25vw, 300px))'
    };
    return widths[key] || "0px";
  };

  const renderFilterInput = (key) => {
    const placeholder = `Filter ${getColumnLabel(key)}...`;
    
    if (['location', 'status', 'priorityx', 'support'].includes(key)) {
      return (
        <CustomMultiFilter
          selectedValues={filters[key] || []}
          onChange={(value) => handleFilterChange(key, value)}
          options={uniqueValues[key] || []}
          placeholder={placeholder}
          width="100%"
        />
      );
    }
    
    if (key === 'daterequested' || key === 'statusdate') {
      return (
        <DateFilter
          value={filters[key]}
          onChange={(value) => handleFilterChange(key, value)}
          placeholder="MM/DD/YYYY"
        />
      );
    }
    
    return (
      <CustomSingleFilter
        value={filters[key]}
        onChange={(value) => handleFilterChange(key, value)}
        options={uniqueValues[key] || []}
        placeholder={placeholder}
        width="100%"
      />
    );
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return 'rgba(46, 204, 113, 0.9)';
      case 'In-Progress': return 'rgba(52, 152, 219, 0.9)';
      case 'Handled': return 'rgba(155, 89, 182, 0.9)';
      case 'Resolved': return 'rgba(241, 196, 15, 0.9)';
      case 'Cancelled': return 'rgba(149, 165, 166, 0.9)';
      case 'Rejected': return 'rgba(192, 57, 43, 0.9)';
      case 'Pending': return 'rgba(243, 156, 18, 0.9)';
      case 'Closing': return 'rgba(230, 126, 34, 0.9)';
      case 'Closed': return 'rgba(231, 76, 60, 0.9)';
      default: return 'rgba(189, 195, 199, 0.9)';
    }
  };

  const renderLoadingMore = () => {
    if (!isLoadingMore) return null;
    
    return (
      <tr>
        <td colSpan="8" style={{ textAlign: "center", padding: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
            <div style={{ 
              width: "clamp(8px, 1vw, 12px)", 
              height: "clamp(8px, 1vw, 12px)", 
              border: "2px solid #f3f3f3",
              borderTop: "2px solid #3498db",
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }}></div>
            <span style={{ 
              fontSize: "clamp(7pt, 0.8vw, 9pt)",
              color: "#666",
              fontFamily: "'Robinsons', sans-serif"
            }}>
              Loading more tickets...
            </span>
          </div>
        </td>
      </tr>
    );
  };

  const renderEndOfList = () => {
    if (visibleCount >= filteredTickets.length && filteredTickets.length > 0) {
      return (
        <tr>
          <td colSpan="8" style={{ 
            textAlign: "center", 
            padding: "12px",
            backgroundColor: "#f9f9f9",
            borderTop: "1px solid #ddd"
          }}>
            <span style={{ 
              fontSize: "clamp(7pt, 0.8vw, 9pt)",
              color: "#7f8c8d",
              fontStyle: "italic",
              fontFamily: "'Robinsons', sans-serif"
            }}>
              🎉 End of list - All {filteredTickets.length} tickets loaded
            </span>
          </td>
        </tr>
      );
    }
    return null;
  };

  const calculateActiveFilters = () => {
    let count = 0;
    Object.keys(filters).forEach(key => {
      if (Array.isArray(filters[key])) {
        if (filters[key].length > 0) count++;
      } else {
        if (filters[key] && filters[key].trim() !== '') count++;
      }
    });
    return count;
  };

  const renderDashboard = () => {
    if (loading || storeLoading) {
      return (
        <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
          <div style={{ 
            fontSize: "clamp(12px, 1.5vw, 16px)",
            marginBottom: "10px",
            fontFamily: "'Robinsons', sans-serif"
          }}>
            Loading tickets and user data...
          </div>
        </div>
      );
    }

    if (accessError) {
      return (
        <div style={{ textAlign: "center", padding: "40px", color: "#e74c3c" }}>
          <div style={{ 
            fontSize: "clamp(12px, 1.5vw, 16px)",
            marginBottom: "10px",
            fontFamily: "'Robinsons', sans-serif"
          }}>
            Access Error: {accessError}
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div style={{ textAlign: "center", padding: "40px", color: "#e74c3c" }}>
          <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Error fetching tickets: {error}</div>
        </div>
      );
    }

    if (tickets.length === 0) {
      return (
        <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
          <div style={{ fontFamily: "'Robinsons', sans-serif" }}>No tickets found</div>
        </div>
      );
    }

    const frozenColumns = ['ticketno', 'requestorname', 'location', 'daterequested'];
    const scrollableColumns = ['status', 'statusdate', 'priorityx', 'support'];

    return (
      <div style={{ 
        height: "90%", // 90% LANG KASAMA ANG FOOTER
        display: "flex",
        flexDirection: "column",
        width: "100%"
      }}>
        {/* TABLE - Takes available space (88%) */}
        <div 
          ref={tableContainerRef}
          style={{ 
            flex: 1, // 88% ng 90% = ~79% ng total
            overflowY: "auto",
            overflowX: "auto",
            width: "100%",
            minWidth: "1000px",
            position: "relative",
            border: "1px solid #ddd",
            borderRadius: "3px 3px 0 0",
            backgroundColor: "white",
            maxHeight: "calc(100% - 40px)" // 40px para sa footer
          }}
        >
          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
          
          <table style={{ 
            width: "max-content",
            minWidth: "100%",
            borderCollapse: "collapse",
            backgroundColor: "transparent",
            tableLayout: "fixed"
          }}>
            <thead>
              <tr style={{ 
                position: "sticky",
                top: 0,
                zIndex: 30,
                fontSize: "clamp(8pt, 0.9vw, 10pt)",
                height: "clamp(35px, 4vw, 45px)"
              }}>
                {frozenColumns.map(col => renderColumnHeader(col, null, true))}
                {scrollableColumns.map(col => renderColumnHeader(col, null, false))}
              </tr>
            </thead>
            <tbody>
              {visibleTickets.map((ticket, index) => {
                const rowBgColor = index % 2 === 0 
                  ? "white"
                  : "#f9f9f9";
                
                const hoverBgColor = "#f0f0f0";
                
                const locationDisplay = userStoreCount > 1 || accessx?.toLowerCase().includes('admin')
                  ? (ticket.bu ? `${ticket.bu} ${ticket.storecode} ${ticket.storename || ""}`.trim() : "N/A")
                  : (ticket.issuex || "N/A");
                
                const getFrozenCellStyle = (key) => ({
                  position: "sticky",
                  left: getFrozenLeftPosition(key),
                  zIndex: 15,
                  backgroundColor: rowBgColor,
                  boxShadow: "2px 0 5px rgba(0,0,0,0.1)"
                });
                
                return (
                  <tr 
                    key={index}
                    onClick={() => onTicketClick && onTicketClick(ticket)}
                    style={{ 
                      backgroundColor: rowBgColor,
                      borderBottom: "1px solid rgba(221, 221, 221, 0.5)",
                      cursor: "pointer",
                      transition: "background-color 0.2s",
                      fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                      height: "clamp(45px, 5vw, 55px)" // COMPACT ROWS
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = hoverBgColor;
                      const frozenCells = e.currentTarget.querySelectorAll('[data-frozen="true"]');
                      frozenCells.forEach(cell => {
                        cell.style.backgroundColor = hoverBgColor;
                      });
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = rowBgColor;
                      const frozenCells = e.currentTarget.querySelectorAll('[data-frozen="true"]');
                      frozenCells.forEach(cell => {
                        cell.style.backgroundColor = rowBgColor;
                      });
                    }}
                  >
                    {/* Frozen Columns */}
                    <td 
                      data-frozen="true"
                      style={{ 
                        padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                        borderRight: "1px solid rgba(221, 221, 221, 0.5)", 
                        color: "#333",
                        fontFamily: "monospace",
                        textAlign: "center",
                        verticalAlign: "middle",
                        width: "clamp(180px, 22vw, 250px)", // WIDER
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                        fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                        ...getFrozenCellStyle('ticketno')
                      }}
                    >
                      {ticket.ticketno || "N/A"}
                    </td>
                    
                    <td 
                      data-frozen="true"
                      style={{ 
                        padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                        borderRight: "1px solid rgba(221, 221, 221, 0.5)", 
                        color: "#333",
                        textAlign: "center",
                        verticalAlign: "middle",
                        width: "clamp(130px, 15vw, 180px)",
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                        fontFamily: "'Robinsons', sans-serif",
                        fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                        ...getFrozenCellStyle('requestorname')
                      }}
                    >
                      {ticket.requestorname || "N/A"}
                    </td>
                    
                    <td 
                      data-frozen="true"
                      style={{ 
                        padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                        borderRight: "1px solid rgba(221, 221, 221, 0.5)", 
                        color: userStoreCount > 1 || accessx?.toLowerCase().includes('admin') ? "#333" : "#2c3e50",
                        textAlign: "center",
                        verticalAlign: "middle",
                        width: "clamp(200px, 25vw, 300px)", // WIDER
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                        fontStyle: userStoreCount > 1 || accessx?.toLowerCase().includes('admin') ? "normal" : "italic",
                        fontWeight: userStoreCount > 1 || accessx?.toLowerCase().includes('admin') ? "normal" : "bold",
                        fontFamily: "'Robinsons', sans-serif",
                        fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                        ...getFrozenCellStyle('location')
                      }}
                    >
                      {locationDisplay}
                      {userStoreCount <= 1 && !accessx?.toLowerCase().includes('admin') && (
                        <div style={{ 
                          fontSize: "clamp(5.5pt, 0.65vw, 7pt)",
                          color: "#7f8c8d", 
                          marginTop: "1px",
                          fontStyle: "normal",
                          fontWeight: "normal"
                        }}>
                          (Single store user view)
                        </div>
                      )}
                    </td>
                    
                    <td 
                      data-frozen="true"
                      style={{ 
                        padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                        borderRight: "1px solid rgba(221, 221, 221, 0.5)", 
                        color: "#333",
                        textAlign: "right",
                        verticalAlign: "middle",
                        whiteSpace: "nowrap",
                        width: "clamp(70px, 8vw, 100px)",
                        fontFamily: "'Robinsons', sans-serif",
                        fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                        ...getFrozenCellStyle('daterequested')
                      }}
                    >
                      {ticket.daterequested ? new Date(ticket.daterequested).toLocaleDateString() : "N/A"}
                    </td>
                    
                    {/* Scrollable Columns */}
                    <td style={{ 
                      padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                      borderRight: "1px solid rgba(221, 221, 221, 0.5)",
                      textAlign: "center",
                      verticalAlign: "middle",
                      width: "clamp(80px, 9vw, 110px)",
                      fontSize: "clamp(7pt, 0.8vw, 9pt)" // SAME SMALL FONT
                    }}>
                      <span style={{
                        padding: "clamp(2px, 0.3vw, 5px) clamp(4px, 0.5vw, 7px)",
                        borderRadius: "2px",
                        fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                        fontWeight: "bold",
                        backgroundColor: getStatusColor(ticket.status),
                        color: "white",
                        display: "inline-block",
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                        maxWidth: "100%",
                        textAlign: "center",
                        fontFamily: "'Robinsons', sans-serif"
                      }}>
                        {ticket.status || "N/A"}
                      </span>
                    </td>
                    
                    <td style={{ 
                      padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                      borderRight: "1px solid rgba(221, 221, 221, 0.5)", 
                      color: "#333",
                      textAlign: "right",
                      verticalAlign: "middle",
                      whiteSpace: "nowrap",
                      width: "clamp(70px, 8vw, 100px)",
                      fontFamily: "'Robinsons', sans-serif",
                      fontSize: "clamp(7pt, 0.8vw, 9pt)" // SAME SMALL FONT
                    }}>
                      {ticket.statusdate ? new Date(ticket.statusdate).toLocaleDateString() : "N/A"}
                    </td>
                    
                    <td style={{ 
                      padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                      borderRight: "1px solid rgba(221, 221, 221, 0.5)",
                      textAlign: "center",
                      verticalAlign: "middle",
                      width: "clamp(60px, 7vw, 85px)",
                      fontSize: "clamp(7pt, 0.8vw, 9pt)" // SAME SMALL FONT
                    }}>
                      <span style={{
                        padding: "clamp(2px, 0.3vw, 5px) clamp(4px, 0.5vw, 7px)",
                        borderRadius: "2px",
                        fontSize: "clamp(7pt, 0.8vw, 9pt)", // SAME SMALL FONT
                        fontWeight: "bold",
                        backgroundColor: 
                          ticket.priorityx === 'P1' ? 'rgba(231, 76, 60, 0.9)' :
                          ticket.priorityx === 'P2' ? 'rgba(243, 156, 18, 0.9)' :
                          ticket.priorityx === 'P3' ? 'rgba(52, 152, 219, 0.9)' :
                          ticket.priorityx === 'P4' ? 'rgba(46, 204, 113, 0.9)' :
                          'rgba(149, 165, 166, 0.9)',
                        color: "white",
                        display: "inline-block",
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                        maxWidth: "100%",
                        textAlign: "center",
                        fontFamily: "'Robinsons', sans-serif"
                      }}>
                        {ticket.priorityx || "N/A"}
                      </span>
                    </td>
                    
                    <td style={{ 
                      padding: "clamp(6px, 0.7vw, 10px) clamp(5px, 0.6vw, 8px)", 
                      color: "#333",
                      textAlign: "center",
                      verticalAlign: "middle",
                      width: "clamp(120px, 14vw, 170px)",
                      whiteSpace: "normal",
                      wordWrap: "break-word",
                      fontFamily: "'Robinsons', sans-serif",
                      fontSize: "clamp(7pt, 0.8vw, 9pt)" // SAME SMALL FONT
                    }}>
                      {ticket.support || ticket.assignto || "N/A"}
                    </td>
                  </tr>
                );
              })}
              
              {renderLoadingMore()}
              
              {renderEndOfList()}
            </tbody>
          </table>
        </div>
        
        {/* FOOTER - Fixed height (2% of 90% = ~12px) */}
        <div style={{ 
          fontSize: "clamp(7pt, 0.8vw, 9pt)",
          color: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "clamp(3px, 0.4vw, 6px) clamp(5px, 0.6vw, 8px)",
          backgroundColor: "#2c3e50",
          borderRadius: "0 0 3px 3px",
          height: "40px", // FIXED HEIGHT (4% of 90%)
          minHeight: "35px",
          maxHeight: "40px",
          boxSizing: "border-box",
          fontFamily: "'Robinsons', sans-serif",
          borderTop: "1px solid #1a252f",
          flexShrink: 0
        }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "clamp(15px, 2vw, 25px)",
            overflow: "hidden",
            whiteSpace: "nowrap"
          }}>
            <span>
              Total Tickets: <strong style={{ color: "#3498db" }}>{tickets.length}</strong>
            </span>
            <span style={{ color: "#e67e22" }}>
              Filtered: <strong>{filteredTickets.length}</strong>
            </span>
            <span style={{ color: "#9b59b6" }}>
              Showing: <strong>{visibleCount}</strong> of <strong>{filteredTickets.length}</strong>
            </span>
            <span style={{ color: userStoreCount > 1 ? "#9b59b6" : "#e74c3c" }}>
              View: <strong>{userStoreCount > 1 || accessx?.toLowerCase().includes('admin') ? 'Location' : 'Issue/Concern'}</strong>
            </span>
          </div>
          <div style={{ 
            display: "flex", 
            gap: "clamp(15px, 2vw, 25px)", 
            alignItems: "center",
            overflow: "hidden",
            whiteSpace: "nowrap"
          }}>
            <div>
              Active Filters: <strong style={{ color: "#dc3545" }}>{calculateActiveFilters()}</strong>
            </div>
            <div>
              <button
                onClick={clearAllFilters}
                style={{
                  padding: "clamp(3px, 0.4vw, 6px) clamp(8px, 1vw, 12px)",
                  fontSize: "clamp(7pt, 0.8vw, 9pt)",
                  backgroundColor: calculateActiveFilters() > 0 ? "#e74c3c" : "#95a5a6",
                  color: "white",
                  border: "none",
                  borderRadius: "2px",
                  cursor: calculateActiveFilters() > 0 ? "pointer" : "not-allowed",
                  opacity: calculateActiveFilters() > 0 ? 1 : 0.6,
                  fontFamily: "'Robinsons', sans-serif",
                  fontWeight: "bold"
                }}
                disabled={calculateActiveFilters() === 0}
              >
                Clear All Filters
              </button>
            </div>
            <div>
              Sort: <strong style={{ color: "#9b59b6" }}>
                {sortConfig.key} ({sortConfig.direction})
              </strong>
            </div>
            <div>
              Access: <strong style={{ color: "#27ae60" }}>{accessx || "None"}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderModuleContent = () => {
    switch (activeModule) {
      case "Banner Issues":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Banner Issues Module Content</div>;
      case "DVR Issues":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>DVR Issues Module Content</div>;
      case "Office Issues":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Office Issues Module Content</div>;
      case "Peripherals Issues":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Peripherals Issues Module Content</div>;
      case "Printers Issues":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Printers Issues Module Content</div>;
      case "POS Issues":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>POS Issues Module Content</div>;
      case "Report":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Report Module Content</div>;
      case "New":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>New Module Content</div>;
      case "Send to Other Depts":
        return <div style={{ fontFamily: "'Robinsons', sans-serif" }}>Send to Other Departments Content</div>;
      default:
        return (
          <div style={{ 
            display: "flex", 
            flexDirection: "column", 
            height: "100%",
            padding: "0",
            overflow: "hidden"
          }}>
            <div style={{ 
              flex: 1,
              overflow: "hidden",
              backgroundColor: "white",
              width: "100%",
              borderRadius: "3px",
              border: "1px solid #ddd",
              height: "100%"
            }}>
              {renderDashboard()}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "transparent",
        padding: "6px",
        color: "#333",
        height: "100vh", // FULL SCREEN HEIGHT
        overflow: "hidden",
        fontFamily: "'Robinsons', sans-serif",
        width: "100%"
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "4px",
          padding: "6px",
          flex: 1,
          border: "1px solid #ddd",
          boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%"
        }}
      >
        {renderModuleContent()}
      </div>
    </div>
  );
}