"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import API_CONFIG from "../../../../config/api.config.js";

export default function POReleasedPage() {
  const [allData, setAllData] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const fileInputRef = useRef(null);
  const observerRef = useRef(null);
  const lastRowRef = useRef(null);
  
  const ROWS_PER_PAGE = 20;
  
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}/${month}/${day}`;
    } catch {
      return dateStr;
    }
  };
  
  // Filters
  const [filters, setFilters] = useState({
    buyer: "", pono: "", skuno: "", status: "", canceldate: "", entrydate: "",
    expectedreceiptdate: "", location2: "", storename: "", itemdescription: "",
    qty: "", buycost: "", qtyreceived: "", vendorno: ""
  });

  const [showFilters, setShowFilters] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, allData]);

  useEffect(() => {
    loadMoreRows();
  }, [filteredData, page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_CONFIG.getBaseUrl()}/api/get-poreleased?limit=100000`);
      if (res.ok) {
        const result = await res.json();
        setAllData(result.rows || []);
        setPage(1);
      } else {
        alert('Failed to fetch data');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allData];
    
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        filtered = filtered.filter(row => 
          row[key]?.toString().toLowerCase().includes(filters[key].toLowerCase())
        );
      }
    });
    
    setFilteredData(filtered);
    setDisplayData([]);
    setPage(1);
    setHasMore(true);
  };

  const loadMoreRows = () => {
    const startIdx = 0;
    const endIdx = page * ROWS_PER_PAGE;
    const newData = filteredData.slice(startIdx, endIdx);
    setDisplayData(newData);
    setHasMore(endIdx < filteredData.length);
  };

  const handleObserver = useCallback((entries) => {
    const target = entries[0];
    if (target.isIntersecting && hasMore && !loading) {
      setPage(prev => prev + 1);
    }
  }, [hasMore, loading]);

  useEffect(() => {
    const option = {
      root: null,
      rootMargin: "20px",
      threshold: 0
    };
    const observer = new IntersectionObserver(handleObserver, option);
    observerRef.current = observer;
    
    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [handleObserver]);

  useEffect(() => {
    if (lastRowRef.current && observerRef.current) {
      observerRef.current.observe(lastRowRef.current);
    }
    return () => {
      if (lastRowRef.current && observerRef.current) {
        observerRef.current.unobserve(lastRowRef.current);
      }
    };
  }, [displayData]);

  const handleFilterChange = (column, value) => {
    setFilters(prev => ({ ...prev, [column]: value }));
  };

  const toggleFilter = (column) => {
    setShowFilters(prev => ({ ...prev, [column]: !prev[column] }));
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileSizeMB = file.size / 1024 / 1024;
    if (fileSizeMB > 10) {
      const proceed = confirm(
        `⚠️ Large file detected (${fileSizeMB.toFixed(2)} MB)\n\n` +
        `This may take up to 45 minutes to process.\n\n` +
        `Continue?`
      );
      if (!proceed) {
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const userEmail = localStorage.getItem('userInfo') 
        ? JSON.parse(localStorage.getItem('userInfo')).EmailAddress 
        : 'unknown@email.com';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2700000); // 45 minutes

      // Call backend directly to bypass Next.js proxy body size limit
      const backendUrl = 'http://192.168.100.6:3001';
      const response = await fetch(`${backendUrl}/api/upload-poreleased`, {
        method: 'POST',
        headers: {
          'x-user-email': userEmail
        },
        body: formData,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        const { inserted, updated, skipped } = result.results.unreceivedPO;
        alert(
          `✅ Upload successful!\n\n` +
          `Inserted: ${inserted}\n` +
          `Updated: ${updated}\n` +
          `Skipped: ${skipped}`
        );
        
        fetchData();
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div style={{ 
      padding: "10px", 
      color: "black", 
      backgroundColor: "white", 
      height: "calc(100vh - 20px)", 
      display: "flex", 
      flexDirection: "column", 
      overflow: "hidden" 
    }}>
      {/* Header */}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
        <h2 style={{ color: "black", margin: 0, fontSize: "14px", whiteSpace: "nowrap" }}>
          PO Released - Unreceived PO
        </h2>
        <input
          type="file"
          accept=".xlsx,.xls"
          ref={fileInputRef}
          onChange={handleFileUpload}
          disabled={uploading}
          style={{ fontSize: "11px" }}
        />
        {uploading && <span style={{ fontSize: "11px", color: "#666" }}>Uploading...</span>}
        <button
          onClick={fetchData}
          disabled={loading}
          style={{
            padding: "4px 12px",
            backgroundColor: "#17a2b8",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: "11px",
            height: "22px"
          }}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
        <span style={{ fontSize: "11px", color: "#666" }}>
          Showing {displayData.length} / {filteredData.length} of {allData.length} rows
        </span>
      </div>

      {/* DataGrid */}
      <div style={{ 
        flex: 1, 
        overflow: "auto", 
        border: "1px solid #ccc", 
        position: "relative",
        maxHeight: "calc(100vh - 150px)",
        height: "500px"
      }}>
        <table style={{ width: "max-content", minWidth: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
          <thead style={{ position: "sticky", top: 0, backgroundColor: "#f5f5f5", zIndex: 10 }}>
            <tr>
              {/* FROZEN COLUMNS - REDUCED */}
              <th style={{ ...frozenThStyle, left: "0px", width: "80px" }}>
                Buyer
                <button onClick={() => toggleFilter('buyer')} style={filterBtnStyle}>▼</button>
                {showFilters.buyer && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.buyer} onChange={(e) => handleFilterChange('buyer', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={{ ...frozenThStyle, left: "80px", width: "100px" }}>
                PO No
                <button onClick={() => toggleFilter('pono')} style={filterBtnStyle}>▼</button>
                {showFilters.pono && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.pono} onChange={(e) => handleFilterChange('pono', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={{ ...frozenThStyle, left: "180px", width: "100px" }}>
                SKU
                <button onClick={() => toggleFilter('skuno')} style={filterBtnStyle}>▼</button>
                {showFilters.skuno && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.skuno} onChange={(e) => handleFilterChange('skuno', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={{ ...frozenThStyle, left: "280px", width: "100px" }}>
                Vendor
                <button onClick={() => toggleFilter('vendorno')} style={filterBtnStyle}>▼</button>
                {showFilters.vendorno && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.vendorno} onChange={(e) => handleFilterChange('vendorno', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              
              {/* SCROLLABLE COLUMNS */}
              <th style={thStyle}>
                Status
                <button onClick={() => toggleFilter('status')} style={filterBtnStyle}>▼</button>
                {showFilters.status && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Cancel Date
                <button onClick={() => toggleFilter('canceldate')} style={filterBtnStyle}>▼</button>
                {showFilters.canceldate && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.canceldate} onChange={(e) => handleFilterChange('canceldate', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Entry Date
                <button onClick={() => toggleFilter('entrydate')} style={filterBtnStyle}>▼</button>
                {showFilters.entrydate && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.entrydate} onChange={(e) => handleFilterChange('entrydate', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Expected Date
                <button onClick={() => toggleFilter('expectedreceiptdate')} style={filterBtnStyle}>▼</button>
                {showFilters.expectedreceiptdate && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.expectedreceiptdate} onChange={(e) => handleFilterChange('expectedreceiptdate', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Location
                <button onClick={() => toggleFilter('location2')} style={filterBtnStyle}>▼</button>
                {showFilters.location2 && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.location2} onChange={(e) => handleFilterChange('location2', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Store
                <button onClick={() => toggleFilter('storename')} style={filterBtnStyle}>▼</button>
                {showFilters.storename && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.storename} onChange={(e) => handleFilterChange('storename', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Description
                <button onClick={() => toggleFilter('itemdescription')} style={filterBtnStyle}>▼</button>
                {showFilters.itemdescription && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.itemdescription} onChange={(e) => handleFilterChange('itemdescription', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Qty
                <button onClick={() => toggleFilter('qty')} style={filterBtnStyle}>▼</button>
                {showFilters.qty && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.qty} onChange={(e) => handleFilterChange('qty', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Buy Cost
                <button onClick={() => toggleFilter('buycost')} style={filterBtnStyle}>▼</button>
                {showFilters.buycost && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.buycost} onChange={(e) => handleFilterChange('buycost', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>
                Qty Received
                <button onClick={() => toggleFilter('qtyreceived')} style={filterBtnStyle}>▼</button>
                {showFilters.qtyreceived && (
                  <div style={filterDropdownStyle}>
                    <input type="text" value={filters.qtyreceived} onChange={(e) => handleFilterChange('qtyreceived', e.target.value)} placeholder="Filter..." style={filterInputStyle} />
                  </div>
                )}
              </th>
              <th style={thStyle}>Dept</th>
              <th style={thStyle}>Sub Dept</th>
              <th style={thStyle}>Class</th>
              <th style={thStyle}>Sub Class</th>
              <th style={thStyle}>PO Note 1</th>
              <th style={thStyle}>PO Note 2</th>
              <th style={thStyle}>PO Note 3</th>
              <th style={thStyle}>PO Mals</th>
              <th style={thStyle}>Total PO Retail</th>
              <th style={thStyle}>Unit Retail</th>
              <th style={thStyle}>Total PO Cost</th>
              <th style={thStyle}>IATRB4</th>
              <th style={thStyle}>Date Made</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="29" style={{ ...tdStyle, textAlign: "center", padding: "20px" }}>
                  Loading data...
                </td>
              </tr>
            ) : displayData.length > 0 ? (
              <>
                {displayData.map((row, idx) => (
                  <tr key={idx} ref={idx === displayData.length - 1 ? lastRowRef : null}>
                    {/* FROZEN COLUMNS */}
                    <td style={{ ...frozenTdStyle, left: "0px", width: "80px" }}>{row.buyer}</td>
                    <td style={{ ...frozenTdStyle, left: "80px", width: "100px" }}>{row.pono}</td>
                    <td style={{ ...frozenTdStyle, left: "180px", width: "100px" }}>{row.skuno}</td>
                    <td style={{ ...frozenTdStyle, left: "280px", width: "100px" }}>{row.vendorno}</td>
                    
                    {/* SCROLLABLE COLUMNS */}
                    <td style={tdStyle}>{row.status}</td>
                    <td style={tdStyle}>{formatDate(row.canceldate)}</td>
                    <td style={tdStyle}>{formatDate(row.entrydate)}</td>
                    <td style={tdStyle}>{formatDate(row.expectedreceiptdate)}</td>
                    <td style={tdStyle}>{row.location2}</td>
                    <td style={{ ...tdStyle, width: "200px" }}>{row.storename}</td>
                    <td style={{ ...tdStyle, width: "300px" }}>{row.itemdescription}</td>
                    <td style={tdStyle}>{row.qty}</td>
                    <td style={tdStyle}>{row.buycost}</td>
                    <td style={tdStyle}>{row.qtyreceived}</td>
                    <td style={tdStyle}>{row.dept}</td>
                    <td style={tdStyle}>{row.subdept}</td>
                    <td style={tdStyle}>{row.classx}</td>
                    <td style={tdStyle}>{row.subclassx}</td>
                    <td style={tdStyle}>{row.ponote1}</td>
                    <td style={tdStyle}>{row.ponote2}</td>
                    <td style={tdStyle}>{row.ponot3}</td>
                    <td style={tdStyle}>{row.pomals}</td>
                    <td style={tdStyle}>{row.totalporetail}</td>
                    <td style={tdStyle}>{row.unitretail}</td>
                    <td style={tdStyle}>{row.totalpocost}</td>
                    <td style={tdStyle}>{row.iatrb4}</td>
                    <td style={tdStyle}>{formatDate(row.datemade)}</td>
                    <td style={{ ...tdStyle, width: "200px" }}>{row.emailx}</td>
                    <td style={tdStyle}>{row.writemade}</td>
                  </tr>
                ))}
                {hasMore && (
                  <tr>
                    <td colSpan="29" style={{ ...tdStyle, textAlign: "center", padding: "10px", color: "#666" }}>
                      Loading more...
                    </td>
                  </tr>
                )}
              </>
            ) : (
              <tr>
                <td colSpan="29" style={{ ...tdStyle, textAlign: "center", padding: "20px", color: "#666" }}>
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle = {
  border: "1px solid #ccc",
  padding: "4px 6px",
  textAlign: "center",
  backgroundColor: "#f5f5f5",
  fontWeight: "bold",
  color: "black",
  fontSize: "11px",
  whiteSpace: "nowrap",
  height: "22px",
  position: "relative",
  minWidth: "80px"
};

const frozenThStyle = {
  ...thStyle,
  position: "sticky",
  backgroundColor: "#f5f5f5",
  zIndex: 5
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "4px 6px",
  color: "black",
  fontSize: "11px",
  height: "22px",
  minWidth: "80px",
  textAlign: "center"
};

const frozenTdStyle = {
  ...tdStyle,
  position: "sticky",
  backgroundColor: "white",
  zIndex: 4
};

const filterBtnStyle = {
  marginLeft: "4px",
  padding: "0 4px",
  fontSize: "9px",
  border: "none",
  background: "transparent",
  cursor: "pointer",
  color: "#666"
};

const filterDropdownStyle = {
  position: "absolute",
  top: "100%",
  left: 0,
  backgroundColor: "white",
  border: "1px solid #ccc",
  padding: "4px",
  zIndex: 100,
  minWidth: "150px",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
};

const filterInputStyle = {
  width: "100%",
  padding: "4px",
  fontSize: "11px",
  border: "1px solid #ccc",
  borderRadius: "2px"
};
