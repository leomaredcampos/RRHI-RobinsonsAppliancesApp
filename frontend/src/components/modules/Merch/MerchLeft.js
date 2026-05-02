// MerchLeft.js - WITH PORTRAIT MODE SUPPORT
// - Nababawasan ang width (220px → 150px) kapag portrait
// - Nakatago ang user info section sa portrait
import React, { useState } from "react";
import Select from "react-select";

export default function MerchLeft({ 
  userInfo, 
  onReturn, 
  onSearchChange, 
  active = "",
  isPortrait = false
}) {
  const [selectedModule, setSelectedModule] = useState(null);
  const [inputValue, setInputValue] = useState("");

  /* ================= RESPONSIVE SIZING ================= */
  const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  
  // Width adjustment based on screen width
  const sidebarWidth = screenWidth < 600 ? "120px" : screenWidth < 800 ? "150px" : "220px";
  
  // Font size adjustment
  const fontSize = screenWidth < 600 ? "7px" : screenWidth < 800 ? "8px" : "11px";
  
  // Search box and button width - percentage based
  const controlWidth = screenWidth < 600 ? "85%" : screenWidth < 800 ? "90%" : "100%";
  
  // Container height based on screen height
  const containerHeight = screenHeight < 700 ? "85%" : screenHeight < 900 ? "90%" : "90vh";

  /* ================= COMMON FONT ================= */
  const robinsonsFont = {
    fontFamily: "Robinsons, sans-serif",
    fontSize: fontSize,
    fontWeight: "normal",
  };

  /* ================= MODULE OPTIONS ================= */
  const merchModules = [
    { value: "PIA", label: "PIA" },
  ];

  /* ================= BUTTON STYLE ================= */
  const baseButtonStyle = {
    ...robinsonsFont,
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: screenWidth < 800 ? "2px solid black" : "3px solid black",
    padding: screenWidth < 800 ? "8px 3px" : "12px 5px",
    textAlign: "left",
    cursor: "pointer",
    color: "black",
    transition: "color 0.2s, border-color 0.2s",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  const hoverIn = (e) => {
    e.currentTarget.style.color = "#007bff";
    e.currentTarget.style.borderBottomColor = "#007bff";
  };

  const hoverOut = (e, isActive) => {
    if (isActive) {
      e.currentTarget.style.color = "orange";
      e.currentTarget.style.borderBottomColor = "orange";
    } else {
      e.currentTarget.style.color = "black";
      e.currentTarget.style.borderBottomColor = "black";
    }
  };

  /* ================= HANDLERS ================= */
  const handleSelectChange = (selected) => {
    setSelectedModule(selected);
    if (onSearchChange) onSearchChange(selected ? selected.value : "");
  };

  const handleInputChange = (value) => {
    setInputValue(value);
    if (onSearchChange) onSearchChange(value);
  };

  const filteredOptions = inputValue
    ? merchModules.filter((option) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      )
    : merchModules;

  /* ================= REACT-SELECT STYLES ================= */
  const selectStyles = {
    control: (provided) => ({
      ...provided,
      ...robinsonsFont,
      backgroundColor: "white",
      border: "1px solid #000",
      borderRadius: "4px",
      minHeight: screenWidth < 800 ? "24px" : "32px",
      boxShadow: "none",
      cursor: "text",
      "&:hover": { borderColor: "#000" },
      width: "100%"
    }),
    dropdownIndicator: () => ({ display: "none" }),
    indicatorSeparator: () => ({ display: "none" }),
    clearIndicator: (provided) => ({
      ...provided,
      cursor: "pointer",
      "&:hover": { color: "#000" },
    }),
    singleValue: (provided) => ({
      ...provided,
      ...robinsonsFont,
      color: "#000",
    }),
    placeholder: (provided) => ({
      ...provided,
      ...robinsonsFont,
      color: "#666",
    }),
    menu: (provided) => ({ ...provided, zIndex: 9999 }),
    input: (provided) => ({ ...provided, ...robinsonsFont }),
  };

  /* ================= USER INFO ================= */
  const {
    deptx = "",
    username = "",
    StoreCode = "",
    StoreDescription = "",
    bu = "",
    regionx = "",
  } = userInfo || {};

  const isStore = deptx.toLowerCase() === "store";

  /* ================= UI ================= */
  return (
    <div
      style={{
        ...robinsonsFont,
        width: sidebarWidth,
        display: "flex",
        flexDirection: "column",
        height: containerHeight,
        padding: screenWidth < 800 ? "10px 0 10px 5px" : "15px",
        boxSizing: "border-box",
        backgroundColor: "#fff",
        transition: "width 0.2s ease",
      }}
    >
      {/* TOP: Search */}
      <div style={{ 
        flexShrink: 0, 
        marginBottom: "20px", 
        width: controlWidth, 
        alignSelf: "center"
      }}>
        <Select
          placeholder={screenWidth < 800 ? "Search..." : "Search Module..."}
          options={filteredOptions}
          value={selectedModule}
          onChange={handleSelectChange}
          onInputChange={handleInputChange}
          inputValue={inputValue}
          isClearable
          isSearchable
          styles={selectStyles}
        />
      </div>

      {/* MIDDLE: USER INFO - NAKATAGO KAPAG MALIIT ANG SCREEN */}
      {screenWidth >= 800 && (
        <div
          style={{
            ...robinsonsFont,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            lineHeight: "1.4",
          }}
        >
          {isStore ? (
            <>
              <div style={{ marginBottom: "4px" }}>{StoreCode || "HO"}</div>
              <div style={{ marginBottom: "4px" }}>
                {bu ? `${bu} - ` : ""}
                {StoreDescription}
              </div>
              <div>{regionx || "Region"}</div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: "4px" }}>{username || "User"}</div>
              <div style={{ marginBottom: "4px" }}>
                {bu || ""}
                {deptx ? ` - ${deptx}` : ""}
              </div>
              <div>{regionx || "Region"}</div>
            </>
          )}
        </div>
      )}

      {/* SPACER */}
      <div style={{ flexGrow: 1 }} />

      {/* BOTTOM: MAIN BUTTON */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: screenWidth < 800 ? "10px" : "15px",
          flexShrink: 0,
          width: controlWidth,
          alignSelf: "center"
        }}
      >
        <button
          style={{
            ...baseButtonStyle,
            textAlign: "center",
            color: active === "main" ? "orange" : "black",
            borderBottomColor: active === "main" ? "orange" : "black",
            width: "100%",
            fontSize: fontSize,
            padding: screenWidth < 800 ? "8px 4px" : baseButtonStyle.padding
          }}
          onClick={onReturn}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, active === "main")}
        >
          Main
        </button>
      </div>
    </div>
  );
}