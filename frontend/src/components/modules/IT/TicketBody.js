// TicketBody.js - UPDATED WITH 1 INCH TRANSPARENT BUTTONS
import React from "react";

export default function TicketBody({ onModuleClick, userInfo, department, userAccess, onBack, onTicketClick }) {
  const buttons = ["IT", "SPD", "FMD"];

  const handleClick = (dept) => {
    console.log("TicketBody button clicked:", dept);
    
    // FIXED: Dapat palaging may onModuleClick ngayon
    if (onModuleClick && typeof onModuleClick === 'function') {
      console.log("TicketBody: Calling onModuleClick with", dept);
      onModuleClick(dept);
    } else {
      console.log("TicketBody: No onModuleClick prop provided");
      // FALLBACK: Kung wala talagang handler, gumawa tayo ng default
      const fallbackHandler = (dept) => {
        console.log(`Fallback: Department ${dept} selected`);
        alert(`You selected ${dept} department. Add your department-specific logic here.`);
      };
      fallbackHandler(dept);
    }
  };

  // 1 inch = 2.54cm = approximately 96 pixels at 96 DPI
  const buttonSize = "96px"; // 1 inch

  return (
    <div style={{ 
      width: "100%", 
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "white",
      boxSizing: "border-box",
      padding: "20px"
    }}>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "30px",
        width: "100%",
        maxWidth: "600px",
        padding: "40px 20px"
      }}>
        {buttons.map((item) => (
          <button
            key={item}
            onClick={() => handleClick(item)}
            style={{
              width: buttonSize,
              height: buttonSize,
              backgroundColor: "transparent",
              color: "#333",
              border: "2px solid #ddd",
              borderRadius: "8px",
              fontSize: "8pt",
              fontWeight: "bold",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              overflow: "hidden",
              fontFamily: "Arial, sans-serif"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(52, 152, 219, 0.1)";
              e.currentTarget.style.borderColor = "#3498db";
              e.currentTarget.style.color = "#2980b9";
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.borderColor = "#ddd";
              e.currentTarget.style.color = "#333";
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {/* Button content */}
            <span style={{
              fontSize: "8pt",
              fontWeight: "bold",
              textAlign: "center",
              padding: "4px",
              lineHeight: "1.2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              width: "100%"
            }}>
              {item}
            </span>
            
            {/* Optional hover effect overlay */}
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(52, 152, 219, 0)",
              transition: "background-color 0.2s ease",
              zIndex: 0
            }} />
          </button>
        ))}
      </div>

      <p style={{ 
        color: "#555", 
        fontSize: "8pt",
        marginTop: "20px",
        textAlign: "center",
        maxWidth: "400px",
        fontFamily: "Arial, sans-serif"
      }}>
        Select a department to view tickets
      </p>
    </div>
  );
}