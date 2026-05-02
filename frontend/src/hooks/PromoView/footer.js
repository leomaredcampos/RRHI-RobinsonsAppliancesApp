// footer.js - Bottom footer component

import React from "react";
import { formatDate } from "./formatters";

export default function Footer({
  sku,
  filterStoreCode,
  promoStartDate,
  promoEndDate,
  selectedPromoType,
  selectedBundleItem,
  isPortrait,
  screenSize
}) {
  
  // Helper function to get responsive values
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === 'small-phone') return smallPhone;
    if (screenSize === 'regular-phone') return regularPhone;
    if (screenSize === 'small-tablet') return smallTablet;
    return largeTablet;
  };
  
  // Get responsive padding
  const getPadding = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '4px 6px';
      if (screenSize === 'regular-phone') return '5px 8px';
      if (screenSize === 'small-tablet') return '8px 12px';
      return '10px 16px';
    }
    return '6px 14px';
  };

  // Get responsive font size
  const getFontSize = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '9px';
      if (screenSize === 'regular-phone') return '10px';
      if (screenSize === 'small-tablet') return '12px';
      return '14px';
    }
    return '11px';
  };

  // Format today's date
  const today = new Date().toLocaleDateString('en-PH');

  return (
    <div style={{
      backgroundColor: "#000",
      color: "#fff",
      padding: getPadding(),
      textAlign: "center",
      fontSize: getFontSize(),
    }}>
      SKU: {sku || "-----"} • Store: {filterStoreCode || "No Store"} • 
      {promoStartDate ? `Start: ${formatDate(promoStartDate)}` : ""}
      {promoStartDate && promoEndDate ? " • " : ""}
      {promoEndDate ? `End: ${formatDate(promoEndDate)}` : today}
      {selectedPromoType === 'Bundle' && selectedBundleItem && ` • Bundle Item: ${selectedBundleItem}`}
    </div>
  );
}