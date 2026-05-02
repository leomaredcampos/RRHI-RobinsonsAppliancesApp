import { useState, useEffect } from "react";
import API_CONFIG from "../../../../config/api.config.js";

export default function DCAllowancePage() {
  const [allowances, setAllowances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [formData, setFormData] = useState({
    countx: "",
    descx: "",
    cdmx: "",
    slotx: "",
    minduration: ""
  });

  useEffect(() => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (storedUserInfo) {
      const parsedUserInfo = JSON.parse(storedUserInfo);
      setUserInfo(parsedUserInfo);
      console.log('User info loaded:', parsedUserInfo);
    }
  }, []);

  useEffect(() => {
    if (userInfo?.EmailAddress) {
      fetchAllowances();
    }
  }, [userInfo]);

  const fetchAllowances = async () => {
    setLoading(true);
    try {
      const url = `${API_CONFIG.getBaseUrl()}/api/dcallowance`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        console.log('Allowances data:', data);
        setAllowances(data.allowances || []);
      } else {
        const error = await res.json();
        console.error('Failed to fetch allowances:', error);
        alert(error.message || 'Failed to fetch allowances');
      }
    } catch (err) {
      console.error("Failed to fetch allowances:", err);
      alert('Failed to fetch allowances: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAdd = async () => {
    if (!userInfo?.EmailAddress) {
      alert("User information not available");
      return;
    }

    if (!formData.countx || !formData.descx || !formData.cdmx || !formData.slotx || !formData.minduration) {
      alert("Please fill in all required fields");
      return;
    }

    const countx = parseFloat(formData.countx);
    const cdmx = parseFloat(formData.cdmx);
    const slotx = parseFloat(formData.slotx);
    const minduration = parseFloat(formData.minduration);

    if (isNaN(countx) || isNaN(cdmx) || isNaN(slotx) || isNaN(minduration)) {
      alert("No., CBM per slot, Number of slot, and Minimum duration must be valid numbers");
      return;
    }

    const ctrlx = cdmx * slotx;
    
    try {
      const url = `${API_CONFIG.getBaseUrl()}/api/dcallowance`;
      const res = await fetch(url, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          countx: countx,
          descx: formData.descx,
          cdmx: cdmx,
          slotx: slotx,
          ctrlx: ctrlx,
          minduration: minduration,
          emailx: userInfo.EmailAddress
        })
      });
      
      if (res.ok) {
        alert("Allowance added successfully");
        setFormData({
          countx: "",
          descx: "",
          cdmx: "",
          slotx: "",
          minduration: ""
        });
        fetchAllowances();
      } else {
        const error = await res.json();
        alert(error.message || "Failed to add allowance");
      }
    } catch (err) {
      console.error("Failed to add allowance:", err);
      alert("Failed to add allowance");
    }
  };

  return (
    <div style={{ padding: "10px", color: "black", backgroundColor: "white", height: "calc(100vh - 20px)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* HEADER + FORM */}
      <div style={{ marginBottom: "6px" }}>
        <h2 style={{ color: "black", margin: "0 0 6px 0", fontSize: "14px" }}>DC Allowance Management</h2>
        
        {/* FORM ROW */}
        <div style={{ display: "flex", gap: "6px", alignItems: "end", marginBottom: "6px" }}>
          <div style={{ width: "80px" }}>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>No.</label>
            <input
              type="text"
              name="countx"
              value={formData.countx}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
          
          <div style={{ width: "150px" }}>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>Description</label>
            <input
              type="text"
              name="descx"
              value={formData.descx}
              onChange={handleInputChange}
              placeholder="e.g., days, months, years"
              style={inputStyle}
            />
          </div>
          
          <div style={{ width: "100px" }}>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>CBM per slot</label>
            <input
              type="text"
              name="cdmx"
              value={formData.cdmx}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
          
          <div style={{ width: "100px" }}>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>Number of slot</label>
            <input
              type="text"
              name="slotx"
              value={formData.slotx}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
          
          <div style={{ width: "80px" }}>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>Minimum duration</label>
            <input
              type="text"
              name="minduration"
              value={formData.minduration}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
          
          <button
            onClick={handleAdd}
            style={{
              padding: "4px 12px",
              backgroundColor: "#10b981",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Add
          </button>
        </div>
      </div>
      
      {/* DATA GRID */}
      <div style={{ flex: 1, overflow: "hidden", border: "1px solid #ccc", position: "relative", maxHeight: "400px" }}>
        {loading ? (
          <p style={{ color: "black", padding: "10px", fontSize: "11px" }}>Loading allowances...</p>
        ) : (
          <div style={{ overflowX: "auto", overflowY: "auto", height: "100%", width: "100%", maxHeight: "100%" }}>
            <table style={{ width: "max-content", minWidth: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
              <thead style={{ position: "sticky", top: 0, backgroundColor: "#f5f5f5", zIndex: 3 }}>
                <tr>
                  <th style={frozenThStyle}>No.</th>
                  <th style={{ ...frozenThStyle, left: "80px", width: "150px" }}>Description</th>
                  <th style={{ ...frozenThStyle, left: "230px", width: "100px" }}>CBM per slot</th>
                  <th style={{ ...frozenThStyle, left: "330px", width: "100px" }}>Number of slot</th>
                  <th style={{ ...frozenThStyle, left: "430px", width: "100px" }}>Total CBM</th>
                  <th style={{ ...thStyle, width: "80px" }}>Minimum duration</th>
                  <th style={{ ...thStyle, width: "120px" }}>Date</th>
                  <th style={{ ...thStyle, width: "300px" }}>Added by</th>
                </tr>
              </thead>
              <tbody>
                {allowances.length > 0 ? (
                  allowances.map((allowance, idx) => (
                    <tr key={idx}>
                      <td style={frozenTdStyle}>{allowance.countx}</td>
                      <td style={{ ...frozenTdStyle, left: "80px", width: "150px" }}>{allowance.descx}</td>
                      <td style={{ ...frozenTdStyle, left: "230px", width: "100px" }}>{allowance.cdmx}</td>
                      <td style={{ ...frozenTdStyle, left: "330px", width: "100px" }}>{allowance.slotx}</td>
                      <td style={{ ...frozenTdStyle, left: "430px", width: "100px" }}>{allowance.ctrlx}</td>
                      <td style={{ ...tdStyle, width: "80px" }}>{allowance.minduration}</td>
                      <td style={{ ...tdStyle, width: "120px" }}>
                        {allowance.datemade ? new Date(allowance.datemade).toLocaleDateString() : "-"}
                      </td>
                      <td style={{ ...tdStyle, width: "300px" }}>{allowance.emailx || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ ...tdStyle, textAlign: "center", color: "#666" }}>
                      No allowances found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  padding: "4px 6px",
  width: "100%",
  border: "1px solid #ccc",
  borderRadius: "4px",
  color: "black",
  backgroundColor: "white",
  fontSize: "11px",
  height: "22px",
  boxSizing: "border-box"
};

const thStyle = {
  border: "1px solid #ccc",
  padding: "4px 6px",
  textAlign: "left",
  backgroundColor: "#f5f5f5",
  fontWeight: "bold",
  color: "black",
  fontSize: "11px",
  whiteSpace: "nowrap",
  height: "22px"
};

const frozenThStyle = {
  ...thStyle,
  position: "sticky",
  left: 0,
  backgroundColor: "#f5f5f5",
  zIndex: 2,
  width: "80px"
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "4px 6px",
  color: "black",
  fontSize: "11px",
  height: "22px"
};

const frozenTdStyle = {
  ...tdStyle,
  position: "sticky",
  left: 0,
  backgroundColor: "white",
  zIndex: 1,
  width: "80px"
};
