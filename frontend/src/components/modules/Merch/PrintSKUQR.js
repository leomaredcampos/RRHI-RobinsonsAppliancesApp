"use client";
import React, { useEffect, useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import API_CONFIG from "../../../../config/api.config.js";

const BACKEND_URL = API_CONFIG.getBaseUrl();

export default function PrintSKUQR({ userInfo }) {
  const [c4000Options, setC4000Options] = useState([]);
  const [selectedC4000, setSelectedC4000] = useState([]);
  const [c9Options, setC9Options] = useState([]);
  const [selectedC9, setSelectedC9] = useState([]);
  const [loading, setLoading] = useState(false);
  const [c4000Filter, setC4000Filter] = useState("");
  const [c9Filter, setC9Filter] = useState("");
  const [showC4000Dropdown, setShowC4000Dropdown] = useState(false);
  const [showC9Dropdown, setShowC9Dropdown] = useState(false);
  const c4000Ref = useRef(null);
  const c9Ref = useRef(null);
  const printRef = useRef(null);

  const storeCode = userInfo?.StoreCode || "";

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (c4000Ref.current && !c4000Ref.current.contains(e.target)) {
        setShowC4000Dropdown(false);
        setC4000Filter("");
      }
      if (c9Ref.current && !c9Ref.current.contains(e.target)) {
        setShowC9Dropdown(false);
        setC9Filter("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Fetch c4000 options on mount
  useEffect(() => {
    fetchC4000Options();
  }, []);

  // Fetch c9 options when c4000 changes
  useEffect(() => {
    fetchC9Options();
    // Remove c9 selections that are no longer valid
    if (selectedC4000.length > 0) {
      setSelectedC9([]);
    }
  }, [selectedC4000]);

  const fetchC4000Options = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (storeCode) params.append("storeCode", storeCode);
      const res = await fetch(`${BACKEND_URL}/api/pia-qr/c4000-options?${params}`);
      const data = await res.json();
      if (data.success) setC4000Options(data.options || []);
    } catch (err) {
      console.error("Failed to fetch c4000:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchC9Options = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (storeCode) params.append("storeCode", storeCode);
      if (selectedC4000.length > 0) params.append("c4000", selectedC4000.join(","));
      const res = await fetch(`${BACKEND_URL}/api/pia-qr/c9-options?${params}`);
      const data = await res.json();
      if (data.success) {
        const newOptions = data.options || [];
        setC9Options(newOptions);
        // Keep only selected c9 that still exist in new options
        setSelectedC9(prev => prev.filter(v => newOptions.includes(v)));
      }
    } catch (err) {
      console.error("Failed to fetch c9:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleC4000 = (val) => {
    setSelectedC4000(prev =>
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  const toggleC9 = (val) => {
    setSelectedC9(prev =>
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  const handlePrint = () => {
    const printContent = printRef.current?.innerHTML;
    if (!printContent) return;
    const win = window.open("", "_blank");
    win.document.write(`
      <html>
        <head>
          <title>SKU QR Codes</title>
          <style>
            @page { size: letter; margin: 10mm; }
            body { margin: 0; font-family: Arial, sans-serif; }
            .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
            .qr-item { display: flex; flex-direction: column; align-items: center; padding: 6px; border: 1px solid #ccc; border-radius: 4px; }
            .qr-label { font-size: 9px; text-align: center; margin-top: 4px; word-break: break-all; max-width: 100px; }
          </style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  // Determine which c9 to display
  const displayC9 = selectedC9.length > 0 ? selectedC9 : c9Options;

  const filteredC4000 = c4000Options.filter(v =>
    v.toLowerCase().includes(c4000Filter.toLowerCase())
  );
  const filteredC9 = c9Options.filter(v =>
    v.toLowerCase().includes(c9Filter.toLowerCase())
  );

  return (
    <div style={{ padding: "10px", color: "black", backgroundColor: "white", height: "calc(100vh - 20px)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* HEADER */}
      <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", marginBottom: "8px", flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: "14px", whiteSpace: "nowrap" }}>Print SKU QR Code</h2>

        {/* C4000 COMBO BOX */}
        <div ref={c4000Ref} style={{ position: "relative", minWidth: "180px" }}>
          <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "2px", color: "#495057" }}>
            Category {selectedC4000.length > 0 && `— ${selectedC4000.length} selected`}
          </div>
          <div
            onClick={() => setShowC4000Dropdown(v => !v)}
            style={{ padding: "4px 6px", border: "1px solid #ccc", borderRadius: "4px", fontSize: "11px", cursor: "pointer", backgroundColor: "white", height: "22px", display: "flex", alignItems: "center" }}
          >
            {selectedC4000.length === 0 ? <span style={{ color: "#999" }}>All categories</span> : <span>{selectedC4000.length} selected</span>}
          </div>
          {showC4000Dropdown && (
            <div style={{ position: "absolute", top: "100%", left: 0, zIndex: 1000, backgroundColor: "white", border: "1px solid #ccc", borderRadius: "4px", minWidth: "220px", maxHeight: "250px", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
              <input autoFocus type="text" value={c4000Filter} onChange={e => setC4000Filter(e.target.value)}
                placeholder="Type to filter..." style={{ padding: "4px 6px", fontSize: "11px", border: "none", borderBottom: "1px solid #eee", outline: "none" }} />
              {selectedC4000.length > 0 && (
                <div onClick={() => setSelectedC4000([])} style={{ padding: "4px 8px", fontSize: "11px", color: "#dc3545", cursor: "pointer", borderBottom: "1px solid #eee" }}>
                  Clear All
                </div>
              )}
              <div style={{ overflowY: "auto", maxHeight: "200px" }}>
                <div onClick={() => setSelectedC4000(c4000Options)}
                  style={{ padding: "5px 8px", fontSize: "11px", cursor: "pointer", backgroundColor: selectedC4000.length === c4000Options.length && c4000Options.length > 0 ? "#e0e0e0" : "white", display: "flex", alignItems: "center", gap: "6px", fontWeight: "600", borderBottom: "1px solid #eee" }}>
                  <input type="checkbox" checked={selectedC4000.length === c4000Options.length && c4000Options.length > 0} onChange={() => null} />
                  Select All
                </div>
                {filteredC4000.map((val, i) => (
                  <div key={i} onClick={() => toggleC4000(val)}
                    style={{ padding: "5px 8px", fontSize: "11px", cursor: "pointer", backgroundColor: selectedC4000.includes(val) ? "#e0e0e0" : "white", display: "flex", alignItems: "center", gap: "6px" }}>
                    <input type="checkbox" checked={selectedC4000.includes(val)} onChange={() => null} />
                    {val}
                  </div>
                ))}
                {filteredC4000.length === 0 && <div style={{ padding: "8px", fontSize: "11px", color: "#999" }}>No matches</div>}
              </div>
            </div>
          )}
        </div>

        {/* C9 COMBO BOX */}
        <div ref={c9Ref} style={{ position: "relative", minWidth: "180px" }}>
          <div style={{ fontSize: "10px", fontWeight: "600", marginBottom: "2px", color: "#495057" }}>
            SKU {selectedC9.length > 0 && `— ${selectedC9.length} selected`}
          </div>
          <div
            onClick={() => setShowC9Dropdown(v => !v)}
            style={{ padding: "4px 6px", border: "1px solid #ccc", borderRadius: "4px", fontSize: "11px", cursor: "pointer", backgroundColor: "white", height: "22px", display: "flex", alignItems: "center" }}
          >
            {selectedC9.length === 0 ? <span style={{ color: "#999" }}>All SKUs ({c9Options.length})</span> : <span>{selectedC9.length} selected</span>}
          </div>
          {showC9Dropdown && (
            <div style={{ position: "absolute", top: "100%", left: 0, zIndex: 1000, backgroundColor: "white", border: "1px solid #ccc", borderRadius: "4px", minWidth: "220px", maxHeight: "250px", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 4px 8px rgba(0,0,0,0.1)" }}>
              <input autoFocus type="text" value={c9Filter} onChange={e => setC9Filter(e.target.value)}
                placeholder="Type to filter..." style={{ padding: "4px 6px", fontSize: "11px", border: "none", borderBottom: "1px solid #eee", outline: "none" }} />
              {selectedC9.length > 0 && (
                <div onClick={() => setSelectedC9([])} style={{ padding: "4px 8px", fontSize: "11px", color: "#dc3545", cursor: "pointer", borderBottom: "1px solid #eee" }}>
                  Clear All
                </div>
              )}
              <div style={{ overflowY: "auto", maxHeight: "200px" }}>
                <div onClick={() => setSelectedC9(c9Options)}
                  style={{ padding: "5px 8px", fontSize: "11px", cursor: "pointer", backgroundColor: selectedC9.length === c9Options.length && c9Options.length > 0 ? "#e0e0e0" : "white", display: "flex", alignItems: "center", gap: "6px", fontWeight: "600", borderBottom: "1px solid #eee" }}>
                  <input type="checkbox" checked={selectedC9.length === c9Options.length && c9Options.length > 0} onChange={() => null} />
                  Select All
                </div>
                {filteredC9.map((val, i) => (
                  <div key={i} onClick={() => toggleC9(val)}
                    style={{ padding: "5px 8px", fontSize: "11px", cursor: "pointer", backgroundColor: selectedC9.includes(val) ? "#e0e0e0" : "white", display: "flex", alignItems: "center", gap: "6px" }}>
                    <input type="checkbox" checked={selectedC9.includes(val)} onChange={() => null} />
                    {val}
                  </div>
                ))}
                {filteredC9.length === 0 && <div style={{ padding: "8px", fontSize: "11px", color: "#999" }}>No matches</div>}
              </div>
            </div>
          )}
        </div>

        {/* PRINT BUTTON */}
        <button
          onClick={handlePrint}
          disabled={displayC9.length === 0}
          style={{ padding: "4px 14px", backgroundColor: displayC9.length === 0 ? "#e9ecef" : "#007bff", color: displayC9.length === 0 ? "#6c757d" : "white", border: "none", borderRadius: "4px", cursor: displayC9.length === 0 ? "not-allowed" : "pointer", fontSize: "11px", height: "22px", marginTop: "14px" }}
        >
          Print ({displayC9.length})
        </button>
      </div>

      {/* QR PREVIEW GRID */}
      <div style={{ flex: 1, overflow: "auto", border: "1px solid #dee2e6", borderRadius: "4px", padding: "10px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "20px", fontSize: "11px", color: "#999" }}>Loading...</div>
        ) : displayC9.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px", fontSize: "11px", color: "#999" }}>No SKUs to display</div>
        ) : (
          <div ref={printRef}>
            <div className="grid" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "8px" }}>
              {displayC9.map((sku, i) => (
                <div key={i} className="qr-item" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "6px", border: "1px solid #ccc", borderRadius: "4px" }}>
                  <QRCodeSVG value={sku} size={90} />
                  <div className="qr-label" style={{ fontSize: "9px", textAlign: "center", marginTop: "4px", wordBreak: "break-all", maxWidth: "100px" }}>
                    {sku}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

