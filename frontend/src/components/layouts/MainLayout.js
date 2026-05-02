import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import useMainLayoutLogic from "../../hooks/business/useMainLayoutLogic";
import TopBar from "./TopBar";
import group01Routes from "../../../routes/groups/group01.routes";

export default function MainLayout() {
  const router = useRouter();
  const layoutState = useMainLayoutLogic();
  const { selectedPage, selectedAccess, selectedDepartment, userInfo, userAccess, navigateTo, handleITNavigation, handleManualLogout, backendConnected } = layoutState;

  useEffect(() => {
    const lastLoginTime = localStorage.getItem("lastLoginTime");
    if (lastLoginTime) {
      const daysPassed = (Date.now() - parseInt(lastLoginTime)) / (1000 * 60 * 60 * 24);
      if (daysPassed > 90) {
        localStorage.clear();
        router.replace("/login?force_totp=1");
      }
    }
  }, []);

  const routeContent = useMemo(() => {
    return group01Routes({ selectedPage, selectedAccess, selectedDepartment, userInfo, userAccess, navigateTo, handleITNavigation, handleManualLogout });
  }, [selectedPage, selectedAccess, selectedDepartment, userInfo, userAccess, navigateTo, handleITNavigation, handleManualLogout]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "100%", background: "linear-gradient(135deg, #fff 0%, #f4f4f6 100%)", color: "black" }}>
      <TopBar {...{ selectedPage, selectedAccess, userInfo, selectedDepartment, userAccess, backendConnected, onLogout: handleManualLogout }} />
      <div style={{ flex: 1, width: "100%" }}>
        {routeContent}
      </div>
    </div>
  );
}
