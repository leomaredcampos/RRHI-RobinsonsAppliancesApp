// TicketingLayout.js - MODIFIED
import React, { useState } from "react";
import TicketLeft from "../IT/TicketLeft";
import TicketBody from "../IT/TicketBody";

export default function TicketingLayout({ 
  userInfo, 
  onReturn, 
  onModuleClick 
}) {
  const [selectedTicket, setSelectedTicket] = useState(null);

  // 👉 tatawagin ito pag click ng Ticket No
  const handleTicketClick = (ticket) => {
    setSelectedTicket(ticket);
  };

  // 👉 back to list
  const handleBack = () => {
    setSelectedTicket(null);
  };

  return (
    <div style={{ 
      display: "flex", 
      height: "100%",
      width: "100%",
      backgroundColor: "#ffffff" 
    }}>

      {/* LEFT PANEL */}
      <div style={{ 
        width: "220px",
        minWidth: "220px",
        height: "100%",
        borderRight: "1px solid rgba(0,0,0,0.1)",
        backgroundColor: "rgba(255,255,255,0.95)",
        flexShrink: 0
      }}>

        {/* 🔹 LEFT SWAP */}
        {!selectedTicket ? (
          <TicketLeft
            onReturn={onReturn}
            userInfo={userInfo}
          />
        ) : (
          <div style={{ padding: "12px" }}>
            <button
              onClick={handleBack}
              style={{ marginBottom: "10px", cursor: "pointer" }}
            >
              ← Back
            </button>

            <h4>Ticket Info</h4>
            <p><b>Ticket No:</b> {selectedTicket.ticket_no}</p>
            <p>Status / Actions here</p>
          </div>
        )}

      </div>

      {/* RIGHT PANEL */}
      <div style={{ 
        flex: 1,
        minWidth: 0,
        height: "100%",
        overflowY: "auto", 
        backgroundColor: "#ffffff",
        position: "relative"
      }}>

        {/* 🔹 RIGHT SWAP */}
        {!selectedTicket ? (
          <TicketBody
            onModuleClick={onModuleClick}
            onTicketClick={handleTicketClick}
          />
        ) : (
          <div style={{ padding: "16px" }}>
            <h3>Ticket Details</h3>
            <p><b>Ticket No:</b> {selectedTicket.ticket_no}</p>
            <p><b>Description:</b></p>
            <p>{selectedTicket.description}</p>
          </div>
        )}

      </div>

    </div>
  );
}