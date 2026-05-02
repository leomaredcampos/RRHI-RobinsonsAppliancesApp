// PIALeft.js - WITH PORTRAIT MODE SUPPORT (80px width, full height)
// - Gumagamit ng 100% width para sumunod sa parent container (dynamic width sa MerchLayout)
// - Kapag portrait: 80px width (mula sa MerchLayout), lahat ng elemento nag-aadjust
// - Nakatago ang user info section
// - Abbreviated button texts (UP, PT, PV, SU, RTM, MN)
// - Mas maliit na font at padding
// - Walang borderRight (nasa parent na)

import React from "react";

export default function PIALeft({
  onMain,
  onUpload,
  onPCView,
  onMobileView,
  onSetup,
  onReturnToMerch,
  onPromoDelete,
  onViewUploaded,
  onPrintSKUQR,
  onAdminDownload,
  userInfo,
  isPortrait = false,
}) {
  /* ================= RESPONSIVE SIZING ================= */
  const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const containerHeight = screenHeight < 700 ? "85%" : screenHeight < 900 ? "90%" : "95%";
  
  /* ================= COMMON FONT ================= */
  const robinsonsFont = {
    fontFamily: "Robinsons, sans-serif",
    fontSize: isPortrait ? "7px" : "10px",
  };

  /* ================= FALLBACK UI ================= */
  if (!userInfo) {
    return (
      <div style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...robinsonsFont,
        color: "#aaa",
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  /* ================= USER INFO ================= */
  const deptx = userInfo.deptx || userInfo.Department || userInfo.department || "";
  const username = userInfo.username || userInfo.Username || userInfo.FullName || userInfo.EmailAddress || "User";
  const StoreCode = userInfo.StoreCode || "";
  const StoreDescription = userInfo.StoreDescription || "";
  const bu = userInfo.bu || userInfo.BusinessUnit || "";
  const regionx = userInfo.regionx || userInfo.Region || "";
  
  const deptLower = deptx.toLowerCase().trim();
  const isAdmin = deptLower === "admin" || deptLower === "it-dev";
  const isStore = deptLower === "store" || deptLower === "stores" || deptLower.includes("store");
  const isMerch = deptLower === "merch" || deptLower === "merchandising" || deptLower.includes("merch");

  /* ================= BUTTON STYLES ================= */
  const baseBtn = {
    ...robinsonsFont,
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: isPortrait ? "1px solid black" : "2px solid black",
    padding: isPortrait ? "3px 1px" : "8px 4px",
    textAlign: "center",
    fontWeight: "normal",
    cursor: "pointer",
    color: "black",
    transition: "color 0.15s, border-color 0.15s",
    whiteSpace: isPortrait ? "normal" : "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    lineHeight: isPortrait ? "1" : "normal",
    minHeight: isPortrait ? "16px" : "auto"
  };

  const hoverInBlue = (e) => {
    e.currentTarget.style.color = "#007bff";
    e.currentTarget.style.borderBottomColor = "#007bff";
  };

  const hoverOutBlue = (e) => {
    e.currentTarget.style.color = "black";
    e.currentTarget.style.borderBottomColor = "black";
  };

  return (
    <div style={{
      ...robinsonsFont,
      width: "100%",
      height: containerHeight,
      display: "flex",
      flexDirection: "column",
      padding: isPortrait ? "2px 1px" : "12px",
      boxSizing: "border-box",
      background: "linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%)",
      overflow: "auto"
    }}>
      {/* USER INFO SECTION - NAKATAGO KAPAG PORTRAIT */}
      {!isPortrait && (
        <div style={{
          textAlign: "center",
          marginBottom: "20px",
          borderBottom: "1px solid rgba(0,0,0,0.1)",
          paddingBottom: "15px"
        }}>
          <div style={{
            ...robinsonsFont,
            fontWeight: "bold",
            marginBottom: "5px"
          }}>
            {isStore ? StoreCode : username}
          </div>

          <div style={{
            ...robinsonsFont,
            fontWeight: "normal",
            marginBottom: "5px"
          }}>
            {isStore ? `${bu} ${StoreDescription}` : `${bu}-${deptx}`}
          </div>

          <div style={{
            ...robinsonsFont,
            fontWeight: "normal",
            color: "#777"
          }}>
            {regionx}
          </div>
        </div>
      )}

      {/* MAIN BUTTONS */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: isPortrait ? "1px" : "8px",
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "flex-start",
      }}>
        {!isStore && (
          <button
            onClick={onUpload}
            style={baseBtn}
            onMouseEnter={hoverInBlue}
            onMouseLeave={hoverOutBlue}
            title="Upload"
          >
            Upload
          </button>
        )}
        
        {!isStore && (
          <button
            onClick={onViewUploaded}
            style={baseBtn}
            onMouseEnter={hoverInBlue}
            onMouseLeave={hoverOutBlue}
            title="View Uploaded"
          >
            View Uploaded
          </button>
        )}
        
        <button
          onClick={onPCView}
          style={baseBtn}
          onMouseEnter={hoverInBlue}
          onMouseLeave={hoverOutBlue}
          title="Print Tagging"
        >
          Print Tagging
        </button>
        
        <button
          onClick={onPrintSKUQR}
          style={baseBtn}
          onMouseEnter={hoverInBlue}
          onMouseLeave={hoverOutBlue}
          title="Print SKU QR Code"
        >
          Print SKU QR
        </button>
        
        <button
          onClick={onMobileView}
          style={baseBtn}
          onMouseEnter={hoverInBlue}
          onMouseLeave={hoverOutBlue}
          title="Promo View"
        >
          Promo View
        </button>
        
        {!isStore && !isMerch && (
          <button
            onClick={onSetup}
            style={baseBtn}
            onMouseEnter={hoverInBlue}
            onMouseLeave={hoverOutBlue}
            title="Setup"
          >
            Setup
          </button>
        )}
        
        {!isStore && (
          <button
            onClick={onPromoDelete}
            style={baseBtn}
            onMouseEnter={hoverInBlue}
            onMouseLeave={hoverOutBlue}
            title="Promo Delete"
          >
            Promo Delete
          </button>
        )}
        
        {isAdmin && (
          <button
            onClick={onAdminDownload}
            style={{...baseBtn, color: "#dc3545", borderBottomColor: "#dc3545"}}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#a71d2a"; e.currentTarget.style.borderBottomColor = "#a71d2a"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "#dc3545"; e.currentTarget.style.borderBottomColor = "#dc3545"; }}
            title="Admin Download"
          >
            Admin Download
          </button>
        )}
      </div>

      {/* BOTTOM BUTTONS */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: isPortrait ? "1px" : "8px",
        alignItems: "center",
        marginTop: "auto",
        flexShrink: 0
      }}>
        <button
          onClick={onReturnToMerch}
          style={baseBtn}
          onMouseEnter={hoverInBlue}
          onMouseLeave={hoverOutBlue}
          title="Return to Merch"
        >
          Return to Merch
        </button>

        <button
          onClick={onMain}
          style={baseBtn}
          onMouseEnter={hoverInBlue}
          onMouseLeave={hoverOutBlue}
          title="Main"
        >
          Main
        </button>
      </div>
    </div>
  );
}