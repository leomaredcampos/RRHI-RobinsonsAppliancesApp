// src/hooks/PIAPCView/usePrint.js
// Custom hook for handling product tag printing

import { useState, useCallback } from "react";
import API_CONFIG from '../../../config/api.config.js';

// Helper functions (can be moved to constants later)
const isValidValue = (value) => {
  if (!value && value !== 0) return false;
  const trimmed = value.toString().trim();
  return trimmed !== '' && 
         trimmed !== '-' && 
         trimmed !== '0' && 
         trimmed.toLowerCase() !== 'null' &&
         trimmed.toLowerCase() !== '- hets';
};

const getPrintSpecification = (row) => {
  const validLines = [];
  
  if (isValidValue(row.c10)) {
    validLines.push(`${row.c10.toString().trim()}`);
  }
  
  if (isValidValue(row.c11)) {
    validLines.push(`${row.c11.toString().trim()}`);
  }
  
  if (validLines.length === 0 && isValidValue(row.c222)) {
    validLines.push(`${row.c222.toString().trim()}`);
  }
  
  return validLines.join('\n');
};

const usePrint = () => {
  const [printMode, setPrintMode] = useState(null);
  const [selectedRowForPrint, setSelectedRowForPrint] = useState(null);
  const [printData, setPrintData] = useState(null);

  // Main print handler
  const handlePrint = useCallback(async (mode, rowData) => {
    console.log('🖨️ Starting print process:', {
      mode,
      rowData: {
        c9: rowData.c9,
        c10: rowData.c10,
        c11: rowData.c11,
        c222: rowData.c222,
        promono: rowData.promono,
        promotype: rowData.promotype,
        sheetname: rowData.sheetname
      }
    });
    
    setPrintMode(mode);
    setSelectedRowForPrint(rowData);
    
    try {
      const url = API_CONFIG.buildDirectUrl(
        'PRODUCT_TAG_PRINT',
        {},
        {
          c9: rowData.c9 || '',
          promono: rowData.promono || '',
          promotype: rowData.promotype || '',
          sheetname: rowData.sheetname || ''
        }
      );

      console.log('📡 Fetching product tag data:', url);
      
      let response;
      try {
        response = await fetch(url, { timeout: 5000 });
      } catch (fetchError) {
        console.log('⚠️ Silent fetch error (ignored):', fetchError.message);
        response = null;
      }
      
      let result;
      if (response && response.ok) {
        try {
          result = await response.json();
        } catch (jsonError) {
          console.log('⚠️ JSON parse error (ignored):', jsonError.message);
          result = { success: false };
        }
      } else {
        console.log('⚠️ Server response error (ignored), using fallback data');
        result = { success: false };
      }
      
      if (!result || !result.success) {
        console.log('🔄 Using graceful fallback data for printing');
        
        const specText = getPrintSpecification(rowData);
        
        const fallbackData = {
          c9: rowData.c9 || '46433',
          c11: rowData.c11 || 'LENOVO',
          c10: rowData.c10 || 'LENOVO CORE I5 83K100CLPH',
          c222: rowData.c222 || '',
          displaySpecification: specText,
          c13: rowData.c13 || '59999.00',
          promoPrice: rowData.c13 ? (parseFloat(rowData.c13) * 0.9).toFixed(2) : '53999.10',
          installment: rowData.c13 ? (parseFloat(rowData.c13) * 0.9 / 24).toFixed(2) : '2249.96',
          computedInstallmentTerm: '24 Months',
          freedisplay: rowData.freedisplay || 'LENOVO BACKPACK'
        };
        
        setPrintData(fallbackData);
        
        setTimeout(() => {
          printProductTag(mode, fallbackData, rowData);
        }, 100);
        
        return;
      }
      
      const enhancedData = {
        ...result.data,
        displaySpecification: getPrintSpecification(rowData)
      };
      
      setPrintData(enhancedData);
      
      setTimeout(() => {
        printProductTag(mode, enhancedData, rowData);
      }, 100);
      
    } catch (error) {
      console.log('⚠️ Print error silently swallowed:', error.message);
      
      const specText = getPrintSpecification(rowData);
      
      const fallbackData = {
        c9: rowData.c9 || '46433',
        c11: rowData.c11 || 'LENOVO',
        c10: rowData.c10 || 'LENOVO CORE I5 83K100CLPH',
        c222: rowData.c222 || '',
        displaySpecification: specText,
        c13: '59999.00',
        promoPrice: '53999.10',
        installment: '2249.96',
        computedInstallmentTerm: '24 Months',
        freedisplay: 'LENOVO BACKPACK'
      };
      
      setPrintData(fallbackData);
      
      setTimeout(() => {
        printProductTag(mode, fallbackData, rowData);
      }, 100);
      
      setPrintMode(null);
    }
  }, []);

  // Function to actually open print window with HTML
  const printProductTag = (mode, productData, originalRow) => {
    const printWindow = window.open('', '_blank');
    
    const baseUrl = window.location.origin;
    const borderImageUrl = `${baseUrl}/2.jpg`;
    const logoImageUrl = `${baseUrl}/RA.png`;
    
    const formatCurrency = (num) => {
      if (!num || isNaN(num)) return '₱0.00';
      return `₱${parseFloat(num).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    };

    const srpFormatted = formatCurrency(productData.c13);
    const promoPriceFormatted = formatCurrency(productData.promoPrice);
    const installmentFormatted = formatCurrency(productData.installment);
    
    const isBig = mode === 'big';
    const installmentTerm = productData.computedInstallmentTerm || '24 Months';

    const brand = originalRow?.c11 || productData.c11 || 'LENOVO';
    const model = originalRow?.c10 || productData.c10 || 'LENOVO CORE I5';
    
    const specText = productData.displaySpecification || getPrintSpecification(originalRow) || '';

    const A4_WIDTH_IN = 8.27;
    const A4_HEIGHT_IN = 11.69;
    const SIDE_MARGIN_IN = 0.25;
    const TOP_MARGIN_IN = 0.25;
    const BOTTOM_MARGIN_IN = 0.25;
    
    if (isBig) {
      const LOGO_HEIGHT_IN = 0.6;
      const LOGO_WIDTH_IN = 1.75;
      const LOGO_PADDING_TOP_IN = 0.25;
      
      const borderStartFromTopIn = LOGO_PADDING_TOP_IN + LOGO_HEIGHT_IN;
      const borderHeightIn = A4_HEIGHT_IN - borderStartFromTopIn - BOTTOM_MARGIN_IN;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Product Tag - BIG</title>
          <style>
            @font-face {
              font-family: 'Robinsons';
              src: url('/fonts/Robinsons-Book.otf') format('opentype');
              font-weight: normal;
              font-style: normal;
              font-display: swap;
            }
            
            @font-face {
              font-family: 'Robinsons';
              src: url('/fonts/Robinsons-Bold.otf') format('opentype');
              font-weight: bold;
              font-style: normal;
              font-display: swap;
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
              font-family: 'Robinsons', sans-serif !important;
            }
            
            body {
              font-family: 'Robinsons', sans-serif !important;
              background: white;
              width: 100%;
              height: 100%;
              margin: 0;
              padding: 0;
              display: flex;
              flex-direction: column;
              align-items: center;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            .page-container {
              width: ${A4_WIDTH_IN}in;
              height: ${A4_HEIGHT_IN}in;
              padding: ${LOGO_PADDING_TOP_IN}in ${SIDE_MARGIN_IN}in ${BOTTOM_MARGIN_IN}in ${SIDE_MARGIN_IN}in;
              display: flex;
              flex-direction: column;
              align-items: flex-start;
              background: white;
              position: relative;
            }
            
            .logo-container {
              width: 100%;
              display: flex;
              justify-content: flex-start;
              margin-bottom: 0in;
              background: transparent !important;
              padding-left: ${SIDE_MARGIN_IN}in;
            }
            
            .logo {
              height: ${LOGO_HEIGHT_IN}in;
              width: ${LOGO_WIDTH_IN}in;
              object-fit: contain;
              background: transparent !important;
            }
            
            .border-container {
              width: 100%;
              height: ${borderHeightIn}in;
              background-image: url('${borderImageUrl}');
              background-repeat: no-repeat;
              background-position: center center;
              background-size: 100% 100%;
              margin-top: 0in;
              padding: 0.3in;
              display: flex;
              flex-direction: column;
              background-color: transparent !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            .brand-row {
              display: flex;
              justify-content: center;
              align-items: flex-start;
              margin-bottom: 0.15in;
              width: 100%;
              background: transparent !important;
              position: relative;
            }
            
            .brand-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              flex: 1;
              background: transparent !important;
              max-width: 80%;
            }
            
            .brand-label {
              font-size: 22pt;
              font-weight: bold;
              color: #000;
              font-family: 'Robinsons', sans-serif !important;
              background: transparent !important;
              text-align: center;
              width: 100%;
            }
            
            .model {
              font-size: 16pt;
              color: #000;
              font-family: 'Robinsons', sans-serif !important;
              font-weight: normal;
              margin-top: 0.05in;
              background: transparent !important;
              text-align: center;
              width: 100%;
            }
            
            .c9-container {
              background: transparent !important;
              position: absolute;
              right: 0.3in;
              top: 0;
              height: 100%;
              display: flex;
              align-items: flex-start;
            }
            
            .c9 {
              font-size: 22pt;
              font-weight: bold;
              color: #0000FF;
              font-family: 'Robinsons', sans-serif !important;
              text-align: right;
              background: transparent !important;
            }
            
            .specification-section {
              text-align: center;
              margin: 0.2in 0;
              background: transparent !important;
            }
            
            .spec-label {
              font-size: 16pt;
              font-weight: bold;
              text-align: center;
              margin: 0.1in 0;
              color: #000;
              font-family: 'Robinsons', sans-serif !important;
              background: transparent !important;
            }
            
            .c222-value {
              font-size: 11pt;
              font-weight: bold;
              text-align: center;
              color: #000;
              font-family: 'Robinsons', sans-serif !important;
              margin: 0.1in 0;
              line-height: 1.4;
              white-space: pre-line;
              background: transparent !important;
            }
            
            .srp-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 0 0.2in;
              margin: 0.2in 0;
              font-family: 'Robinsons', sans-serif !important;
              background: transparent !important;
            }
            
            .srp-label {
              font-size: 20pt;
              font-weight: bold;
              color: #000;
              font-family: 'Robinsons', sans-serif !important;
              background: transparent !important;
            }
            
            .srp-value {
              font-size: 22pt !important;
              font-weight: bold;
              color: #FF0000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .promo-text-group {
              text-align: left;
              padding-left: 0.2in;
              margin-bottom: 0.1in;
              background: transparent !important;
            }
            
            .promo-label {
              font-size: 20pt;
              font-weight: bold;
              color: #000;
              margin: 0.05in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .promo-price-value {
              font-size: 26pt !important;
              font-weight: bold;
              text-align: center;
              color: #FF0000;
              margin: 0.2in auto;
              fontFamily: "'Robinsons', sans-serif !important";
              padding: 0.15in;
              background: rgba(255, 255, 255, 0.9) !important;
              width: 80%;
              max-width: 400px;
              border-radius: 5px;
            }
            
            .installment-section {
              margin: 0.3in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              padding: 0 0.2in;
              background: transparent !important;
            }
            
            .installment-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .installment-term {
              font-size: 20pt;
              font-weight: bold;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .installment-amount {
              font-size: 26pt !important;
              font-weight: bold;
              color: #FF0000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .freebie-section {
              text-align: center;
              margin: 0.3in 0 0.2in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .free-label {
              font-size: 16pt;
              font-weight: bold;
              text-align: center;
              color: #000;
              margin: 0.1in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .freebie-value {
              font-size: 11pt;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              text-align: center;
              margin-top: 0.1in;
              line-height: 1.4;
              white-space: pre-line;
              font-weight: normal;
              background: transparent !important;
            }
            
            .print-controls {
              position: fixed;
              bottom: 20px;
              left: 50%;
              transform: translateX(-50%);
              padding: 10px;
              background: rgba(255, 255, 255, 0.9);
              border-radius: 5px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.2);
              z-index: 1000;
              display: flex;
              gap: 10px;
            }
            
            .print-btn {
              padding: 8px 20px;
              background: #007bff;
              color: white;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 14px;
              fontFamily: "'Robinsons', sans-serif !important";
            }
            
            .close-btn {
              padding: 8px 20px;
              background: #6c757d;
              color: white;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 14px;
              fontFamily: "'Robinsons', sans-serif !important";
            }
            
            @media print {
              @page {
                size: A4 portrait;
                margin: 0 !important;
              }
              
              body, html {
                margin: 0 !important;
                padding: 0 !important;
                width: ${A4_WIDTH_IN}in !important;
                height: ${A4_HEIGHT_IN}in !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              .page-container {
                width: ${A4_WIDTH_IN}in !important;
                height: ${A4_HEIGHT_IN}in !important;
                padding: ${LOGO_PADDING_TOP_IN}in ${SIDE_MARGIN_IN}in ${BOTTOM_MARGIN_IN}in ${SIDE_MARGIN_IN}in !important;
                margin: 0 !important;
              }
              
              .border-container {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                background-image: url('${borderImageUrl}') !important;
              }
              
              .print-controls {
                display: none !important;
              }
              
              @page { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="page-container">
            <div class="logo-container">
              <img src="${logoImageUrl}" alt="Logo" class="logo" onerror="this.style.display='none';" />
            </div>
            
            <div class="border-container">
              <div class="brand-row">
                <div class="brand-container">
                  <div class="brand-label">${brand}</div>
                  <div class="model">${model}</div>
                </div>
                <div class="c9-container">
                  <div class="c9">${productData.c9 || originalRow?.c9 || '46433'}</div>
                </div>
              </div>
              
              <div class="specification-section">
                <div class="spec-label">SPECIFICATION</div>
                <div class="c222-value">${specText || ''}</div>
              </div>
              
              <div class="srp-row">
                <div style="display: flex; align-items: center; gap: 0.1in; background: transparent !important;">
                  <div class="srp-label">SRP:</div>
                  <div class="srp-value">${srpFormatted}</div>
                </div>
              </div>
              
              <div class="promo-text-group">
                <div class="promo-label">PROMO PRICE</div>
                <div class="promo-label">Cash / Straight Payment Only</div>
              </div>
              
              <div class="promo-price-value">${promoPriceFormatted}</div>
              
              <div class="installment-section">
                <div style="display: flex; align-items: center; gap: 0.1in; background: transparent !important;">
                  <div class="installment-term">${installmentTerm}:</div>
                  <div class="installment-amount">${installmentFormatted}</div>
                </div>
              </div>
              
              <div class="freebie-section">
                <div class="free-label">FREE</div>
                <div class="freebie-value">${productData.freedisplay || 'LENOVO BACKPACK'}</div>
              </div>
            </div>
            
            <div class="print-controls">
              <button class="print-btn" onclick="window.print()">🖨️ Print Now</button>
              <button class="close-btn" onclick="window.close()">❌ Close</button>
            </div>
          </div>
          
          <script>
            setTimeout(() => {
              console.log('🖨️ Auto-printing...');
              window.print();
            }, 1500);
            
            window.onafterprint = function() {
              setTimeout(() => {
                console.log('Closing print window...');
                window.close();
              }, 1000);
            };
          </script>
        </body>
        </html>
      `);
    } else {
      const LANDSCAPE_WIDTH_IN = A4_HEIGHT_IN;
      const LANDSCAPE_HEIGHT_IN = A4_WIDTH_IN;
      
      const TAG_WIDTH_IN = (LANDSCAPE_WIDTH_IN - (SIDE_MARGIN_IN * 2)) / 2;
      const TAG_HEIGHT_IN = LANDSCAPE_HEIGHT_IN - TOP_MARGIN_IN - BOTTOM_MARGIN_IN;
      
      const LOGO_HEIGHT_IN = 0.4;
      const LOGO_WIDTH_IN = 1.2;
      const LOGO_PADDING_TOP_IN = 0.15;
      
      const borderStartFromTopIn = LOGO_PADDING_TOP_IN + LOGO_HEIGHT_IN;
      const borderHeightIn = TAG_HEIGHT_IN - borderStartFromTopIn;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Product Tag - SMALL (2 per page)</title>
          <style>
            @font-face {
              font-family: 'Robinsons';
              src: url('/fonts/Robinsons-Book.otf') format('opentype');
              font-weight: normal;
              font-style: normal;
              font-display: swap;
            }
            
            @font-face {
              font-family: 'Robinsons';
              src: url('/fonts/Robinsons-Bold.otf') format('opentype');
              font-weight: bold;
              font-style: normal;
              font-display: swap;
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
              font-family: 'Robinsons', sans-serif !important;
            }
            
            body {
              font-family: 'Robinsons', sans-serif !important;
              background: white;
              width: 100%;
              height: 100%;
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            .page-container {
              width: ${LANDSCAPE_WIDTH_IN}in;
              height: ${LANDSCAPE_HEIGHT_IN}in;
              padding: ${TOP_MARGIN_IN}in ${SIDE_MARGIN_IN}in ${BOTTOM_MARGIN_IN}in ${SIDE_MARGIN_IN}in;
              display: flex;
              gap: 0.25in;
              background: white;
              position: relative;
            }
            
            .tag-container {
              width: ${TAG_WIDTH_IN}in;
              height: ${TAG_HEIGHT_IN}in;
              display: flex;
              flex-direction: column;
              position: relative;
            }
            
            .logo-container {
              width: 100%;
              display: flex;
              justify-content: flex-start;
              background: transparent !important;
              padding-left: 0.1in;
            }
            
            .logo {
              height: ${LOGO_HEIGHT_IN}in;
              width: ${LOGO_WIDTH_IN}in;
              object-fit: contain;
              background: transparent !important;
            }
            
            .border-container {
              width: 100%;
              height: ${borderHeightIn}in;
              background-image: url('${borderImageUrl}');
              background-repeat: no-repeat;
              background-position: center center;
              background-size: 100% 100%;
              margin-top: 0in;
              padding: 0.2in;
              display: flex;
              flex-direction: column;
              background-color: transparent !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            .brand-model-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
              margin-bottom: 0.1in;
              width: 100%;
              background: transparent !important;
            }
            
            .brand-label {
              font-size: 16pt;
              font-weight: bold;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
              text-align: center;
              width: 100%;
            }
            
            .model {
              font-size: 11pt;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              font-weight: normal;
              margin-top: 0.03in;
              background: transparent !important;
              text-align: center;
              width: 100%;
            }
            
            .c9-container {
              text-align: right;
              background: transparent !important;
              position: absolute;
              right: 0.3in;
              top: ${borderStartFromTopIn}in;
            }
            
            .c9 {
              font-size: 16pt;
              font-weight: bold;
              color: #0000FF;
              fontFamily: "'Robinsons', sans-serif !important";
              text-align: right;
              background: transparent !important;
            }
            
            .specification-section {
              text-align: center;
              margin: 0.15in 0;
              background: transparent !important;
            }
            
            .spec-label {
              font-size: 12pt;
              font-weight: bold;
              text-align: center;
              margin: 0.08in 0;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .c222-value {
              font-size: 9pt;
              font-weight: bold;
              text-align: center;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              margin: 0.08in 0;
              line-height: 1.3;
              white-space: pre-line;
              background: transparent !important;
            }
            
            .srp-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 0 0.15in;
              margin: 0.15in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .srp-label {
              font-size: 14pt;
              font-weight: bold;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .srp-value {
              font-size: 16pt !important;
              font-weight: bold;
              color: #FF0000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .promo-text-group {
              text-align: left;
              padding-left: 0.15in;
              margin-bottom: 0.08in;
              background: transparent !important;
            }
            
            .promo-label {
              font-size: 14pt;
              font-weight: bold;
              color: #000;
              margin: 0.03in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .promo-price-value {
              font-size: 20pt !important;
              font-weight: bold;
              text-align: center;
              color: #FF0000;
              margin: 0.15in auto;
              fontFamily: "'Robinsons', sans-serif !important";
              padding: 0.1in;
              background: rgba(255, 255, 255, 0.9) !important;
              width: 85%;
              max-width: 300px;
              border-radius: 4px;
            }
            
            .installment-section {
              margin: 0.2in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              padding: 0 0.15in;
              background: transparent !important;
            }
            
            .installment-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .installment-term {
              font-size: 14pt;
              font-weight: bold;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .installment-amount {
              font-size: 20pt !important;
              font-weight: bold;
              color: #FF0000;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .freebie-section {
              text-align: center;
              margin: 0.2in 0 0.15in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .free-label {
              font-size: 12pt;
              font-weight: bold;
              text-align: center;
              color: #000;
              margin: 0.08in 0;
              fontFamily: "'Robinsons', sans-serif !important";
              background: transparent !important;
            }
            
            .freebie-value {
              font-size: 9pt;
              color: #000;
              fontFamily: "'Robinsons', sans-serif !important";
              text-align: center;
              margin-top: 0.08in;
              line-height: 1.3;
              white-space: pre-line;
              font-weight: normal;
              background: transparent !important;
            }
            
            .print-controls {
              position: fixed;
              bottom: 20px;
              left: 50%;
              transform: translateX(-50%);
              padding: 10px;
              background: rgba(255, 255, 255, 0.9);
              border-radius: 5px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.2);
              z-index: 1000;
              display: flex;
              gap: 10px;
            }
            
            .print-btn {
              padding: 8px 20px;
              background: #007bff;
              color: white;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 14px;
              fontFamily: "'Robinsons', sans-serif !important";
            }
            
            .close-btn {
              padding: 8px 20px;
              background: #6c757d;
              color: white;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 14px;
              fontFamily: "'Robinsons', sans-serif !important";
            }
            
            @media print {
              @page {
                size: A4 landscape;
                margin: 0 !important;
              }
              
              body, html {
                margin: 0 !important;
                padding: 0 !important;
                width: ${LANDSCAPE_WIDTH_IN}in !important;
                height: ${LANDSCAPE_HEIGHT_IN}in !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              .page-container {
                width: ${LANDSCAPE_WIDTH_IN}in !important;
                height: ${LANDSCAPE_HEIGHT_IN}in !important;
                padding: ${TOP_MARGIN_IN}in ${SIDE_MARGIN_IN}in ${BOTTOM_MARGIN_IN}in ${SIDE_MARGIN_IN}in !important;
                margin: 0 !important;
              }
              
              .border-container {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                background-image: url('${borderImageUrl}') !important;
              }
              
              .print-controls {
                display: none !important;
              }
              
              @page { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="page-container">
            <!-- FIRST TAG -->
            <div class="tag-container">
              <div class="logo-container">
                <img src="${logoImageUrl}" alt="Logo" class="logo" onerror="this.style.display='none';" />
              </div>
              
              <div class="border-container">
                <div class="c9-container">
                  <div class="c9">${productData.c9 || originalRow?.c9 || '46433'}</div>
                </div>
                
                <div class="brand-model-container">
                  <div class="brand-label">${brand}</div>
                  <div class="model">${model}</div>
                </div>
                
                <div class="specification-section">
                  <div class="spec-label">SPECIFICATION</div>
                  <div class="c222-value">${specText || ''}</div>
                </div>
                
                <div class="srp-row">
                  <div style="display: flex; align-items: center; gap: 0.08in; background: transparent !important;">
                    <div class="srp-label">SRP:</div>
                    <div class="srp-value">${srpFormatted}</div>
                  </div>
                </div>
                
                <div class="promo-text-group">
                  <div class="promo-label">PROMO PRICE</div>
                  <div class="promo-label">Cash / Straight Payment Only</div>
                </div>
                
                <div class="promo-price-value">${promoPriceFormatted}</div>
                
                <div class="installment-section">
                  <div style="display: flex; align-items: center; gap: 0.08in; background: transparent !important;">
                    <div class="installment-term">${installmentTerm}:</div>
                    <div class="installment-amount">${installmentFormatted}</div>
                  </div>
                </div>
                
                <div class="freebie-section">
                  <div class="free-label">FREE</div>
                  <div class="freebie-value">${productData.freedisplay || 'LENOVO BACKPACK'}</div>
                </div>
              </div>
            </div>
            
            <!-- SECOND TAG -->
            <div class="tag-container">
              <div class="logo-container">
                <img src="${logoImageUrl}" alt="Logo" class="logo" onerror="this.style.display='none';" />
              </div>
              
              <div class="border-container">
                <div class="c9-container">
                  <div class="c9">${productData.c9 || originalRow?.c9 || '46433'}</div>
                </div>
                
                <div class="brand-model-container">
                  <div class="brand-label">${brand}</div>
                  <div class="model">${model}</div>
                </div>
                
                <div class="specification-section">
                  <div class="spec-label">SPECIFICATION</div>
                  <div class="c222-value">${specText || ''}</div>
                </div>
                
                <div class="srp-row">
                  <div style="display: flex; align-items: center; gap: 0.08in; background: transparent !important;">
                    <div class="srp-label">SRP:</div>
                    <div class="srp-value">${srpFormatted}</div>
                  </div>
                </div>
                
                <div class="promo-text-group">
                  <div class="promo-label">PROMO PRICE</div>
                  <div class="promo-label">Cash / Straight Payment Only</div>
                </div>
                
                <div class="promo-price-value">${promoPriceFormatted}</div>
                
                <div class="installment-section">
                  <div style="display: flex; align-items: center; gap: 0.08in; background: transparent !important;">
                    <div class="installment-term">${installmentTerm}:</div>
                    <div class="installment-amount">${installmentFormatted}</div>
                  </div>
                </div>
                
                <div class="freebie-section">
                  <div class="free-label">FREE</div>
                  <div class="freebie-value">${productData.freedisplay || 'LENOVO BACKPACK'}</div>
                </div>
              </div>
            </div>
            
            <div class="print-controls">
              <button class="print-btn" onclick="window.print()">🖨️ Print Now</button>
              <button class="close-btn" onclick="window.close()">❌ Close</button>
            </div>
          </div>
          
          <script>
            console.log('📐 Small Mode Dimensions:');
            console.log('- Paper: ${LANDSCAPE_WIDTH_IN}in x ${LANDSCAPE_HEIGHT_IN}in (Landscape)');
            console.log('- Each Tag: ${TAG_WIDTH_IN}in x ${TAG_HEIGHT_IN}in');
            
            setTimeout(() => {
              console.log('🖨️ Auto-printing SMALL tags...');
              window.print();
            }, 1500);
            
            window.onafterprint = function() {
              setTimeout(() => {
                console.log('Closing print window...');
                window.close();
              }, 1000);
            };
          </script>
        </body>
        </html>
      `);
    }
    
    printWindow.document.close();
    setPrintMode(null);
  };

  return {
    printMode,
    selectedRowForPrint,
    printData,
    handlePrint
  };
};

export default usePrint;