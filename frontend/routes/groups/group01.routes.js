// frontend/src/routes/group01.routes.js (COMPLETE FIX)
import dashboardRoutes from "../dashboard.routes";
import itRoutes from "../it.routes";
import ticketingRoutes from "../ticketing.routes";
import merchRoutes from "../merch.routes";

export default function group01Routes({
  selectedPage,
  selectedAccess,
  selectedDepartment,
  userInfo,
  userAccess,
  navigateTo,
  handleITNavigation,
  handleManualLogout,
}) {
  const commonProps = {
    userInfo,
    navigateTo,
  };

  switch (selectedPage) {
    case "ticketing":
      return ticketingRoutes({
        ...commonProps,
        selectedDepartment,
      });

    case "it":
    case "it-new":
    case "it-report":
    case "it-ticket-details":
      return itRoutes({
        ...commonProps,
        department: selectedDepartment,
        pageType: selectedPage.replace("it-", "") || "dashboard",
        onNavigate: handleITNavigation,
        onReturn: () => navigateTo("dashboard", "Module"),
        onLogout: handleManualLogout,
      });

    case "merch":
      return merchRoutes({
        ...commonProps,
        onLogout: handleManualLogout,
      });

    default:
      return dashboardRoutes({
        ...commonProps,
        selectedAccess,
        onLogout: handleManualLogout,
      });
  }
}