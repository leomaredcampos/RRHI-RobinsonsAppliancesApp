import React, { useState, useRef, useEffect } from "react";
import API_CONFIG from "../../../../config/api.config.js";

export default function CalendarPage({ onSelectPage }) {
  const [startDate, setStartDate] = useState(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedOptionDetails, setSelectedOptionDetails] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [hoveredCell, setHoveredCell] = useState(null);

  const pickerRef = useRef(null);
  const START_HOUR = 6;
  const END_HOUR = 15;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = `${API_CONFIG.getBaseUrl()}/api/dcallowance`;
        const res = await fetch(url);
        const data = await res.json();
        if (data && Array.isArray(data.options)) {
          setOptions(data.options);
          const primary = data.options.find((o) => o.dclevelx === "Primary");
          if (primary) {
            setSelectedOption(primary.id);
            setSelectedOptionDetails(primary);
            setSearchTerm(primary.dcdescriptionx || primary.dclevelx || "");
          }
        }
      } catch (err) {
        console.error("Failed to fetch dcallowance:", err);
      }
    };
    fetchData();
  }, []);

  const getWeekDays = (date) => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(date);
      d.setDate(date.getDate() + i);
      days.push(d);
    }
    return days;
  };
  const weekDays = getWeekDays(startDate);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = START_HOUR; hour <= END_HOUR; hour++) {
      slots.push({ label: formatTime(hour, 0), showLabel: true, hour, minute: 0 });
      slots.push({ label: formatTime(hour, 30), showLabel: false, hour, minute: 30 });
    }
    return slots;
  };
  const timeSlots = generateTimeSlots();

  const goPrevWeek = () => {
    const prev = new Date(startDate);
    prev.setDate(startDate.getDate() - 7);
    setStartDate(prev);
  };
  const goNextWeek = () => {
    const next = new Date(startDate);
    next.setDate(startDate.getDate() + 7);
    setStartDate(next);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const weekStart = startDate;
  const weekEnd = new Date(startDate);
  weekEnd.setDate(startDate.getDate() + 6);
  const weekLabel = `${weekStart.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
  })}–${weekEnd.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
  })}, ${weekEnd.getFullYear()}`;

  const [pickerYear, setPickerYear] = useState(startDate.getFullYear());
  const [pickerMonth, setPickerMonth] = useState(startDate.getMonth());

  useEffect(() => {
    if (showMonthPicker) {
      setPickerYear(startDate.getFullYear());
      setPickerMonth(startDate.getMonth());
    }
  }, [showMonthPicker, startDate]);

  useEffect(() => {
    function onDocClick(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowMonthPicker(false);
        setShowOptions(false);
      }
    }
    if (showMonthPicker || showOptions) {
      document.addEventListener("mousedown", onDocClick);
    }
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [showMonthPicker, showOptions]);

  const monthLabel = new Date(pickerYear, pickerMonth, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  const prevMonth = () => {
    const d = new Date(pickerYear, pickerMonth - 1, 1);
    setPickerYear(d.getFullYear());
    setPickerMonth(d.getMonth());
  };
  const nextMonth = () => {
    const d = new Date(pickerYear, pickerMonth + 1, 1);
    setPickerYear(d.getFullYear());
    setPickerMonth(d.getMonth());
  };

  const buildMonthGrid = (year, month) => {
    const firstOfMonth = new Date(year, month, 1);
    const startDay = firstOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      const dayNumber = i - startDay + 1;
      const cellDate = new Date(year, month, dayNumber);
      cells.push(cellDate);
    }

    const rows = [];
    for (let r = 0; r < cells.length / 7; r++) {
      rows.push(cells.slice(r * 7, r * 7 + 7));
    }
    return rows;
  };
  const monthRows = buildMonthGrid(pickerYear, pickerMonth);

  const sameDay = (d1, d2) =>
    d1 &&
    d2 &&
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const onPickDay = (date) => {
    setStartDate(new Date(date));
    setShowMonthPicker(false);
  };

  function formatTime(hour, minute) {
    const ampm = hour >= 12 ? "PM" : "AM";
    const h = hour % 12 === 0 ? 12 : hour % 12;
    const m = minute.toString().padStart(2, "0");
    return `${h}:${m} ${ampm}`;
  }

  const isToday = (day) => sameDay(day, new Date());

  return (
    <div style={{ padding: "10px", height: "100%", display: "flex", flexDirection: "column", background: "transparent", color: "black" }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", position: "relative" }} ref={pickerRef}>
          <span style={{ fontWeight: "bold", color: "black" }}>Today</span>
          <button onClick={goPrevWeek} style={btnStyle}>&lt;</button>
          <button onClick={goNextWeek} style={btnStyle}>&gt;</button>

          <span style={{ marginLeft: "10px", position: "relative", color: "black" }}>
            {weekLabel}{" "}
            <span
              style={{ cursor: "pointer", color: "black" }}
              onClick={() => setShowMonthPicker(!showMonthPicker)}
            >▼</span>
          </span>

          {/* DC Allowance combo with inline info */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginLeft: "20px", position: "relative" }}>
            <input
              type="text"
              placeholder="Search DC Allowance..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setShowOptions(true); }}
              style={comboStyle}
              onFocus={() => setShowOptions(true)}
            />

            {/* Inline details (one straight line) */}
            {selectedOptionDetails && (
              <div style={{ color: "black", fontSize: "13px", whiteSpace: "nowrap" }}>
                DC: {selectedOptionDetails.dcodex || "-"} | {selectedOptionDetails.cbmxconsume || 0} CBM per 1/2 hr. |{" "}
                {selectedOptionDetails.countx} {selectedOptionDetails.descx} before PO cancelled |{" "}
                {selectedOptionDetails.ctrlx} item remaining
              </div>
            )}

            {/* Dropdown list */}
            {showOptions && (
              <div style={comboDropdown}>
                {options
                  .filter((opt) => (opt.dcdescriptionx || "").toLowerCase().includes((searchTerm || "").toLowerCase()))
                  .map((opt) => (
                    <div
                      key={opt.id}
                      style={dropdownItemStyle}
                      onClick={() => {
                        setSelectedOption(opt.id);
                        setSelectedOptionDetails(opt);
                        setSearchTerm(opt.dcdescriptionx || opt.dclevelx || "");
                        setShowOptions(false);
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#f3f2f1"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                    >
                      {opt.dcdescriptionx}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MONTH PICKER */}
      {showMonthPicker && (
        <div style={modernMonthPicker}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", alignItems: "center" }}>
            <button onClick={prevMonth} style={pickerNavBtn}>◀</button>
            <span style={{ fontWeight: "bold", fontSize: "16px", color: "#5B5FC7" }}>{monthLabel}</span>
            <button onClick={nextMonth} style={pickerNavBtn}>▶</button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginBottom: "8px" }}>
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day, i) => (
              <div key={i} style={{ fontSize: "12px", fontWeight: "600", color: "#888", textAlign: "center" }}>{day}</div>
            ))}
          </div>

          {monthRows.map((row, ri) => (
            <div key={ri} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginBottom: "4px" }}>
              {row.map((date, ci) => {
                const isCurrentMonth = date.getMonth() === pickerMonth;
                const isTodayDate = sameDay(date, new Date());
                return (
                  <div
                    key={ci}
                    onClick={() => onPickDay(date)}
                    style={{
                      textAlign: "center",
                      padding: "8px",
                      cursor: "pointer",
                      color: isCurrentMonth ? "#333" : "#ccc",
                      fontWeight: isTodayDate ? "bold" : "normal",
                      background: isTodayDate ? "#5B5FC7" : "transparent",
                      color: isTodayDate ? "white" : (isCurrentMonth ? "#333" : "#ccc"),
                      borderRadius: "8px",
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={(e) => {
                      if (!isTodayDate) e.currentTarget.style.background = "#f3f2f1";
                    }}
                    onMouseLeave={(e) => {
                      if (!isTodayDate) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    {date.getDate()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* CALENDAR BODY */}
      <div style={{ flexGrow: 1, overflowY: "auto", maxHeight: "450px" }}>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead style={{ position: "sticky", top: 0, zIndex: 10 }}>
            <tr>
              <th style={modernTimeHeader}>⏰ Time</th>
              {weekDays.map((day, idx) => (
                <th key={idx} style={{
                  ...modernDayHeader,
                  background: isToday(day) ? "linear-gradient(135deg, #5B5FC7 0%, #464775 100%)" : "#f3f2f1",
                  color: isToday(day) ? "white" : "#333"
                }}>
                  <div style={{ fontSize: "10px", fontWeight: "500" }}>
                    {day.toLocaleDateString(undefined, { weekday: "short" })}
                  </div>
                  <div style={{ fontSize: "14px", fontWeight: "bold", marginTop: "2px" }}>
                    {day.getDate()}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((slot, i) => (
              <tr key={i}>
                <td style={{
                  ...modernTimeCell,
                  visibility: slot.showLabel ? "visible" : "hidden"
                }}>
                  {slot.label}
                </td>
                {weekDays.map((day, idx) => {
                  const cellKey = `${i}-${idx}`;
                  const isHovered = hoveredCell === cellKey;
                  return (
                    <td
                      key={idx}
                      style={{
                        ...modernCalendarCell,
                        background: isHovered ? "rgba(91, 95, 199, 0.08)" : "white",
                        transform: isHovered ? "scale(1.02)" : "scale(1)",
                        boxShadow: isHovered ? "0 4px 12px rgba(91, 95, 199, 0.2)" : "none"
                      }}
                      onMouseEnter={() => setHoveredCell(cellKey)}
                      onMouseLeave={() => setHoveredCell(null)}
                      onClick={() => {
                        const startHour = slot.hour;
                        const startMinute = slot.minute;
                        let endHour = startHour;
                        let endMinute = startMinute + 30;
                        if (endMinute >= 60) { endMinute = 0; endHour += 1; }
                        const timeRange = `${formatTime(startHour, startMinute)} to ${formatTime(endHour, endMinute)}`;

                        onSelectPage &&
                          onSelectPage("addschedule", {
                            date: day.toDateString(),
                            time: timeRange,
                            hour: slot.hour,
                            minute: slot.minute,
                            dcallowanceId: selectedOption,
                            dcallowanceDetails: selectedOptionDetails,
                          });
                      }}
                    >
                      {isHovered && <span style={{ fontSize: "20px" }}>➕</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const btnStyle = {
  cursor: "pointer",
  background: "#f0f0f0",
  color: "black",
  border: "1px solid #aaa",
  borderRadius: "3px",
  padding: "2px 6px",
};

const comboStyle = {
  background: "white",
  color: "black",
  border: "1px solid #aaa",
  borderRadius: "4px",
  padding: "4px",
  width: "200px",
};

const comboDropdown = {
  position: "absolute",
  top: "100%",
  left: 0,
  width: "200px",
  background: "white",
  border: "1px solid #aaa",
  borderRadius: "4px",
  maxHeight: "150px",
  overflowY: "auto",
  zIndex: 30,
};

const compactNavBtn = {
  cursor: "pointer",
  background: "#5B5FC7",
  color: "white",
  border: "none",
  borderRadius: "4px",
  padding: "4px 8px",
  fontSize: "12px",
  fontWeight: "bold",
  transition: "all 0.2s ease"
};

const compactComboStyle = {
  background: "white",
  color: "#333",
  border: "1px solid #e0e0e0",
  borderRadius: "4px",
  padding: "4px 8px",
  width: "150px",
  fontSize: "11px",
  outline: "none"
};

const compactDropdown = {
  position: "absolute",
  top: "100%",
  left: 0,
  width: "200px",
  background: "white",
  border: "1px solid #e0e0e0",
  borderRadius: "6px",
  maxHeight: "150px",
  overflowY: "auto",
  zIndex: 30,
  marginTop: "4px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
};

const navBtnStyle = {
  cursor: "pointer",
  background: "linear-gradient(135deg, #5B5FC7 0%, #464775 100%)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  padding: "8px 16px",
  fontWeight: "bold",
  boxShadow: "0 2px 8px rgba(91, 95, 199, 0.3)",
  transition: "all 0.3s ease"
};

const modernComboStyle = {
  background: "white",
  color: "#333",
  border: "2px solid #e0e0e0",
  borderRadius: "8px",
  padding: "10px 16px",
  width: "250px",
  fontSize: "14px",
  transition: "all 0.3s ease",
  outline: "none"
};

const modernDropdown = {
  position: "absolute",
  top: "100%",
  left: 0,
  width: "250px",
  background: "white",
  border: "2px solid #e0e0e0",
  borderRadius: "8px",
  maxHeight: "200px",
  overflowY: "auto",
  zIndex: 30,
  marginTop: "8px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
};

const dropdownItemStyle = {
  padding: "12px 16px",
  cursor: "pointer",
  color: "#333",
  transition: "all 0.2s ease",
  borderBottom: "1px solid #f0f0f0"
};

const modernMonthPicker = {
  position: "absolute",
  background: "white",
  border: "2px solid #e0e0e0",
  borderRadius: "12px",
  padding: "20px",
  zIndex: 100,
  boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
  top: "120px",
  left: "40px",
  minWidth: "320px"
};

const pickerNavBtn = {
  cursor: "pointer",
  background: "#f3f2f1",
  color: "#5B5FC7",
  border: "none",
  borderRadius: "8px",
  padding: "8px 16px",
  fontWeight: "bold",
  transition: "all 0.2s ease"
};

const modernTimeHeader = {
  border: "1px solid #e0e0e0",
  padding: "6px 4px",
  background: "#f3f2f1",
  textAlign: "center",
  fontWeight: "bold",
  fontSize: "11px",
  color: "#5B5FC7",
  width: "80px"
};

const modernDayHeader = {
  border: "1px solid #e0e0e0",
  padding: "6px 8px",
  textAlign: "center",
  fontWeight: "600",
  fontSize: "11px"
};

const modernTimeCell = {
  border: "1px solid #e0e0e0",
  padding: "6px",
  fontSize: "11px",
  textAlign: "right",
  color: "#888",
  background: "#fafafa",
  fontWeight: "500"
};

const modernCalendarCell = {
  border: "1px solid #e0e0e0",
  height: "28px",
  cursor: "pointer",
  textAlign: "center",
  transition: "all 0.2s ease",
  verticalAlign: "middle",
  padding: "2px"
};
