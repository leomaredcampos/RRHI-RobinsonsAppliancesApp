// operationx.js - PIA Operation Page
import React, { useState } from "react";
import { AvailabilityPage } from "../../../hooks/PIAAvailability";
import { ParticipatedPage } from "../../../hooks/PIAParticipated";
import { InstructFormulaPage } from "../../../hooks/PIAInstructFormula"; // ← IMPORT

export default function Operationx({ onBackToSetup }) {
  const [currentPage, setCurrentPage] = useState(null); // null = main page, "availability" = AvailabilityPage, "participated" = ParticipatedPage, "instructformula" = InstructFormulaPage

  const handleShowAvailability = () => {
    setCurrentPage("availability");
  };

  const handleShowParticipated = () => {
    setCurrentPage("participated");
  };

  const handleShowInstructFormula = () => {
    setCurrentPage("instructformula");
  };

  const handleBackToOperation = () => {
    setCurrentPage(null);
  };

  // Kung nasa Availability page
  if (currentPage === "availability") {
    return <AvailabilityPage onBack={handleBackToOperation} />;
  }

  // Kung nasa Participated page
  if (currentPage === "participated") {
    return <ParticipatedPage onBack={handleBackToOperation} />;
  }

  // Kung nasa Instruct & Formula page
  if (currentPage === "instructformula") {
    return <InstructFormulaPage onBack={handleBackToOperation} />;
  }

  // Main Operation page
  return (
    <div style={{ backgroundColor: "white", padding: "10px", minHeight: "100vh" }}>
      {/* HEADER */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: "10px",
        borderBottom: "2px solid #fd7e14",
        paddingBottom: "5px"
      }}>
        <h1 style={{ fontSize: "11px", color: "#333", margin: 0 }}>
          ⚙️ OPERATION CONFIGURATION
        </h1>
        
        {/* BACK TO SETUP BUTTON */}
        <button
          onClick={onBackToSetup}
          style={{
            padding: "3px 12px",
            fontSize: "9px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "2px",
            cursor: "pointer"
          }}
        >
          ← Back to Setup
        </button>
      </div>

      {/* MAIN CONTENT - 3 BUTTONS */}
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
        marginBottom: "20px"
      }}>
        <button
          onClick={handleShowAvailability}
          style={{
            padding: "6px 12px",
            fontSize: "9px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: "pointer"
          }}
        >
          Availability
        </button>
        <button
          onClick={handleShowParticipated}
          style={{
            padding: "6px 12px",
            fontSize: "9px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: "pointer"
          }}
        >
          Participated
        </button>
        <button
          onClick={handleShowInstructFormula} // ← Updated
          style={{
            padding: "6px 12px",
            fontSize: "9px",
            backgroundColor: "#17a2b8",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: "pointer"
          }}
        >
          Instruct & Formula
        </button>
      </div>

      {/* Placeholder */}
      <div style={{
        border: "1px dashed #ccc",
        padding: "20px",
        textAlign: "center",
        fontSize: "9px",
        color: "#666"
      }}>
        ⚡ Click a button to see the configuration page.
      </div>
    </div>
  );
}