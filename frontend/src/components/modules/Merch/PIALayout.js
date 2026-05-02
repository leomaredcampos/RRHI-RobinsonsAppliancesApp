// PIALayout.js - UPDATED WITH PAGE SUPPORT
import React from "react";
import PIALeft from "./PIALeft";
import PIABody from "./PIABody";
import PCView from "./PCView";
import SetupPage from "./SetupPage";
import AdminDownload from "./AdminDownload";

export default function PIALayout({
  onMain,
  onUpload,
  onPCView,
  onMobileView,
  onSetup,
  onAdminDownload,
  onRegistration,
  onReturnToMerch,
  userInfo,
  activeButton = "",
  pageType = "main", // 'main', 'upload', 'pcview', 'setup', 'mobileview', 'registration'
  isPortrait = false
}) {
  
  const renderContent = () => {
    switch(pageType) {
      case "upload":
        return <PIABody />;
      case "pcview":
        return <PCView />;
      case "setup":
        return <SetupPage />;
      case "admindownload":
        return <AdminDownload />;
      case "mobileview":
        return (
          <div style={{ padding: "30px" }}>
            <h2>Mobile View</h2>
            <p>Mobile View Page - Coming Soon</p>
          </div>
        );
      case "registration":
        return (
          <div style={{ padding: "30px" }}>
            <h2>Registration</h2>
            <p>Registration Page - Coming Soon</p>
          </div>
        );
      default: // main
        return <PIABody />;
    }
  };

  return (
    <div style={{ display: "flex", height: "100%" }}>
      {/* LEFT PANEL */}
      <div style={{ 
        width: "220px", 
        height: isPortrait ? "90%" : "100%",
        borderRight: "1px solid rgba(0,0,0,0.1)",
        backgroundColor: "rgba(255,255,255,0.95)" 
      }}>
        <PIALeft
          onMain={onMain}
          onUpload={onUpload}
          onPCView={onPCView}
          onMobileView={onMobileView}
          onSetup={onSetup}
          onAdminDownload={onAdminDownload}
          onRegistration={onRegistration}
          onReturnToMerch={onReturnToMerch}
          userInfo={userInfo}
          activeButton={activeButton}
          isPortrait={isPortrait}
        />
      </div>
      
      {/* RIGHT PANEL */}
      <div style={{ 
        flexGrow: 1, 
        overflowY: "auto", 
        backgroundColor: "#ffffff" 
      }}>
        {renderContent()}
      </div>
    </div>
  );
}