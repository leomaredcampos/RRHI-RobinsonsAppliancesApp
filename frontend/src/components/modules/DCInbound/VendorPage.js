import { useState, useEffect } from "react";
import API_CONFIG from "../../../../config/api.config.js";

export default function VendorPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    UserAccount: "",
    EmailAddress: "",
    companyx: "",
    contactno: "",
    usertype: "External",
    status: "Open",
    StoreCode: "8905",
    deptx: "Vendor",
    countx: 0,
    vendorstatus: "Active"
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
      fetchVendors();
    }
  }, [userInfo]);

  const fetchVendors = async () => {
    if (!userInfo?.EmailAddress) {
      console.log('No user email available');
      return;
    }

    setLoading(true);
    try {
      const url = `${API_CONFIG.getBaseUrl()}/api/vendors?writerEmail=${encodeURIComponent(userInfo.EmailAddress)}`;
      console.log('Fetching vendors with URL:', url);
      const res = await fetch(url, {
        headers: {
          'X-Writer-Email': userInfo.EmailAddress
        }
      });
      if (res.ok) {
        const data = await res.json();
        console.log('Vendors data:', data);
        setVendors(data.vendors || []);
      } else {
        const error = await res.json();
        console.error('Failed to fetch vendors:', error);
        alert(error.message || 'Failed to fetch vendors');
      }
    } catch (err) {
      console.error("Failed to fetch vendors:", err);
      alert('Failed to fetch vendors: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = async (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "UserAccount" && value) {
      try {
        const url = `${API_CONFIG.getBaseUrl()}/api/vendors/check/${value}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.companyx) {
            setFormData(prev => ({ ...prev, companyx: data.companyx }));
          }
        }
      } catch (err) {
        console.error("Failed to check user account:", err);
      }
    }
  };

  const handleAdd = async () => {
    if (!userInfo?.EmailAddress) {
      alert("User information not available");
      return;
    }

    if (!formData.UserAccount || !formData.EmailAddress || !formData.companyx || !formData.contactno) {
      alert("Please fill in all required fields");
      return;
    }
    
    try {
      const url = `${API_CONFIG.getBaseUrl()}/api/vendors`;
      const res = await fetch(url, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "X-Writer-Email": userInfo.EmailAddress,
          "X-Writer-Name": "Activation"
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        alert("Vendor added successfully");
        setFormData({
          UserAccount: "",
          EmailAddress: "",
          companyx: "",
          contactno: "",
          usertype: "External",
          status: "Open",
          StoreCode: "8905",
          deptx: "Vendor",
          countx: 0,
          vendorstatus: "Active"
        });
        setIsEditing(false);
        fetchVendors();
      } else {
        const error = await res.json();
        alert(error.message || "Failed to add vendor");
      }
    } catch (err) {
      console.error("Failed to add vendor:", err);
      alert("Failed to add vendor");
    }
  };

  const handleUpdate = async () => {
    if (!userInfo?.EmailAddress) {
      alert("User information not available");
      return;
    }

    if (!formData.UserAccount || !formData.EmailAddress || !formData.companyx || !formData.contactno) {
      alert("Please fill in all required fields");
      return;
    }

    if (!isEditing) {
      alert("No vendor selected for update");
      return;
    }
    
    try {
      const url = `${API_CONFIG.getBaseUrl()}/api/vendors/${formData.UserAccount}`;
      const res = await fetch(url, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "X-Writer-Email": userInfo.EmailAddress,
          "X-Writer-Name": "Update"
        },
        body: JSON.stringify({
          EmailAddress: formData.EmailAddress,
          companyx: formData.companyx,
          contactno: formData.contactno,
          status: formData.status,
          vendorstatus: formData.vendorstatus
        })
      });
      if (res.ok) {
        alert("Vendor updated successfully");
        setFormData({
          UserAccount: "",
          EmailAddress: "",
          companyx: "",
          contactno: "",
          usertype: "External",
          status: "Open",
          StoreCode: "8905",
          deptx: "Vendor",
          countx: 0,
          vendorstatus: "Active"
        });
        setIsEditing(false);
        fetchVendors();
      } else {
        const error = await res.json();
        alert(error.message || "Failed to update vendor");
      }
    } catch (err) {
      console.error("Failed to update vendor:", err);
      alert("Failed to update vendor");
    }
  };

  const handleCheckboxChange = (userAccount) => {
    setSelectedVendors(prev => {
      if (prev.includes(userAccount)) {
        return prev.filter(ua => ua !== userAccount);
      } else {
        return [...prev, userAccount];
      }
    });
  };

  const handleDeactivate = async () => {
    if (selectedVendors.length === 0) {
      alert("Please select vendors to deactivate");
      return;
    }

    if (!confirm(`Deactivate ${selectedVendors.length} vendor(s)?`)) {
      return;
    }

    try {
      const promises = selectedVendors.map(userAccount => {
        const vendor = vendors.find(v => v.UserAccount === userAccount);
        return fetch(`${API_CONFIG.getBaseUrl()}/api/vendors/${userAccount}`, {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "X-Writer-Email": userInfo.EmailAddress,
            "X-Writer-Name": "Deactivation"
          },
          body: JSON.stringify({
            EmailAddress: vendor.EmailAddress,
            companyx: vendor.companyx,
            contactno: vendor.contactno,
            status: "Open",
            vendorstatus: "Inactive"
          })
        });
      });

      await Promise.all(promises);
      alert("Vendors deactivated successfully");
      setSelectedVendors([]);
      fetchVendors();
    } catch (err) {
      console.error("Failed to deactivate vendors:", err);
      alert("Failed to deactivate vendors");
    }
  };

  const handleActivate = async () => {
    if (selectedVendors.length === 0) {
      alert("Please select vendors to activate");
      return;
    }

    if (!confirm(`Activate ${selectedVendors.length} vendor(s)?`)) {
      return;
    }

    try {
      const promises = selectedVendors.map(userAccount => {
        const vendor = vendors.find(v => v.UserAccount === userAccount);
        return fetch(`${API_CONFIG.getBaseUrl()}/api/vendors/${userAccount}`, {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "X-Writer-Email": userInfo.EmailAddress,
            "X-Writer-Name": "Activation"
          },
          body: JSON.stringify({
            EmailAddress: vendor.EmailAddress,
            companyx: vendor.companyx,
            contactno: vendor.contactno,
            status: "Open",
            vendorstatus: "Active"
          })
        });
      });

      await Promise.all(promises);
      alert("Vendors activated successfully");
      setSelectedVendors([]);
      fetchVendors();
    } catch (err) {
      console.error("Failed to activate vendors:", err);
      alert("Failed to activate vendors");
    }
  };

  const handleEdit = () => {
    if (selectedVendors.length === 0) {
      alert("Please select a vendor to edit");
      return;
    }

    if (selectedVendors.length > 1) {
      alert("Please select only one vendor to edit");
      return;
    }

    const vendor = vendors.find(v => v.UserAccount === selectedVendors[0]);
    if (vendor) {
      setFormData({
        UserAccount: vendor.UserAccount,
        EmailAddress: vendor.EmailAddress,
        companyx: vendor.companyx,
        contactno: vendor.contactno,
        usertype: vendor.usertype || "External",
        status: vendor.status || "Open",
        StoreCode: vendor.StoreCode || "8905",
        deptx: vendor.deptx || "Vendor",
        countx: vendor.countx || 0,
        vendorstatus: vendor.vendorstatus || "Active"
      });
      setIsEditing(true);
      setSelectedVendors([]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClear = () => {
    setFormData({
      UserAccount: "",
      EmailAddress: "",
      companyx: "",
      contactno: "",
      usertype: "External",
      status: "Open",
      StoreCode: "8905",
      deptx: "Vendor",
      countx: 0,
      vendorstatus: "Active"
    });
    setIsEditing(false);
  };

  const filteredVendors = vendors.filter((v) =>
    v.UserAccount?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.companyx?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hasActiveSelected = selectedVendors.some(ua => {
    const vendor = vendors.find(v => v.UserAccount === ua);
    return vendor?.vendorstatus === "Active";
  });

  const hasInactiveSelected = selectedVendors.some(ua => {
    const vendor = vendors.find(v => v.UserAccount === ua);
    return vendor?.vendorstatus === "Inactive";
  });

  return (
    <div style={{ padding: "10px", color: "black", backgroundColor: "white", height: "calc(100vh - 20px)", display: "flex", flexDirection: "column", overflow: "hidden", maxHeight: "100vh" }}>
      {/* HEADER ROW: Title + Search + Action Buttons */}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
        <h2 style={{ color: "black", margin: 0, fontSize: "14px", whiteSpace: "nowrap" }}>Vendor Management</h2>
        <input
          type="text"
          placeholder="Search vendors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "4px 6px",
            width: "300px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            color: "black",
            backgroundColor: "white",
            fontSize: "11px",
            height: "22px"
          }}
        />
        {selectedVendors.length > 0 && (
          <button
            onClick={handleEdit}
            style={{
              padding: "4px 12px",
              backgroundColor: "#17a2b8",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Edit
          </button>
        )}
        {hasActiveSelected && (
          <button
            onClick={handleDeactivate}
            style={{
              padding: "4px 12px",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Deactivate ({selectedVendors.length})
          </button>
        )}
        {hasInactiveSelected && (
          <button
            onClick={handleActivate}
            style={{
              padding: "4px 12px",
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Activate ({selectedVendors.length})
          </button>
        )}
      </div>
      
      {!userInfo ? (
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p style={{ fontSize: "11px" }}>Loading user information...</p>
        </div>
      ) : (
        <>
      {/* COMPACT FORM */}
      <div style={{ marginBottom: "6px", border: "1px solid #ccc", padding: "6px", borderRadius: "4px" }}>
        {/* ROW 1: User Account, Contact No, Clear, Add, Update */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto auto", gap: "6px", alignItems: "end", marginBottom: "6px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>User Account (Code)</label>
            <input
              type="text"
              name="UserAccount"
              value={formData.UserAccount}
              onChange={handleInputChange}
              disabled={isEditing}
              style={{ ...inputStyle, backgroundColor: isEditing ? "#f0f0f0" : "white" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>Contact No.</label>
            <input
              type="text"
              name="contactno"
              value={formData.contactno}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
          <button
            onClick={handleClear}
            style={{
              padding: "4px 12px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Clear
          </button>
          <button
            onClick={handleAdd}
            disabled={isEditing}
            style={{
              padding: "4px 12px",
              backgroundColor: isEditing ? "#9ca3af" : "#10b981",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: isEditing ? "not-allowed" : "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Add
          </button>
          <button
            onClick={handleUpdate}
            disabled={!isEditing}
            style={{
              padding: "4px 12px",
              backgroundColor: !isEditing ? "#9ca3af" : "#f59e0b",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: !isEditing ? "not-allowed" : "pointer",
              fontSize: "11px",
              height: "22px",
              whiteSpace: "nowrap"
            }}
          >
            Update
          </button>
        </div>
        
        {/* ROW 2: Email Address, Company Name */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>Email Address</label>
            <input
              type="email"
              name="EmailAddress"
              value={formData.EmailAddress}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "2px", fontWeight: "bold", fontSize: "11px" }}>Company Name</label>
            <input
              type="text"
              name="companyx"
              value={formData.companyx}
              onChange={handleInputChange}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* DATAGRID - WITH FROZEN COLUMNS */}
      <div style={{ flex: 1, overflow: "hidden", border: "1px solid #ccc", position: "relative", minHeight: "200px", maxHeight: "calc(90vh - 200px)" }}>
        {loading ? (
          <p style={{ color: "black", padding: "10px", fontSize: "11px" }}>Loading vendors...</p>
        ) : (
          <div style={{ overflowX: "auto", overflowY: "auto", height: "100%", width: "100%", maxHeight: "100%" }}>
            <table style={{ width: "max-content", minWidth: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
              <thead style={{ position: "sticky", top: 0, backgroundColor: "#f5f5f5", zIndex: 3 }}>
                <tr>
                  <th style={frozenThStyle}>
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedVendors(filteredVendors.map(v => v.UserAccount));
                        } else {
                          setSelectedVendors([]);
                        }
                      }}
                      checked={selectedVendors.length === filteredVendors.length && filteredVendors.length > 0}
                    />
                  </th>
                  <th style={{ ...frozenThStyle, left: "40px", width: "80px" }}>Code</th>
                  <th style={{ ...frozenThStyle, left: "120px", width: "300px" }}>Email Address</th>
                  <th style={{ ...thStyle, width: "300px" }}>Company Name</th>
                  <th style={{ ...thStyle, width: "80px" }}>Contact No.</th>
                  <th style={{ ...thStyle, width: "80px" }}>Vendor Status</th>
                  <th style={{ ...thStyle, width: "100px" }}>Action</th>
                  <th style={{ ...thStyle, width: "300px" }}>Action Taken By</th>
                  <th style={{ ...thStyle, width: "150px" }}>Date Made</th>
                </tr>
              </thead>
              <tbody>
                {filteredVendors.length > 0 ? (
                  filteredVendors.map((vendor, idx) => (
                    <tr key={idx} style={{ backgroundColor: vendor.vendorstatus === "Inactive" ? "#ffebee" : "white" }}>
                      <td style={frozenTdStyle}>
                        <input
                          type="checkbox"
                          checked={selectedVendors.includes(vendor.UserAccount)}
                          onChange={() => handleCheckboxChange(vendor.UserAccount)}
                        />
                      </td>
                      <td style={{ ...frozenTdStyle, left: "40px", width: "80px" }}>{vendor.UserAccount}</td>
                      <td style={{ ...frozenTdStyle, left: "120px", width: "300px" }}>{vendor.EmailAddress}</td>
                      <td style={{ ...tdStyle, width: "300px" }}>{vendor.companyx}</td>
                      <td style={{ ...tdStyle, width: "80px" }}>{vendor.contactno}</td>
                      <td style={{ ...tdStyle, width: "80px" }}>
                        <div style={{ whiteSpace: "normal", wordWrap: "break-word" }}>
                          <span style={{
                            padding: "2px 4px",
                            borderRadius: "3px",
                            backgroundColor: vendor.vendorstatus === "Active" ? "#d4edda" : "#f8d7da",
                            color: vendor.vendorstatus === "Active" ? "#155724" : "#721c24",
                            fontSize: "10px",
                            display: "inline-block"
                          }}>
                            {vendor.vendorstatus}
                          </span>
                        </div>
                      </td>
                      <td style={{ ...tdStyle, width: "100px" }}>{vendor.writermade || "-"}</td>
                      <td style={{ ...tdStyle, width: "300px" }}>{vendor.registraremail || "-"}</td>
                      <td style={{ ...tdStyle, width: "150px" }}>{vendor.datemade ? new Date(vendor.datemade).toLocaleString() : "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ ...tdStyle, textAlign: "center", color: "#666" }}>
                      No vendors found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}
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
  width: "40px"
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
  width: "40px"
};
