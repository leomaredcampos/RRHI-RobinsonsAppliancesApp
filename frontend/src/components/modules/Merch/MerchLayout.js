// MerchLayout.js - WITH PORTRAIT MODE SUPPORT (80px width, full height)
// - Dynamic width ng left sidebar: 80px sa portrait, 220px sa landscape
// - Full height ang sidebar (height: 100vh)
// - Ipinapasa ang isPortrait sa PIALeft at MerchLeft

import React, { useState, useEffect } from "react";
import MerchLeft from "./MerchLeft";
import MerchBody from "./MerchBody";
import PIALeft from "./PIALeft";
import PIABody from "./PIABody";
import PCView from "./PCView";
import SetupPage from "./SetupPage";
import MobileView from "./mobileview";
import Operationx from "./operationx";
import PromoDelete from "./PromoDelete";
import PIAViewUploaded from "./PIAViewUploaded";
import PrintSKUQR from "./PrintSKUQR";
import AdminDownload from "./AdminDownload";
import SetupTools from "./SetupTools";
import { isPortraitMode } from '../../../hooks/PIAPCView/constants';

export default function MerchLayout({ userInfo, onReturn, onModuleClick }) {
  const [activeModule, setActiveModule] = useState(null);
  const [piaPage, setPiaPage] = useState("upload");
  
  // ========== PORTRAIT MODE STATE ==========
  const [isPortrait, setIsPortrait] = useState(false);

  // ========== PORTRAIT DETECTION ==========
  useEffect(() => {
    setIsPortrait(isPortraitMode());
    const handleResize = () => setIsPortrait(isPortraitMode());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ✅ DETECT STORE USER ON MOUNT
  const detectStoreUser = () => {
    if (!userInfo) return false;
    const deptx = userInfo.deptx || userInfo.Department || userInfo.department || "";
    const deptLower = deptx.toLowerCase().trim();
    return deptLower === "store" || 
           deptLower === "stores" || 
           deptLower.includes("store");
  };

  const isStoreUser = detectStoreUser();
  
  // ✅ SET DEFAULT TO PCVIEW FOR STORE USERS
  useEffect(() => {
    if (isStoreUser) {
      console.log("🏪 Store user detected, setting default to PC View");
      setPiaPage("pcview");
      setActivePiaButton("pcview");
    }
  }, [isStoreUser]);

  const [activePiaButton, setActivePiaButton] = useState(
    isStoreUser ? "pcview" : "upload"
  );

  // Set title on mount
  useEffect(() => {
    if (isStoreUser) {
      window.appTitle = "PIA PC View";
    } else {
      window.appTitle = "Merch App";
    }
  }, [isStoreUser]);

  // Update title when PIA page changes
  useEffect(() => {
    if (activeModule === "PIA") {
      switch(piaPage) {
        case "upload":
          window.appTitle = "PIA Upload";
          break;
        case "setup":
          window.appTitle = "PIA Setup";
          break;
        case "pcview":
          window.appTitle = "PIA Print tagging";
          break;
        case "mobileview":
          window.appTitle = "PIA Mobile View";
          break;
        case "registration":
          window.appTitle = "PIA Registration";
          break;
        case "operation":
          window.appTitle = "PIA Operation";
          break;
        case "viewuploaded":
          window.appTitle = "View Uploaded";
          break;
        case "printskuqr":
          window.appTitle = "Print SKU QR";
          break;
        case "promodelete":
          window.appTitle = "Promo Delete";
          break;
        case "admindownload":
          window.appTitle = "Admin Download";
          break;
        case "setuptools":
          window.appTitle = "Setup Tools";
          break;
        default:
          window.appTitle = isStoreUser ? "PIA PC View" : "PIA Upload";
      }
    }
  }, [piaPage, activeModule, isStoreUser]);

  const handleModuleClick = (moduleName) => {
    console.log("MerchLayout: Module clicked:", moduleName);
    
    setActiveModule(moduleName);
    
    if (moduleName === "PIA") {
      if (isStoreUser) {
        setPiaPage("pcview");
        setActivePiaButton("pcview");
        window.appTitle = "PIA PC View";
      } else {
        setPiaPage("upload");
        setActivePiaButton("upload");
        window.appTitle = "PIA Upload";
      }
    } else {
      window.appTitle = "Merch App";
    }
    
    if (onModuleClick) {
      onModuleClick(moduleName);
    }
  };

  const handleReturnToMerch = () => {
    console.log("MerchLayout: Returning to merch");
    
    setActiveModule(null);
    
    if (isStoreUser) {
      setPiaPage("pcview");
      setActivePiaButton("pcview");
    } else {
      setPiaPage("upload");
      setActivePiaButton("upload");
    }
    
    window.appTitle = "Merch App";
  };

  // PIA Button Handlers
  const handlePIAUpload = () => {
    console.log("PIA Upload clicked");
    setPiaPage("upload");
    setActivePiaButton("upload");
  };

  const handlePIAPCView = () => {
    console.log("PIA PC View clicked");
    setPiaPage("pcview");
    setActivePiaButton("pcview");
  };

  const handlePIAMobileView = () => {
    console.log("PIA Mobile View clicked");
    setPiaPage("mobileview");
    setActivePiaButton("mobileview");
  };

  const handlePIASetup = () => {
    console.log("PIA Setup clicked");
    setPiaPage("setup");
    setActivePiaButton("setup");
  };

  const handlePIARegistration = () => {
    console.log("PIA Registration clicked");
    setPiaPage("registration");
    setActivePiaButton("registration");
  };

  // ✅ HANDLER FOR OPERATION PAGE
  const handlePIAOperation = () => {
    console.log("PIA Operation clicked");
    setPiaPage("operation");
  };

  // ✅ HANDLER FOR PROMO DELETE PAGE
  const handlePromoDelete = () => {
    console.log("Promo Delete clicked");
    setPiaPage("promodelete");
    setActivePiaButton("promodelete");
  };

  // ✅ HANDLER FOR VIEW UPLOADED PAGE
  const handleViewUploaded = () => {
    console.log("View Uploaded clicked");
    setPiaPage("viewuploaded");
    setActivePiaButton("viewuploaded");
  };

  const handlePrintSKUQR = () => {
    setPiaPage("printskuqr");
    setActivePiaButton("printskuqr");
  };

  const handleAdminDownload = () => {
    setPiaPage("admindownload");
    setActivePiaButton("admindownload");
  };

  const handleSetupTools = () => {
    setPiaPage("setuptools");
    setActivePiaButton("setuptools");
  };

  const handleBackFromMobileView = () => {
    console.log("MerchLayout: Back from mobile view to PC view");
    setPiaPage("pcview");
    setActivePiaButton("pcview");
  };

  const renderPIAContent = () => {
    switch(piaPage) {
      case "upload":
        return <PIABody />;
      case "pcview":
        return <PCView />;
      case "setup":
        const deptxSetup = (userInfo?.deptx || "").toLowerCase().trim();
        const showTools = deptxSetup === "admin" || deptxSetup === "it-dev";
        return <SetupPage onNavigateToOperation={handlePIAOperation} onNavigateToSetupTools={handleSetupTools} onShowSetupTools={showTools} />;
      case "setuptools":
        return <SetupTools onBack={handlePIASetup} />;
      case "mobileview":
        return <MobileView onBack={handleBackFromMobileView} />;
      case "registration":
        return <div style={{padding: "30px"}}>Registration Page - Coming Soon</div>;
      case "operation":
        return <Operationx onBackToSetup={handlePIASetup} />;
      case "promodelete":
        return <PromoDelete onBack={handleReturnToMerch} userInfo={userInfo} />;
      case "viewuploaded":
        return <PIAViewUploaded />;
      case "printskuqr":
        return <PrintSKUQR userInfo={userInfo} />;
      case "admindownload":
        return <AdminDownload />;
      default:
        return isStoreUser ? <PCView /> : <PIABody />;
    }
  };

  const isPIAActive = activeModule === "PIA";

  // ========== DYNAMIC SIDEBAR WIDTH ==========
  const sidebarWidth = isPortrait ? "30%" : "220px";

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100vh",
        background: "#fff",
        overflow: "hidden",
      }}
    >
      {/* LEFT SIDEBAR - FULL HEIGHT */}
      <div
        style={{
          width: sidebarWidth,
          height: isPortrait ? "90vh" : "100vh",
          borderRight: "1px solid rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.2s ease",
          overflow: "hidden",
        }}
      >
        {isPIAActive ? (
          <PIALeft
            userInfo={userInfo}
            onMain={onReturn}
            onUpload={handlePIAUpload}
            onPCView={handlePIAPCView}
            onMobileView={handlePIAMobileView}
            onSetup={handlePIASetup}
            onRegistration={handlePIARegistration}
            onReturnToMerch={handleReturnToMerch}
            onPromoDelete={handlePromoDelete}
            onViewUploaded={handleViewUploaded}
            onPrintSKUQR={handlePrintSKUQR}
            onAdminDownload={handleAdminDownload}
            activeButton={activePiaButton}
            isPortrait={isPortrait}
          />
        ) : (
          <MerchLeft 
            onReturn={onReturn} 
            userInfo={userInfo} 
            isPortrait={isPortrait}
          />
        )}
      </div>

      {/* RIGHT MAIN CONTENT - FULL HEIGHT WITH SCROLL */}
      <div
        style={{
          flex: 1,
          height: "100vh",
          overflow: "auto",
        }}
      >
        {isPIAActive ? (
          renderPIAContent()
        ) : (
          <MerchBody onModuleClick={handleModuleClick} />
        )}
      </div>
    </div>
  );
}