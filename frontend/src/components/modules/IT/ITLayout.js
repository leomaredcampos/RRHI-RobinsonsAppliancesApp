// frontend/src/components/modules/IT/ITLayout.js
import React, { useState, useEffect } from "react";

import ITLeft from "./ITLeft";
import ITBody from "./ITBody";
import ITNew from "./ITNew";
import ITReport from "./ITReport";
import TicketDetailsRight from "./TicketDetailsRight";

import TicketLeft from "./TicketLeft";
import TicketBody from "./TicketBody";

export default function ITLayout({
  userInfo,
  department,
  pageType = "dashboard",
  onReturn,
  onNavigate,
  onModuleClick,
  navigateTo,
  ticketId = "",
  isTicketingMode = false
}) {
  // ================= STATES =================
  const [viewMode, setViewMode] = useState("it");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);

  // ================= TITLE HANDLING =================
  useEffect(() => {
    if (isTicketingMode) {
      window.appTitle = "Ticketing System";
      return;
    }

    if (viewMode === "ticket") {
      window.appTitle = selectedDept ? `${selectedDept} Tickets` : "Ticket List";
      return;
    }

    if (selectedTicket) {
      window.appTitle = `Ticket Details - ${selectedTicket.ticketno || ""}`;
      return;
    }

    switch (pageType) {
      case "dashboard":
        window.appTitle = "IT Dashboard";
        break;
      case "new":
        window.appTitle = "New IT Request";
        break;
      case "report":
        window.appTitle = "IT Report";
        break;
      default:
        window.appTitle = "Ticketing App Dashboard";
    }
  }, [pageType, selectedTicket, viewMode, selectedDept, isTicketingMode]);

  // ================= HANDLERS =================
  const handleBackToIT = () => {
    console.log("🔄 ITLayout: handleBackToIT called");
    console.log("🔄 onReturn exists:", !!onReturn);
    console.log("🔄 navigateTo exists:", !!navigateTo);
    
    setSelectedTicket(null);
    setViewMode("it");
    setSelectedDept(null);
    window.location.hash = "";
    
    // ✅ PRIORITY 1: Use onReturn if available
    if (onReturn && typeof onReturn === 'function') {
      console.log("✅ Calling onReturn()");
      onReturn();
    } 
    // ✅ PRIORITY 2: Use navigateTo to go to IT Dashboard
    else if (navigateTo && typeof navigateTo === 'function') {
      console.log("✅ Using navigateTo('it', 'Dashboard')");
      navigateTo("it", "Dashboard", department);
    }
    // ✅ PRIORITY 3: Use onNavigate
    else if (onNavigate && typeof onNavigate === 'function') {
      console.log("✅ Using onNavigate('dashboard')");
      onNavigate("dashboard");
    }
    else {
      console.error("❌ NO NAVIGATION FUNCTION!");
    }
  };

  const handleDashboardClick = () => {
    setSelectedTicket(null);
    setSelectedDept(null);
    window.location.hash = "";
    onNavigate && onNavigate("dashboard");
  };

  const handleNewConcernClick = () => {
    setSelectedTicket(null);
    setSelectedDept(null);
    window.location.hash = "";
    onNavigate && onNavigate("new");
  };

  const handleReportClick = () => {
    setSelectedTicket(null);
    setSelectedDept(null);
    window.location.hash = "";
    onNavigate && onNavigate("report");
  };

  // ✅ FIXED: Ticket List should GO TO TICKETING MODULE
  const handleTicketListClick = () => {
    console.log("🎫 ITLayout: Ticket List button clicked");
    console.log("🎫 navigateTo exists:", !!navigateTo);
    console.log("🎫 onNavigate exists:", !!onNavigate);
    
    // ✅ PRIORITY 1: Use navigateTo to go to TICKETING MODULE
    if (navigateTo && typeof navigateTo === 'function') {
      console.log("✅ Using navigateTo('ticketing', 'Ticket List')");
      navigateTo("ticketing", "Ticket List", department);
    } 
    // ✅ PRIORITY 2: Use onNavigate (handleITNavigation)
    else if (onNavigate && typeof onNavigate === 'function') {
      console.log("✅ Using onNavigate('ticketing')");
      onNavigate("ticketing");
    } 
    else {
      console.error("❌ NO NAVIGATION FUNCTION - USING OLD BEHAVIOR");
      // OLD BEHAVIOR (fallback)
      setSelectedTicket(null);
      setViewMode("ticket");
      setSelectedDept(null);
      window.location.hash = "ticket-list";
      window.appTitle = "Ticket List";
    }
  };

  const handleMainClick = () => {
    console.log("🏠 ITLayout: Main button clicked");
    
    setSelectedTicket(null);
    setSelectedDept(null);
    window.location.hash = "";
    window.appTitle = "RA Apps";
    
    // ✅ SAME PRIORITY AS handleBackToIT
    if (onReturn && typeof onReturn === 'function') {
      console.log("✅ Calling onReturn()");
      onReturn();
    } 
    else if (navigateTo && typeof navigateTo === 'function') {
      console.log("✅ Using navigateTo('dashboard', 'Module')");
      navigateTo("dashboard", "Module");
    }
    else if (onNavigate && typeof onNavigate === 'function') {
      console.log("✅ Using onNavigate('dashboard')");
      onNavigate("dashboard");
    }
    else {
      console.error("❌ NO NAVIGATION FUNCTION!");
    }
  };

  const handleTicketClick = (ticket) => {
    console.log("🎟️ ITLayout: Ticket clicked:", ticket?.ticketno);
    setSelectedTicket(ticket);
    setViewMode("it");
    window.location.hash = "ticket-details";
  };

  const handleDepartmentSelect = (dept) => {
    console.log("🏢 ITLayout: Department selected:", dept);
    setSelectedDept(dept);
    
    if (onModuleClick) {
      onModuleClick(dept);
    } else {
      console.warn(`⚠️ No onModuleClick handler for department: ${dept}`);
    }
  };

  // ================= RENDER TICKETING MODE =================
  if (isTicketingMode) {
    console.log("🎯 ITLayout: RENDERING TICKETING MODE");
    return (
      <div style={{ display: "flex", height: "100%" }}>
        {/* LEFT PANEL */}
        <div style={{
          width: 220,
          borderRight: "1px solid rgba(0,0,0,0.1)",
          background: "rgba(255,255,255,0.95)",
          flexShrink: 0
        }}>
          <TicketLeft 
            userInfo={userInfo}
            department={department}
            onBack={onReturn}
          />
        </div>

        {/* RIGHT PANEL */}
        <div style={{ flex: 1, minWidth: 0, overflowY: "auto", background: "#fff" }}>
          <TicketBody
            userInfo={userInfo}
            department={department}
            onBack={onReturn}
            onModuleClick={handleDepartmentSelect}
            onTicketClick={handleTicketClick}
          />
        </div>
      </div>
    );
  }

  // ================= RENDER IT MODE =================
  console.log("💻 ITLayout: RENDERING IT MODE");
  console.log("💻 viewMode:", viewMode);
  console.log("💻 selectedTicket:", !!selectedTicket);
  
  return (
    <div style={{ display: "flex", height: "100%" }}>
      {/* LEFT PANEL */}
      <div style={{
        width: 220,
        borderRight: "1px solid rgba(0,0,0,0.1)",
        background: "rgba(255,255,255,0.95)",
        flexShrink: 0
      }}>
        <ITLeft
          onMain={handleMainClick}
          onDashboard={handleDashboardClick}
          onNewConcern={handleNewConcernClick}
          onReport={handleReportClick}
          onTicketList={handleTicketListClick}
          userInfo={userInfo}
        />
      </div>

      {/* RIGHT PANEL */}
      <div style={{ 
        flex: 1, 
        minWidth: 0, 
        background: "#fff",
        height: "100%",
        overflow: "hidden"
      }}>
        {selectedTicket ? (
          <>
            <TicketDetailsRight ticketData={selectedTicket} />
          </>
        ) : viewMode === "ticket" ? (
          // 🎯 TICKET LIST MODE (FALLBACK - OLD BEHAVIOR)
          <>
            <div style={{ display: "flex", height: "100%" }}>
              <div style={{
                width: 220,
                borderRight: "1px solid rgba(0,0,0,0.1)",
                background: "rgba(255,255,255,0.95)",
                flexShrink: 0
              }}>
                <TicketLeft 
                  userInfo={userInfo}
                  department={department}
                  onBack={handleBackToIT}
                />
              </div>

              <div style={{ flex: 1, minWidth: 0, overflowY: "auto", background: "#fff" }}>
                <TicketBody
                  userInfo={userInfo}
                  department={department}
                  onBack={handleBackToIT}
                  onModuleClick={handleDepartmentSelect}
                  onTicketClick={handleTicketClick}
                />
              </div>
            </div>
          </>
        ) : (
          // 📊 REGULAR IT CONTENT
          <>
            <div style={{ flex: 1, minWidth: 0, overflowY: "auto", background: "#fff" }}>
              {(() => {
                switch (pageType) {
                  case "new":
                    return <ITNew userInfo={userInfo} department={department} onDashboardClick={handleDashboardClick} />;
                  case "report":
                    return <ITReport userInfo={userInfo} department={department} />;
                  default:
                    return <ITBody userInfo={userInfo} department={department} onNavigate={onNavigate} onTicketClick={handleTicketClick} />;
                }
              })()}
            </div>
          </>
        )}
      </div>
    </div>
  );
}