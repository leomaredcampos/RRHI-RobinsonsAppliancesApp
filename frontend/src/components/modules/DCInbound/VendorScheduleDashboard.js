import { useState, useEffect } from "react";
import API_CONFIG from "../../../../config/api.config.js";

export default function VendorScheduleDashboard({ onBack }) {
  const [schedules, setSchedules] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [maxSlots, setMaxSlots] = useState(4);

  useEffect(() => {
    fetchSchedules();
  }, [selectedDate]);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const url = `${API_CONFIG.getBaseUrl()}/api/dc-schedules?date=${dateStr}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        console.log('[VendorScheduleDashboard] Received data:', data);
        setSchedules(data.schedules || []);
        setMaxSlots(data.maxSlots || 4);
        console.log('[VendorScheduleDashboard] maxSlots set to:', data.maxSlots || 4);
      }
    } catch (err) {
      console.error("Failed to fetch schedules:", err);
    } finally {
      setLoading(false);
    }
  };

  // Generate time slots from 9:00 AM to 6:00 PM (30-min intervals)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 18; hour++) {
      for (let min of [0, 30]) {
        if (hour === 18 && min === 30) break;
        const h = hour > 12 ? hour - 12 : hour === 12 ? 12 : hour;
        const ampm = hour >= 12 ? 'PM' : 'AM';
        slots.push({
          display: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ampm}`,
          hour,
          minute: min
        });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();
  const slotColumns = Array.from({ length: maxSlots }, (_, i) => i + 1);

  // Get schedule for specific slot and time
  const getScheduleForSlot = (slot, timeSlot) => {
    return schedules.find(s => {
      if (s.slot !== slot) return false;
      const schedStart = new Date(`2000-01-01 ${s.startTime}`);
      const schedEnd = new Date(`2000-01-01 ${s.endTime}`);
      const slotTime = new Date(`2000-01-01 ${timeSlot.hour}:${timeSlot.minute}`);
      return slotTime >= schedStart && slotTime < schedEnd;
    });
  };

  // Check if this is the first row of a vendor card
  const isFirstRowOfVendor = (slot, timeIndex) => {
    if (timeIndex === 0) return true;
    const currentSchedule = getScheduleForSlot(slot, timeSlots[timeIndex]);
    const prevSchedule = getScheduleForSlot(slot, timeSlots[timeIndex - 1]);
    return currentSchedule && currentSchedule !== prevSchedule;
  };

  // Calculate rowspan for vendor card
  const getRowSpan = (schedule, startIndex) => {
    if (!schedule) return 1;
    let count = 0;
    for (let i = startIndex; i < timeSlots.length; i++) {
      const s = getScheduleForSlot(schedule.slot, timeSlots[i]);
      if (s === schedule) count++;
      else break;
    }
    return count;
  };

  return (
    <div style={{ 
      width: "100vw", 
      height: "100vh", 
      backgroundColor: "#f0f0f0",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden"
    }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: "white", 
        padding: "12px 40px",
        borderBottom: "2px solid #e0e0e0",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        minHeight: "60px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <button
            onClick={onBack}
            style={{
              padding: "8px 16px",
              backgroundColor: "#6b7280",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600"
            }}
          >
            ← Back
          </button>
          <span style={{ fontSize: "24px" }}>🚚</span>
        </div>

        <h1 style={{ 
          margin: 0, 
          fontSize: "24px", 
          fontWeight: "bold",
          color: "black"
        }}>
          Vendor Schedule Dashboard
        </h1>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "20px" }}>📅</span>
          <input
            type="date"
            value={selectedDate.toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(new Date(e.target.value))}
            style={{
              padding: "8px 12px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              fontSize: "16px",
              fontWeight: "500"
            }}
          />
        </div>
      </div>

      {/* Schedule Grid */}
      <div style={{ 
        flex: 1, 
        padding: "15px 40px",
        overflow: "hidden"
      }}>
        <div style={{ 
          backgroundColor: "white", 
          borderRadius: "12px", 
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        }}>
          <div style={{ flex: 1, overflow: "auto" }}>
            <table style={{ 
              width: "100%", 
              borderCollapse: "collapse"
            }}>
              <thead style={{ position: "sticky", top: 0, zIndex: 10, backgroundColor: "#f8f9fa" }}>
              <tr>
                <th style={headerTimeStyle}>Time</th>
                {slotColumns.map(slot => (
                  <th key={slot} style={headerSlotStyle}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                      <span style={{ fontSize: "24px" }}>🚚</span>
                      <span style={{ fontSize: "18px", fontWeight: "bold" }}>SLOT {slot}</span>
                    </div>
                  </th>
                ))}
              </tr>
              </thead>
              <tbody>
              {timeSlots.map((timeSlot, idx) => (
                <tr key={idx}>
                  <td style={timeColumnStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "18px", color: "#999" }}>⏰</span>
                      <span style={{ fontWeight: "500" }}>{timeSlot.display}</span>
                    </div>
                  </td>
                  {slotColumns.map(slot => {
                    const schedule = getScheduleForSlot(slot, timeSlot);
                    const isFirst = isFirstRowOfVendor(slot, idx);
                    
                    if (schedule && isFirst) {
                      const rowSpan = getRowSpan(schedule, idx);
                      return (
                        <td key={slot} rowSpan={rowSpan} style={slotCellStyle}>
                          <div style={vendorCardStyle}>
                            <div style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px", color: "#1a1a1a" }}>
                              {schedule.vendorName || `VENDOR ${slot}`}
                            </div>
                            <div style={{ fontSize: "14px", color: "#666", marginBottom: "12px" }}>
                              {schedule.vendorCode || `V${slot}`} ({schedule.startTime} - {schedule.endTime})
                            </div>
                            <div style={{ fontSize: "48px" }}>🚚</div>
                          </div>
                        </td>
                      );
                    } else if (!schedule) {
                      return <td key={slot} style={emptyCellStyle}></td>;
                    }
                    return null;
                  })}
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div style={{
        backgroundColor: "white",
        borderTop: "2px solid #e0e0e0",
        padding: "10px 40px",
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        minHeight: "55px"
      }}>
        <button style={navButtonStyle}>
          <span style={{ fontSize: "20px", marginRight: "8px" }}>📊</span>
          DASHBOARD
        </button>
        <button style={navButtonStyleInactive}>
          <span style={{ fontSize: "20px", marginRight: "8px" }}>📈</span>
          REPORTING
        </button>
        <button style={navButtonStyleInactive}>
          <span style={{ fontSize: "20px", marginRight: "8px" }}>📅</span>
          CALENDAR
        </button>
        <button style={navButtonStyleInactive}>
          <span style={{ fontSize: "20px", marginRight: "8px" }}>📝</span>
          VENDOR REGISTRATION
        </button>
      </div>
    </div>
  );
}

