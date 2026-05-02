// bundle-item-card.js - Bundle item details display component (with child breakdown)

import React from "react";
import { formatCurrency, formatAdjustmentLabel, getAdjustmentDisplay } from "./formatters";

export default function BundleItemCard({
  show,
  bundleItemProduct,
  bundleItemCalculations,
  bundleItemAdjustments,
  bundleItemFreedisplay,
  selectedMOP,
  shouldShowMonthly,
  isPortrait,
  screenSize,
  hideBundleSrp = false,
  childRelevant = false,
  childBreakdown = null,
  parentBreakdown = null
}) {
  
  // ===== DEBUGGING =====
  console.log('🎯 BundleItemCard props:', {
    show,
    childRelevant,
    sku: bundleItemProduct?.sku,
    hasCalculations: !!bundleItemCalculations,
    adjustmentsCount: bundleItemAdjustments?.length,
    hasChildBreakdown: !!childBreakdown,
    hasParentBreakdown: !!parentBreakdown
  });

  // ===== EARLY RETURNS =====
  if (!show) {
    console.log('   🚫 Not showing because show=false');
    return null;
  }

  if (!bundleItemCalculations) {
    console.log('   🚫 Not showing because no calculations');
    return null;
  }

  if (!bundleItemProduct) {
    console.log('   🚫 Not showing because no product');
    return null;
  }

  if (!childRelevant) {
    console.log(`   🚫 Hiding bundle item card for ${bundleItemProduct.sku} - not relevant for ${selectedMOP}`);
    return null;
  }

  // ===== FILTER ADJUSTMENTS: CHILD LANG =====
  const childAdjustments = (bundleItemAdjustments || []).filter(adj => {
    if (adj.source && adj.source !== 'child') return false;
    if (adj.amountx === 0 || adj.value === 0) return false;
    return true;
  });

  console.log(`   ✅ Showing bundle item card for ${bundleItemProduct.sku} with ${childAdjustments.length} child adjustments`);

  // ===== CHECK IF MOP IS CASH / STRAIGHT (starts with "Cash / Straight") =====
  const isCashMOP = selectedMOP && selectedMOP.toLowerCase().startsWith('cash / straight');

  // ===== RESPONSIVE HELPER FUNCTIONS =====
  const getCardPadding = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '3px';
      if (screenSize === 'regular-phone') return '4px';
      if (screenSize === 'small-tablet') return '12px';
      return '16px';
    }
    return '12px';
  };

  const getHeaderPadding = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '2px';
      if (screenSize === 'regular-phone') return '3px';
      if (screenSize === 'small-tablet') return '6px';
      return '8px';
    }
    return '6px';
  };

  const getAdjustmentMargin = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '2px';
      if (screenSize === 'regular-phone') return '4px';
      if (screenSize === 'small-tablet') return '12px';
      return '16px';
    }
    return '8px';
  };

  const getHeaderFontSize = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '10px';
      if (screenSize === 'regular-phone') return '11px';
      if (screenSize === 'small-tablet') return '16px';
      return '18px';
    }
    return '12px';
  };

  const getRowFontSize = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '9px';
      if (screenSize === 'regular-phone') return '10px';
      if (screenSize === 'small-tablet') return '14px';
      return '16px';
    }
    return '11px';
  };

  const getProductFontSize = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '10px';
      if (screenSize === 'regular-phone') return '11px';
      if (screenSize === 'small-tablet') return '14px';
      return '16px';
    }
    return '13px';
  };

  // ===== RENDER CARD =====
  return (
    <div className="bundle-card" style={{
      backgroundColor: "#f1f8e9",
      border: "1px solid #4caf50",
      boxShadow: "2px 2px 0 rgba(0,0,0,0.1)",
      padding: getCardPadding(),
    }}>
      
      {/* Header */}
      <div className="computation-header" style={{ 
        backgroundColor: "#4caf50", 
        color: "#fff",
        padding: getHeaderPadding(),
        fontSize: getHeaderFontSize(),
        fontWeight: "bold",
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '4px' : 
           screenSize === 'regular-phone' ? '6px' : 
           screenSize === 'small-tablet' ? '8px' : '10px') : '8px',
        textAlign: "center",
      }}>
        📦 BUNDLE ITEM DETAILS
      </div>

      {/* Product Info - Combined SKU and Description */}
      <div style={{
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '4px' : 
           screenSize === 'regular-phone' ? '6px' : 
           screenSize === 'small-tablet' ? '8px' : '10px') : '8px',
        padding: isPortrait ? 
          (screenSize === 'small-phone' ? '4px' : 
           screenSize === 'regular-phone' ? '5px' : 
           screenSize === 'small-tablet' ? '8px' : '10px') : '8px',
        backgroundColor: "#fff",
        border: "1px solid #4caf50",
        fontSize: getProductFontSize(),
        fontWeight: "bold",
        color: "#2e7d32",
        textAlign: "center",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word"
      }}>
        {bundleItemProduct.sku} {bundleItemProduct.description || ""}
      </div>

      {/* ===== CHILD BREAKDOWN SECTION ===== */}
      {childBreakdown && (
        <div style={{
          backgroundColor: "#fff",
          border: "1px solid #4caf50",
          padding: isPortrait ? 
            (screenSize === 'small-phone' ? '5px' : 
             screenSize === 'regular-phone' ? '6px' : 
             screenSize === 'small-tablet' ? '10px' : '12px') : '10px',
        }}>
          
          {/* Child SRP */}
          <div className="computation-row" style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: isPortrait ? 
              (screenSize === 'small-phone' ? '2px' : 
               screenSize === 'regular-phone' ? '4px' : 
               screenSize === 'small-tablet' ? '6px' : '8px') : '6px',
            fontSize: getRowFontSize(),
          }}>
            <span>SRP:</span>
            <span>{formatCurrency(childBreakdown.srp)}</span>
          </div>

          {/* Child Adjustments */}
          {childAdjustments.map((adj, index) => {
            const color = adj.calcx === 'Add' ? '#28a745' : '#dc3545';
            return (
              <div key={index} className="computation-row" style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: isPortrait ? 
                  (screenSize === 'small-phone' ? '1px' : 
                   screenSize === 'regular-phone' ? '2px' : 
                   screenSize === 'small-tablet' ? '3px' : '4px') : '2px',
                marginLeft: getAdjustmentMargin(),
                fontSize: getRowFontSize(),
              }}>
                <span>{adj.adjustmentx || formatAdjustmentLabel(adj)}:</span>
                <span style={{ color }}>{adj.formatted || getAdjustmentDisplay(adj)}</span>
              </div>
            );
          })}

          {/* Child Net Save */}
          {childBreakdown.netSave > 0 && (
            <div className="computation-row" style={{ 
              display: "flex",
              justifyContent: "space-between",
              marginTop: isPortrait ? 
                (screenSize === 'small-phone' ? '2px' : 
                 screenSize === 'regular-phone' ? '3px' : 
                 screenSize === 'small-tablet' ? '5px' : '6px') : '4px',
              marginBottom: isPortrait ? 
                (screenSize === 'small-phone' ? '2px' : 
                 screenSize === 'regular-phone' ? '3px' : 
                 screenSize === 'small-tablet' ? '5px' : '6px') : '4px',
              borderTop: "1px dashed #ccc", 
              borderBottom: "1px dashed #ccc",
              padding: isPortrait ? 
                (screenSize === 'small-phone' ? '2px 0' : 
                 screenSize === 'regular-phone' ? '3px 0' : 
                 screenSize === 'small-tablet' ? '4px 0' : '5px 0') : '3px 0',
              fontSize: getRowFontSize(),
            }}>
              <span>Save:</span>
              <span style={{ color: "#28a745" }}>
                ({formatCurrency(childBreakdown.netSave)})
              </span>
            </div>
          )}

          {/* Child Pay Only */}
          <div className="computation-row" style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: isPortrait ? 
              (screenSize === 'small-phone' ? '4px' : 
               screenSize === 'regular-phone' ? '6px' : 
               screenSize === 'small-tablet' ? '8px' : '10px') : '8px',
            padding: isPortrait ? 
              (screenSize === 'small-phone' ? '3px' : 
               screenSize === 'regular-phone' ? '4px' : 
               screenSize === 'small-tablet' ? '6px' : '8px') : '6px',
            backgroundColor: "#ffffcc",
            border: "1px solid #ffcc00",
            fontSize: getRowFontSize(),
          }}>
            <span style={{ fontWeight: "bold" }}>PAY ONLY:</span>
            <span style={{ fontWeight: "bold", color: "#dc3545" }}>
              {formatCurrency(childBreakdown.payOnly)}
            </span>
          </div>

          {/* Child Monthly - SHOW ONLY IF NOT CASH / STRAIGHT */}
          {!isCashMOP && childBreakdown.monthly !== undefined && childBreakdown.monthly > 0 && (
            <div className="computation-row" style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: isPortrait ? 
                (screenSize === 'small-phone' ? '2px' : 
                 screenSize === 'regular-phone' ? '3px' : 
                 screenSize === 'small-tablet' ? '4px' : '5px') : '3px',
              padding: isPortrait ? 
                (screenSize === 'small-phone' ? '3px' : 
                 screenSize === 'regular-phone' ? '4px' : 
                 screenSize === 'small-tablet' ? '5px' : '6px') : '4px',
              backgroundColor: "#e8f5e9",
              border: "1px solid #4caf50",
              fontSize: getRowFontSize(),
            }}>
              <span>MONTHLY ({bundleItemCalculations.months} mos):</span>
              <span style={{ color: "#dc3545" }}>
                {formatCurrency(childBreakdown.monthly)}
              </span>
            </div>
          )}

          {/* Freedisplay / Remarks */}
          {bundleItemFreedisplay && bundleItemFreedisplay.trim() !== "" && bundleItemFreedisplay.trim() !== "-" && (
            <div style={{
              marginTop: isPortrait ? '4px' : '6px',
              padding: isPortrait ? '4px 6px' : '6px 8px',
              backgroundColor: "#e8f5e9",
              border: "1px solid #4caf50",
              fontSize: getRowFontSize(),
              color: "#2e7d32",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}>
              {bundleItemFreedisplay}
            </div>
          )}
        </div>
      )}
      
    </div>
  );
}