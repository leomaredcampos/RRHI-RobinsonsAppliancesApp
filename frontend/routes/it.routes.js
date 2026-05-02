// frontend/src/routes/it.routes.js
import ITLayout from "../src/components/modules/IT/ITLayout";

export default function itRoutes({ userInfo, department, pageType, onNavigate, onReturn, onLogout, navigateTo }) {
  console.log("💻 it.routes.js LOADED");
  console.log("💻 pageType:", pageType);
  console.log("💻 navigateTo exists:", !!navigateTo);
  console.log("💻 onReturn exists:", !!onReturn);
  
  const ticketId = localStorage.getItem("selectedTicketId") || "";
  
  const handleReturn = () => {
    console.log("🔄 it.routes.js: Return/Main button clicked!");
    console.log("🔄 Will navigate to: dashboard, Module");
    
    if (navigateTo && typeof navigateTo === 'function') {
      navigateTo("dashboard", "Module");
    } else if (onReturn && typeof onReturn === 'function') {
      onReturn();
    } else {
      console.error("❌ it.routes.js: No navigation function available!");
    }
  };

  return (
    <ITLayout
      userInfo={userInfo}
      department={department}
      pageType={pageType}
      ticketId={ticketId}
      onNavigate={onNavigate}
      onReturn={handleReturn} // ✅ IT MODE: RETURNS TO DASHBOARD
      onLogout={onLogout}
      navigateTo={navigateTo}
    />
  );
}