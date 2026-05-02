// computation-card.js - FIXED VERSION
import React from "react";
import { formatCurrency, formatAdjustmentLabel, getAdjustmentDisplay } from "./formatters";

export default function ComputationCard({
  calculations,
  adjustments,
  selectedMOP,
  shouldShowMonthly,
  isPortrait,
  screenSize
}) {
  
  if (!calculations) return null;

  // Kunin ang unang arrangex (assuming isang group lang)
  const arrangeKeys = Object.keys(calculations.payOnlyByArrangex || {});
  const currentArrangex = arrangeKeys.length > 0 ? arrangeKeys[0] : null;
  
  const payOnly = currentArrangex ? calculations.payOnlyByArrangex[currentArrangex] : 0;
  const monthly = currentArrangex ? calculations.monthlyByArrangex[currentArrangex] : 0;
  const netSave = currentArrangex ? calculations.netSaveByArrangex[currentArrangex] : 0;
  const totals = currentArrangex ? calculations.totalsByArrangex?.[currentArrangex] : null;
  
  const showMonthly = calculations.hasMonthly === true && monthly > 0;
  
  console.log("🔍 ComputationCard - values:", {
    payOnly,
    monthly,
    netSave,
    totals,
    currentArrangex
  });

  // Helper functions (keep existing)
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === 'small-phone') return smallPhone;
    if (screenSize === 'regular-phone') return regularPhone;
    if (screenSize === 'small-tablet') return smallTablet;
    return largeTablet;
  };
  
  const displayValue = (value, isNegative = false) => {
    if (value === undefined || value === null) return formatCurrency(0);
    if (isNegative && value > 0) return `(${formatCurrency(value)})`;
    return formatCurrency(value);
  };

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

  return (
    <div className="computation-card" style={{
      backgroundColor: "#fff",
      border: "1px solid #000",
      boxShadow: "2px 2px 0 rgba(0,0,0,0.1)",
      padding: getCardPadding(),
    }}>
      
      {/* Header with MOP name */}
      <div className="computation-header" style={{ 
        backgroundColor: "#e3f2fd", 
        color: "#000",
        padding: getHeaderPadding(),
        fontSize: getHeaderFontSize(),
        fontWeight: "bold",
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '2px' : 
           screenSize === 'regular-phone' ? '3px' : 
           screenSize === 'small-tablet' ? '8px' : '10px') : '8px',
        textAlign: "center",
      }}>
        {selectedMOP}
      </div>

      {/* SRP row */}
      <div className="computation-row" style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '1px' : 
           screenSize === 'regular-phone' ? '2px' : 
           screenSize === 'small-tablet' ? '6px' : '8px') : '6px',
        padding: isPortrait ? 
          (screenSize === 'small-phone' ? '0' : 
           screenSize === 'regular-phone' ? '1px 0' : 
           screenSize === 'small-tablet' ? '3px 0' : '4px 0') : '2px 0',
        fontSize: getRowFontSize(),
      }}>
        <span>SRP:</span>
        <span style={{ fontWeight: "bold" }}>{displayValue(calculations.srp)}</span>
      </div>

      {/* Adjustments */}
      {adjustments && adjustments.map((adj, index) => {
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
            <span>{formatAdjustmentLabel(adj)}:</span>
            <span style={{ color }}>{getAdjustmentDisplay(adj)}</span>
          </div>
        );
      })}

      {/* Total Save (if any) */}
      {netSave > 0 && (
        <div className="computation-row" style={{ 
          display: "flex",
          justifyContent: "space-between",
          marginTop: isPortrait ? 
            (screenSize === 'small-phone' ? '1px' : 
             screenSize === 'regular-phone' ? '2px' : 
             screenSize === 'small-tablet' ? '5px' : '6px') : '4px',
          marginBottom: isPortrait ? 
            (screenSize === 'small-phone' ? '1px' : 
             screenSize === 'regular-phone' ? '2px' : 
             screenSize === 'small-tablet' ? '5px' : '6px') : '4px',
          borderTop: "1px dashed #ccc", 
          borderBottom: "1px dashed #ccc",
          padding: isPortrait ? 
            (screenSize === 'small-phone' ? '1px 0' : 
             screenSize === 'regular-phone' ? '2px 0' : 
             screenSize === 'small-tablet' ? '4px 0' : '5px 0') : '3px 0',
          fontSize: getRowFontSize(),
        }}>
          <span style={{ fontWeight: "bold" }}>Save:</span>
          <span style={{ fontWeight: "bold", color: "#28a745" }}>
            ({displayValue(netSave)})
          </span>
        </div>
      )}

      {/* Pay Only row */}
      <div className="computation-row" style={{
        display: "flex",
        justifyContent: "space-between",
        marginTop: isPortrait ? 
          (screenSize === 'small-phone' ? '2px' : 
           screenSize === 'regular-phone' ? '3px' : 
           screenSize === 'small-tablet' ? '8px' : '10px') : '8px',
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '1px' : 
           screenSize === 'regular-phone' ? '2px' : 
           screenSize === 'small-tablet' ? '4px' : '5px') : '3px',
        padding: isPortrait ? 
          (screenSize === 'small-phone' ? '2px' : 
           screenSize === 'regular-phone' ? '3px' : 
           screenSize === 'small-tablet' ? '6px' : '8px') : '6px',
        backgroundColor: "#ffffcc",
        border: "1px solid #ffcc00",
        fontSize: getRowFontSize(),
      }}>
        <span style={{ fontWeight: "bold" }}>PAY ONLY:</span>
        <span style={{ fontWeight: "bold", color: "#dc3545" }}>
          {displayValue(payOnly)}
        </span>
      </div>

      {/* Monthly (only shown if hasMonthly is true) */}
      {showMonthly && (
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
          <span>MONTHLY ({calculations.months} mos):</span>
          <span style={{ fontWeight: "bold", color: "#dc3545" }}>
            {displayValue(monthly)}
          </span>
        </div>
      )}
    </div>
  );
}