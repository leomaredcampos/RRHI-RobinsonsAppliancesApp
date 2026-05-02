// hooks/PIAPromotypeRule/LeftMiddlePanel.js
import React from "react";

export default function LeftMiddlePanel({
  // left panel props
  leftPanelPromotypeSearch,
  setLeftPanelPromotypeSearch,
  selectedLeftPromotype,
  setSelectedLeftPromotype,
  showLeftPromotypeDropdown,
  setShowLeftPromotypeDropdown,
  filteredGroupedPromotypes,
  groupedPromotypes,
  loadingPromotypes,
  leftPromotypeRef,
  // priority props
  priorityList,
  groupedPriorityList,
  filteredGroupedPriority,
  prioritySearch,
  setPrioritySearch,
  selectedPriorityCheckboxes,
  showBatchActions,
  isDeleting,
  loadingPriority,
  selectedPriorityForHidex,
  // middle panel props
  hidexRecords,
  loadingHidex,
  selectedHidexRecords,
  setSelectedHidexRecords,
  controlxRecords,
  loadingControlx,
  selectedControlxRecords,
  setSelectedControlxRecords,
  // functions
  filterGroupedPromotypesBySearch,
  filterGroupedPriorityBySearch,
  handlePriorityCheckboxChange,
  handleSelectAllPriority,
  clearPrioritySelections,
  deleteSelectedPriority,
  handlePriorityClick,
  deleteSelectedHidexRecords,
  deleteSelectedControlxRecords,
}) {
  // Render left panel dropdown items
  const renderLeftPanelDropdownItems = () => {
    if (!filteredGroupedPromotypes || filteredGroupedPromotypes.length === 0) {
      return (
        <div style={{ padding: "10px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
          No promotypes found
        </div>
      );
    }

    return filteredGroupedPromotypes.map((category, catIdx) => {
      const categoryPromoCount = category.promotypes?.length || 0;
      if (categoryPromoCount === 0) return null;
      return (
        <div key={catIdx}>
          <div
            style={{
              padding: "8px 10px",
              backgroundColor: "#1565c0",
              color: "white",
              fontSize: "11px",
              fontWeight: "bold",
              borderBottom: "1px solid #0d47a1",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              position: "sticky",
              top: 0,
              zIndex: 1,
            }}
          >
            <div>{category.name || "UNCATEGORIZED"}</div>
            <div
              style={{
                fontSize: "10px",
                backgroundColor: "#0d47a1",
                color: "white",
                padding: "2px 6px",
                borderRadius: "10px",
                minWidth: "30px",
                textAlign: "center",
              }}
            >
              {categoryPromoCount}
            </div>
          </div>
          {category.promotypes?.map((promo, promoIdx) => {
            const isSelected = selectedLeftPromotype === promo.value;
            return (
              <div
                key={promoIdx}
                onClick={() => {
                  setSelectedLeftPromotype(promo.value);
                  setLeftPanelPromotypeSearch(promo.value);
                  setShowLeftPromotypeDropdown(false);
                }}
                style={{
                  padding: "8px 10px 8px 15px",
                  borderBottom:
                    catIdx === filteredGroupedPromotypes.length - 1 && promoIdx === categoryPromoCount - 1
                      ? "none"
                      : "1px solid #eee",
                  fontSize: "11px",
                  cursor: "pointer",
                  backgroundColor: isSelected
                    ? "#e3f2fd"
                    : promoIdx % 2 === 0
                    ? "#fff"
                    : "#fafafa",
                  color: isSelected ? "#1565c0" : "#424242",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = "#f1f8ff";
                    e.currentTarget.style.paddingLeft = "18px";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = promoIdx % 2 === 0 ? "#fff" : "#fafafa";
                    e.currentTarget.style.paddingLeft = "15px";
                  }
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {isSelected ? (
                    <span style={{ fontSize: "12px", color: "#4caf50", fontWeight: "bold" }}>✓</span>
                  ) : (
                    <span style={{ fontSize: "10px", color: "#bdbdbd" }}>•</span>
                  )}
                  <div>
                    <div style={{ fontWeight: isSelected ? "bold" : "600", fontSize: "11px" }}>
                      {promo.label || promo.value}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "9px",
                    color: "#757575",
                    backgroundColor: "#f5f5f5",
                    padding: "2px 6px",
                    borderRadius: "10px",
                    fontStyle: "italic",
                  }}
                >
                  {category.name || "OTHER"}
                </div>
              </div>
            );
          })}
        </div>
      );
    });
  };

  // Render priority list items
  const renderPriorityListItems = () => {
    if (!filteredGroupedPriority || filteredGroupedPriority.length === 0) {
      return (
        <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
          No Priority found
        </div>
      );
    }

    return filteredGroupedPriority.map((category, catIdx) => {
      const priorityCount = category.priorityList?.length || 0;
      if (priorityCount === 0) return null;
      return (
        <div key={catIdx}>
          <div
            style={{
              padding: "8px 10px",
              backgroundColor: "#4caf50",
              color: "white",
              fontSize: "11px",
              fontWeight: "bold",
              borderBottom: "1px solid #388e3c",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              position: "sticky",
              top: 0,
              zIndex: 2,
            }}
          >
            <div>{category.name || "UNCATEGORIZED"}</div>
            <div
              style={{
                fontSize: "10px",
                backgroundColor: "#388e3c",
                color: "white",
                padding: "2px 6px",
                borderRadius: "10px",
                minWidth: "30px",
                textAlign: "center",
              }}
            >
              {priorityCount}
            </div>
          </div>
          {category.priorityList?.map((item, itemIdx) => {
            const isSelected = item.isSelected || false;
            const isActive = selectedPriorityForHidex === item.showx;
            return (
              <div
                key={item.id || itemIdx}
                style={{
                  display: "flex",
                  padding: "8px 10px 8px 15px",
                  borderBottom:
                    catIdx === filteredGroupedPriority.length - 1 && itemIdx === priorityCount - 1
                      ? "none"
                      : "1px solid #eee",
                  fontSize: "11px",
                  backgroundColor: isActive
                    ? "#e3f2fd"
                    : isSelected
                    ? "#e8f5e9"
                    : itemIdx % 2 === 0
                    ? "#fff"
                    : "#fafafa",
                  cursor: "pointer",
                  alignItems: "center",
                  transition: "all 0.2s",
                }}
                onClick={() => handlePriorityClick(item)}
                onMouseEnter={(e) => {
                  if (!isSelected && !isActive) {
                    e.currentTarget.style.backgroundColor = "#f1f8ff";
                    e.currentTarget.style.paddingLeft = "18px";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected && !isActive) {
                    e.currentTarget.style.backgroundColor = itemIdx % 2 === 0 ? "#fff" : "#fafafa";
                    e.currentTarget.style.paddingLeft = "15px";
                  }
                }}
              >
                <div style={{ width: "25px" }} onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handlePriorityCheckboxChange(item.id)}
                    style={{
                      width: "12px",
                      height: "12px",
                      margin: 0,
                      cursor: "pointer",
                      accentColor: "#4caf50",
                    }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: isActive ? "bold" : "600",
                      color: isActive ? "#1565c0" : "#212121",
                      fontSize: "11px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    {item.showx || "N/A"}
                    {item.hasHidex && (
                      <span
                        style={{
                          fontSize: "9px",
                          backgroundColor: item.hidexCount > 0 ? "#4caf50" : "#9e9e9e",
                          color: "white",
                          padding: "1px 6px",
                          borderRadius: "10px",
                          fontWeight: "bold",
                        }}
                      >
                        {item.hidexCount}
                      </span>
                    )}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "9px",
                    color: "#757575",
                    backgroundColor: "#f5f5f5",
                    padding: "2px 6px",
                    borderRadius: "10px",
                    fontStyle: "italic",
                  }}
                >
                  {item.category || "OTHER"}
                </div>
              </div>
            );
          })}
        </div>
      );
    });
  };

  return (
    <>
      {/* ========== LEFT PANEL ========== */}
      <div
        style={{
          width: "25%",
          backgroundColor: "#f8f9fa",
          borderRadius: "5px",
          padding: "10px",
          border: "1px solid #dee2e6",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* PROMOTYPE SELECTOR */}
        <div style={{ marginBottom: "10px" }}>
          <h3 style={{ fontSize: "11px", color: "#495057", margin: "0 0 5px 0" }}>
            1. FILTER PROMOTYPES (OPTIONAL)
          </h3>
          <div style={{ position: "relative" }} ref={leftPromotypeRef}>
            <input
              type="text"
              value={leftPanelPromotypeSearch}
              onChange={(e) => {
                const value = e.target.value;
                setLeftPanelPromotypeSearch(value);
                filterGroupedPromotypesBySearch(value);
              }}
              onFocus={() => {
                setShowLeftPromotypeDropdown(true);
                if (!leftPanelPromotypeSearch || leftPanelPromotypeSearch.trim() === "") {
                  filterGroupedPromotypesBySearch("");
                }
              }}
              placeholder={`Search ${
                groupedPromotypes?.reduce((acc, cat) => acc + (cat.promotypes?.length || 0), 0) || 0
              } promotypes...`}
              style={{
                width: "100%",
                padding: "5px 8px",
                fontSize: "11px",
                border: "1px solid #ced4da",
                borderRadius: "3px",
                cursor: "pointer",
              }}
              autoComplete="off"
            />
            {showLeftPromotypeDropdown && (
              <div
                style={{
                  position: "absolute",
                  width: "100%",
                  backgroundColor: "white",
                  border: "1px solid #ced4da",
                  borderRadius: "3px",
                  maxHeight: "300px",
                  overflowY: "auto",
                  zIndex: 1000,
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                  marginTop: "2px",
                }}
              >
                {loadingPromotypes ? (
                  <div style={{ padding: "10px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
                    Loading promotypes...
                  </div>
                ) : (
                  <div>
                    <div
                      style={{
                        padding: "8px 10px",
                        backgroundColor: "#007bff",
                        color: "white",
                        fontSize: "11px",
                        fontWeight: "bold",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>CATEGORIES ({filteredGroupedPromotypes?.length || 0})</span>
                      <button
                        onClick={() => setShowLeftPromotypeDropdown(false)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "white",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                    <div style={{ maxHeight: "250px", overflowY: "auto" }}>
                      {renderLeftPanelDropdownItems()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* PRIORITY LIST */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "sticky",
              top: 0,
              zIndex: 10,
              backgroundColor: "#f8f9fa",
              paddingBottom: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "5px",
              }}
            >
              <div>
                <h3 style={{ fontSize: "11px", color: "#495057", margin: 0 }}>
                  2. EXISTING PRIORITY ({priorityList.length})
                </h3>
                <div style={{ fontSize: "9px", color: "#28a745" }}>
                  Grouped by category ({groupedPriorityList.length} categories)
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <span
                  style={{
                    fontSize: "10px",
                    backgroundColor: selectedPriorityCheckboxes.length > 0 ? "#d32f2f" : "#616161",
                    color: "white",
                    padding: "2px 8px",
                    borderRadius: "12px",
                    fontWeight: "bold",
                    minWidth: "60px",
                    textAlign: "center",
                  }}
                >
                  {selectedPriorityCheckboxes.length} selected
                </span>
              </div>
            </div>

            {/* PRIORITY SEARCH */}
            <div style={{ marginBottom: "8px" }}>
              <input
                type="text"
                value={prioritySearch}
                onChange={(e) => {
                  setPrioritySearch(e.target.value);
                  filterGroupedPriorityBySearch(e.target.value);
                }}
                placeholder="Search Priority..."
                style={{
                  width: "100%",
                  padding: "5px 8px",
                  fontSize: "11px",
                  border: "1px solid #ced4da",
                  borderRadius: "3px",
                }}
                autoComplete="off"
              />
            </div>

            {/* BATCH ACTION BUTTONS */}
            {showBatchActions && (
              <div
                style={{
                  marginBottom: "8px",
                  padding: "8px",
                  backgroundColor: "#e8f5e9",
                  borderRadius: "3px",
                  border: "1px solid #c8e6c9",
                }}
              >
                <div style={{ fontSize: "11px", fontWeight: "bold", color: "#2e7d32", marginBottom: "5px" }}>
                  Batch Actions ({selectedPriorityCheckboxes.length})
                </div>
                <div style={{ display: "flex", gap: "4px" }}>
                  <button
                    onClick={deleteSelectedPriority}
                    disabled={isDeleting}
                    style={{
                      flex: 1,
                      padding: "5px",
                      fontSize: "10px",
                      backgroundColor: isDeleting ? "#9e9e9e" : "#d32f2f",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                  <button
                    onClick={clearPrioritySelections}
                    style={{
                      flex: 1,
                      padding: "5px",
                      fontSize: "10px",
                      backgroundColor: "#616161",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div
              style={{
                border: "1px solid #dee2e6",
                borderRadius: "3px 3px 0 0",
                backgroundColor: "white",
                borderBottom: "2px solid #dee2e6",
                position: "sticky",
                top: showBatchActions ? "110px" : "80px",
                zIndex: 9,
              }}
            >
              <div
                style={{
                  display: "flex",
                  padding: "8px 10px",
                  backgroundColor: "#f5f5f5",
                }}
              >
                <div style={{ width: "25px", display: "flex", alignItems: "center" }}>
                  <input
                    type="checkbox"
                    checked={priorityList.length > 0 && priorityList.every((item) => item.isSelected)}
                    onChange={handleSelectAllPriority}
                    style={{
                      width: "12px",
                      height: "12px",
                      margin: 0,
                      cursor: "pointer",
                      accentColor: "#4caf50",
                    }}
                  />
                </div>
                <div style={{ flex: 1, fontSize: "11px", fontWeight: "bold", color: "#424242", textTransform: "uppercase" }}>
                  PRIORITY (GROUPED BY CATEGORY)
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              border: "1px solid #dee2e6",
              borderTop: "none",
              borderRadius: "0 0 3px 3px",
              overflow: "auto",
              backgroundColor: "white",
              minHeight: 0,
              marginTop: "-1px",
            }}
          >
            {loadingPriority ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
                Loading Priority...
              </div>
            ) : (
              <div style={{ maxHeight: "calc(100vh - 350px)", overflowY: "auto" }}>{renderPriorityListItems()}</div>
            )}
          </div>
        </div>
      </div>

      {/* ========== MIDDLE PANEL - EXCLUDED LIST + CONTROL LIST ========== */}
      <div
        style={{
          width: "25%",
          backgroundColor: "#f8f9fa",
          borderRadius: "5px",
          padding: "10px",
          border: "1px solid #dee2e6",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {/* EXCLUDED LIST SECTION */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "5px",
            }}
          >
            <h3 style={{ fontSize: "11px", color: "#495057", margin: 0 }}>EXCLUDED LIST</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <span
                style={{
                  fontSize: "11px",
                  backgroundColor: "#0097a7",
                  color: "white",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  fontWeight: "bold",
                }}
              >
                {hidexRecords.filter((r) => r.hidex && r.hidex.trim() !== "").length}
              </span>
              {selectedHidexRecords.length > 0 && (
                <button
                  onClick={deleteSelectedHidexRecords}
                  disabled={isDeleting}
                  style={{
                    padding: "3px 8px",
                    fontSize: "10px",
                    backgroundColor: isDeleting ? "#9e9e9e" : "#d32f2f",
                    color: "white",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Delete ({selectedHidexRecords.length})
                </button>
              )}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              overflow: "auto",
              border: "1px solid #dee2e6",
              borderRadius: "3px",
              backgroundColor: "white",
            }}
          >
            {!selectedPriorityForHidex ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                Select Priority to see Excluded
              </div>
            ) : loadingHidex ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
                Loading Excluded...
              </div>
            ) : hidexRecords.length === 0 ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                No Excluded items
              </div>
            ) : (
              hidexRecords
                .filter((record) => record.hidex && record.hidex.trim() !== "")
                .map((record, idx) => (
                  <div
                    key={record.id}
                    style={{
                      display: "flex",
                      padding: "6px 10px",
                      borderBottom:
                        idx === hidexRecords.filter((r) => r.hidex && r.hidex.trim() !== "").length - 1
                          ? "none"
                          : "1px solid #eee",
                      fontSize: "11px",
                      backgroundColor: selectedHidexRecords.includes(record.id)
                        ? "#ffebee"
                        : idx % 2 === 0
                        ? "#fff"
                        : "#fafafa",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ width: "25px" }}>
                      <input
                        type="checkbox"
                        checked={selectedHidexRecords.includes(record.id)}
                        onChange={() => {
                          setSelectedHidexRecords((prev) =>
                            prev.includes(record.id) ? prev.filter((id) => id !== record.id) : [...prev, record.id]
                          );
                        }}
                        style={{ width: "12px", height: "12px", accentColor: "#d32f2f" }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "600", color: "#5d4037" }}>{record.hidex}</div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* CONTROL LIST SECTION */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "5px",
            }}
          >
            <h3 style={{ fontSize: "11px", color: "#495057", margin: 0 }}>CONTROL LIST</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <span
                style={{
                  fontSize: "11px",
                  backgroundColor: "#ff9800",
                  color: "white",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  fontWeight: "bold",
                }}
              >
                {controlxRecords.filter((r) => r.controlx && r.controlx.trim() !== "").length}
              </span>
              {selectedControlxRecords.length > 0 && (
                <button
                  onClick={deleteSelectedControlxRecords}
                  disabled={isDeleting}
                  style={{
                    padding: "3px 8px",
                    fontSize: "10px",
                    backgroundColor: isDeleting ? "#9e9e9e" : "#d32f2f",
                    color: "white",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Delete ({selectedControlxRecords.length})
                </button>
              )}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              overflow: "auto",
              border: "1px solid #dee2e6",
              borderRadius: "3px",
              backgroundColor: "white",
            }}
          >
            {!selectedPriorityForHidex ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                Select Priority to see Control
              </div>
            ) : loadingControlx ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
                Loading Control...
              </div>
            ) : controlxRecords.length === 0 ? (
              <div style={{ padding: "15px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                No Control items
              </div>
            ) : (
              controlxRecords
                .filter((record) => record.controlx && record.controlx.trim() !== "")
                .map((record, idx) => (
                  <div
                    key={record.id}
                    style={{
                      display: "flex",
                      padding: "6px 10px",
                      borderBottom:
                        idx === controlxRecords.filter((r) => r.controlx && r.controlx.trim() !== "").length - 1
                          ? "none"
                          : "1px solid #eee",
                      fontSize: "11px",
                      backgroundColor: selectedControlxRecords.includes(record.id)
                        ? "#fff3e0"
                        : idx % 2 === 0
                        ? "#fff"
                        : "#fafafa",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ width: "25px" }}>
                      <input
                        type="checkbox"
                        checked={selectedControlxRecords.includes(record.id)}
                        onChange={() => {
                          setSelectedControlxRecords((prev) =>
                            prev.includes(record.id) ? prev.filter((id) => id !== record.id) : [...prev, record.id]
                          );
                        }}
                        style={{ width: "12px", height: "12px", accentColor: "#ff9800" }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "600", color: "#e65100" }}>{record.controlx}</div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}