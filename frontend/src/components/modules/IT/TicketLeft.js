// MerchLeft.js - FINAL VERSION
import React from "react";

export default function MerchLeft({ userInfo, active = "" }) {
  // Handle reload page
  const handleReload = () => {
    window.location.reload();
  };

  // Base button style from ITLeft
  const baseButtonStyle = {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "3px solid black",
    padding: "12px 5px",
    textAlign: "left",
    fontSize: "11pt",
    fontWeight: "bold",
    cursor: "pointer",
    color: "black",
    transition: "color 0.2s, border-color 0.2s"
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

  // Loading state
  if (!userInfo) {
    return (
      <div style={{
        width: "100%", // ✅ 100% NOT 220px
        height: "100%", // ✅ 100% NOT 100vh
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "white",
        padding: "15px",
        boxSizing: "border-box",
        overflow: "hidden"
      }}>
        <div>Loading user info...</div>
        <button
          style={{
            ...baseButtonStyle,
            textAlign: "center",
            color: active === "main" ? "orange" : "black",
            borderBottomColor: active === "main" ? "orange" : "black"
          }}
          onClick={handleReload}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, active === "main")}
        >
          Main
        </button>
      </div>
    );
  }

  return (
    <div style={{
      width: "100%", // ✅ 100% width of parent (220px)
      height: "100%", // ✅ 100% height of parent (100vh)
      display: "flex",
      flexDirection: "column",
      backgroundColor: "white",
      padding: "15px",
      boxSizing: "border-box",
      overflowY: "auto"
    }}>
      {/* USER INFO ONLY - INIANGAT SA ITAAS */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        justifyContent: "flex-start", // Iniangkat sa itaas
        paddingTop: "30px", // Dagdag na padding para mas mataas
        marginBottom: "30px",
        flexGrow: 0 // Hindi na kailangan lumaki, nasa itaas lang
      }}>
        {/* Static display as requested */}
        <div style={{ 
          fontWeight: "bold", 
          fontSize: "14px", 
          color: "black", 
          marginBottom: "8px",
          textTransform: "uppercase"
        }}>
          Leomared M. Campos
        </div>
        <div style={{ 
          fontWeight: "bold", 
          fontSize: "12px", 
          color: "black", 
          marginBottom: "8px" 
        }}>
          - IT Region
        </div>
      </div>

      {/* SPACER - PUSHES BUTTON TO BOTTOM */}
      <div style={{ flexGrow: 1 }}></div>

      {/* BOTTOM BUTTON SECTION */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        flexShrink: 0
      }}>
        {/* MAIN BUTTON with ITLeft style */}
        <button
          style={{
            ...baseButtonStyle,
            textAlign: "center",
            color: active === "main" ? "orange" : "black",
            borderBottomColor: active === "main" ? "orange" : "black"
          }}
          onClick={handleReload}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, active === "main")}
        >
          Main
        </button>
      </div>
    </div>
  );
}