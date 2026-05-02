// frontend/src/components/modules/IT/TicketDetailsRight.js
import React from "react";

export default function TicketDetailsRight({ ticketData }) {
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'P1': return '#dc3545';
      case 'P2': return '#ffc107';
      case 'P3': return '#17a2b8';
      case 'P4': return '#28a745';
      default: return '#6c757d';
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return '#28a745';
      case 'In-Progress': return '#17a2b8';
      case 'Handled': return '#6610f2';
      case 'Resolved': return '#20c997';
      case 'Cancelled': return '#6c757d';
      case 'Rejected': return '#dc3545';
      case 'Pending': return '#fd7e14';
      case 'Closing': return '#e83e8c';
      case 'Closed': return '#343a40';
      default: return '#6c757d';
    }
  };

  return (
    <div style={{ 
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      backgroundColor: "#f8f9fa"
    }}>
      {/* FIXED HEADER - SIMPLE */}
      <div style={{ 
        backgroundColor: "#2c3e50", 
        padding: "8px 15px",
        flexShrink: 0,
        height: "45px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "2px solid #e74c3c"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ 
            fontSize: "14px", 
            fontWeight: "600", 
            color: "white" 
          }}>
            {ticketData.ticketno || "TICKET-0000"}
          </span>
          <span style={{
            backgroundColor: getStatusColor(ticketData.status),
            color: "white",
            padding: "2px 8px",
            borderRadius: "10px",
            fontSize: "10px",
            fontWeight: "600"
          }}>
            {ticketData.status || "Unknown"}
          </span>
          <span style={{
            backgroundColor: getPriorityColor(ticketData.priorityx),
            color: "white",
            padding: "2px 8px",
            borderRadius: "10px",
            fontSize: "10px",
            fontWeight: "600"
          }}>
            {ticketData.priorityx || "No Priority"}
          </span>
        </div>
        <div style={{ fontSize: "11px", color: "#ecf0f1" }}>
          {ticketData.department || "N/A"} • {formatDate(ticketData.daterequested)}
        </div>
      </div>

      {/* SCROLLABLE CONTENT */}
      <div style={{ 
        flex: 1,
        overflowY: "auto",
        padding: "15px"
      }}>
        {/* BASIC INFO */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(4, 1fr)", 
          gap: "10px",
          marginBottom: "15px"
        }}>
          <div style={{ 
            backgroundColor: "white", 
            padding: "10px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>REQUESTOR</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {ticketData.requestorname || "N/A"}
            </div>
          </div>
          
          <div style={{ 
            backgroundColor: "white", 
            padding: "10px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>ASSIGNED TO</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {ticketData.support || ticketData.assignto || "Unassigned"}
            </div>
          </div>
          
          <div style={{ 
            backgroundColor: "white", 
            padding: "10px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>STORE</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {ticketData.storename || ticketData.storecode || "N/A"}
            </div>
          </div>
          
          <div style={{ 
            backgroundColor: "white", 
            padding: "10px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>MODULE</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {ticketData.modulex || "N/A"}
            </div>
          </div>
        </div>

        {/* ISSUE & CONCERN GRID */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "1fr 1fr", 
          gap: "15px",
          marginBottom: "15px"
        }}>
          {/* ISSUE SECTION */}
          <div style={{ 
            backgroundColor: "white", 
            padding: "12px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0"
          }}>
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              marginBottom: "8px",
              borderBottom: "1px solid #e9ecef",
              paddingBottom: "5px"
            }}>
              <div style={{
                color: "#dc3545",
                marginRight: "6px",
                fontSize: "12px"
              }}>
                ⚠️
              </div>
              <h3 style={{ 
                margin: 0, 
                color: "#2c3e50", 
                fontSize: "11px",
                fontWeight: "600"
              }}>
                ISSUE
              </h3>
            </div>
            <div style={{ 
              color: "#495057",
              fontSize: "10px",
              lineHeight: "1.4",
              padding: "5px",
              minHeight: "80px",
              maxHeight: "120px",
              overflowY: "auto"
            }}>
              {ticketData.issuex || "No issue description available"}
            </div>
          </div>

          {/* CONCERN SECTION */}
          <div style={{ 
            backgroundColor: "white", 
            padding: "12px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0"
          }}>
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              marginBottom: "8px",
              borderBottom: "1px solid #e9ecef",
              paddingBottom: "5px"
            }}>
              <div style={{
                color: "#17a2b8",
                marginRight: "6px",
                fontSize: "12px"
              }}>
                📝
              </div>
              <h3 style={{ 
                margin: 0, 
                color: "#2c3e50", 
                fontSize: "11px",
                fontWeight: "600"
              }}>
                CONCERN
              </h3>
            </div>
            <div style={{ 
              color: "#495057",
              fontSize: "10px",
              lineHeight: "1.4",
              padding: "5px",
              minHeight: "80px",
              maxHeight: "120px",
              overflowY: "auto"
            }}>
              {ticketData.concernx || "No concern description available"}
            </div>
          </div>
        </div>

        {/* NOTES SECTION */}
        <div style={{ 
          backgroundColor: "white", 
          padding: "12px", 
          borderRadius: "5px",
          border: "1px solid #e0e0e0",
          marginBottom: "15px"
        }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            marginBottom: "8px",
            borderBottom: "1px solid #e9ecef",
            paddingBottom: "5px"
          }}>
            <div style={{
              color: "#6610f2",
              marginRight: "6px",
              fontSize: "12px"
            }}>
              📋
            </div>
            <h3 style={{ 
              margin: 0, 
              color: "#2c3e50", 
              fontSize: "11px",
              fontWeight: "600"
            }}>
              NOTES & COMMENTS
            </h3>
          </div>
          <div style={{ 
            color: "#495057",
            fontSize: "10px",
            lineHeight: "1.4",
            padding: "5px",
            minHeight: "100px",
            maxHeight: "150px",
            overflowY: "auto",
            whiteSpace: "pre-wrap"
          }}>
            {ticketData.notes || ticketData.comments || "No notes or comments available"}
          </div>
        </div>

        {/* ADDITIONAL DETAILS */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(2, 1fr)", 
          gap: "10px"
        }}>
          <div style={{ 
            backgroundColor: "white", 
            padding: "8px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>BUSINESS UNIT</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {ticketData.bu || "N/A"}
            </div>
          </div>
          
          <div style={{ 
            backgroundColor: "white", 
            padding: "8px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>STORE CODE</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {ticketData.storecode || "N/A"}
            </div>
          </div>
          
          <div style={{ 
            backgroundColor: "white", 
            padding: "8px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>LAST UPDATE</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {formatDate(ticketData.statusdate)}
            </div>
          </div>
          
          <div style={{ 
            backgroundColor: "white", 
            padding: "8px", 
            borderRadius: "5px",
            border: "1px solid #e0e0e0",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "9px", color: "#6c757d", marginBottom: "3px", fontWeight: "600" }}>DATE REQUESTED</div>
            <div style={{ fontSize: "11px", color: "#2c3e50", fontWeight: "600" }}>
              {formatDate(ticketData.daterequested)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}