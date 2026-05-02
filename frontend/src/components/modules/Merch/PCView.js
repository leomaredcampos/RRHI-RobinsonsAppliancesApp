// FRONTEND - PCView.js (Main Entry Point)
// MODIFIED: Removed initial fetchData, now triggered by FilterBar

import React, { useEffect, useRef, useState } from "react";
import API_CONFIG from '../../../../config/api.config.js';
import useUserInfo from '../../../hooks/PIAPCView/useUserInfo';
import usePCData from '../../../hooks/PIAPCView/usePCData';
import usePrint from '../../../hooks/PIAPCView/usePrint';
import FilterBar from '../../../hooks/PIAPCView/FilterBar';
import { TableHeader, TableRow } from '../../../hooks/PIAPCView/TableComponents';
import { 
  VISIBLE_ROWS, 
  SCROLL_THRESHOLD, 
  MIN_FETCH_INTERVAL, 
  MODULE_NAME,
  PORTRAIT_WIDTH_THRESHOLD,
  isPortraitMode,
  getColumnWidths,
  rowHeight
} from '../../../hooks/PIAPCView/constants';

const PCView = () => {
  // ========== CUSTOM HOOKS ==========
  const user = useUserInfo();
  const pcData = usePCData();
  const print = usePrint();

  // ========== PORTRAIT MODE STATE ==========
  const [isPortrait, setIsPortrait] = useState(false);

  // ========== LOCAL STATE / REFS ==========
  const tableContainerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const isFetchingRef = useRef(false);

  // ========== DERIVED VALUES ==========
  const deptType = user.deptType;
  const columnWidths = getColumnWidths(deptType, isPortrait);
  const totalTableWidth = Object.values(columnWidths).reduce((a, b) => a + b, 0);

  // ========== PORTRAIT MODE DETECTION ==========
  useEffect(() => {
    setIsPortrait(isPortraitMode());
    const handleResize = () => setIsPortrait(isPortraitMode());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ========== SCROLL HANDLER (infinite loading) ==========
  useEffect(() => {
    const container = tableContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

      scrollTimeoutRef.current = setTimeout(() => {
        if (pcData.loading || pcData.loadingMore || isFetchingRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = container;
        const isNearBottom = scrollHeight - (scrollTop + clientHeight) <= SCROLL_THRESHOLD;
        const hasMoreRecords = pcData.allData.length < pcData.totalRecords;

        if (isNearBottom && hasMoreRecords) {
          const nextPage = Math.floor(pcData.allData.length / VISIBLE_ROWS) + 1;
          console.log(`⬇️ Near bottom, loading next ${VISIBLE_ROWS} records (page ${nextPage})`);
          isFetchingRef.current = true;
          pcData.fetchData(nextPage, true).finally(() => {
            setTimeout(() => { isFetchingRef.current = false; }, 500);
          });
        }
      }, 500);
    };

    container.addEventListener("scroll", handleScroll);
    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [pcData.allData.length, pcData.totalRecords, pcData.loading, pcData.loadingMore, pcData.fetchData]);

  // ========== INITIAL LOAD ==========
  useEffect(() => {
    user.fetchUserInfo();
    pcData.fetchFilterOptions();
    // ✅ REMOVED: pcData.fetchData(1, false);
    // Initial data fetch will be triggered by FilterBar after setting store code
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ========== RENDER ==========
  return (
    <div style={{ 
      padding: "10px",
      fontFamily: "'Robinsons', sans-serif !important",
      fontSize: "11px",
      backgroundColor: "#f5f5f5",
      minHeight: "100vh",
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* MAIN CONTAINER - NOW FULL WIDTH */}
      <div style={{ 
        width: "100%",
        margin: "0 auto",
        backgroundColor: "white",
        borderRadius: "6px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
        padding: isPortrait ? "5px" : "10px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        height: isPortrait ? "calc(100vh - 20px)" : "auto",
      }}>
        {/* HEADER - HIDDEN IN PORTRAIT MODE */}
        {!isPortrait && (
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            marginBottom: "10px",
            paddingBottom: "10px",
            borderBottom: "1px solid #dee2e6",
            fontFamily: "'Robinsons', sans-serif !important",
            textAlign: "center"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <img 
                src="/RA.png" 
                alt="Logo" 
                style={{ height: "40px", width: "auto" }}
              />
              <div style={{ textAlign: "left" }}>
                <h3 style={{ fontSize: isPortrait ? "10px" : "14px", fontWeight: "bold", color: "#333", margin: 0, fontFamily: "'Robinsons', sans-serif !important" }}>
                  📊 Print tagging - OPTIMIZED INFINITE SCROLL (50 records/batch)
                </h3>
                <div style={{ fontSize: isPortrait ? "8px" : "9px", color: "#666", marginTop: "2px", fontFamily: "'Robinsons', sans-serif !important" }}>
                  {deptType === "Store" 
                    ? `Store Department Mode • ${pcData.allData.length} records loaded • Store: ${user.userStoreCode || 'Not set'} • Scroll to load more` 
                    : `Optimized Scroll Mode • ${pcData.allData.length} records loaded • Scroll to load more`}
                  {isPortrait && <span style={{ marginLeft: "5px", color: "#007bff" }}>📱 Portrait Mode</span>}
                </div>
              </div>
            </div>
            
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              <div style={{ 
                backgroundColor: "#f8f9fa", 
                padding: "4px 8px",
                borderRadius: "3px",
                border: "1px solid #dee2e6",
                minWidth: "120px",
                fontFamily: "'Robinsons', sans-serif !important",
                textAlign: "center"
              }}>
                <div style={{ color: "#333", textAlign: "center" }}>
                  <div style={{ fontSize: "10px", fontWeight: "600", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>
                    Records: <strong style={{ color: "#007bff" }}>{pcData.allData.length}</strong> of <strong>{pcData.totalRecords}</strong>
                  </div>
                  <div style={{ fontSize: "9px", color: "#666", marginTop: "1px", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>
                    Page <strong>{pcData.currentPage}</strong> • {VISIBLE_ROWS} per batch
                  </div>
                </div>
              </div>
              
              <div style={{ display: "flex", gap: "4px", justifyContent: "center" }}>
                <button
                  onClick={pcData.handleRefresh}
                  disabled={pcData.loading}
                  style={{
                    padding: "3px 8px",
                    backgroundColor: pcData.loading ? "#eee" : "#28a745",
                    color: pcData.loading ? "#999" : "white",
                    border: "none",
                    borderRadius: "2px",
                    cursor: pcData.loading ? "not-allowed" : "pointer",
                    fontSize: "9px",
                    fontFamily: "'Robinsons', sans-serif !important",
                    fontWeight: "500",
                    minWidth: "60px",
                    textAlign: "center"
                  }}
                >
                  {pcData.loading ? "..." : "🔄 Refresh"}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Error display */}
        {pcData.error && (
          <div style={{
            marginBottom: "10px",
            padding: "5px",
            backgroundColor: "#f8d7da",
            color: "#721c24",
            fontSize: "10px",
            fontFamily: "'Robinsons', sans-serif !important",
            borderRadius: "3px",
            border: "1px solid #f5c6cb",
            textAlign: "center"
          }}>
            ⚠️ Error: {pcData.error}
            {pcData.error.includes('Connection lost') && (
              <button 
                onClick={() => window.location.reload()}
                style={{
                  marginLeft: "10px",
                  padding: "2px 6px",
                  fontSize: "8px",
                  fontFamily: "'Robinsons', sans-serif !important",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "2px",
                  cursor: "pointer",
                  textAlign: "center"
                }}
              >
                🔄 Refresh Page
              </button>
            )}
            <button 
              onClick={pcData.testConnection}
              style={{
                marginLeft: "10px",
                padding: "2px 6px",
                fontSize: "8px",
                fontFamily: "'Robinsons', sans-serif !important",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "2px",
                cursor: "pointer",
                textAlign: "center"
              }}
            >
              Test Connection
            </button>
          </div>
        )}
        
        {/* Print status message */}
        {print.printMode && (
          <div style={{
            marginBottom: "10px",
            padding: "8px",
            backgroundColor: "#fff3cd",
            border: "1px solid #ffeaa7",
            borderRadius: "4px",
            fontSize: "10px",
            fontFamily: "'Robinsons', sans-serif !important",
            color: "#856404",
            textAlign: "center"
          }}>
            ⏳ Preparing {print.printMode === 'big' ? 'BIG' : 'SMALL'} product tag print... 
            {print.selectedRowForPrint && (
              <span style={{ marginLeft: "10px", fontFamily: "'Robinsons', sans-serif !important" }}>
                Product: {print.selectedRowForPrint.c9 || print.selectedRowForPrint.promono || 'Loading...'}
              </span>
            )}
          </div>
        )}
        
        {/* Filter Bar with dynamic record count */}
        <FilterBar
          user={user}
          filters={pcData}
          loading={pcData.loading}
          onApply={pcData.applyFilters}
          onClearFiltersOnly={pcData.clearFiltersOnly}
          onClearAll={pcData.clearAllFilters}
          onRefresh={pcData.handleRefresh}
          isPortrait={isPortrait}
          recordCount={pcData.allData.length}
          totalRecords={pcData.totalRecords}
          currentPage={pcData.currentPage}
          rowsPerBatch={VISIBLE_ROWS}
        />
        
        {/* ===== TABLE CONTAINER - NOW FULL WIDTH ===== */}
        <div style={{ 
          height: isPortrait ? "51vh" : "47vh",
          marginBottom: "10px",
          textAlign: "left",
          width: "100%",
          maxWidth: "100%",
          marginLeft: "0",
          marginRight: "0",
          overflow: "hidden"
        }}>
          {/* Scrollable container */}
          <div 
            ref={tableContainerRef}
            style={{
              width: "100%",
              height: "100%",
              border: "1px solid #dee2e6",
              borderRadius: "4px",
              overflow: "auto",
              position: "relative",
              backgroundColor: "white"
            }}
          >
            <table style={{ 
              width: `${totalTableWidth}px`, 
              borderCollapse: 'separate',
              borderSpacing: 0,
              tableLayout: 'fixed'
            }}>
              <TableHeader 
                columnWidths={columnWidths} 
                deptType={deptType}
                isPortrait={isPortrait}
              />
              
              <tbody>
                {pcData.loading && pcData.allData.length === 0 ? (
                  <tr>
                    <td colSpan="100%" style={{ height: "200px", textAlign: "center", verticalAlign: "middle" }}>
                      <div>⏳ Loading first {VISIBLE_ROWS} records...</div>
                      <div style={{ fontSize: "9px", color: "#999" }}>
                        Querying piamaintbl + piastorecode (with sheetname join)...
                      </div>
                    </td>
                  </tr>
                ) : pcData.error ? (
                  <tr>
                    <td colSpan="100%" style={{ height: "200px", textAlign: "center", verticalAlign: "middle", color: "#dc3545" }}>
                      <div>⚠️ {pcData.error}</div>
                      <div style={{ display: "flex", gap: "5px", justifyContent: "center", marginTop: "10px" }}>
                        <button
                          onClick={pcData.handleRefresh}
                          style={{
                            padding: "4px 10px",
                            backgroundColor: "#28a745",
                            color: "white",
                            border: "none",
                            borderRadius: "2px",
                            cursor: "pointer",
                            fontSize: "9px"
                          }}
                        >
                          Retry Connection
                        </button>
                        <button
                          onClick={pcData.testConnection}
                          style={{
                            padding: "4px 10px",
                            backgroundColor: "#6c757d",
                            color: "white",
                            border: "none",
                            borderRadius: "2px",
                            cursor: "pointer",
                            fontSize: "9px"
                          }}
                        >
                          Test Backend
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : pcData.allData.length === 0 ? (
                  <tr>
                    <td colSpan="100%" style={{ height: "200px", textAlign: "center", verticalAlign: "middle" }}>
                      <div>📭 No data found</div>
                      <div style={{ fontSize: "9px", color: "#999", maxWidth: "300px", margin: "10px auto" }}>
                        No promotions found with current filters. Try adjusting your filter selections.
                      </div>
                      <button
                        onClick={pcData.testConnection}
                        style={{
                          padding: "4px 10px",
                          backgroundColor: "#6c757d",
                          color: "white",
                          border: "none",
                          borderRadius: "2px",
                          cursor: "pointer",
                          fontSize: "9px"
                        }}
                      >
                        Check Database
                      </button>
                    </td>
                  </tr>
                ) : (
                  <>
                    {pcData.allData.map((row, index) => (
                      <TableRow
                        key={`${row.c9}-${row.promono}-${row.storecode}-${index}`}
                        row={row}
                        index={index}
                        columnWidths={columnWidths}
                        deptType={deptType}
                        isPortrait={isPortrait}
                        onPrint={print.handlePrint}
                        loading={pcData.loading}
                        printMode={print.printMode}
                      />
                    ))}
                    
                    {pcData.loadingMore && (
                      <tr>
                        <td colSpan="100%" style={{ height: "40px", textAlign: "center", backgroundColor: "#f8f9fa" }}>
                          ⏳ Loading next {VISIBLE_ROWS} records...
                        </td>
                      </tr>
                    )}
                    
                    {!pcData.hasMoreRecords && pcData.allData.length > 0 && (
                      <tr>
                        <td colSpan="100%" style={{ height: "40px", textAlign: "center", color: "#28a745", fontWeight: "bold", backgroundColor: "#f8f9fa" }}>
                          ✅ All {pcData.totalRecords} records loaded
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Footer - hidden in portrait */}
        {!isPortrait && (
          <div style={{ 
            padding: "8px 10px",
            backgroundColor: "#f8f9fa",
            borderRadius: "4px",
            border: "1px solid #dee2e6",
            fontSize: "9px",
            color: "#333",
            fontFamily: "'Robinsons', sans-serif !important",
            textAlign: "center"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                <strong style={{ color: "#007bff", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>⚡ OPTIMIZED SCROLL (50 records per batch)</strong>
                <span style={{ color: "#666", fontSize: "8px", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>
                  • {pcData.allData.length} records in memory • {pcData.totalRecords} total records • Auto-retry on connection loss
                  {isPortrait && <span style={{ marginLeft: "5px", color: "#007bff" }}> • Portrait Mode</span>}
                </span>
              </div>
              
              <div style={{ 
                backgroundColor: "#e9ecef", 
                padding: "2px 8px",
                borderRadius: "3px",
                fontSize: "8px",
                color: "#495057",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "5px",
                fontFamily: "'Robinsons', sans-serif !important",
                textAlign: "center"
              }}>
                <span>📊 Memory:</span>
                <span style={{ fontWeight: "500", fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>{pcData.allData.length} / {pcData.totalRecords}</span>
              </div>
            </div>
            <div style={{ 
              marginTop: "4px", 
              fontSize: "8px", 
              color: "#6c757d",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "'Robinsons', sans-serif !important",
              textAlign: "center"
            }}>
              <span style={{ fontFamily: "'Robinsons', sans-serif !important", textAlign: "center" }}>
                ⚡ Auto-retry 3x on connection issues • 1 request per second • Scroll near bottom to load more
                {deptType === "Store" && " • Store Department Mode"}
              </span>
              <button
                onClick={pcData.testConnection}
                style={{
                  padding: "2px 6px",
                  fontSize: "8px",
                  fontFamily: "'Robinsons', sans-serif !important",
                  backgroundColor: "transparent",
                  color: "#6c757d",
                  border: "1px solid #6c757d",
                  borderRadius: "2px",
                  cursor: "pointer",
                  textAlign: "center"
                }}
              >
                Test DB Connection
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PCView;