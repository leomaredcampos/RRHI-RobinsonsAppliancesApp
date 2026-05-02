import { useState, useEffect } from "react";
import API_CONFIG from "../../../../config/api.config.js";
import VendorScheduleDashboard from "./VendorScheduleDashboard";

export default function DashboardPage({ onSelectPage, userInfo }) {
  const [stats, setStats] = useState({
    totalSchedules: 0,
    todaySchedules: 0,
    pendingPOs: 0,
    completedPOs: 0,
  });
  const [loading, setLoading] = useState(false);
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  // Check if user is Vendor based on deptx
  const isVendor = userInfo?.deptx?.toLowerCase() === 'vendor';

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const url = `${API_CONFIG.getBaseUrl()}/api/dc-dashboard-stats`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats || stats);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = () => {
    setShowFullSchedule(true);
  };

  const handleBackToDashboard = () => {
    setShowFullSchedule(false);
  };

  if (showFullSchedule) {
    return (
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 9999,
        backgroundColor: "#f0f0f0"
      }}>
        <VendorScheduleDashboard onBack={handleBackToDashboard} />
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", color: "black" }}>
      <h2>DC Inbound Dashboard</h2>

      {loading ? (
        <p style={{ color: "black" }}>Loading dashboard...</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px", marginTop: "20px" }}>
          {/* Total Schedules - Hidden for Vendor */}
          {!isVendor && (
            <div 
              style={{
                ...cardStyle,
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(33, 150, 243, 0.3)";
                e.currentTarget.style.backgroundColor = "#e3f2fd";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                e.currentTarget.style.backgroundColor = "#f9f9f9";
              }}
            >
              <h3 style={{ margin: "0 0 10px 0" }}>Total Schedules</h3>
              <div style={{ fontSize: "32px", fontWeight: "bold", color: "#2196f3" }}>
                {stats.totalSchedules}
              </div>
            </div>
          )}

          {/* Today's Schedules - Clickable for all */}
          <div
            style={{
              ...cardStyle,
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
            onClick={handleCardClick}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
              e.currentTarget.style.boxShadow = "0 8px 16px rgba(76, 175, 80, 0.3)";
              e.currentTarget.style.backgroundColor = "#e8f5e9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
              e.currentTarget.style.backgroundColor = "#f9f9f9";
            }}
          >
            <h3 style={{ margin: "0 0 10px 0" }}>Today's Schedules</h3>
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#4caf50" }}>
              {stats.todaySchedules}
            </div>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "8px" }}>Click to view details</div>
          </div>

          {/* Pending POs - Hidden for Vendor */}
          {!isVendor && (
            <div 
              style={{
                ...cardStyle,
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(255, 152, 0, 0.3)";
                e.currentTarget.style.backgroundColor = "#fff3e0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                e.currentTarget.style.backgroundColor = "#f9f9f9";
              }}
            >
              <h3 style={{ margin: "0 0 10px 0" }}>Pending POs</h3>
              <div style={{ fontSize: "32px", fontWeight: "bold", color: "#ff9800" }}>
                {stats.pendingPOs}
              </div>
            </div>
          )}

          {/* Completed POs - Hidden for Vendor */}
          {!isVendor && (
            <div 
              style={{
                ...cardStyle,
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(156, 39, 176, 0.3)";
                e.currentTarget.style.backgroundColor = "#f3e5f5";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                e.currentTarget.style.backgroundColor = "#f9f9f9";
              }}
            >
              <h3 style={{ margin: "0 0 10px 0" }}>Completed POs</h3>
              <div style={{ fontSize: "32px", fontWeight: "bold", color: "#9c27b0" }}>
                {stats.completedPOs}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const cardStyle = {
  padding: "20px",
  border: "1px solid #e0e0e0",
  borderRadius: "8px",
  backgroundColor: "#f9f9f9",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
};
