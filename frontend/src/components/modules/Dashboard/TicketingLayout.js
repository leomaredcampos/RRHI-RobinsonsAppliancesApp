// ITLayout.js - UPDATED WITH GLOBAL TITLE
import React, { useEffect } from "react";
import ITLeft from "./ITLeft";
import ITBody from "./ITBody";
import ITNew from "./ITNew";
import ITReport from "./ITReport";

export default function ITLayout({ 
  userInfo,
  department,
  selectedModule,
  onReturn,
  onTicketList,
  onNewConcern,
  onDashboard,
  onReport,
  pageType = "dashboard"
}) {
  
  // Set title on mount based on page type
  useEffect(() => {
    switch(pageType) {
      case "new":
        window.appTitle = "New Ticket - Ticketing App";
        break;
      case "report":
        window.appTitle = "Reports - Ticketing App";
        break;
      default:
        window.appTitle = "Ticketing App";
        break;
    }
  }, [pageType]);

  // Handler for Return button
  const handleReturn = () => {
    window.appTitle = "Dashboard"; // ✅ SET TITLE BACK TO DASHBOARD
    if (onReturn) onReturn();
  };

  // Handler for Ticket List button
  const handleTicketList = () => {
    window.appTitle = "Ticketing App"; // ✅ SET TITLE
    if (onTicketList) onTicketList();
  };

  // Handler for New Concern button
  const handleNewConcern = () => {
    window.appTitle = "New Ticket - Ticketing App"; // ✅ SET TITLE
    if (onNewConcern) onNewConcern();
  };

  // Handler for Dashboard button
  const handleDashboard = () => {
    window.appTitle = "Ticketing App"; // ✅ SET TITLE
    if (onDashboard) onDashboard();
  };

  // Handler for Report button
  const handleReport = () => {
    window.appTitle = "Reports - Ticketing App"; // ✅ SET TITLE
    if (onReport) onReport();
  };

  const renderContent = () => {
    switch(pageType) {
      case "new":
        return <ITNew 
          userInfo={userInfo}
          department={department}
          selectedModule={selectedModule}
          onDashboardClick={handleDashboard}
        />;
      case "report":
        return <ITReport
          userInfo={userInfo}
          department={department}
          selectedModule={selectedModule}
        />;
      default:
        return <ITBody
          userInfo={userInfo}
          department={department}
          selectedModule={selectedModule}
        />;
    }
  };

  return (
    <div style={{ display: "flex", height: "100%" }}>
      <div style={{ 
        width: "220px", 
        borderRight: "1px solid rgba(0,0,0,0.1)",
        backgroundColor: "rgba(255,255,255,0.95)" 
      }}>
        <ITLeft
          onMain={handleReturn}
          onTicketList={handleTicketList}
          onNewConcern={handleNewConcern}
          onDashboard={handleDashboard}
          onReport={handleReport}
        />
      </div>
      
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