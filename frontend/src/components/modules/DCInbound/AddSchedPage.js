import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";

export default function AddSchedule({ data, onSelectPage }) {
  const [rows, setRows] = useState([]);
  const [existingRows, setExistingRows] = useState([]);
  const [skippedRows, setSkippedRows] = useState([]);
  const [skippedDisplayCount, setSkippedDisplayCount] = useState(5); // display 5 per batch
  const [vendorno, setVendorno] = useState("");
  const [dcAllowanceInfo, setDcAllowanceInfo] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    const storedInfo = localStorage.getItem("userInfo");
    if (storedInfo) {
      try {
        const parsed = JSON.parse(storedInfo);
        if (parsed.UserAccount) setVendorno(parsed.UserAccount);
      } catch (err) {
        console.error("Failed to parse userInfo", err);
      }
    }
  }, []);

  useEffect(() => {
    if (data?.dcallowanceDetails) {
      setDcAllowanceInfo(data.dcallowanceDetails);
    }
  }, [data?.dcallowanceDetails]);

  let timeIn = "";
  let timeOut = "";
  if (data?.time) {
    let parts = data.time.split(" to ");
    if (parts.length < 2) parts = data.time.split(" - ");
    timeIn = parts[0]?.trim() || "";
    timeOut = parts[1]?.trim() || "";
  }

  const handleLoadMoreSkipped = () => {
    setSkippedDisplayCount(prev => Math.min(prev + 5, skippedRows.length));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const dataX = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(dataX, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      const mappedRows = json.slice(1)
        .map(row => ({
          sku: row[0] || "",
          pono: row[1] || "",
          modelx: row[2] || "",
          qtyx: row[3] || 0,
          cbmx: row[4] || 0,
          truckno: row[5] || "",
          datecreated: row[6] || "",
          amendmentdate: row[7] || "",
          statusdate: row[8] || "",
          vendorno: vendorno || "",
        }))
        .filter(r => r.sku && r.pono && r.vendorno);

      if (mappedRows.length === 0) {
        setMessage("No valid rows found. Make sure SKU, PONO, and Vendor No exist.");
        return;
      }

      setRows(mappedRows);
      setMessage("Validating existing rows against database...");

      try {
        const validateRes = await fetch(
          "http://192.168.100.6:3001/api/validate-poreleased",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rows: mappedRows.map(r => ({ pono: r.pono, sku: r.sku, vendorno: r.vendorno })) })
          }
        );

        if (!validateRes.ok) {
          throw new Error(`HTTP error! status: ${validateRes.status}`);
        }

        const validateData = await validateRes.json();
        const existingFromBackend = validateData.validRows || [];
        const existingKeys = existingFromBackend.map(r => `${r.pono}_${r.sku}_${r.vendorno}`);

        const existing = mappedRows.filter(r => existingKeys.includes(`${r.pono}_${r.sku}_${r.vendorno}`));
        const skipped = mappedRows.filter(r => !existingKeys.includes(`${r.pono}_${r.sku}_${r.vendorno}`));

        setExistingRows(existing);
        setSkippedRows(skipped);
        setSkippedDisplayCount(5);

        if (existing.length === 0) {
          setMessage("No rows match existing records. Nothing to upload.");
          return;
        }

        // Upload only existing rows
        const formData = new FormData();
        const tempWorkbook = XLSX.utils.book_new();
        const tempSheetData = [
          ["SKU", "PONO", "Model", "Qty", "CBM", "Truck No", "Date Created", "Amendment Date", "Status Date", "VendorNo"],
          ...existing.map(r => [r.sku, r.pono, r.modelx, r.qtyx, r.cbmx, r.truckno, r.datecreated, r.amendmentdate, r.statusdate, r.vendorno])
        ];
        const tempSheet = XLSX.utils.aoa_to_sheet(tempSheetData);
        XLSX.utils.book_append_sheet(tempWorkbook, tempSheet, "Upload");
        const wbout = XLSX.write(tempWorkbook, { type: "array", bookType: "xlsx" });
        const blob = new Blob([wbout], { type: "application/octet-stream" });
        formData.append("file", blob, "upload_existing.xlsx");

        const uploadRes = await fetch(
          "http://192.168.100.6:3001/api/upload-poreleased",
          {
            method: "POST",
            body: formData
          }
        );

        if (!uploadRes.ok) {
          throw new Error(`HTTP error! status: ${uploadRes.status}`);
        }

        const uploadData = await uploadRes.json();
        setMessage(uploadData?.message || "Upload successful!");
      } catch (err) {
        console.error(err);
        setMessage(err.message || "Server error during upload.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div style={{ padding: "10px 20px", color: "white" }}>
      {/* Info header single line, compact */}
      <div style={{ marginBottom: "10px", fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {dcAllowanceInfo?.dcodex
          ? `DC: ${dcAllowanceInfo.dcodex} | ${dcAllowanceInfo.cbmxconsume} CBM per 1/2 hr. | ${dcAllowanceInfo.countx} ${dcAllowanceInfo.descx} before PO cancelled | ${dcAllowanceInfo.ctrlx} item remaining | Vendor: ${vendorno || "—"} | Date: ${data?.date || "—"} | Time: ${timeIn || "—"} - ${timeOut || "—"}`
          : "—"
        }
      </div>

      <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} style={{ marginBottom: "10px" }} />

      {message && <p style={{ marginTop: "10px", color: "#ff6b6b", fontSize: "12px" }}>{message}</p>}

      {/* Existing / Valid Rows */}
      {existingRows.length > 0 && (
        <div style={{ marginBottom: "15px" }}>
          <div style={{ marginBottom: "5px", fontWeight: "bold", fontSize: "12px", color: "#6bff6b" }}>
            ✅ Existing / Valid Rows
          </div>
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#222", fontSize: "12px" }}>
              <thead>
                <tr>
                  <th style={thStyle}>SKU</th>
                  <th style={thStyle}>PONO</th>
                  <th style={thStyle}>Model</th>
                  <th style={thStyle}>Qty</th>
                  <th style={thStyle}>CBM</th>
                  <th style={thStyle}>Truck No</th>
                  <th style={thStyle}>Date Created</th>
                  <th style={thStyle}>Amendment Date</th>
                  <th style={thStyle}>Status Date</th>
                </tr>
              </thead>
              <tbody>
                {existingRows.map((r, i) => (
                  <tr key={i}>
                    <td style={tdStyle}>{r.sku}</td>
                    <td style={tdStyle}>{r.pono}</td>
                    <td style={tdStyle}>{r.modelx}</td>
                    <td style={tdStyle}>{r.qtyx}</td>
                    <td style={tdStyle}>{r.cbmx}</td>
                    <td style={tdStyle}>{r.truckno}</td>
                    <td style={tdStyle}>{r.datecreated}</td>
                    <td style={tdStyle}>{r.amendmentdate}</td>
                    <td style={tdStyle}>{r.statusdate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Skipped / Not Existing Rows */}
      {skippedRows.length > 0 && (
        <div style={{ marginBottom: "15px" }}>
          <div style={{ marginBottom: "5px", fontWeight: "bold", fontSize: "12px", color: "#ff6b6b" }}>
            ❌ Skipped / Not Existing Rows
          </div>
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#111", fontSize: "12px" }}>
              <thead>
                <tr>
                  <th style={thStyle}>SKU</th>
                  <th style={thStyle}>PONO</th>
                  <th style={thStyle}>Model</th>
                  <th style={thStyle}>Qty</th>
                  <th style={thStyle}>CBM</th>
                  <th style={thStyle}>Truck No</th>
                  <th style={thStyle}>Date Created</th>
                  <th style={thStyle}>Amendment Date</th>
                  <th style={thStyle}>Status Date</th>
                </tr>
              </thead>
              <tbody>
                {skippedRows.slice(0, skippedDisplayCount).map((r, i) => (
                  <tr key={i}>
                    <td style={tdStyle}>{r.sku}</td>
                    <td style={tdStyle}>{r.pono}</td>
                    <td style={tdStyle}>{r.modelx}</td>
                    <td style={tdStyle}>{r.qtyx}</td>
                    <td style={tdStyle}>{r.cbmx}</td>
                    <td style={tdStyle}>{r.truckno}</td>
                    <td style={tdStyle}>{r.datecreated}</td>
                    <td style={tdStyle}>{r.amendmentdate}</td>
                    <td style={tdStyle}>{r.statusdate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {skippedDisplayCount < skippedRows.length && (
            <button
              onClick={handleLoadMoreSkipped}
              style={{ marginTop: "5px", padding: "5px 10px", fontSize: "12px" }}
            >
              Load More
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const thStyle = {
  border: "1px solid gray",
  padding: "4px",
  background: "#333",
  fontSize: "12px",
};

const tdStyle = {
  border: "1px solid gray",
  padding: "4px",
  textAlign: "center",
  fontSize: "12px",
};
