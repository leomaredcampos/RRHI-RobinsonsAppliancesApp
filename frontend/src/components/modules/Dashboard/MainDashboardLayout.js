// MainDashboardLayout.js - COMPLETE WITH DC INBOUND SUPPORT
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import LeftLowerFrame from "./LeftLowerFrame";
import BodyForm from "./BodyForm";
import RegistrationForm from "./registrationform";
import KickApp from "./kickapp";
import TwoFASettings from "./TwoFASettings";
import API_CONFIG from "../../../../config/api.config.js";

// ===== DC INBOUND IMPORTS (fixed paths) =====
import DCInboundLeft from "../DCInbound/DCInboundLeft";
import CalendarPage from "../DCInbound/CalendarPage";
import POReleased from "../DCInbound/POReleased";
import VendorPage from "../DCInbound/VendorPage";
import DashboardPage from "../DCInbound/DashboardPage";
import DCAllowancePage from "../DCInbound/DCAllowancePage";
// import AddSchedule from "../DCInbound/AddSchedule";      // create this file later

// ===== DEVELOPER IMPORTS =====
import SQLQueryTool from "../Developer/SQLQueryTool";
// ============================================

// ✅ ERROR BOUNDARY COMPONENT
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('❌ Error caught by boundary:', error, errorInfo);
    // DON'T auto-redirect, let user see the error
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          padding: '20px',
          backgroundColor: '#fff',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚠️</div>
          <h2 style={{ color: '#dc3545', marginBottom: '10px' }}>Something went wrong</h2>
          <p style={{ color: '#666', marginBottom: '20px', maxWidth: '500px' }}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onError) this.props.onError();
              }}
              style={{
                padding: '10px 20px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              Go Back to Dashboard
            </button>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: '10px 20px',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function MainDashboardLayout({ 
  onTicketingClick,
  onMerchClick,
  onDDAClick,
  onModuleClick,
  selectedAccess = "",
  userInfo = null,
  onLogout
}) {
  const [selectedAccessState, setSelectedAccess] = useState("");
  const [accessOptions, setAccessOptions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isPortrait, setIsPortrait] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboardCurrentPage');
      return saved || "dashboard";
    }
    return "dashboard";
  });
  
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);

  // Portrait mode detection
  useEffect(() => {
    const checkPortrait = () => setIsPortrait(window.innerWidth < 768);
    checkPortrait();
    window.addEventListener('resize', checkPortrait);
    return () => window.removeEventListener('resize', checkPortrait);
  }, []);

  // DC Inbound internal navigation
  const [dcinboundPage, setDCInboundPage] = useState("calendar");
  const [scheduleData, setScheduleData] = useState(null);
  
  useEffect(() => {
    if (typeof window !== 'undefined' && currentPage) {
      localStorage.setItem('dashboardCurrentPage', currentPage);
    }
  }, [currentPage]);

  // Handle 2FA settings
  const handleOpen2FA = useCallback(() => {
    setCurrentPage("2fa");
  }, []);

  const handleBack2FA = useCallback(() => {
    setCurrentPage("dashboard");
  }, []);

  useEffect(() => {
    if (!userInfo?.EmailAddress || hasFetched) {
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setHasFetched(true);
      
      try {
        const email = encodeURIComponent(userInfo.EmailAddress);
        const response = await fetch(
          `${API_CONFIG.getBaseUrl()}/api/group-list?email=${email}`,
          { method: 'GET', headers: { 'Content-Type': 'application/json' } }
        );
        
        const result = await response.json();
        
        if (result.success && result.options) {
          const buttonNames = result.options
            .map(option => option.buttonname || option.appdisplay || option.appdescription)
            .filter(name => name && name.trim() !== "");
          
          setAccessOptions(buttonNames);
        } else {
          setAccessOptions([]);
        }
      } catch (error) {
        setAccessOptions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userInfo?.EmailAddress, hasFetched]);

  const handleAccessChange = useCallback((selected) => {
    setSelectedAccess(selected || "");
  }, []);

  const handleSearchChange = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  // ✅ MODULE HANDLER (UPDATED with Kick App & DC Inbound)
  const handleModuleClick = useCallback((moduleData) => {
    let moduleName = "";
    
    if (typeof moduleData === 'string') {
      moduleName = moduleData;
    } else if (moduleData && typeof moduleData === 'object') {
      moduleName = 
        moduleData.buttonname ||
        moduleData.appdisplay ||
        moduleData.appdescription ||
        moduleData.appname ||
        "Unknown Module";
    }
    
    window.appTitle = moduleName;
    const lowerName = moduleName.toLowerCase();
    
    // ✅ Check for "Registration App"
    if (lowerName.includes("registration")) {
      setCurrentPage("registration");
      return;
    }
    
    // ✅ Check for "Kick App"
    if (lowerName.includes("kick")) {
      setCurrentPage("kickapp");
      return;
    }

    // ✅ NEW: Check for "Developer" app
    if (lowerName.includes("developer")) {
      setCurrentPage("developer");
      return;
    }

    // ✅ NEW: Check for "DC Inbound" or "dcinbound"
    if (lowerName.includes("dcinbound") || lowerName.includes("dc inbound")) {
      setCurrentPage("dcinbound");
      setDCInboundPage("calendar");
      setScheduleData(null);
      return;
    }
    
    if (lowerName.includes("ticketing") && onTicketingClick) {
      onTicketingClick();
      return;
    }
    
    if ((lowerName.includes("merch") || lowerName.includes("merchandising")) && onMerchClick) {
      onMerchClick();
      return;
    }
    
    if ((lowerName.includes("dda") || lowerName.includes("direct deposit")) && onDDAClick) {
      onDDAClick();
      return;
    }
    
    if (onModuleClick) {
      onModuleClick(moduleData);
    }
  }, [onTicketingClick, onMerchClick, onDDAClick, onModuleClick]);

  const handleBackToDashboard = useCallback(() => {
    setCurrentPage("dashboard");
    localStorage.setItem('dashboardCurrentPage', 'dashboard');
    window.appTitle = "Dashboard";
    setScheduleData(null);
    setDCInboundPage("calendar");
  }, [currentPage]);

  const handleRegistrationAppClick = useCallback(() => {
    setCurrentPage("registration");
    localStorage.setItem('dashboardCurrentPage', 'registration');
  }, []);

  const handleDCInboundSelect = useCallback((pageKey, data = null) => {
    setDCInboundPage(pageKey);
    if (data) {
      setScheduleData(data);
    }
  }, []);

  // RENDER DIFFERENT PAGES
  if (currentPage === "2fa") {
    return (
      <div style={{ 
        height: "100vh",
        width: "100vw",
        backgroundColor: "#ffffff",
        overflow: "auto"
      }}>
        <ErrorBoundary onError={() => setCurrentPage("dashboard")}>
          <TwoFASettings 
            userInfo={userInfo}
            onBack={handleBack2FA}
          />
        </ErrorBoundary>
      </div>
    );
  }

  if (currentPage === "registration") {
    return (
      <div style={{ 
        minHeight: "100vh",
        width: "100vw",
        backgroundColor: "#ffffff"
      }}>
        <ErrorBoundary onError={() => setCurrentPage("dashboard")}>
          <RegistrationForm 
            onBack={handleBackToDashboard}
            userInfo={userInfo}
          />
        </ErrorBoundary>
      </div>
    );
  }

  if (currentPage === "kickapp") {
    return (
      <div style={{ 
        height: "100vh",
        width: "100vw",
        backgroundColor: "#ffffff",
        overflow: "auto"
      }}>
        <ErrorBoundary onError={() => setCurrentPage("dashboard")}>
          <KickApp 
            onBack={handleBackToDashboard}
            userInfo={userInfo}
          />
        </ErrorBoundary>
      </div>
    );
  }

  // ✅ NEW: DEVELOPER SQL QUERY TOOL
  if (currentPage === "developer") {
    return (
      <div style={{ 
        height: "100vh",
        width: "100vw",
        backgroundColor: "#f5f5f5",
        overflow: "auto"
      }}>
        <ErrorBoundary onError={() => setCurrentPage("dashboard")}>
          <SQLQueryTool 
            onBack={handleBackToDashboard}
            userInfo={userInfo}
          />
        </ErrorBoundary>
      </div>
    );
  }

  // ✅ NEW: DC INBOUND MODULE
  if (currentPage === "dcinbound") {
    // Determine which component to render on the right
    let RightComponent = CalendarPage;
    
    switch (dcinboundPage) {
      case "calendar":
        RightComponent = CalendarPage;
        break;
      case "poreleased":
        RightComponent = POReleased;
        break;
      case "vendor":
        RightComponent = VendorPage;
        break;
      case "dashboard":
        RightComponent = DashboardPage;
        break;
      case "setup":
        RightComponent = DCAllowancePage;
        break;
      // case "addschedule":
      //   RightComponent = AddSchedule;
      //   break;
      default:
        RightComponent = CalendarPage;
    }

    return (
      <div style={{ 
        display: "flex", 
        height: "100vh",
        width: "100vw",
        backgroundColor: "#ffffff"
      }}>
        {/* LEFT SIDEBAR - DC Inbound specific */}
        <div style={{ 
          width: "220px",
          height: "100%",
          borderRight: "1px solid #e0e0e0",
          backgroundColor: "#ffffff"
        }}>
          <DCInboundLeft 
            usertype={userInfo?.UserType || "radcvendor"} 
            onSelectPage={handleDCInboundSelect}
            onBackToMain={handleBackToDashboard}
            userInfo={userInfo}
          />
        </div>

        {/* RIGHT CONTENT - Dynamic based on dcinboundPage */}
        <div style={{ 
          flex: 1,
          height: "100%",
          backgroundColor: "#ffffff",
          overflow: "auto"
        }}>
          <RightComponent 
            onSelectPage={handleDCInboundSelect}
            // Pass additional props if needed (e.g., scheduleData for AddSchedule)
            {...(dcinboundPage === "addschedule" && scheduleData ? { data: scheduleData } : {})}
            userInfo={userInfo}   // optional, if needed by subpages
          />
        </div>
      </div>
    );
  }

  // LOADING STATE
  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#ffffff"
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "24px", marginBottom: "10px", color: "#2196f3" }}>
            Loading Dashboard...
          </div>
          <div style={{ fontSize: "14px", color: "#666" }}>
            Fetching available modules from database
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT DASHBOARD VIEW
  const sidebarWidth = isPortrait ? "30%" : "220px";
  
  return (
    <div style={{ 
      display: "flex", 
      height: "100vh",
      width: "100vw",
      backgroundColor: "#ffffff" 
    }}>
      <div style={{ 
        width: sidebarWidth,
        height: isPortrait ? "90%" : "100%",
        borderRight: "1px solid #e0e0e0",
        backgroundColor: "#ffffff",
        transition: "width 0.2s ease"
      }}>
        <LeftLowerFrame 
          onAccessChange={handleAccessChange}
          onSearchChange={handleSearchChange}
          userInfo={userInfo}
          modules={accessOptions}
          isPortrait={isPortrait}
        />
      </div>
      
      <div style={{ 
        flex: 1,
        height: "100%",
        backgroundColor: "#ffffff",
        overflow: "auto"
      }}>
        <BodyForm
          selectedAccess={selectedAccessState}
          accessOptions={accessOptions}
          searchTerm={searchTerm}
          onModuleClick={handleModuleClick}
          onTicketingClick={() => handleModuleClick("Ticketing System")}
          onMerchClick={() => handleModuleClick("Merchandising")}
          onDDAClick={() => handleModuleClick("Direct Deposit Access")}
          onFESAppClick={handleRegistrationAppClick}
          onOpen2FA={handleOpen2FA}
          isPortrait={isPortrait}
        />
      </div>
    </div>
  );
}