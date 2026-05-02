import React from "react";
import TicketLeft from "@/components/modules/Ticketing/TicketLeft";
import TicketingBody from "@/components/modules/Ticketing/TicketBody";


export default function ticketListRoutes({
  userInfo,
  selectedDepartment,
  userAccess,
  navigateTo,
}) {
  return (
    <div style={{ display: "flex", height: "100%", width: "100%" }}>
      <div
        style={{
          width: "220px",
          borderRight: "1px solid rgba(0,0,0,0.1)",
          backgroundColor: "rgba(255,255,255,0.95)",
        }}
      >
        <TicketLeft
          userInfo={userInfo}
          onReturn={() => navigateTo("bodyform", "Module")}
        />
      </div>

      <div
        style={{
          flex: 1,
          minWidth: 0,
          overflowY: "auto",
          backgroundColor: "#ffffff",
        }}
      >
        <TicketingBody
          userInfo={userInfo}
          department={selectedDepartment}
          userAccess={userAccess}
          onModuleClick={(dept) => {
            if (["IT", "SPD"].includes(dept)) navigateTo("it", "Dashboard", dept);
            else if (dept === "FMD") navigateTo("it", "Dashboard", "FACILITY");
          }}
        />
      </div>
    </div>
  );
}
