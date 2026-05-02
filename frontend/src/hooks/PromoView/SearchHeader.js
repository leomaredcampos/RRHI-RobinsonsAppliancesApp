// SearchHeader.js - Sticky header with search, buttons, store code, and logo

import React from "react";

export default function SearchHeader({
  // Search props
  searchTerm,
  onSearchChange,
  onSearchFocus,
  showDropdown,
  filteredSkuList,
  onSkuSelect,
  
  // Button props
  onGoClick,
  onClearClick,
  loading,
  
  // Store code props
  filterStoreCode,
  userDeptType,
  onStoreCodeEdit,
  
  // Logo props
  onLogoClick,
  
  // Orientation props
  isPortrait,
  screenSize,
  
  // Disabled state
  disabled,

  // Scanner
  onScanClick,

  // Enter press
  onEnterPress,

  // Input ref for auto-focus
  inputRef
}) {
  
  // Helper function to get responsive values
  const getResponsiveValue = (smallPhone, regularPhone, smallTablet, largeTablet) => {
    if (screenSize === 'small-phone') return smallPhone;
    if (screenSize === 'regular-phone') return regularPhone;
    if (screenSize === 'small-tablet') return smallTablet;
    return largeTablet;
  };

  return (
    <div className="sticky-header" style={{
      borderBottom: "2px solid #000",
      backgroundColor: "#fff",
      position: "sticky",
      top: 0,
      zIndex: 1000,
    }}>
      <div style={{
        padding: isPortrait ? 
          getResponsiveValue('4px 6px', '6px 8px', '8px 12px', '10px 16px') : '12px 16px',
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: isPortrait ? 
            getResponsiveValue('2px', '3px', '6px', '8px') : '12px',
        }}>
          
          {/* LEFT - SEARCH + GO + CLEAR + SCANNER */}
          <div style={{ 
            display: "flex",
            alignItems: "center",
            gap: isPortrait ? 
              getResponsiveValue('1px', '2px', '4px', '6px') : '8px',
            flex: "1 1 auto",
            minWidth: 0,
          }}>
            
            {/* Search box */}
            <div style={{ 
              position: "relative",
              flex: "1 1 auto",
              minWidth: 0,
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                border: isPortrait ? "1px solid #000" : "2px solid #000",
                backgroundColor: "#fff",
                height: isPortrait ? 
                  getResponsiveValue('24px', '26px', '34px', '40px') : '40px',
              }}>
                <span style={{ 
                  padding: isPortrait ? 
                    getResponsiveValue('0 2px', '0 3px', '0 5px', '0 8px') : '0 8px',
                  fontSize: isPortrait ? 
                    getResponsiveValue('10px', '11px', '14px', '16px') : '16px',
                }} className="search-icon">🔍</span>
                
                <input
                  ref={inputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onFocus={onSearchFocus}
                  onKeyDown={(e) => e.key === 'Enter' && onEnterPress && onEnterPress()}
                  placeholder={isPortrait ? "Search..." : "Search item..."}
                  className="search-input"
                  style={{
                    width: "100%",
                    height: "100%",
                    border: "none",
                    padding: isPortrait ? 
                      getResponsiveValue('0 2px', '0 2px', '0 4px', '0 6px') : '0 4px',
                    fontSize: isPortrait ? 
                      getResponsiveValue('10px', '11px', '14px', '16px') : '14px',
                    backgroundColor: "transparent",
                    outline: "none",
                  }}
                />
              </div>
              
              {/* DROPDOWN RESULTS */}
              {showDropdown && filteredSkuList.length > 0 && (
                <div style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  maxHeight: "200px",
                  overflowY: "auto",
                  backgroundColor: "#fff",
                  border: isPortrait ? "1px solid #000" : "2px solid #000",
                  borderTop: "none",
                  zIndex: 1000,
                  boxShadow: "4px 4px 0 rgba(0,0,0,0.1)",
                }}>
                  {filteredSkuList.map((item, index) => (
                    <div
                      key={index}
                      className="dropdown-item"
                      onClick={() => onSkuSelect(item.sku)}
                      style={{
                        padding: isPortrait ? 
                          getResponsiveValue('4px 3px', '5px 4px', '8px 8px', '10px 12px') : '8px 12px',
                        borderBottom: index < filteredSkuList.length - 1 ? "1px solid #eee" : "none",
                        cursor: "pointer",
                        fontSize: isPortrait ? 
                          getResponsiveValue('10px', '11px', '14px', '16px') : '14px',
                      }}
                    >
                      <strong>{item.displayfield}</strong>
                      <span style={{ 
                        color: "#666", 
                        marginLeft: isPortrait ? 
                          getResponsiveValue('2px', '3px', '5px', '8px') : '8px', 
                        fontSize: isPortrait ? 
                          getResponsiveValue('9px', '10px', '12px', '14px') : '0.9em' 
                      }}>
                        [{item.sku}]
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* GO Button */}
            <button 
              onClick={onGoClick} 
              disabled={disabled} 
              className="go-button"
              style={{
                width: isPortrait ? 
                  getResponsiveValue('26px', '28px', '40px', '50px') : '60px',
                height: isPortrait ? 
                  getResponsiveValue('24px', '26px', '34px', '40px') : '40px',
                backgroundColor: "#007bff",
                color: "#fff",
                border: isPortrait ? "1px solid #000" : "2px solid #000",
                fontSize: isPortrait ? 
                  getResponsiveValue('9px', '10px', '12px', '14px') : '14px',
                fontWeight: "bold",
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.5 : 1,
                flexShrink: 0,
                padding: 0,
              }}
            >
              GO
            </button>
            
            {/* CLEAR Button */}
            <button 
              onClick={onClearClick} 
              disabled={loading} 
              className="clear-button"
              style={{
                width: isPortrait ? 
                  getResponsiveValue('32px', '35px', '50px', '60px') : '70px',
                height: isPortrait ? 
                  getResponsiveValue('24px', '26px', '34px', '40px') : '40px',
                backgroundColor: "#6c757d",
                color: "#fff",
                border: isPortrait ? "1px solid #000" : "2px solid #000",
                fontSize: isPortrait ? 
                  getResponsiveValue('9px', '10px', '12px', '14px') : '14px',
                fontWeight: "bold",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.5 : 1,
                flexShrink: 0,
                padding: 0,
              }}
            >
              CLEAR
            </button>
          </div>
          
          {/* CENTER - STORE CODE */}
          {filterStoreCode && (
            <div className="store-code" onClick={onScanClick} style={{
              cursor: "pointer",
              backgroundColor: "#e3f2fd",
              border: isPortrait ? "1px solid #2196f3" : "2px solid #2196f3",
              padding: isPortrait ? 
                getResponsiveValue('0 2px', '0 3px', '0 6px', '0 10px') : '0 12px',
              fontSize: isPortrait ? 
                getResponsiveValue('10px', '11px', '14px', '16px') : '15px',
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: isPortrait ? 
                getResponsiveValue('1px', '1px', '3px', '5px') : '8px',
              height: isPortrait ? 
                getResponsiveValue('24px', '26px', '34px', '40px') : '40px',
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}>
              <span style={{ 
                fontSize: isPortrait ? 
                  getResponsiveValue('10px', '11px', '14px', '16px') : '16px' 
              }}>🏬</span>
              <span style={{ cursor: "pointer" }} onClick={onScanClick}>{filterStoreCode}</span>
              {userDeptType !== "Store" && (
                <button
                  onClick={onStoreCodeEdit}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2196f3",
                    fontSize: isPortrait ? 
                      getResponsiveValue('10px', '11px', '14px', '16px') : '16px',
                    cursor: "pointer",
                    padding: "0 1px",
                  }}
                  title="Change Store Code"
                >
                  ✎
                </button>
              )}
            </div>
          )}
          
          {/* RIGHT - LOGO */}
          <div onClick={onLogoClick} style={{ 
            cursor: "pointer",
            flexShrink: 0,
          }}>
            <img 
              src="/RA.png" 
              alt="Robinsons Appliances" 
              className="logo-img"
              style={{ 
                width: isPortrait ? 
                  getResponsiveValue('45px', '55px', '80px', '100px') : '120px', 
                height: isPortrait ? 
                  getResponsiveValue('16px', '20px', '30px', '38px') : '45px', 
                objectFit: "contain" 
              }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
