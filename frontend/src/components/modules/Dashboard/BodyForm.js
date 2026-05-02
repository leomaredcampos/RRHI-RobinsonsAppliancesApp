// BodyForm.js - COMPLETE FIXED VERSION (WITH FES APP HANDLER)
import React from "react";

export default function BodyForm({ 
  selectedAccess = "", 
  accessOptions = [], 
  searchTerm = "",
  onModuleClick,
  onTicketingClick,
  onMerchClick,
  onDDAClick,
  onFESAppClick,
  onOpen2FA,
  isPortrait = false
}) {

  // ✅ SIMPLIFIED: AccessOptions is already ARRAY OF STRINGS
  const allButtonNames = React.useMemo(() => {
    if (!Array.isArray(accessOptions)) return [];
    return accessOptions.filter(item => typeof item === 'string' && item.trim() !== "").map(item => item.trim());
  }, [accessOptions]);

  // ✅ SIMPLE TEXT SPLITTING
  const splitTextForDisplay = (text) => {
    if (!text || typeof text !== 'string') {
      return ["Module"];
    }
    
    const cleanText = text.trim();
    
    // If text contains space, split into max 2 lines
    if (cleanText.includes(" ")) {
      const words = cleanText.split(" ");
      
      if (words.length === 2) {
        return words; // Perfect for 2 words
      }
      
      if (words.length > 2) {
        // Try to split after first word if it's short
        if (words[0].length <= 4 && words.length > 1) {
          return [
            words[0],
            words.slice(1).join(" ")
          ];
        }
        
        // Split roughly in half
        const mid = Math.ceil(words.length / 2);
        return [
          words.slice(0, mid).join(" "),
          words.slice(mid).join(" ")
        ];
      }
    }
    
    // Single word - split if too long
    if (cleanText.length > 12) {
      const mid = Math.ceil(cleanText.length / 2);
      return [
        cleanText.substring(0, mid),
        cleanText.substring(mid)
      ];
    }
    
    return [cleanText];
  };

  // ✅ SEARCH FILTERING
  const visibleButtonNames = React.useMemo(() => {
    if (!searchTerm.trim()) return allButtonNames;
    
    const term = searchTerm.toLowerCase().trim();
    return allButtonNames.filter(name => 
      name.toLowerCase().includes(term)
    );
  }, [allButtonNames, searchTerm]);

  // ✅ UPDATED CLICK HANDLER (WITH FES APP)
  const handleButtonClick = (buttonName) => {
    const buttonLower = buttonName.toLowerCase();
    
    if (buttonLower.includes("ticketing") && onTicketingClick) {
      onTicketingClick();
    } 
    else if (buttonLower.includes("merch") && onMerchClick) {
      onMerchClick();
    } 
    else if ((buttonLower.includes("dda") || buttonLower.includes("direct deposit")) && onDDAClick) {
      onDDAClick();
    }
    else if ((buttonLower.includes("fes") || buttonLower.includes("fes app")) && onFESAppClick) {
      onFESAppClick();
    }
    else if (onModuleClick) {
      onModuleClick(buttonName);
    }
  };

  // ✅ DETERMINE DISPLAY MODE
  const displayMode = allButtonNames.length === 0 ? "NO_DATA" : 
                    searchTerm && visibleButtonNames.length === 0 ? "NO_SEARCH_RESULTS" : 
                    "SHOW_BUTTONS";

  // ✅ GET STATUS MESSAGE
  const getStatusMessage = () => {
    if (searchTerm) {
      return `Search: "${searchTerm}" • Found ${visibleButtonNames.length} of ${allButtonNames.length}`;
    }
    return `${allButtonNames.length} accessible module${allButtonNames.length !== 1 ? 's' : ''}`;
  };

  return (
    <div style={{ 
      width: "100%", 
      height: "100%", 
      backgroundColor: "white",
      display: "flex", 
      flexDirection: "column",
      justifyContent: "flex-start", 
      alignItems: "center",
      padding: isPortrait ? "10px 5px" : "20px",
      position: "relative"
    }}>
      {/* TOP STATUS BAR */}
      <div style={{
        width: "100%",
        maxWidth: isPortrait ? "100%" : "900px",
        marginBottom: isPortrait ? "10px" : "20px",
        padding: isPortrait ? "6px 8px" : "12px 20px",
        backgroundColor: "#f8f9fa",
        borderRadius: isPortrait ? "4px" : "8px",
        border: "1px solid #e9ecef",
        fontSize: isPortrait ? "9px" : "14px",
        color: "#495057",
        textAlign: "center",
        fontWeight: "500",
        wordWrap: "break-word",
        overflow: "hidden"
      }}>
        {getStatusMessage()}
        {selectedAccess && (
          <span style={{
            marginLeft: isPortrait ? "5px" : "15px",
            padding: isPortrait ? "2px 6px" : "4px 10px",
            backgroundColor: "#e7f5ff",
            borderRadius: "4px",
            border: "1px solid #a5d8ff",
            fontSize: isPortrait ? "8px" : "12px",
            color: "#1864ab",
            display: isPortrait ? "block" : "inline",
            marginTop: isPortrait ? "4px" : "0"
          }}>
            Selected: {selectedAccess}
          </span>
        )}
      </div>

      {/* MAIN CONTENT */}
      <div style={{
        flex: 1,
        width: "100%",
        maxWidth: "900px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: displayMode === "SHOW_BUTTONS" ? "flex-start" : "center"
      }}>
        {displayMode === "NO_DATA" ? (
          // NO DATA FROM BACKEND
          <div style={{
            textAlign: "center",
            padding: "50px 30px",
            backgroundColor: "#f8f9fa",
            borderRadius: "12px",
            border: "2px dashed #dee2e6"
          }}>
            <div style={{ fontSize: "48px", marginBottom: "20px", color: "#adb5bd" }}>📋</div>
            <div style={{ 
              fontSize: "18px", 
              fontWeight: "500", 
              marginBottom: "10px",
              color: "#495057"
            }}>
              No Accessible Modules
            </div>
            <div style={{ fontSize: "14px", color: "#868e96", maxWidth: "400px", margin: "0 auto" }}>
              You don't have access to any modules. Please contact your administrator.
            </div>
          </div>
        ) : displayMode === "NO_SEARCH_RESULTS" ? (
          // NO SEARCH MATCHES
          <div style={{
            textAlign: "center",
            padding: "50px 30px",
            backgroundColor: "#f8f9fa",
            borderRadius: "12px",
            border: "2px dashed #dee2e6"
          }}>
            <div style={{ fontSize: "48px", marginBottom: "20px", color: "#adb5bd" }}>🔍</div>
            <div style={{ 
              fontSize: "18px", 
              fontWeight: "500", 
              marginBottom: "10px",
              color: "#495057"
            }}>
              No Results Found
            </div>
            <div style={{ fontSize: "14px", color: "#868e96" }}>
              No modules match "<strong>{searchTerm}</strong>"
            </div>
            <div style={{ 
              fontSize: "12px", 
              color: "#adb5bd", 
              marginTop: "10px" 
            }}>
              Try a different search term or clear the search
            </div>
          </div>
        ) : (
          // SHOW BUTTONS GRID
          <div style={{
            display: "flex", 
            flexWrap: "wrap",
            justifyContent: "center", 
            gap: isPortrait ? "10px" : "25px",
            width: "100%",
            padding: isPortrait ? "5px 0 15px 0" : "10px 0 30px 0"
          }}>
            {visibleButtonNames.map((buttonName, index) => {
              const displayLines = splitTextForDisplay(buttonName);
              const isHighlighted = searchTerm && 
                buttonName.toLowerCase().includes(searchTerm.toLowerCase());
              const isSelected = selectedAccess === buttonName;
              const isFESApp = buttonName.toLowerCase().includes("fes"); // ✅ CHECK IF FES APP
              
              return (
                <button
                  key={`${buttonName}-${index}`}
                  onClick={() => handleButtonClick(buttonName)}
                  style={{
                    width: isPortrait ? "70px" : "100px", 
                    height: isPortrait ? "70px" : "100px",
                    backgroundColor: isSelected ? "#e7f5ff" : isFESApp ? "#fff3cd" : "#ffffff", // ✅ YELLOW FOR FES APP
                    color: "#212529",
                    border: `2px solid ${isSelected ? "#339af0" : isHighlighted ? "#228be6" : isFESApp ? "#ffc107" : "#dee2e6"}`, // ✅ GOLD BORDER FOR FES
                    borderRadius: isPortrait ? "8px" : "12px",
                    cursor: "pointer",
                    fontSize: isPortrait ? "8px" : "11px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s ease",
                    padding: isPortrait ? "6px 4px" : "12px 8px",
                    textAlign: "center",
                    lineHeight: "1.3",
                    boxShadow: isSelected 
                      ? "0 0 0 3px rgba(51, 154, 240, 0.2)" 
                      : isHighlighted 
                      ? "0 0 0 3px rgba(34, 139, 230, 0.15)" 
                      : isFESApp
                      ? "0 0 0 3px rgba(255, 193, 7, 0.2)" // ✅ GOLD GLOW FOR FES
                      : "0 3px 6px rgba(0,0,0,0.08)",
                    position: "relative"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = isFESApp
                      ? "0 10px 20px rgba(255, 193, 7, 0.3)" // ✅ STRONGER GLOW FOR FES
                      : "0 10px 20px rgba(0,0,0,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = isSelected 
                      ? "0 0 0 3px rgba(51, 154, 240, 0.2)" 
                      : isHighlighted 
                      ? "0 0 0 3px rgba(34, 139, 230, 0.15)" 
                      : isFESApp
                      ? "0 0 0 3px rgba(255, 193, 7, 0.2)"
                      : "0 3px 6px rgba(0,0,0,0.08)";
                  }}
                  title={`Click to ${isFESApp ? "open User Registration Form" : `open ${buttonName}`}`}
                >
                  {/* BUTTON TEXT */}
                  {displayLines.map((line, lineIndex) => (
                    <div 
                      key={lineIndex}
                      style={{
                        fontSize: displayLines.length > 1 && lineIndex === 0 ? "10px" : "11px",
                        fontWeight: displayLines.length > 1 && lineIndex === 0 ? "600" : "400",
                        color: isSelected ? "#1864ab" : isHighlighted ? "#228be6" : isFESApp ? "#856404" : "#212529", // ✅ DARK YELLOW FOR FES
                        textAlign: "center",
                        width: "100%",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        lineHeight: "1.2"
                      }}
                    >
                      {line}
                    </div>
                  ))}
                  
                  {/* INDICATORS */}
                  {(isSelected || isHighlighted || isFESApp) && (
                    <div style={{
                      position: "absolute",
                      top: "6px",
                      right: "6px",
                      width: "8px",
                      height: "8px",
                      backgroundColor: isSelected ? "#339af0" : isHighlighted ? "#228be6" : "#ffc107", // ✅ YELLOW FOR FES
                      borderRadius: "50%"
                    }} />
                  )}
                  
                  {/* SELECTION BADGE */}
                  {isSelected && (
                    <div style={{
                      position: "absolute",
                      bottom: "6px",
                      fontSize: "9px",
                      color: "#339af0",
                      fontWeight: "600"
                    }}>
                      SELECTED
                    </div>
                  )}
                  
                  {/* FES APP BADGE */}
                  {isFESApp && (
                    <div style={{
                      position: "absolute",
                      bottom: "6px",
                      fontSize: "9px",
                      color: "#856404",
                      fontWeight: "600",
                      backgroundColor: "#fff3cd",
                      padding: "2px 4px",
                      borderRadius: "3px",
                      border: "1px solid #ffeaa7"
                    }}>
                      REGISTRATION
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* BOTTOM DEBUG INFO */}
      {!isPortrait && (
        <div style={{
          marginTop: "20px",
          padding: "12px 20px",
          fontSize: "12px",
          color: "#868e96",
          textAlign: "center",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          border: "1px solid #e9ecef",
          width: "100%",
          maxWidth: "900px"
        }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
          <div style={{ fontFamily: "monospace" }}>
            BodyForm • v1.0 • {new Date().toLocaleTimeString()}
          </div>
          <button
            onClick={onOpen2FA}
            style={{
              padding: "8px 16px",
              backgroundColor: "#2196f3",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "bold",
              whiteSpace: "nowrap"
            }}
            title="Setup Microsoft Authenticator"
          >
            🔐 2FA Settings
          </button>
        </div>
        <div style={{ 
          fontSize: "11px", 
          color: "#adb5bd",
          display: "flex",
          justifyContent: "center",
          gap: "15px",
          flexWrap: "wrap",
          marginTop: "8px"
        }}>
          <span>Data: {allButtonNames.length} buttons</span>
          <span>Search: "{searchTerm || "none"}"</span>
          <span>Display: {visibleButtonNames.length} visible</span>
          {selectedAccess && <span>Active: {selectedAccess}</span>}
        </div>
      </div>
      )}
    </div>
  );
}