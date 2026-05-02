import MainDashboardLayout from "../src/components/modules/Dashboard/MainDashboardLayout";

export default function dashboardRoutes({ selectedAccess, userInfo, navigateTo, onLogout }) {
  return (
    <MainDashboardLayout
      selectedAccess={selectedAccess}
      userInfo={userInfo}
      onTicketingClick={() => navigateTo("ticketing", "Ticketing App")}
      onMerchClick={() => navigateTo("merch", "Merch App", "Merch")}
      onDDAClick={() => navigateTo("dda", "DDA Check", "DDA")}
      onLogout={onLogout}
    />
  );
}
