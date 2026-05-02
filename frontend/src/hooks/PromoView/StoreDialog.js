// StoreDialog.js - Store code entry dialog component

import React, { useState } from "react";

export default function StoreDialog({ 
  show, 
  storeInputValue, 
  onStoreInputChange, 
  onSubmit, 
  onCancel,
  isPortrait,
  screenSize
}) {
  
  if (!show) return null;

  const [okHovered, setOkHovered] = useState(false);
  const [cancelHovered, setCancelHovered] = useState(false);
  
  // Helper function to get responsive padding based on screen size
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === 'small-phone') return smallPhone;
    if (screenSize === 'regular-phone') return regularPhone;
    if (screenSize === 'small-tablet') return smallTablet;
    return largeTablet;
  };

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 3000,
    }}>
      <div style={{
        backgroundColor: "#fff",
        border: "3px solid #000",
        padding: isPortrait ? 
          getResponsiveValue('20px', '24px', '32px', '40px') : '24px',
        maxWidth: "500px",
        width: "90%",
        boxShadow: "8px 8px 0 rgba(0,0,0,0.2)",
      }}>
        <div style={{
          fontSize: isPortrait ? 
            getResponsiveValue('18px', '20px', '24px', '28px') : '18px',
          fontWeight: "bold",
          marginBottom: isPortrait ? 
            getResponsiveValue('16px', '20px', '24px', '28px') : '16px',
          textAlign: "center",
        }}>
          ENTER STORE CODE
        </div>
        
        <div style={{
          fontSize: isPortrait ? 
            getResponsiveValue('14px', '16px', '18px', '20px') : '14px',
          color: "#666",
          marginBottom: isPortrait ? 
            getResponsiveValue('16px', '20px', '24px', '28px') : '16px',
          textAlign: "center",
        }}>
          Please enter the Store Code you want to filter:
        </div>
        
        <input
          type="text"
          value={storeInputValue}
          onChange={(e) => onStoreInputChange(e.target.value)}
          placeholder="Store Code"
          style={{
            width: "100%",
            height: isPortrait ? 
              getResponsiveValue('36px', '40px', '48px', '56px') : '40px',
            border: "2px solid #000",
            padding: "0 12px",
            fontSize: isPortrait ? 
              getResponsiveValue('14px', '16px', '18px', '20px') : '14px',
            marginBottom: isPortrait ? 
              getResponsiveValue('16px', '20px', '24px', '28px') : '16px',
            boxSizing: "border-box",
          }}
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
        />
        
        <div style={{
          display: "flex",
          gap: isPortrait ? 
            getResponsiveValue('12px', '16px', '20px', '24px') : '8px',
          justifyContent: "center",
        }}>
          <button
            onClick={onSubmit}
            onMouseEnter={() => setOkHovered(true)}
            onMouseLeave={() => setOkHovered(false)}
            style={{
              padding: isPortrait ? 
                getResponsiveValue('8px 20px', '10px 24px', '12px 28px', '14px 32px') : '8px 24px',
              backgroundColor: okHovered ? "#0056b3" : "#007bff",
              color: "#fff",
              border: "2px solid #000",
              fontSize: isPortrait ? 
                getResponsiveValue('14px', '16px', '18px', '20px') : '14px',
              fontWeight: "bold",
              cursor: "pointer",
              outline: "none",
              boxShadow: okHovered ? "0 0 0 3px rgba(0,123,255,0.5)" : "none",
              transform: okHovered ? "scale(1.05)" : "scale(1)",
              transition: "all 0.15s"
            }}
          >
            OK
          </button>
          
          <button
            onClick={onCancel}
            onMouseEnter={() => setCancelHovered(true)}
            onMouseLeave={() => setCancelHovered(false)}
            style={{
              padding: isPortrait ? 
                getResponsiveValue('8px 20px', '10px 24px', '12px 28px', '14px 32px') : '8px 24px',
              backgroundColor: cancelHovered ? "#545b62" : "#6c757d",
              color: "#fff",
              border: "2px solid #000",
              fontSize: isPortrait ? 
                getResponsiveValue('14px', '16px', '18px', '20px') : '14px',
              fontWeight: "bold",
              cursor: "pointer",
              outline: "none",
              boxShadow: cancelHovered ? "0 0 0 3px rgba(108,117,125,0.5)" : "none",
              transform: cancelHovered ? "scale(1.05)" : "scale(1)",
              transition: "all 0.15s"
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
