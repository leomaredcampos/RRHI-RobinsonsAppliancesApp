// LeftLowerFrame.js - WITH PORTRAIT MODE SUPPORT
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/router";

export default function LeftLowerFrame({ onAccessChange, onSearchChange, userInfo, modules = [], isPortrait = false }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [allModules, setAllModules] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [filteredModules, setFilteredModules] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedModule, setSelectedModule] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const initialize = () => {
      let userEmail = "";
      
      if (userInfo?.EmailAddress) {
        userEmail = userInfo.EmailAddress;
      } else {
        const storedInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        userEmail = storedInfo.EmailAddress || "";
      }
      
      if (!userEmail) {
        router.push("/");
        return;
      }
      
      setEmail(userEmail);
      setIsLoading(false);
    };
    
    initialize();
  }, []);

  useEffect(() => {
    if (modules && modules.length > 0) {
      setAllModules(modules);
    }
  }, [modules]);

  useEffect(() => {
    if (searchInput.trim() === "") {
      setFilteredModules(allModules);
      setShowDropdown(false);
    } else {
      const filtered = allModules.filter(module =>
        module.toLowerCase().includes(searchInput.toLowerCase())
      );
      setFilteredModules(filtered);
      setShowDropdown(true);
    }
  }, [searchInput, allModules]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchInput(value);
    
    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  const clearSearch = () => {
    setSearchInput("");
    setSelectedModule("");
    setShowDropdown(false);
    
    if (onSearchChange) {
      onSearchChange("");
    }
  };

  const selectModule = (module) => {
    setSearchInput(module);
    setSelectedModule(module);
    setShowDropdown(false);
    
    if (onSearchChange) {
      onSearchChange(module);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && searchInput && filteredModules.length > 0) {
      selectModule(filteredModules[0]);
    }
    
    if (e.key === 'Escape') {
      clearSearch();
    }
  };

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.clear();
      router.push("/");
    }
  };

  const moduleInfo = useMemo(() => ({
    count: allModules.length,
    hasFES: allModules.some(m => m.toLowerCase().includes("fes")),
    selected: selectedModule
  }), [allModules, selectedModule]);

  if (isLoading || !email) {
    return (
      <div style={{
        width: "220px",
        padding: "15px",
        height: "90vh",
        backgroundColor: "white",
        borderRight: "1px solid #e0e0e0"
      }}>
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: "100%",
      padding: isPortrait ? "4px 2px" : "15px",
      height: isPortrait ? "90%" : "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      backgroundColor: "white",
      borderRight: "1px solid #e0e0e0",
      overflow: "auto"
    }}>
      {/* TOP SECTION */}
      <div style={{ position: "relative" }}>
        {/* SEARCH BOX */}
        <div style={{ position: "relative", marginBottom: isPortrait ? "8px" : "15px" }}>
          <input
            ref={inputRef}
            type="text"
            value={searchInput}
            onChange={handleSearchChange}
            onKeyDown={handleKeyPress}
            onClick={() => setShowDropdown(true)}
            placeholder={isPortrait ? "Search..." : "Search or select module..."}
            style={{
              width: "100%",
              padding: isPortrait ? "6px 24px 6px 6px" : "8px 30px 8px 12px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: isPortrait ? "9px" : "12px",
              backgroundColor: "white",
              color: "#000",
              boxSizing: "border-box",
              cursor: "pointer"
            }}
          />
          
          {/* CLEAR BUTTON (X) */}
          {searchInput && (
            <button
              onClick={clearSearch}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                color: "#999",
                fontSize: "16px",
                cursor: "pointer",
                padding: "0",
                width: "16px",
                height: "16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {/* DROPDOWN SUGGESTIONS */}
        {showDropdown && filteredModules.length > 0 && (
          <div
            ref={dropdownRef}
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              backgroundColor: "white",
              border: "1px solid #ccc",
              borderRadius: "4px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              zIndex: 1000,
              maxHeight: "200px",
              overflowY: "auto",
              marginTop: "2px"
            }}
          >
            {filteredModules.map((module, index) => (
              <div
                key={index}
                onClick={() => selectModule(module)}
                style={{
                  padding: "8px 12px",
                  fontSize: "12px",
                  color: "#333",
                  cursor: "pointer",
                  backgroundColor: selectedModule === module ? "#e3f2fd" : "white",
                  borderBottom: index < filteredModules.length - 1 ? "1px solid #eee" : "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  ':hover': {
                    backgroundColor: "#f5f5f5"
                  }
                }}
              >
                <div style={{
                  width: "12px",
                  height: "12px",
                  border: "1px solid #ccc",
                  borderRadius: "3px",
                  backgroundColor: selectedModule === module ? "#2196f3" : "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  {selectedModule === module && (
                    <span style={{ fontSize: "8px", color: "white" }}>✓</span>
                  )}
                </div>
                {module}
              </div>
            ))}
          </div>
        )}

        <div style={{
          fontSize: isPortrait ? "8px" : "10px",
          color: "#666",
          textAlign: "center",
          padding: isPortrait ? "4px" : "8px",
          backgroundColor: "#f9f9f9",
          borderRadius: "4px",
          border: "1px solid #eee",
          marginTop: showDropdown ? (isPortrait ? "150px" : "210px") : "0",
          marginBottom: isPortrait ? "6px" : "10px",
          transition: "margin-top 0.2s ease"
        }}>
          <div style={{ fontWeight: "bold", marginBottom: "3px" }}>
            {moduleInfo.count} module(s) available
          </div>
          
          {moduleInfo.selected && (
            <div style={{ 
              fontSize: "9px", 
              color: "#2196f3",
              fontWeight: "bold",
              marginTop: "3px" 
            }}>
              Selected: {moduleInfo.selected}
            </div>
          )}
          
          {moduleInfo.hasFES && (
            <div style={{
              marginTop: "5px",
              color: "#d35400",
              fontSize: "9px",
              fontWeight: "bold"
            }}>
              🏢 FES App available
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM SECTION - LOGOUT */}
      <div style={{ marginTop: "auto", flexShrink: 0 }}>
        <hr style={{ 
          border: "none",
          height: "1px",
          backgroundColor: "#e0e0e0",
          margin: isPortrait ? "8px 0" : "15px 0" 
        }} />

        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: isPortrait ? "4px 0" : "10px 0",
            backgroundColor: "#e74c3c",
            color: "white",
            fontWeight: "bold",
            borderRadius: "3px",
            border: "none",
            cursor: "pointer",
            fontSize: isPortrait ? "8px" : "12px",
            transition: "background-color 0.2s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: isPortrait ? "3px" : "8px",
            minHeight: isPortrait ? "20px" : "auto"
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = "#c0392b"}
          onMouseOut={(e) => e.target.style.backgroundColor = "#e74c3c"}
        >
          {!isPortrait && <span>🚪</span>}
          Logout
        </button>
        
        {/* USER INFO */}
        {!isPortrait && (
          <div style={{
            fontSize: "9px",
            color: "#999",
            textAlign: "center",
            marginTop: "10px",
            padding: "5px",
            backgroundColor: "#f5f5f5",
            borderRadius: "3px"
          }}>
            {email.substring(0, 20)}{email.length > 20 ? '...' : ''}
          </div>
        )}
      </div>
    </div>
  );
}