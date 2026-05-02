// frontend/src/components/modules/IT/TicketDetailsLeft.js
import React from "react";

export default function TicketDetailsLeft({ ticketData }) {
  return (
    <div style={{ padding: "20px" }}>
      {/* RETURN BUTTON */}
      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={() => window.history.back()}
          style={{
            padding: "8px 16px",
            backgroundColor: "#3498db",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "10pt",
            fontWeight: "bold"
          }}
        >
          ← Return
        </button>
      </div>
      
      {/* TICKET INFORMATION */}
      <div style={{ backgroundColor: "#f8f9fa", padding: "15px", borderRadius: "5px" }}>
        <h3 style={{ marginTop: 0, color: "#2c3e50", borderBottom: "2px solid #3498db", paddingBottom: "8px" }}>
          Ticket Information
        </h3>
        
        {/* BASIC INFO */}
        <div style={{ marginBottom: "15px" }}>
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Ticket No:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.ticketno || "N/A"}</div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Status:</div>
            <div style={{ flex: 1 }}>
              <span style={{
                padding: "4px 10px",
                borderRadius: "3px",
                fontSize: "9pt",
                fontWeight: "bold",
                backgroundColor: 
                  ticketData.status === 'Open' ? 'rgba(46, 204, 113, 0.9)' :
                  ticketData.status === 'In-Progress' ? 'rgba(52, 152, 219, 0.9)' :
                  ticketData.status === 'Handled' ? 'rgba(155, 89, 182, 0.9)' :
                  ticketData.status === 'Resolved' ? 'rgba(241, 196, 15, 0.9)' :
                  ticketData.status === 'Cancelled' ? 'rgba(149, 165, 166, 0.9)' :
                  ticketData.status === 'Rejected' ? 'rgba(192, 57, 43, 0.9)' :
                  ticketData.status === 'Pending' ? 'rgba(243, 156, 18, 0.9)' :
                  ticketData.status === 'Closing' ? 'rgba(230, 126, 34, 0.9)' :
                  ticketData.status === 'Closed' ? 'rgba(231, 76, 60, 0.9)' :
                  'rgba(189, 195, 199, 0.9)',
                color: "white"
              }}>
                {ticketData.status || "N/A"}
              </span>
            </div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Priority:</div>
            <div style={{ flex: 1 }}>
              <span style={{
                padding: "4px 10px",
                borderRadius: "3px",
                fontSize: "9pt",
                fontWeight: "bold",
                backgroundColor: 
                  ticketData.priorityx === 'P1' ? 'rgba(231, 76, 60, 0.9)' :
                  ticketData.priorityx === 'P2' ? 'rgba(243, 156, 18, 0.9)' :
                  ticketData.priorityx === 'P3' ? 'rgba(52, 152, 219, 0.9)' :
                  ticketData.priorityx === 'P4' ? 'rgba(46, 204, 113, 0.9)' :
                  'rgba(149, 165, 166, 0.9)',
                color: "white"
              }}>
                {ticketData.priorityx || "N/A"}
              </span>
            </div>
          </div>
        </div>
        
        {/* REQUESTOR INFO */}
        <div style={{ marginBottom: "20px", paddingTop: "15px", borderTop: "1px solid #ddd" }}>
          <h4 style={{ color: "#2c3e50", marginBottom: "10px" }}>Requestor Information</h4>
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Name:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.requestorname || "N/A"}</div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Contact:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.contact || "N/A"}</div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Email:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.email || "N/A"}</div>
          </div>
        </div>
        
        {/* LOCATION INFO */}
        <div style={{ marginBottom: "20px", paddingTop: "15px", borderTop: "1px solid #ddd" }}>
          <h4 style={{ color: "#2c3e50", marginBottom: "10px" }}>Location Information</h4>
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>BU:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.bu || "N/A"}</div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Store Code:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.storecode || "N/A"}</div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Store Name:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>{ticketData.storename || "N/A"}</div>
          </div>
        </div>
        
        {/* DATES */}
        <div style={{ marginBottom: "20px", paddingTop: "15px", borderTop: "1px solid #ddd" }}>
          <h4 style={{ color: "#2c3e50", marginBottom: "10px" }}>Dates</h4>
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Date Requested:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>
              {ticketData.daterequested ? new Date(ticketData.daterequested).toLocaleString() : "N/A"}
            </div>
          </div>
          
          <div style={{ display: "flex", marginBottom: "8px" }}>
            <div style={{ width: "120px", fontWeight: "bold", color: "#7f8c8d" }}>Status Date:</div>
            <div style={{ flex: 1, color: "#2c3e50" }}>
              {ticketData.statusdate ? new Date(ticketData.statusdate).toLocaleString() : "N/A"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}