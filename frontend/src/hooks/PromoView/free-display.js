// free-display.js - Freedisplay section component (fixed height) - MODIFIED: taller, less top padding, content font 8pt

import React from "react";

export default function FreeDisplay({
  freedisplay,
  isPortrait,
  screenSize
}) {
  
  if (!freedisplay || freedisplay.trim() === "" || freedisplay.trim() === "-") {
    return null;
  }
  
  const lineCount = freedisplay.split('\n').length;
  const charCount = freedisplay.length;
  const estimatedLines = Math.ceil(charCount / (isPortrait ? 40 : 80)) + lineCount;
  
  console.log('FreeDisplay:', { lineCount, charCount, estimatedLines, screenSize });
  
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === 'small-phone') return smallPhone;
    if (screenSize === 'regular-phone') return regularPhone;
    if (screenSize === 'small-tablet') return smallTablet;
    return largeTablet;
  };
  
  // Get responsive margin
  const getMargin = () => {
    if (isPortrait) {
      if (screenSize === 'small-phone') return '0 4px 4px 4px';
      if (screenSize === 'regular-phone') return '0 6px 6px 6px';
      if (screenSize === 'small-tablet') return '0 10px 10px 10px';
      return '0 14px 14px 14px';
    }
    return '0 14px 14px 14px';
  };

  // Get responsive font sizes for the label (unchanged)
  const getLabelFontSize = () => {
    if (isPortrait) return '8px';
    return '11px';
  };

  const getTextFontSize = () => {
    if (isPortrait) return '8px';
    return '8pt';
  };

  const getFixedHeight = () => {
    if (isPortrait) {
      const baseHeight = 40;
      const perLine = 18;
      const calculatedHeight = baseHeight + (estimatedLines * perLine);
      const maxHeight = screenSize === 'small-phone' ? 300 : 
                       screenSize === 'regular-phone' ? 350 : 
                       screenSize === 'small-tablet' ? 400 : 450;
      return Math.min(calculatedHeight, maxHeight) + 'px';
    }
    return '120px';
  };

  // Helper to get responsive padding – REDUCED top padding, left/right unchanged
  const getPadding = () => {
    if (isPortrait) {
      switch (screenSize) {
        case 'small-phone':
          return '2px 8px 6px 8px';     // top reduced from 6px to 2px
        case 'regular-phone':
          return '3px 12px 8px 12px';   // top reduced from 8px to 3px
        case 'small-tablet':
          return '4px 16px 12px 16px';  // top reduced from 12px to 4px
        default: // large-tablet
          return '6px 20px 16px 20px';  // top reduced from 16px to 6px
      }
    }
    // Landscape padding: top reduced from 10px to 4px
    return '4px 16px 10px 16px';
  };

  return (
    <div style={{
      height: getFixedHeight(),
      minHeight: getFixedHeight(),
      overflowY: "auto",
      backgroundColor: "#fff3e0",
      borderTop: "2px solid #ff9800",
      borderBottom: "2px solid #ff9800",
      margin: getMargin(),
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-start",
      alignItems: "stretch",
      padding: getPadding(),
      boxSizing: "border-box",
      borderRadius: "4px",
    }}>
      <div style={{ 
        fontWeight: "bold", 
        color: "#e65100", 
        marginBottom: isPortrait ? 
          (screenSize === 'small-phone' ? '2px' : 
           screenSize === 'regular-phone' ? '4px' : 
           screenSize === 'small-tablet' ? '6px' : '8px') : '4px',
        fontSize: getLabelFontSize(),
      }}>
        FREE/REMARKS:
      </div>
      
      <div style={{ 
        whiteSpace: "pre-wrap", 
        wordBreak: "break-word",
        fontSize: getTextFontSize(),   // now 8pt
        lineHeight: "1.5",
        overflowY: "auto",
        maxHeight: `calc(${getFixedHeight()} - 50px)`, // increased subtraction to accommodate taller container
      }}>
        {freedisplay}
      </div>
    </div>
  );
}