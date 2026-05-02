// bundle-selector.js - Bundle group and bundle item selectors component

import React from "react";

export default function BundleSelector({
  // Bundle Group props
  bundleGroupOptions,
  selectedBundleGroup,
  onBundleGroupChange,
  bundleGroupLoading,
  
  // Bundle Item props
  bundleItemOptions,
  selectedBundleItem,
  onBundleItemChange,
  bundleItemLoading,
  
  // State props
  selectedPromoType,
  selectedBundleGroup: hasSelectedGroup,
  
  // Orientation props
  isPortrait,
  screenSize
}) {
  
  // Only show for Bundle promo type
  if (selectedPromoType !== 'Bundle') {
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
    <>
      {/* BUNDLE GROUP OPTIONS (C238) */}
      {bundleGroupOptions.length > 0 && (
        <div style={{ 
          marginBottom: getResponsiveMargin()
        }}>
          <div className="compact-label" style={{ 
            color: "#2e7d32",
            fontSize: getFontSize('label'),
            fontWeight: 'bold',
            marginBottom: isPortrait ? 
              (screenSize === 'small-phone' ? '1px' : 
               screenSize === 'regular-phone' ? '2px' : 
               screenSize === 'small-tablet' ? '3px' : '4px') : '2px'
          }}>
            📦 BUNDLE GROUP:
          </div>
          
          <select
            value={selectedBundleGroup}
            onChange={onBundleGroupChange}
            disabled={bundleGroupLoading}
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
            <option value="">-- Select Bundle Group --</option>
            {bundleGroupOptions.map((option, index) => (
              <option key={index} value={option.value}>
                {option.value}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* BUNDLE ITEM OPTIONS (C215) - Only show if Bundle Group is selected */}
      {hasSelectedGroup && bundleItemOptions.length > 0 && (
        <div style={{ 
          marginBottom: getResponsiveMargin()
        }}>
          <div className="compact-label" style={{ 
            color: "#2e7d32",
            fontSize: getFontSize('label'),
            fontWeight: 'bold',
            marginBottom: isPortrait ? 
              (screenSize === 'small-phone' ? '1px' : 
               screenSize === 'regular-phone' ? '2px' : 
               screenSize === 'small-tablet' ? '3px' : '4px') : '2px'
          }}>
            📦 BUNDLE ITEM:
          </div>
          
          <select
            value={selectedBundleItem}
            onChange={onBundleItemChange}
            disabled={bundleItemLoading}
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
            <option value="">-- Select Bundle Item --</option>
            {bundleItemOptions.map((option, index) => (
              <option key={index} value={option.value}>
                {option.value}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}