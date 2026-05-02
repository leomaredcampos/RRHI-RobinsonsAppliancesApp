// frontend/src/components/modules/IT/ITLeft.js
// ROBINSONS BOOK ONLY - ALL 11px

import React from "react";

export default function ITLeft({
  onTicketList,
  onMain,
  onDashboard,
  onNewConcern,
  onReport,
  active = ""
}) {

  /* ================= COMMON FONT ================= */
  const robinsonsFont = {
    fontFamily: "Robinsons, sans-serif",
    fontSize: "11px",
    fontWeight: "normal", // Robinsons Book
  };

  /* ================= BASE BUTTON STYLE ================= */
  const baseButtonStyle = {
    ...robinsonsFont,
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "3px solid black",
    padding: "12px 5px",
    textAlign: "center",
    cursor: "pointer",
    color: "black",
    transition: "color 0.2s, border-color 0.2s",
  };

  const hoverIn = (e) => {
    e.currentTarget.style.color = "#007bff";
    e.currentTarget.style.borderBottomColor = "#007bff";
  };

  const hoverOut = (e, isActive) => {
    if (isActive) {
      e.currentTarget.style.color = "orange";
      e.currentTarget.style.borderBottomColor = "orange";
    } else {
      e.currentTarget.style.color = "black";
      e.currentTarget.style.borderBottomColor = "black";
    }
  };

  /* ================= UI ================= */
  return (
    <div
      style={{
        ...robinsonsFont,
        width: "220px",
        height: "calc(100vh - 50px)",
        display: "flex",
        flexDirection: "column",
        padding: "15px",
        backgroundColor: "transparent",
        color: "black",
        overflowY: "auto",
        boxSizing: "border-box",
      }}
    >

      {/* TITLE */}
      <div
        style={{
          ...robinsonsFont,
          width: "100%",
          textAlign: "center",
          marginBottom: "20px",
          flexShrink: 0,
        }}
      >
        IT - Ticketing App
      </div>

      {/* TOP BUTTONS */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          flexShrink: 0,
        }}
      >
        <button
          style={baseButtonStyle}
          onClick={onDashboard}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, false)}
        >
          Dashboard
        </button>

        <button
          style={baseButtonStyle}
          onClick={onNewConcern}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, false)}
        >
          New Concern
        </button>

        <button
          style={baseButtonStyle}
          onClick={onReport}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, false)}
        >
          Report
        </button>
      </div>

      {/* SPACER */}
      <div style={{ flexGrow: 1 }} />

      {/* BOTTOM BUTTONS */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          flexShrink: 0,
        }}
      >
        <button
          style={baseButtonStyle}
          onClick={onTicketList}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, false)}
        >
          Ticket List
        </button>

        <button
          style={{
            ...baseButtonStyle,
            color: active === "main" ? "orange" : "black",
            borderBottomColor: active === "main" ? "orange" : "black",
          }}
          onClick={onMain}
          onMouseEnter={hoverIn}
          onMouseLeave={(e) => hoverOut(e, active === "main")}
        >
          Main
        </button>
      </div>
    </div>
  );
}
