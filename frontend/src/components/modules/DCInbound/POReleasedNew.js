"use client";

import { useState, useRef } from "react";
import ExcelJS from "exceljs";
import API_CONFIG from "../../../../config/api.config.js";

export default function POReleasedPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extractedData, setExtractedData] = useState([]);
  const [saveCompleted, setSaveCompleted] = useState(false);
  const fileInputRef = useRef(null);

  const getUserEmail = () => {
    if (typeof window !== 'undefined') {
      try {
        const userInfoStr = localStorage.getItem("userInfo");
        if (userInfoStr) {
          const userInfo = JSON.parse(userInfoStr);
          if (userInfo.EmailAddress) return userInfo.EmailAddress;
        }
      } catch (err) {
        console.error("Error getting email:", err);
      }
    }
    return "unknown@email.com";
  };

  const handleFileSelect = async (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setExtractedData([]);
    setSaveCompleted(false);
    setLoading(true);

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(data);

      const sheet = workbook.getWorksheet('Unreceived PO');
      if (!sheet) {
        alert('Sheet "Unreceived PO" not found in Excel file!');
        setLoading(false);
        return;
      }

      // Read header row to map column names to positions
      const headerRow = sheet.getRow(1);
      const headerMap = {};
      const columnNameMap = {
        'buyer': 'buyer',
        'status': 'status',
        'canceldate': 'canceldate',
        'cancel date': 'canceldate',
        'entrydate': 'entrydate',
        'entry date': 'entrydate',
        'expectedreceiptdate': 'expectedreceiptdate',
        'expected receipt date': 'expectedreceiptdate',
        'expected date': 'expectedreceiptdate',
        'location2': 'location2',
        'location': 'location2',
        'storename': 'storename',
        'store name': 'storename',
        'store': 'storename',
        'pono': 'pono',
        'po no': 'pono',
        'po no.': 'pono',
        'skuno': 'skuno',
        'sku no': 'skuno',
        'sku no.': 'skuno',
        'sku': 'skuno',
        'itemdescription': 'itemdescription',
        'item description': 'itemdescription',
        'description': 'itemdescription',
        'qty': 'qty',
        'buycost': 'buycost',
        'buy cost': 'buycost',
        'qtyreceived': 'qtyreceived',
        'qty received': 'qtyreceived',
        'vendorno': 'vendorno',
        'vendor no': 'vendorno',
        'vendor no.': 'vendorno',
        'vendor': 'vendorno',
        'dept': 'dept',
        'subdept': 'subdept',
        'sub-dept': 'subdept',
        'sub dept': 'subdept',
        'classx': 'classx',
        'class': 'classx',
        'subclassx': 'subclassx',
        'sub-class': 'subclassx',
        'sub class': 'subclassx',
        'ponote1': 'ponote1',
        'po note 1': 'ponote1',
        'ponote2': 'ponote2',
        'po note 2': 'ponote2',
        'ponot3': 'ponot3',
        'pomals': 'pomals',
        'totalporetail': 'totalporetail',
        'total po retail': 'totalporetail',
        'unitretail': 'unitretail',
        'unit retail': 'unitretail',
        'totalpocost': 'totalpocost',
        'total po cost': 'totalpocost',
        'iatrb4': 'iatrb4'
      };

      headerRow.eachCell((cell, colNumber) => {
        const headerValue = cell.value ? String(cell.value).trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ') : '';
        if (columnNameMap[headerValue]) {
          headerMap[columnNameMap[headerValue]] = colNumber;
        }
      });
      
      console.log('📋 Header mapping found:', Object.keys(headerMap).length, 'columns');
      console.log('📋 Mapped columns:', headerMap);

      const extracted = [];
      const maxRows = Math.min(sheet.rowCount, 1000);

      for (let rowNumber = 2; rowNumber <= maxRows; rowNumber++) {
        const row = sheet.getRow(rowNumber);
        const data = {};

        for (const [dbCol, colNumber] of Object.entries(headerMap)) {
          const cell = row.getCell(colNumber);
          data[dbCol] = cell.value !== null && cell.value !== undefined ? String(cell.value).trim() : null;
        }

        const { pono, skuno, vendorno, buyer, location2 } = data;
        if (pono && skuno && vendorno && buyer && location2) {
          extracted.push(data);
        }
      }

      setExtractedData(extracted);
      alert(`Extracted ${extracted.length} rows from "Unreceived PO" sheet`);
    } catch (error) {
      console.error('Error:', error);
      alert(`Error loading file: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (extractedData.length === 0) {
      alert('No data to save!');
      return;
    }

    setLoading(true);

    try {
      const userEmail = getUserEmail();
      
      const response = await fetch(`http://192.168.100.6:3001/api/save-unreceived-po`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: extractedData,
          email: userEmail
        })
      });

      const result = await response.json();

      if (result.success) {
        alert(`Success!\n\nInserted: ${result.inserted}\nUpdated: ${result.updated}\nSkipped: ${result.skipped}`);
        setSaveCompleted(true);
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error('Save error:', error);
      alert(`Save failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setExtractedData([]);
    setSaveCompleted(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div style={{ padding: "20px", fontSize: "12px", color: "black" }}>
      {/* Upload Controls */}
      <div style={{ marginBottom: "10px", display: "flex", gap: "10px", alignItems: "center" }}>
        <input
          type="file"
          accept=".xlsx,.xls"
          ref={fileInputRef}
          onChange={handleFileSelect}
          style={{ background: "white", color: "black", border: "1px solid #ccc" }}
        />
        <button
          onClick={handleSave}
          disabled={loading || extractedData.length === 0 || saveCompleted}
          style={{
            padding: "5px 15px",
            cursor: (loading || extractedData.length === 0 || saveCompleted) ? "not-allowed" : "pointer",
            fontSize: "12px",
            background: (loading || extractedData.length === 0 || saveCompleted) ? "#ccc" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "3px",
          }}
        >
          {loading ? "Processing..." : "Save to Database"}
        </button>
        <button
          onClick={handleClear}
          style={{
            padding: "5px 15px",
            cursor: "pointer",
            fontSize: "12px",
            background: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "3px",
          }}
        >
          Clear
        </button>
        <span style={{ marginLeft: "10px", color: "#666" }}>
          {extractedData.length > 0 && `${extractedData.length} rows extracted`}
        </span>
      </div>

      {/* Data Grid */}
      <div style={{ border: "1px solid #ccc", borderRadius: "6px", height: "500px", overflowY: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ position: "sticky", top: 0, background: "#f5f5f5", color: "black" }}>
            <tr>
              <th style={thStyle}>Buyer</th>
              <th style={thStyle}>PO No</th>
              <th style={thStyle}>SKU</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Cancel Date</th>
              <th style={thStyle}>Entry Date</th>
              <th style={thStyle}>Expected Date</th>
              <th style={thStyle}>Location</th>
              <th style={thStyle}>Store</th>
              <th style={thStyle}>Description</th>
              <th style={thStyle}>Qty</th>
              <th style={thStyle}>Buy Cost</th>
              <th style={thStyle}>Qty Received</th>
              <th style={thStyle}>Vendor</th>
              <th style={thStyle}>Dept</th>
              <th style={thStyle}>Sub Dept</th>
              <th style={thStyle}>Class</th>
            </tr>
          </thead>
          <tbody>
            {extractedData.map((row, idx) => (
              <tr key={idx}>
                <td style={tdStyle}>{row.buyer}</td>
                <td style={tdStyle}>{row.pono}</td>
                <td style={tdStyle}>{row.skuno}</td>
                <td style={tdStyle}>{row.status}</td>
                <td style={tdStyle}>{row.canceldate}</td>
                <td style={tdStyle}>{row.entrydate}</td>
                <td style={tdStyle}>{row.expectedreceiptdate}</td>
                <td style={tdStyle}>{row.location2}</td>
                <td style={tdStyle}>{row.storename}</td>
                <td style={tdStyle}>{row.itemdescription}</td>
                <td style={tdStyleRight}>{row.qty}</td>
                <td style={tdStyleRight}>{row.buycost}</td>
                <td style={tdStyleRight}>{row.qtyreceived}</td>
                <td style={tdStyle}>{row.vendorno}</td>
                <td style={tdStyle}>{row.dept}</td>
                <td style={tdStyle}>{row.subdept}</td>
                <td style={tdStyle}>{row.classx}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {extractedData.length === 0 && (
          <div style={{ textAlign: "center", padding: "50px", color: "#999" }}>
            Upload an Excel file to preview data
          </div>
        )}
      </div>
    </div>
  );
}

const thStyle = {
  border: "1px solid #ccc",
  padding: "6px",
  textAlign: "center",
  fontWeight: "bold",
  fontSize: "12px",
  background: "#f5f5f5",
  color: "black",
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "5px",
  textAlign: "center",
  fontSize: "12px",
  color: "black",
  background: "white",
};

const tdStyleRight = { ...tdStyle, textAlign: "right" };
