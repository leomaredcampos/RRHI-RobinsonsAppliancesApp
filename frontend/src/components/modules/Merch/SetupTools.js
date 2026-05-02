import React, { useState } from "react";
import * as XLSX from "xlsx";
import API_CONFIG from "../../../../config/api.config.js";

const BACKEND_URL = API_CONFIG.getBaseUrl();

const getEmail = () => {
  try {
    const info = localStorage.getItem("userInfo");
    if (info) return JSON.parse(info).EmailAddress || "";
  } catch {}
  return localStorage.getItem("email") || localStorage.getItem("loggedInUser") || "";
};

const TABS = [
  { key: "newpromo", label: "New Promo Type", file: "setupx.csv", color: "#28a745" },
  { key: "sheetname", label: "Change Sheetname", file: "setup3.csv", color: "#007bff" },
  { key: "useremail", label: "Update User Email", file: "setup2.csv", color: "#fd7e14" },
];

export default function SetupTools({ onBack }) {
  const [activeTab, setActiveTab] = useState("newpromo");
  const [gridData, setGridData] = useState([]);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const writerEmail = getEmail();

  const parseCSV = (text) => {
    const lines = text.replace(/\r/g, "").split("\n").filter(l => l.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map(h => h.trim());
    return lines.slice(1).map(line => {
      const vals = line.split(",").map(v => v.trim());
      const row = {};
      headers.forEach((h, i) => { row[h] = vals[i] || ""; });
      return row;
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rows = parseCSV(ev.target.result);
      setGridData(rows);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSave = async () => {
    if (gridData.length === 0) return;
    setSaving(true);
    setResult(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/setup-tools/${activeTab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-email": writerEmail },
        body: JSON.stringify({ rows: gridData, writerEmail }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ success: false, message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => { setGridData([]); setResult(null); };

  const tab = TABS.find(t => t.key === activeTab);
  const headers = gridData.length > 0 ? Object.keys(gridData[0]) : [];

  return (
    <div style={{ padding: "20px", fontFamily: "Segoe UI, sans-serif", height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "14px", color: "#333" }}>⚙️ Setup Tools</h2>
          <p style={{ margin: "2px 0 0", fontSize: "10px", color: "#6c757d" }}>Admin / IT-Dev only</p>
        </div>
        {onBack && (
          <button onClick={onBack} style={{
            padding: "5px 14px", fontSize: "11px", backgroundColor: "#6c757d", color: "white",
            border: "none", borderRadius: "4px", cursor: "pointer"
          }}>← Back</button>
        )}
      </div>

      {/* TABS */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "12px" }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => { setActiveTab(t.key); setGridData([]); setResult(null); }}
            style={{
              padding: "6px 16px", fontSize: "11px", fontWeight: activeTab === t.key ? "600" : "400",
              backgroundColor: activeTab === t.key ? t.color : "#e9ecef",
              color: activeTab === t.key ? "white" : "#495057",
              border: "none", borderRadius: "4px 4px 0 0", cursor: "pointer"
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* UPLOAD + ACTIONS */}
      <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "12px", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "4px", border: "1px solid #dee2e6" }}>
        <label style={{
          padding: "5px 14px", fontSize: "11px", backgroundColor: tab.color, color: "white",
          borderRadius: "4px", cursor: "pointer", fontWeight: "500"
        }}>
          📎 Upload CSV
          <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: "none" }} />
        </label>
        <button onClick={handleSave} disabled={gridData.length === 0 || saving}
          style={{
            padding: "5px 14px", fontSize: "11px", fontWeight: "600",
            backgroundColor: gridData.length === 0 || saving ? "#6c757d" : "#28a745",
            color: "white", border: "none", borderRadius: "4px",
            cursor: gridData.length === 0 || saving ? "not-allowed" : "pointer"
          }}>
          {saving ? "Saving..." : `Save (${gridData.length})`}
        </button>
        <button onClick={handleClear} style={{
          padding: "5px 14px", fontSize: "11px", backgroundColor: "white", color: "#6c757d",
          border: "1px solid #dee2e6", borderRadius: "4px", cursor: "pointer"
        }}>Clear</button>
        <span style={{ fontSize: "10px", color: "#6c757d", marginLeft: "auto" }}>
          {tab.label} • {gridData.length} rows • {writerEmail}
        </span>
      </div>

      {/* RESULT */}
      {result && (
        <div style={{
          padding: "8px 12px", marginBottom: "10px", borderRadius: "4px", fontSize: "11px",
          backgroundColor: result.success ? "#d4edda" : "#f8d7da",
          color: result.success ? "#155724" : "#721c24",
          border: `1px solid ${result.success ? "#c3e6cb" : "#f5c6cb"}`
        }}>
          {result.success ? "✅" : "❌"} {result.message}
          {result.summary && (
            <span style={{ marginLeft: "10px" }}>
              | Processed: {result.summary.processed} | Success: {result.summary.success} | Skipped: {result.summary.skipped}
            </span>
          )}
        </div>
      )}

      {/* DATAGRID */}
      <div style={{ flex: 1, border: "1px solid #dee2e6", borderRadius: "4px", overflow: "auto" }}>
        {gridData.length === 0 ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#adb5bd", fontSize: "12px" }}>
            Upload a CSV file to preview data
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "10px" }}>
            <thead>
              <tr style={{ backgroundColor: "#343a40", color: "white", position: "sticky", top: 0, zIndex: 10 }}>
                <th style={{ padding: "6px 8px", textAlign: "center", width: "40px" }}>#</th>
                {headers.map(h => (
                  <th key={h} style={{ padding: "6px 8px", textAlign: "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {gridData.map((row, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #eee", backgroundColor: i % 2 === 0 ? "#fff" : "#f8f9fa" }}>
                  <td style={{ padding: "4px 8px", textAlign: "center", color: "#6c757d" }}>{i + 1}</td>
                  {headers.map(h => (
                    <td key={h} style={{ padding: "4px 8px", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {row[h]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
