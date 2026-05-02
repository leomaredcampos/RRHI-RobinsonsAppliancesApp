// mop-selector.js - MOP dropdown component
// FIXED: Changed mop.mopcall to mop.mopx to match backend response

import React from "react";

export default function MOPSelector({
  availableMOPs,
  selectedMOP,
  onMOPChange,
  selectedPromoType,
  selectedBundleItem,
  loading,
  isPortrait,
  screenSize
}) {
  
  // Debug log
  console.log("🎯 MOPSelector - availableMOPs:", availableMOPs);
  
  // Determine if MOP should be shown
  const shouldShowMOP = () => {
    if (!selectedPromoType) return false;
    
    if (selectedPromoType === 'Bundle') {
      // For Bundle, only show if Bundle Item is selected
      return selectedBundleItem && availableMOPs.length > 0;
    } else {
      // For non-Bundle, show immediately if MOPs available
      return availableMOPs.length > 0;
    }
  };
  
  if (!shouldShowMOP()) {
    return null;
  }
  
  // Helper function to get responsive margin
  const getResponsiveMargin = () => {
    if (screenSize === 'small-phone') return '1px';
    if (screenSize === 'regular-phone') return '2px';
    if (screenSize === 'small-tablet') return '4px';
    return '6px';
  };

  // Helper function to get responsive select height
  const getSelectHeight = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '20px';
      if (screenSize === 'regular-phone') return '22px';
      if (screenSize === 'small-tablet') return '30px';
      return '36px';
    }
    return '25px';
  };

  // Helper function to get responsive font size
  const getFontSize = (type = 'normal') => {
    if (isPortrait) {
      if (type === 'label') {
        if (screenSize === 'small-phone') return '9px';
        if (screenSize === 'regular-phone') return '10px';
        if (screenSize === 'small-tablet') return '13px';
        return '15px';
      } else {
        if (screenSize === 'small-phone') return '9px';
        if (screenSize === 'regular-phone') return '11px';
        if (screenSize === 'small-tablet') return '14px';
        return '16px';
      }
    }
    return type === 'label' ? '10px' : '11px';
  };

  return (
    <div style={{ 
      marginBottom: getResponsiveMargin()
    }}>
      <div className="compact-label" style={{
        fontSize: getFontSize('label'),
        fontWeight: 'bold',
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '1px' : 
           screenSize === 'regular-phone' ? '2px' : 
           screenSize === 'small-tablet' ? '3px' : '4px') : '2px'
      }}>
        MODE OF PAYMENT:
      </div>
      
      <select
        value={selectedMOP}
        onChange={onMOPChange}
        disabled={loading}
        className="compact-select"
        style={{
          width: "100%",
          border: "1px solid #000",
          backgroundColor: "#fff",
          outline: "none",
          boxSizing: "border-box",
          height: getSelectHeight(),
          fontSize: getFontSize(),
        }}
      >
        <option value="">-- Select MOP --</option>
        {availableMOPs.map((mop, index) => (
          <option key={index} value={mop.mopx}>{mop.mopx}</option>
        ))}
      </select>
    </div>
  );
}