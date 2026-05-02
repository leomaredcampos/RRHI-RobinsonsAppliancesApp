// promo-type-selector.js - Promo type dropdown component

import React from "react";

export default function PromoTypeSelector({
  availablePromoTypes,
  selectedPromoType,
  onPromoTypeChange,
  shouldHide,
  loading,
  isPortrait,
  screenSize
}) {
  
  if (shouldHide || availablePromoTypes.length === 0) {
    return null;
  }
  
  // Helper function to get responsive margin
  const getResponsiveMargin = () => {
    if (screenSize === 'small-phone') return '1px';
    if (screenSize === 'regular-phone') return '2px';
    if (screenSize === 'small-tablet') return '4px';
    return '6px';
  };

  return (
    <div style={{ 
      marginBottom: getResponsiveMargin()
    }}>
      <div className="compact-label" style={{
        fontSize: isPortrait ? 
          (screenSize === 'small-phone' ? '9px' : 
           screenSize === 'regular-phone' ? '10px' : 
           screenSize === 'small-tablet' ? '13px' : '15px') : '10px',
        fontWeight: 'bold',
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '1px' : 
           screenSize === 'regular-phone' ? '2px' : 
           screenSize === 'small-tablet' ? '3px' : '4px') : '2px'
      }}>
        PROMO TYPE:
      </div>
      
      <select
        value={selectedPromoType}
        onChange={onPromoTypeChange}
        disabled={loading}
        className="compact-select"
        style={{
          width: "100%",
          border: "1px solid #000",
          backgroundColor: "#fff",
          outline: "none",
          boxSizing: "border-box",
          height: isPortrait ? 
            (screenSize === 'small-phone' ? '20px' : 
             screenSize === 'regular-phone' ? '22px' : 
             screenSize === 'small-tablet' ? '30px' : '36px') : '25px',
          fontSize: isPortrait ? 
            (screenSize === 'small-phone' ? '9px' : 
             screenSize === 'regular-phone' ? '11px' : 
             screenSize === 'small-tablet' ? '14px' : '16px') : '11px',
        }}
      >
        <option value="">-- Select Promo Type --</option>
        {availablePromoTypes.map((promo, index) => (
          <option key={index} value={promo}>{promo}</option>
        ))}
      </select>
    </div>
  );
}