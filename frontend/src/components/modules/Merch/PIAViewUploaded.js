"use client";

import React, { useState, useEffect } from "react";

const BACKEND_URL = "";

export default function PIAViewUploaded() {
  const [email, setEmail] = useState("");
  const [uploadedData, setUploadedData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [promoNo, setPromoNo] = useState("");
  const [promoType, setPromoType] = useState("");
  const [storeCode, setStoreCode] = useState("");
  const [sku, setSku] = useState("");
  const [writemade, setWritemade] = useState("");

  useEffect(() => {
    const getEmailFromSession = () => {
      if (typeof window !== 'undefined') {
        try {
          const userInfoStr = localStorage.getItem("userInfo");
          if (userInfoStr) {
            const userInfo = JSON.parse(userInfoStr);
            if (userInfo.EmailAddress) return userInfo.EmailAddress;
          }
        } catch (err) {
          console.error("Error parsing userInfo:", err);
        }
      }
      return "";
    };
    const extractedEmail = getEmailFromSession();
    setEmail(extractedEmail);
    if (extractedEmail) fetchUploadedData(extractedEmail);
  }, []);

  const fetchUploadedData = async (userEmail, filters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('email', userEmail);
      if (filters.startDate)  params.append('startDate',  filters.startDate);
      if (filters.endDate)    params.append('endDate',    filters.endDate);
      if (filters.promoNo)    params.append('promoNo',    filters.promoNo);
      if (filters.promoType)  params.append('promoType',  filters.promoType);
      if (filters.storeCode)  params.append('storeCode',  filters.storeCode);
      if (filters.sku)        params.append('sku',        filters.sku);
      if (filters.writemade)  params.append('writemade',  filters.writemade);

      const response = await fetch(`${BACKEND_URL}/api/pia-uploaded/get-uploaded?${params.toString()}`);

      if (!response.ok) {
        let errMsg = `HTTP ${response.status}`;
        try {
          const errData = await response.json();
          errMsg = errData.message || errData.error || errMsg;
        } catch (_) {}
        throw new Error(errMsg);
      }

      const data = await response.json();
      if (data.success) {
        setUploadedData(data.data || []);
      } else {
        alert(`Error: ${data.message}`);
        setUploadedData([]);
      }
    } catch (error) {
      console.error("❌ Fetch error:", error);
      alert(`Error: ${error.message}`);
      setUploadedData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    if (email) fetchUploadedData(email, { startDate, endDate, promoNo, promoType, storeCode, sku, writemade });
  };

  const handleClear = () => {
    setStartDate(""); setEndDate(""); setPromoNo(""); setPromoType("");
    setStoreCode(""); setSku(""); setWritemade("");
    if (email) fetchUploadedData(email);
  };

  const thBase = { padding: "7px 8px", whiteSpace: "nowrap", fontSize: "11px", borderBottom: "2px solid #dee2e6", borderRight: "1px solid #dee2e6" };
  const tdBase = { padding: "5px 8px", fontSize: "11px", borderBottom: "1px solid #dee2e6", borderRight: "1px solid #dee2e6", whiteSpace: "nowrap" };
  const thFreeze = (left) => ({ ...thBase, position: "sticky", top: 0, left, zIndex: 30, backgroundColor: "#f8f9fa" });
  const tdFreeze = (left, bg) => ({ ...tdBase, position: "sticky", left, zIndex: 20, backgroundColor: bg });
  const inputStyle = {
    padding: "0 6px", fontSize: "11px",
    border: "1px solid #ccc", borderRadius: "4px", width: "80px", height: "28px"
  };
  const labelStyle = { fontSize: "11px", fontWeight: "600", display: "block", marginBottom: "4px", color: "#555" };

  return (
    <div style={{ padding: "16px", fontFamily: "Segoe UI, Arial, sans-serif", height: "100vh", display: "flex", flexDirection: "column" }}>
      <h2 style={{ marginBottom: "14px", color: "#333", fontSize: "16px" }}>View Uploaded Data</h2>

      {/* FILTERS */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "14px", flexWrap: "nowrap", alignItems: "flex-end", padding: "10px 12px", backgroundColor: "#f8f9fa", borderRadius: "6px", border: "1px solid #e9ecef", overflowX: "auto" }}>
        <div>
          <label style={labelStyle}>Start Date</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ ...inputStyle, width: "100px" }} />
        </div>
        <div>
          <label style={labelStyle}>End Date</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ ...inputStyle, width: "100px" }} />
        </div>
        <div>
          <label style={labelStyle}>Promo No</label>
          <input type="text" value={promoNo} onChange={e => setPromoNo(e.target.value)} placeholder="Promo No" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Promo Type</label>
          <input type="text" value={promoType} onChange={e => setPromoType(e.target.value)} placeholder="Promo type" style={{ ...inputStyle, width: "300px" }} />
        </div>
        <div>
          <label style={labelStyle}>Store Code</label>
          <input type="text" value={storeCode} onChange={e => setStoreCode(e.target.value)} placeholder="Store" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>SKU (C9)</label>
          <input type="text" value={sku} onChange={e => setSku(e.target.value)} placeholder="SKU" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Write Made</label>
          <select value={writemade} onChange={e => setWritemade(e.target.value)} style={inputStyle}>
            <option value="">All</option>
            <option value="insertion">insertion</option>
            <option value="deleted">deleted</option>
          </select>
        </div>
        <button onClick={handleFilter} disabled={loading}
          style={{ padding: "0 4px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "4px", cursor: loading ? "not-allowed" : "pointer", fontSize: "11px", fontWeight: "600", width: "40px", height: "28px", alignSelf: "flex-end", flexShrink: 0 }}>
          {loading ? "..." : "Filter"}
        </button>
        <button onClick={handleClear}
          style={{ padding: "0 4px", backgroundColor: "#6c757d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "11px", fontWeight: "600", width: "40px", height: "28px", alignSelf: "flex-end", flexShrink: 0 }}>
          Clear
        </button>
      </div>

      {/* TABLE */}
      <div style={{ flex: 1, border: "1px solid #dee2e6", borderRadius: "4px", overflow: "auto", backgroundColor: "#fff", maxHeight: "65%" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#666" }}>Loading...</div>
        ) : uploadedData.length === 0 ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#666", flexDirection: "column" }}>
            <div style={{ fontSize: "48px", marginBottom: "10px" }}>📊</div>
            <div>No uploaded data found</div>
            <div style={{ fontSize: "11px", color: "#999", marginTop: "5px" }}>User: {email}</div>
          </div>
        ) : (
          <table style={{ borderCollapse: "collapse", fontSize: "11px", width: "max-content", minWidth: "100%" }}>
            <thead>
              <tr>
                <th style={{ ...thFreeze(0),   width: "40px",  textAlign: "center" }}>#</th>
                <th style={{ ...thFreeze(40),  width: "100px", textAlign: "center" }}>Promo No</th>
                <th style={{ ...thFreeze(140), width: "100px", textAlign: "center" }}>SKU (C9)</th>
                <th style={{ ...thFreeze(240), width: "100px", textAlign: "center" }}>Start Date</th>
                <th style={{ ...thFreeze(340), width: "100px", textAlign: "center" }}>End Date</th>
                <th style={{ ...thFreeze(440), width: "100px", textAlign: "center" }}>Store Code</th>
                <th style={{ ...thFreeze(540), width: "100px", textAlign: "center" }}>Write Made</th>
                <th style={{ ...thFreeze(640), width: "100px", textAlign: "center", boxShadow: "3px 0 5px -2px rgba(0,0,0,0.15)", borderRight: "2px solid #adb5bd" }}>Date Made</th>
                <th style={{ ...thBase, width: "300px", textAlign: "center", position: "sticky", top: 0, zIndex: 10, backgroundColor: "#f8f9fa" }}>Promo Type</th>
                <th style={{ ...thBase, width: "300px", textAlign: "center", position: "sticky", top: 0, zIndex: 10, backgroundColor: "#f8f9fa" }}>Sheet Name</th>
              </tr>
            </thead>
            <tbody>
              {uploadedData.map((row, i) => {
                const bg = i % 2 === 0 ? "#ffffff" : "#f8f9fa";
                return (
                  <tr key={i}>
                    <td style={{ ...tdFreeze(0,   bg), width: "40px",  textAlign: "right"  }}>{i + 1}</td>
                    <td style={{ ...tdFreeze(40,  bg), width: "100px", textAlign: "right"  }}>{row.promono || "-"}</td>
                    <td style={{ ...tdFreeze(140, bg), width: "100px", textAlign: "right"  }}>{row.c9 || "-"}</td>
                    <td style={{ ...tdFreeze(240, bg), width: "100px", textAlign: "center" }}>{row.startdate || "-"}</td>
                    <td style={{ ...tdFreeze(340, bg), width: "100px", textAlign: "center" }}>{row.enddate || "-"}</td>
                    <td style={{ ...tdFreeze(440, bg), width: "100px", textAlign: "left"   }}>{row.storecode || "-"}</td>
                    <td style={{ ...tdFreeze(540, bg), width: "100px", textAlign: "left"   }}>{row.writemade || "-"}</td>
                    <td style={{ ...tdFreeze(640, bg), width: "100px", textAlign: "center", whiteSpace: "nowrap", boxShadow: "3px 0 5px -2px rgba(0,0,0,0.15)", borderRight: "2px solid #adb5bd" }}>{row.uploaddate || "-"}</td>
                    <td style={{ ...tdBase, width: "300px", textAlign: "left", backgroundColor: bg }}>{row.promotype || "-"}</td>
                    <td style={{ ...tdBase, width: "300px", textAlign: "left", backgroundColor: bg }}>{row.sheetname || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {uploadedData.length > 0 && (
        <div style={{ marginTop: "8px", padding: "8px 12px", backgroundColor: "#f8f9fa", borderRadius: "4px", fontSize: "11px", color: "#666" }}>
          Total Records: {uploadedData.length} | User: {email}
        </div>
      )}
    </div>
  );
}
