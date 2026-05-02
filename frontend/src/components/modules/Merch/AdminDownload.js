import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import API_CONFIG from "../../../../config/api.config.js";

const BACKEND_URL = API_CONFIG.getBaseUrl();

const TABLES = [
  { key: "piamaintbl", label: "PIA Main Table" },
  { key: "piastorecode", label: "PIA Store Code" },
  { key: "pianumbering", label: "PIA Numbering" },
  { key: "piasetup", label: "PIA Setup" },
  { key: "piaavailability", label: "PIA Availability" },
  { key: "piainstruct", label: "PIA Instruct" },
  { key: "piaformula", label: "PIA Formula" },
  { key: "piaparticipated", label: "PIA Participated" },
];

export default function AdminDownload() {
  const [downloading, setDownloading] = useState({});
  const [counts, setCounts] = useState({});
  const [error, setError] = useState("");

  const getEmail = () => {
    try {
      const info = localStorage.getItem("userInfo");
      if (info) return JSON.parse(info).EmailAddress || "";
    } catch {}
    return localStorage.getItem("email") || localStorage.getItem("loggedInUser") || "";
  };

  const email = getEmail();

  useEffect(() => {
    TABLES.forEach(async (t) => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin-download/count/${t.key}`, {
          headers: { "x-user-email": email }
        });
        const data = await res.json();
        if (data.success) setCounts((prev) => ({ ...prev, [t.key]: data.count }));
        else if (res.status === 403) setError(data.message);
      } catch {}
    });
  }, []);

  const handleDownload = async (tableKey, label) => {
    setDownloading((prev) => ({ ...prev, [tableKey]: true }));
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin-download/${tableKey}`, {
        headers: { "x-user-email": email }
      });
      const data = await res.json();
      if (!data.success || !data.rows || data.rows.length === 0) {
        alert(`No data found for ${label}`);
        return;
      }
      const ws = XLSX.utils.json_to_sheet(data.rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, tableKey);
      XLSX.writeFile(wb, `${tableKey}_${new Date().toISOString().split("T")[0]}.xlsx`);
    } catch (err) {
      alert(`Download failed: ${err.message}`);
    } finally {
      setDownloading((prev) => ({ ...prev, [tableKey]: false }));
    }
  };

  const handleDownloadAll = async () => {
    setDownloading((prev) => ({ ...prev, _all: true }));
    try {
      const wb = XLSX.utils.book_new();
      for (const t of TABLES) {
        try {
          const res = await fetch(`${BACKEND_URL}/api/admin-download/${t.key}`, {
            headers: { "x-user-email": email }
          });
          const data = await res.json();
          if (data.success && data.rows && data.rows.length > 0) {
            const ws = XLSX.utils.json_to_sheet(data.rows);
            XLSX.utils.book_append_sheet(wb, ws, t.key.substring(0, 31));
          }
        } catch {}
      }
      XLSX.writeFile(wb, `PIA_ALL_TABLES_${new Date().toISOString().split("T")[0]}.xlsx`);
    } catch (err) {
      alert(`Download all failed: ${err.message}`);
    } finally {
      setDownloading((prev) => ({ ...prev, _all: false }));
    }
  };

  if (error) {
    return (
      <div style={{ padding: "60px", textAlign: "center", fontFamily: "Segoe UI, sans-serif" }}>
        <div style={{ fontSize: "40px", marginBottom: "10px" }}>🔒</div>
        <h2 style={{ fontSize: "16px", color: "#dc3545" }}>Access Denied</h2>
        <p style={{ fontSize: "12px", color: "#6c757d" }}>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "30px", maxWidth: "800px", margin: "0 auto", fontFamily: "Segoe UI, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "2px solid #dc3545", paddingBottom: "10px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "16px", color: "#dc3545" }}>🔒 Admin Download</h2>
          <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#6c757d" }}>Download PIA database tables as Excel</p>
        </div>
        <button
          onClick={handleDownloadAll}
          disabled={downloading._all}
          style={{
            padding: "8px 20px", fontSize: "12px", fontWeight: "600",
            backgroundColor: downloading._all ? "#6c757d" : "#dc3545",
            color: "white", border: "none", borderRadius: "4px",
            cursor: downloading._all ? "not-allowed" : "pointer"
          }}
        >
          {downloading._all ? "Downloading..." : "Download ALL Tables"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        {TABLES.map((t) => (
          <div key={t.key} style={{
            border: "1px solid #dee2e6", borderRadius: "6px", padding: "14px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            backgroundColor: "#f8f9fa"
          }}>
            <div>
              <div style={{ fontSize: "12px", fontWeight: "600", color: "#333" }}>{t.label}</div>
              <div style={{ fontSize: "10px", color: "#6c757d" }}>
                {t.key} {counts[t.key] !== undefined ? `• ${counts[t.key].toLocaleString()} rows` : ""}
              </div>
            </div>
            <button
              onClick={() => handleDownload(t.key, t.label)}
              disabled={downloading[t.key]}
              style={{
                padding: "5px 14px", fontSize: "11px", fontWeight: "500",
                backgroundColor: downloading[t.key] ? "#6c757d" : "#28a745",
                color: "white", border: "none", borderRadius: "4px",
                cursor: downloading[t.key] ? "not-allowed" : "pointer"
              }}
            >
              {downloading[t.key] ? "..." : "Download"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