const headerTimeStyle = {
  border: "1px solid #ddd",
  padding: "16px",
  backgroundColor: "#f8f9fa",
  fontWeight: "bold",
  fontSize: "16px",
  color: "black",
  textAlign: "center",
  width: "150px"
};

const headerSlotStyle = {
  border: "1px solid #ddd",
  padding: "16px",
  backgroundColor: "#f8f9fa",
  fontWeight: "bold",
  fontSize: "16px",
  color: "black",
  textAlign: "center"
};

const timeColumnStyle = {
  border: "1px solid #e0e0e0",
  padding: "12px 16px",
  backgroundColor: "#fafafa",
  fontSize: "14px",
  color: "black",
  textAlign: "left",
  verticalAlign: "middle"
};

const slotCellStyle = {
  border: "1px solid #e0e0e0",
  padding: "8px",
  backgroundColor: "white",
  verticalAlign: "middle",
  textAlign: "center"
};

const emptyCellStyle = {
  border: "1px solid #e0e0e0",
  padding: "8px",
  backgroundColor: "white",
  height: "50px"
};

const vendorCardStyle = {
  backgroundColor: "white",
  border: "2px solid #d0d0d0",
  borderRadius: "12px",
  padding: "20px",
  boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "120px"
};

const navButtonStyle = {
  display: "flex",
  alignItems: "center",
  padding: "10px 20px",
  backgroundColor: "transparent",
  border: "none",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
  color: "black",
  borderBottom: "3px solid black"
};

const navButtonStyleInactive = {
  display: "flex",
  alignItems: "center",
  padding: "10px 20px",
  backgroundColor: "transparent",
  border: "none",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "500",
  color: "#999"
};
