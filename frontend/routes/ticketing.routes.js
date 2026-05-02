// frontend/src/routes/ticketing.routes.js
import React from "react";
import ITLayout from "../src/components/modules/IT/ITLayout";

export default function ticketingRoutes({ userInfo, selectedDepartment, navigateTo }) {
  console.log("🎫 ticketing.routes.js LOADED");
  console.log("🎫 navigateTo:", navigateTo);
  console.log("🎫 typeof navigateTo:", typeof navigateTo);

  // ✅ EMERGENCY: If navigateTo is not available, create a fallback
  const handleReturn = () => {
    console.log("🔄 ticketing.routes.js: Return button CLICKED");
    
    if (navigateTo && typeof navigateTo === 'function') {
      console.log("✅ Calling navigateTo('merch', 'Dashboard')");
      navigateTo("merch", "Dashboard");
    } else {
      console.error("❌ navigateTo is not a function!");
      console.log("⚠️ EMERGENCY FALLBACK: Using window.location");
      
      // EMERGENCY FALLBACK: Direct URL change
      window.location.hash = "merch-Dashboard";
      window.dispatchEvent(new Event('hashchange'));
    }
  };

  // ✅ CREATE AN EMERGENCY navigateTo IF NOT PROVIDED
  const safeNavigateTo = navigateTo || ((page, access = "") => {
    console.log(`⚠️ EMERGENCY navigateTo: ${page}-${access}`);
    window.location.hash = `${page}${access ? `-${access}` : ''}`;
    window.dispatchEvent(new Event('hashchange'));
  });

  return (
    <ITLayout
      userInfo={userInfo}
      department={selectedDepartment}
      onReturn={handleReturn}
      onModuleClick={(dept) => {
        console.log("🏢 Module clicked:", dept);
        if (["IT","SPD"].includes(dept)) {
          safeNavigateTo("it", "Dashboard", dept);
        } else if (dept === "FMD") {
          safeNavigateTo("it", "Dashboard", "FACILITY");
        }
      }}
      navigateTo={safeNavigateTo}
      pageType="dashboard"
      isTicketingMode={true}
    />
  );
}