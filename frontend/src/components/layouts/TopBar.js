// frontend/src/components/layouts/TopBar.js - SIMPLIFIED
import React, { useState, useEffect } from "react";
import API_CONFIG from "../../../config/api.config.js";

export default function TopBar({
  userInfo,
  selectedDepartment,
  userAccess,
  backendConnected,
  onLogout
}) {
  const [title, setTitle] = useState("RA Apps"); // Default title

  useEffect(() => {
    // Check window.appTitle every time
    const checkTitle = () => {
      if (window.appTitle) {
        setTitle(window.appTitle);
      } else {
        setTitle("RA Apps"); // Default
      }
    };
    
    checkTitle();
    
    // Listen for title changes
    const interval = setInterval(checkTitle, 100); // Check every 100ms
    
    return () => {
      clearInterval(interval);
    };
  }, []);

  const isPortrait = typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

  return (
    <div
      style={{
        display: "flex",
        height: isPortrait ? "50px" : "60px",
        minHeight: isPortrait ? "50px" : "60px",
        borderBottom: "1px solid rgba(0,0,0,0.1)",
        backgroundColor: "rgba(255,255,255,0.9)"
      }}
    >
      {/* LEFT BRAND */}
      <div
        style={{
          width: isPortrait ? "20%" : "180px",
          minWidth: isPortrait ? "60px" : "180px",
          borderRight: "1px solid rgba(0,0,0,0.1)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontWeight: "bold",
          fontSize: isPortrait ? "8px" : "9pt"
        }}
      >
        RA Apps
      </div>

      {/* CENTER TITLE */}
      <div
        style={{
          flexGrow: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          fontSize: isPortrait ? "9px" : "9pt",
          padding: "0 5px"
        }}
      >
        {title}
      </div>

      {/* RIGHT INFO */}
      <div
        style={{
          width: isPortrait ? "auto" : "50%",
          minWidth: isPortrait ? "auto" : "400px",
          maxWidth: isPortrait ? "45%" : "none",
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          paddingRight: isPortrait ? "5px" : "15px",
          gap: isPortrait ? "3px" : "8px"
        }}
      >
        {/* USER INFO BOX */}
        <div
          style={{
            backgroundColor: backendConnected
              ? "rgba(108, 117, 125, 0.1)"
              : "rgba(231, 76, 60, 0.1)",
            padding: isPortrait ? "3px 5px" : "5px 10px",
            borderRadius: "3px",
            border: backendConnected
              ? "1px solid rgba(108, 117, 125, 0.2)"
              : "1px solid rgba(231, 76, 60, 0.2)",
            minWidth: isPortrait ? "auto" : "300px",
            maxWidth: isPortrait ? "100%" : "400px",
            fontSize: isPortrait ? "7px" : "7pt"
          }}
        >
          <div
            style={{
              fontWeight: "bold",
              marginBottom: "1px",
              display: "flex",
              justifyContent: "space-between",
              gap: "3px"
            }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              User: {userInfo?.EmailAddress || "Loading..."}
            </span>
            <span
              style={{
                fontSize: isPortrait ? "6px" : "6pt",
                color: backendConnected ? "#27ae60" : "#e74c3c",
                flexShrink: 0
              }}
            >
              
            </span>
          </div>

          <div style={{ fontSize: isPortrait ? "6px" : "6pt", color: "#666" }}>
            Session: {backendConnected ? "Active" : "Limited"}
          </div>
        </div>
      </div>
    </div>
  );
}