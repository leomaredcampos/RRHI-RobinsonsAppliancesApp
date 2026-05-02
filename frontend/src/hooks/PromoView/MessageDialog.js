// MessageDialog.js - Notification popup component

import React from "react";

export default function MessageDialog({
  show,
  message,
  type,
  onClose,
  isPortrait,
  screenSize
}) {
  
  if (!show) return null;
  
  // Helper function to get responsive values
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === 'small-phone') return smallPhone;
    if (screenSize === 'regular-phone') return regularPhone;
    if (screenSize === 'small-tablet') return smallTablet;
    return largeTablet;
  };
  
  // Determine colors based on message type
  const getTypeStyles = () => {
    switch(type) {
      case 'success':
        return {
          bgColor: "#d4edda",
          borderColor: "#28a745",
          headerColor: "#28a745"
        };
      case 'error':
        return {
          bgColor: "#f8d7da",
          borderColor: "#dc3545",
          headerColor: "#dc3545"
        };
      case 'warning':
        return {
          bgColor: "#fff3cd",
          borderColor: "#ffc107",
          headerColor: "#856404"
        };
      case 'info':
      default:
        return {
          bgColor: "#e3f2fd",
          borderColor: "#2196f3",
          headerColor: "#2196f3"
        };
    }
  };
  
  const styles = getTypeStyles();
  
  return (
    <div style={{
      position: "fixed", 
      top: "50%", 
      left: "50%", 
      transform: "translate(-50%, -50%)",
      backgroundColor: styles.bgColor,
      border: `2px solid ${styles.borderColor}`,
      padding: isPortrait ? 
        getResponsiveValue('16px 20px', '20px 24px', '24px 32px', '28px 40px') : '18px 32px',
      boxShadow: "8px 8px 0 rgba(0,0,0,0.2)",
      zIndex: 2000,
      textAlign: "center",
      maxWidth: "90%",
    }}>
      <div style={{ 
        fontSize: isPortrait ? 
          getResponsiveValue('16px', '18px', '22px', '26px') : '16px', 
        fontWeight: "bold", 
        color: styles.headerColor, 
        marginBottom: isPortrait ? 
          getResponsiveValue('8px', '10px', '14px', '18px') : '8px' 
      }}>
        {type ? type.toUpperCase() : 'NOTIFICATION'}
      </div>
      
      <div style={{ 
        fontSize: isPortrait ? 
          getResponsiveValue('14px', '16px', '18px', '20px') : '14px', 
        color: "#333" 
      }}>
        {message}
      </div>
      
      <button 
        onClick={onClose} 
        style={{
          marginTop: isPortrait ? 
            getResponsiveValue('12px', '16px', '20px', '24px') : '16px', 
          padding: isPortrait ? 
            getResponsiveValue('6px 18px', '8px 22px', '10px 28px', '12px 32px') : '6px 18px', 
          backgroundColor: styles.borderColor,
          color: "#fff", 
          border: "2px solid #000", 
          fontSize: isPortrait ? 
            getResponsiveValue('12px', '14px', '16px', '18px') : '14px', 
          fontWeight: "bold", 
          cursor: "pointer",
        }}
      >
        OK
      </button>
    </div>
  );
}