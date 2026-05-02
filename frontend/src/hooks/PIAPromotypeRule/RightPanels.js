// hooks/PIAPromotypeRule/RightPanels.js
import React from "react";

export default function RightPanels({
  // mode
  ruleMode,
  setRuleMode,
  // right panel props
  rightPanelPromotype1Search,
  setRightPanelPromotype1Search,
  selectedRightPromotype1,
  showRightPromotype1Dropdown,
  setShowRightPromotype1Dropdown,
  filteredRightPromotypes1,
  rightPanelPromotype2Search,
  setRightPanelPromotype2Search,
  selectedRightPromotype2,
  showRightPromotype2Dropdown,
  setShowRightPromotype2Dropdown,
  filteredRightPromotypes2,
  rightPanelControlSearch,
  setRightPanelControlSearch,
  selectedRightControl,
  showRightControlDropdown,
  setShowRightControlDropdown,
  filteredRightControl,
  // grids
  excludedRulesGrid,
  controlRulesGrid,
  selectedExcludedGridRows,
  setSelectedExcludedGridRows,
  selectedControlGridRows,
  setSelectedControlGridRows,
  // add excluded/control
  addExcludedSearch,
  setAddExcludedSearch,
  availableForExcluded,
  filteredAvailableForExcluded,
  setFilteredAvailableForExcluded,
  showAddExcludedDropdown,
  setShowAddExcludedDropdown,
  selectedExcludedCheckboxes,
  setSelectedExcludedCheckboxes,
  loadingAvailable,
  showAddExcludedPanel,
  addControlSearch,
  setAddControlSearch,
  availableForControl,
  filteredAvailableForControl,
  setFilteredAvailableForControl,
  showAddControlDropdown,
  setShowAddControlDropdown,
  selectedControlCheckboxes,
  setSelectedControlCheckboxes,
  loadingAvailableControl,
  isAddingExcluded,
  isAddingControl,
  // other data
  selectedPriorityForHidex,
  hidexRecords,
  controlxRecords,
  excludingShowxList,
  isSavingExcluded,
  isSavingControl,
  // refs
  rightPromotype1Ref,
  rightPromotype2Ref,
  rightControlRef,
  addExcludedRef,
  addControlRef,
  // functions
  searchRightPromotype1,
  handleRightPromotype1Select,
  searchRightPromotype2,
  handleSecondComboboxFocus,
  handleMultiSelectCheckboxChange,
  handleSelectAllMultiSelect,
  clearMultiSelectSelections,
  searchRightControl,
  handleControlComboboxFocus,
  handleControlCheckboxChange,
  handleSelectAllControl,
  clearControlSelections,
  addToGrid,
  addAllRemainingToGrid,
  removeSelectedFromGrid,
  clearGrid,
  saveRulesToBackend,
  filterAvailableForControl,
  addExcludedToPriority,
  addControlToPriority,
}) {
  // Render second combobox items (Excluded mode)
  const renderSecondComboboxItems = () => {
    if (!filteredRightPromotypes2 || filteredRightPromotypes2.length === 0) {
      return (
        <div style={{ padding: "10px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
          No promotypes available for Excluded
        </div>
      );
    }

    return filteredRightPromotypes2.map((promo, idx) => {
      const isInControlx = controlxRecords.some((r) => r.controlx === promo.value);
      const isDisabled = promo.cannotHide || promo.alreadyHidden || isInControlx;
      const isSelected = promo.isSelected || false;

      return (
        <div
          key={idx}
          onClick={() => {
            if (!isDisabled) {
              handleMultiSelectCheckboxChange(promo.value);
            }
          }}
          style={{
            padding: "8px 10px",
            borderBottom: idx === filteredRightPromotypes2.length - 1 ? "none" : "1px solid #eee",
            fontSize: "11px",
            cursor: isDisabled ? "not-allowed" : "pointer",
            backgroundColor: isDisabled ? "#f5f5f5" : isSelected ? "#e8f5e9" : "white",
            color: isDisabled ? "#9e9e9e" : "#212121",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            transition: "all 0.2s",
            opacity: isDisabled ? 0.7 : 1,
          }}
          onMouseEnter={(e) => {
            if (!isDisabled && !isSelected) {
              e.currentTarget.style.backgroundColor = "#f1f8ff";
            }
          }}
          onMouseLeave={(e) => {
            if (!isDisabled && !isSelected) {
              e.currentTarget.style.backgroundColor = "white";
            }
          }}
        >
          <div style={{ minWidth: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                if (!isDisabled) {
                  handleMultiSelectCheckboxChange(promo.value);
                }
              }}
              disabled={isDisabled}
              style={{
                width: "12px",
                height: "12px",
                margin: 0,
                cursor: isDisabled ? "not-allowed" : "pointer",
                accentColor: "#4caf50",
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "3px",
              }}
            >
              <div
                style={{
                  fontWeight: "600",
                  fontSize: "11px",
                  textDecoration: isDisabled ? "line-through" : "none",
                  color: isDisabled ? "#9e9e9e" : "#1565c0",
                }}
              >
                {promo.label || promo.value}
              </div>
              {promo.cannotHide && (
                <span
                  style={{
                    fontSize: "9px",
                    backgroundColor: "#ffebee",
                    color: "#c62828",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: "bold",
                  }}
                >
                  CANNOT HIDE
                </span>
              )}
              {promo.alreadyHidden && (
                <span
                  style={{
                    fontSize: "9px",
                    backgroundColor: "#f5f5f5",
                    color: "#616161",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: "bold",
                  }}
                >
                  ALREADY HIDDEN
                </span>
              )}
              {isInControlx && (
                <span
                  style={{
                    fontSize: "9px",
                    backgroundColor: "#ff9800",
                    color: "white",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: "bold",
                  }}
                >
                  IN CONTROL LIST
                </span>
              )}
            </div>
            {promo.warning && (
              <div
                style={{
                  fontSize: "9.5px",
                  color: "#d32f2f",
                  marginTop: "2px",
                  backgroundColor: "#ffebee",
                  padding: "3px 6px",
                  borderRadius: "3px",
                  borderLeft: "3px solid #d32f2f",
                }}
              >
                ⚠️ {promo.warning}
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  // Render control combobox items (Control mode)
  const renderControlComboboxItems = () => {
    if (!filteredRightControl || filteredRightControl.length === 0) {
      return (
        <div style={{ padding: "10px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
          No promotypes available for Control
        </div>
      );
    }

    return filteredRightControl.map((promo, idx) => {
      const isInHidex = hidexRecords.some((r) => r.hidex === promo.value);
      const isDisabled = promo.alreadyControlled || isInHidex;
      const isSelected = promo.isSelected || false;

      return (
        <div
          key={idx}
          onClick={() => {
            if (!isDisabled) {
              handleControlCheckboxChange(promo.value);
            }
          }}
          style={{
            padding: "8px 10px",
            borderBottom: idx === filteredRightControl.length - 1 ? "none" : "1px solid #eee",
            fontSize: "11px",
            cursor: isDisabled ? "not-allowed" : "pointer",
            backgroundColor: isDisabled ? "#f5f5f5" : isSelected ? "#fff3e0" : "white",
            color: isDisabled ? "#9e9e9e" : "#212121",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            transition: "all 0.2s",
            opacity: isDisabled ? 0.7 : 1,
          }}
          onMouseEnter={(e) => {
            if (!isDisabled && !isSelected) {
              e.currentTarget.style.backgroundColor = "#fff3e0";
            }
          }}
          onMouseLeave={(e) => {
            if (!isDisabled && !isSelected) {
              e.currentTarget.style.backgroundColor = "white";
            }
          }}
        >
          <div style={{ minWidth: "20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                if (!isDisabled) {
                  handleControlCheckboxChange(promo.value);
                }
              }}
              disabled={isDisabled}
              style={{
                width: "12px",
                height: "12px",
                margin: 0,
                cursor: isDisabled ? "not-allowed" : "pointer",
                accentColor: "#ff9800",
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "3px",
              }}
            >
              <div
                style={{
                  fontWeight: "600",
                  fontSize: "11px",
                  textDecoration: isDisabled ? "line-through" : "none",
                  color: isDisabled ? "#9e9e9e" : "#e65100",
                }}
              >
                {promo.label || promo.value}
              </div>
              {promo.alreadyControlled && (
                <span
                  style={{
                    fontSize: "9px",
                    backgroundColor: "#f5f5f5",
                    color: "#616161",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: "bold",
                  }}
                >
                  ALREADY CONTROLLED
                </span>
              )}
              {isInHidex && (
                <span
                  style={{
                    fontSize: "9px",
                    backgroundColor: "#4caf50",
                    color: "white",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: "bold",
                  }}
                >
                  IN EXCLUDED LIST
                </span>
              )}
            </div>
            {promo.warning && (
              <div
                style={{
                  fontSize: "9.5px",
                  color: "#d32f2f",
                  marginTop: "2px",
                  backgroundColor: "#ffebee",
                  padding: "3px 6px",
                  borderRadius: "3px",
                  borderLeft: "3px solid #d32f2f",
                }}
              >
                ⚠️ {promo.warning}
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  return (
    <>
      {/* ========== RIGHT PANEL - CREATE NEW RULES (WITH MODE TOGGLE) ========== */}
      <div
        style={{
          width: "25%",
          backgroundColor: "#f8f9fa",
          borderRadius: "5px",
          padding: "8px",
          border: "1px solid #dee2e6",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* MODE TOGGLE */}
        <div
          style={{
            marginBottom: "10px",
            display: "flex",
            backgroundColor: "#e0e0e0",
            borderRadius: "20px",
            padding: "2px",
          }}
        >
          <button
            onClick={() => setRuleMode("excluded")}
            style={{
              flex: 1,
              padding: "6px",
              fontSize: "11px",
              fontWeight: "bold",
              border: "none",
              borderRadius: "20px",
              cursor: "pointer",
              backgroundColor: ruleMode === "excluded" ? "#4caf50" : "transparent",
              color: ruleMode === "excluded" ? "white" : "#616161",
              transition: "all 0.3s",
            }}
          >
            EXCLUDED MODE
          </button>
          <button
            onClick={() => setRuleMode("control")}
            style={{
              flex: 1,
              padding: "6px",
              fontSize: "11px",
              fontWeight: "bold",
              border: "none",
              borderRadius: "20px",
              cursor: "pointer",
              backgroundColor: ruleMode === "control" ? "#ff9800" : "transparent",
              color: ruleMode === "control" ? "white" : "#616161",
              transition: "all 0.3s",
            }}
          >
            CONTROL MODE
          </button>
        </div>

        {/* FROZEN HEADER */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            backgroundColor: "#f8f9fa",
            paddingBottom: "8px",
            marginBottom: "8px",
          }}
        >
          <h3
            style={{
              fontSize: "11px",
              color: "#495057",
              textAlign: "center",
              fontWeight: "bold",
              backgroundColor: ruleMode === "excluded" ? "#e8f5e9" : "#fff3e0",
              padding: "5px",
              borderRadius: "3px",
              border: ruleMode === "excluded" ? "1px solid #a5d6a7" : "1px solid #ffe0b2",
              margin: 0,
            }}
          >
            CREATE NEW {ruleMode === "excluded" ? "EXCLUDED" : "CONTROL"} RULES
          </h3>
        </div>

        {/* PROMOTYPE SELECTORS */}
        <div style={{ marginBottom: "10px" }}>
          {/* FIRST PROMOTYPE COMBOBOX (shared) */}
          <div style={{ marginBottom: "6px" }}>
            <h4 style={{ fontSize: "10px", color: "#495057", margin: "0 0 3px 0" }}>
              1. SELECT NEW PRIORITY <span style={{ color: "#d32f2f" }}>*</span>
            </h4>
            <div style={{ position: "relative" }} ref={rightPromotype1Ref}>
              <input
                type="text"
                value={rightPanelPromotype1Search}
                onChange={(e) => {
                  setRightPanelPromotype1Search(e.target.value);
                  searchRightPromotype1(e.target.value);
                }}
                onFocus={() => {
                  setShowRightPromotype1Dropdown(true);
                  if (!rightPanelPromotype1Search || rightPanelPromotype1Search.trim() === "") {
                    // Just open dropdown
                  }
                }}
                placeholder={
                  filteredRightPromotypes1.length > 0 ? "Select NEW PRIORITY..." : "No promotypes available"
                }
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  fontSize: "11px",
                  border: "1px solid #ced4da",
                  borderRadius: "3px",
                  cursor: filteredRightPromotypes1.length > 0 ? "pointer" : "not-allowed",
                  backgroundColor: filteredRightPromotypes1.length > 0 ? "white" : "#f5f5f5",
                }}
                autoComplete="off"
                disabled={filteredRightPromotypes1.length === 0}
              />
              {showRightPromotype1Dropdown && (
                <div
                  style={{
                    position: "absolute",
                    width: "100%",
                    backgroundColor: "white",
                    border: "1px solid #ced4da",
                    borderRadius: "3px",
                    maxHeight: "150px",
                    overflowY: "auto",
                    zIndex: 1000,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                    marginTop: "2px",
                  }}
                >
                  <div
                    style={{
                      padding: "8px 10px",
                      backgroundColor: "#1565c0",
                      color: "white",
                      fontSize: "11px",
                      fontWeight: "bold",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>AVAILABLE FOR NEW PRIORITY ({filteredRightPromotypes1.length})</span>
                    <button
                      onClick={() => setShowRightPromotype1Dropdown(false)}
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
                  {filteredRightPromotypes1.length === 0 ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                      No promotypes available
                    </div>
                  ) : (
                    filteredRightPromotypes1.map((promo, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleRightPromotype1Select(promo.value)}
                        style={{
                          padding: "8px 10px",
                          borderBottom: idx === filteredRightPromotypes1.length - 1 ? "none" : "1px solid #eee",
                          fontSize: "11px",
                          cursor: "pointer",
                          backgroundColor:
                            selectedRightPromotype1 === promo.value
                              ? "#e3f2fd"
                              : idx % 2 === 0
                              ? "#fff"
                              : "#fafafa",
                          color: selectedRightPromotype1 === promo.value ? "#1565c0" : "#424242",
                          fontWeight: selectedRightPromotype1 === promo.value ? "600" : "normal",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>{promo.label}</span>
                          {selectedRightPromotype1 === promo.value && (
                            <span style={{ fontSize: "10px", color: "#4caf50" }}>✓</span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* SECOND PROMOTYPE COMBOBOX - DYNAMIC BASED ON MODE */}
          {ruleMode === "excluded" ? (
            /* EXCLUDED MODE COMBOBOX */
            <div style={{ marginBottom: "8px" }}>
              <h4 style={{ fontSize: "10px", color: "#495057", margin: "0 0 3px 0" }}>
                2. SELECT EXCLUDED <span style={{ color: "#d32f2f" }}>*</span>
                {selectedRightPromotype2.length > 0 && (
                  <span
                    style={{
                      marginLeft: "5px",
                      backgroundColor: "#4caf50",
                      color: "white",
                      padding: "2px 6px",
                      borderRadius: "8px",
                      fontSize: "9px",
                      fontWeight: "bold",
                    }}
                  >
                    {selectedRightPromotype2.length}
                  </span>
                )}
              </h4>
              <div style={{ position: "relative" }} ref={rightPromotype2Ref}>
                <input
                  type="text"
                  value={rightPanelPromotype2Search}
                  onChange={(e) => {
                    setRightPanelPromotype2Search(e.target.value);
                    searchRightPromotype2(e.target.value);
                  }}
                  onFocus={handleSecondComboboxFocus}
                  placeholder={
                    selectedRightPromotype1
                      ? selectedRightPromotype2.length > 0
                        ? `${selectedRightPromotype2.length} selected`
                        : "Click to select multiple EXCLUDED..."
                      : "Select PRIORITY first"
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    fontSize: "11px",
                    border: "1px solid #ced4da",
                    borderRadius: "3px",
                    cursor: selectedRightPromotype1 ? "pointer" : "not-allowed",
                    backgroundColor: !selectedRightPromotype1 ? "#f5f5f5" : "white",
                    color: selectedRightPromotype2.length > 0 ? "#2e7d32" : "#616161",
                  }}
                  autoComplete="off"
                  disabled={!selectedRightPromotype1}
                />
                {selectedRightPromotype2.length > 0 && (
                  <button
                    onClick={clearMultiSelectSelections}
                    style={{
                      position: "absolute",
                      right: "5px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#d32f2f",
                      cursor: "pointer",
                      fontSize: "12px",
                      width: "20px",
                      height: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#ffebee",
                      borderRadius: "50%",
                    }}
                  >
                    ✕
                  </button>
                )}
                {showRightPromotype2Dropdown && (
                  <div
                    style={{
                      position: "absolute",
                      width: "100%",
                      backgroundColor: "white",
                      border: "1px solid #ced4da",
                      borderRadius: "3px",
                      maxHeight: "200px",
                      overflowY: "auto",
                      zIndex: 1000,
                      boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                      marginTop: "2px",
                    }}
                  >
                    {!selectedRightPromotype1 ? (
                      <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                        Select PRIORITY first
                      </div>
                    ) : (
                      <div>
                        <div
                          style={{
                            padding: "8px 10px",
                            backgroundColor: "#d32f2f",
                            color: "white",
                            fontSize: "11px",
                            fontWeight: "bold",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span>AVAILABLE FOR EXCLUDED ({filteredRightPromotypes2.length})</span>
                          <div style={{ display: "flex", gap: "5px" }}>
                            <button
                              onClick={handleSelectAllMultiSelect}
                              style={{
                                padding: "3px 6px",
                                fontSize: "10px",
                                backgroundColor: "#4caf50",
                                color: "white",
                                border: "none",
                                borderRadius: "2px",
                                cursor: "pointer",
                                fontWeight: "bold",
                              }}
                            >
                              Select All
                            </button>
                            <button
                              onClick={() => setShowRightPromotype2Dropdown(false)}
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
                        </div>
                        {filteredRightPromotypes2.length === 0 ? (
                          <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                            No promotypes available
                          </div>
                        ) : (
                          <div style={{ maxHeight: "150px", overflowY: "auto" }}>{renderSecondComboboxItems()}</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* CONTROL MODE COMBOBOX */
            <div style={{ marginBottom: "8px" }}>
              <h4 style={{ fontSize: "10px", color: "#495057", margin: "0 0 3px 0" }}>
                2. SELECT CONTROL <span style={{ color: "#d32f2f" }}>*</span>
                {selectedRightControl.length > 0 && (
                  <span
                    style={{
                      marginLeft: "5px",
                      backgroundColor: "#ff9800",
                      color: "white",
                      padding: "2px 6px",
                      borderRadius: "8px",
                      fontSize: "9px",
                      fontWeight: "bold",
                    }}
                  >
                    {selectedRightControl.length}
                  </span>
                )}
              </h4>
              <div style={{ position: "relative" }} ref={rightControlRef}>
                <input
                  type="text"
                  value={rightPanelControlSearch}
                  onChange={(e) => {
                    setRightPanelControlSearch(e.target.value);
                    searchRightControl(e.target.value);
                  }}
                  onFocus={handleControlComboboxFocus}
                  placeholder={
                    selectedRightPromotype1
                      ? selectedRightControl.length > 0
                        ? `${selectedRightControl.length} selected`
                        : "Click to select multiple CONTROL..."
                      : "Select PRIORITY first"
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    fontSize: "11px",
                    border: "1px solid #ced4da",
                    borderRadius: "3px",
                    cursor: selectedRightPromotype1 ? "pointer" : "not-allowed",
                    backgroundColor: !selectedRightPromotype1 ? "#f5f5f5" : "white",
                    color: selectedRightControl.length > 0 ? "#e65100" : "#616161",
                  }}
                  autoComplete="off"
                  disabled={!selectedRightPromotype1}
                />
                {selectedRightControl.length > 0 && (
                  <button
                    onClick={clearControlSelections}
                    style={{
                      position: "absolute",
                      right: "5px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#d32f2f",
                      cursor: "pointer",
                      fontSize: "12px",
                      width: "20px",
                      height: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#ffebee",
                      borderRadius: "50%",
                    }}
                  >
                    ✕
                  </button>
                )}
                {showRightControlDropdown && (
                  <div
                    style={{
                      position: "absolute",
                      width: "100%",
                      backgroundColor: "white",
                      border: "1px solid #ced4da",
                      borderRadius: "3px",
                      maxHeight: "200px",
                      overflowY: "auto",
                      zIndex: 1000,
                      boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                      marginTop: "2px",
                    }}
                  >
                    {!selectedRightPromotype1 ? (
                      <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                        Select PRIORITY first
                      </div>
                    ) : (
                      <div>
                        <div
                          style={{
                            padding: "8px 10px",
                            backgroundColor: "#ff9800",
                            color: "white",
                            fontSize: "11px",
                            fontWeight: "bold",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span>AVAILABLE FOR CONTROL ({filteredRightControl.length})</span>
                          <div style={{ display: "flex", gap: "5px" }}>
                            <button
                              onClick={handleSelectAllControl}
                              style={{
                                padding: "3px 6px",
                                fontSize: "10px",
                                backgroundColor: "#007bff",
                                color: "white",
                                border: "none",
                                borderRadius: "2px",
                                cursor: "pointer",
                                fontWeight: "bold",
                              }}
                            >
                              Select All
                            </button>
                            <button
                              onClick={() => setShowRightControlDropdown(false)}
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
                        </div>
                        {filteredRightControl.length === 0 ? (
                          <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                            No promotypes available
                          </div>
                        ) : (
                          <div style={{ maxHeight: "150px", overflowY: "auto" }}>{renderControlComboboxItems()}</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div style={{ display: "flex", gap: "4px", marginBottom: "8px" }}>
            <button
              onClick={addToGrid}
              disabled={
                !selectedRightPromotype1 ||
                (ruleMode === "excluded"
                  ? selectedRightPromotype2.length === 0
                  : selectedRightControl.length === 0)
              }
              style={{
                flex: 1,
                padding: "6px",
                fontSize: "11px",
                backgroundColor:
                  !selectedRightPromotype1 ||
                  (ruleMode === "excluded"
                    ? selectedRightPromotype2.length === 0
                    : selectedRightControl.length === 0)
                    ? "#bdbdbd"
                    : ruleMode === "excluded"
                    ? "#4caf50"
                    : "#ff9800",
                color: "white",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Add Selected ({ruleMode === "excluded" ? selectedRightPromotype2.length : selectedRightControl.length})
            </button>
            <button
              onClick={addAllRemainingToGrid}
              disabled={!selectedRightPromotype1}
              style={{
                flex: 1,
                padding: "6px",
                fontSize: "11px",
                backgroundColor: !selectedRightPromotype1
                  ? "#bdbdbd"
                  : ruleMode === "excluded"
                  ? "#0097a7"
                  : "#f57c00",
                color: "white",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Add All
            </button>
          </div>
        </div>

        {/* DATA GRID - DYNAMIC BASED ON MODE */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, marginBottom: "8px" }}>
          <div
            style={{
              position: "sticky",
              top: 0,
              zIndex: 9,
              backgroundColor: "#f8f9fa",
              paddingBottom: "5px",
              marginBottom: "5px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h4 style={{ fontSize: "10px", color: "#495057", margin: 0 }}>
                {ruleMode === "excluded" ? "EXCLUDED" : "CONTROL"} RULES (
                {ruleMode === "excluded" ? excludedRulesGrid.length : controlRulesGrid.length})
              </h4>
              <div style={{ display: "flex", gap: "3px" }}>
                <button
                  onClick={removeSelectedFromGrid}
                  disabled={
                    ruleMode === "excluded"
                      ? selectedExcludedGridRows.length === 0
                      : selectedControlGridRows.length === 0
                  }
                  style={{
                    padding: "3px 6px",
                    fontSize: "10px",
                    backgroundColor:
                      ruleMode === "excluded"
                        ? selectedExcludedGridRows.length === 0
                          ? "#bdbdbd"
                          : "#d32f2f"
                        : selectedControlGridRows.length === 0
                        ? "#bdbdbd"
                        : "#d32f2f",
                    color: "white",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Remove
                </button>
                <button
                  onClick={clearGrid}
                  disabled={
                    ruleMode === "excluded" ? excludedRulesGrid.length === 0 : controlRulesGrid.length === 0
                  }
                  style={{
                    padding: "3px 6px",
                    fontSize: "10px",
                    backgroundColor:
                      ruleMode === "excluded"
                        ? excludedRulesGrid.length === 0
                          ? "#bdbdbd"
                          : "#616161"
                        : controlRulesGrid.length === 0
                        ? "#bdbdbd"
                        : "#616161",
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
            <div
              style={{
                border: "1px solid #dee2e6",
                borderRadius: "3px 3px 0 0",
                backgroundColor: "#424242",
                marginTop: "5px",
              }}
            >
              <div style={{ display: "flex", color: "white", fontSize: "10px" }}>
                <div style={{ width: "25px", padding: "5px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={
                      ruleMode === "excluded"
                        ? excludedRulesGrid.length > 0 && selectedExcludedGridRows.length === excludedRulesGrid.length
                        : controlRulesGrid.length > 0 && selectedControlGridRows.length === controlRulesGrid.length
                    }
                    onChange={() => {
                      if (ruleMode === "excluded") {
                        if (selectedExcludedGridRows.length === excludedRulesGrid.length) {
                          setSelectedExcludedGridRows([]);
                        } else {
                          setSelectedExcludedGridRows(excludedRulesGrid.map((rule) => rule.id));
                        }
                      } else {
                        if (selectedControlGridRows.length === controlRulesGrid.length) {
                          setSelectedControlGridRows([]);
                        } else {
                          setSelectedControlGridRows(controlRulesGrid.map((rule) => rule.id));
                        }
                      }
                    }}
                    style={{
                      width: "10px",
                      height: "10px",
                      accentColor: ruleMode === "excluded" ? "#4caf50" : "#ff9800",
                    }}
                  />
                </div>
                <div style={{ width: "30px", padding: "5px", textAlign: "center", fontWeight: "bold" }}>#</div>
                <div style={{ flex: 1, padding: "5px", textAlign: "center", fontWeight: "bold" }}>PRIORITY</div>
                <div style={{ flex: 1, padding: "5px", textAlign: "center", fontWeight: "bold" }}>
                  {ruleMode === "excluded" ? "EXCLUDED" : "CONTROL"}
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
            }}
          >
            {ruleMode === "excluded" ? (
              /* EXCLUDED GRID */
              excludedRulesGrid.length === 0 ? (
                <div style={{ padding: "20px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                  No excluded rules in grid
                </div>
              ) : (
                excludedRulesGrid.map((rule, idx) => (
                  <div
                    key={rule.id}
                    style={{
                      display: "flex",
                      fontSize: "10px",
                      borderBottom: idx === excludedRulesGrid.length - 1 ? "none" : "1px solid #eee",
                      backgroundColor: selectedExcludedGridRows.includes(rule.id)
                        ? "#e3f2fd"
                        : idx % 2 === 0
                        ? "#fff"
                        : "#fafafa",
                    }}
                  >
                    <div style={{ width: "25px", padding: "5px", textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={selectedExcludedGridRows.includes(rule.id)}
                        onChange={() => {
                          setSelectedExcludedGridRows((prev) =>
                            prev.includes(rule.id) ? prev.filter((id) => id !== rule.id) : [...prev, rule.id]
                          );
                        }}
                        style={{ width: "10px", height: "10px", accentColor: "#007bff" }}
                      />
                    </div>
                    <div style={{ width: "30px", padding: "5px", textAlign: "center", color: "#616161" }}>{idx + 1}</div>
                    <div style={{ flex: 1, padding: "5px", textAlign: "center", fontWeight: "600", color: "#1565c0" }}>
                      {rule.showx}
                    </div>
                    <div style={{ flex: 1, padding: "5px", textAlign: "center", color: "#5d4037" }}>{rule.hidex}</div>
                  </div>
                ))
              )
            ) : (
              /* CONTROL GRID */
              controlRulesGrid.length === 0 ? (
                <div style={{ padding: "20px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                  No control rules in grid
                </div>
              ) : (
                controlRulesGrid.map((rule, idx) => (
                  <div
                    key={rule.id}
                    style={{
                      display: "flex",
                      fontSize: "10px",
                      borderBottom: idx === controlRulesGrid.length - 1 ? "none" : "1px solid #eee",
                      backgroundColor: selectedControlGridRows.includes(rule.id)
                        ? "#fff3e0"
                        : idx % 2 === 0
                        ? "#fff"
                        : "#fafafa",
                    }}
                  >
                    <div style={{ width: "25px", padding: "5px", textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={selectedControlGridRows.includes(rule.id)}
                        onChange={() => {
                          setSelectedControlGridRows((prev) =>
                            prev.includes(rule.id) ? prev.filter((id) => id !== rule.id) : [...prev, rule.id]
                          );
                        }}
                        style={{ width: "10px", height: "10px", accentColor: "#ff9800" }}
                      />
                    </div>
                    <div style={{ width: "30px", padding: "5px", textAlign: "center", color: "#616161" }}>{idx + 1}</div>
                    <div style={{ flex: 1, padding: "5px", textAlign: "center", fontWeight: "600", color: "#1565c0" }}>
                      {rule.showx}
                    </div>
                    <div style={{ flex: 1, padding: "5px", textAlign: "center", color: "#e65100" }}>{rule.controlx}</div>
                  </div>
                ))
              )
            )}
          </div>
        </div>

        {/* SAVE BUTTON */}
        <div>
          <button
            onClick={saveRulesToBackend}
            disabled={
              ruleMode === "excluded"
                ? excludedRulesGrid.length === 0 || isSavingExcluded
                : controlRulesGrid.length === 0 || isSavingControl
            }
            style={{
              width: "100%",
              padding: "10px",
              fontSize: "11px",
              backgroundColor:
                ruleMode === "excluded"
                  ? excludedRulesGrid.length === 0 || isSavingExcluded
                    ? "#bdbdbd"
                    : "#2e7d32"
                  : controlRulesGrid.length === 0 || isSavingControl
                  ? "#bdbdbd"
                  : "#e65100",
              color: "white",
              border: "none",
              borderRadius: "3px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {ruleMode === "excluded"
              ? isSavingExcluded
                ? "⏳ SAVING EXCLUDED..."
                : excludedRulesGrid.length === 0
                ? "📋 NO EXCLUDED RULES"
                : `💾 SAVE ${excludedRulesGrid.length} EXCLUDED RULES`
              : isSavingControl
              ? "⏳ SAVING CONTROL..."
              : controlRulesGrid.length === 0
              ? "📋 NO CONTROL RULES"
              : `💾 SAVE ${controlRulesGrid.length} CONTROL RULES`}
          </button>
        </div>
      </div>

      {/* ========== ADD EXCLUDED & ADD CONTROL PANEL (RIGHTMOST) ========== */}
      <div
        style={{
          width: "25%",
          backgroundColor: "#f8f9fa",
          borderRadius: "5px",
          padding: "8px",
          border: "1px solid #dee2e6",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {/* ADD EXCLUDED SECTION */}
        {showAddExcludedPanel && selectedPriorityForHidex ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: "11px", color: "#495057", margin: 0 }}>
                ADD EXCLUDED TO: {selectedPriorityForHidex}
              </h3>
              <span
                style={{
                  fontSize: "10px",
                  backgroundColor: selectedExcludedCheckboxes.length > 0 ? "#4caf50" : "#757575",
                  color: "white",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  fontWeight: "bold",
                }}
              >
                {selectedExcludedCheckboxes.length}
              </span>
            </div>
            <div style={{ position: "relative" }} ref={addExcludedRef}>
              <input
                type="text"
                value={addExcludedSearch}
                onChange={(e) => {
                  const value = e.target.value;
                  setAddExcludedSearch(value);
                  if (!value || value.trim() === "") {
                    setFilteredAvailableForExcluded(availableForExcluded);
                  } else {
                    const lower = value.toLowerCase().trim();
                    const filtered = availableForExcluded.filter(
                      (item) =>
                        (item.value && item.value.toLowerCase().includes(lower)) ||
                        (item.label && item.label.toLowerCase().includes(lower))
                    );
                    setFilteredAvailableForExcluded(filtered);
                  }
                }}
                onFocus={() => {
                  setShowAddExcludedDropdown(true);
                  if (!addExcludedSearch || addExcludedSearch.trim() === "") {
                    setFilteredAvailableForExcluded(availableForExcluded);
                  }
                }}
                placeholder="Select promotypes to add..."
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  fontSize: "11px",
                  border: "1px solid #ced4da",
                  borderRadius: "3px",
                  cursor: "pointer",
                  backgroundColor: "white",
                }}
                autoComplete="off"
              />
              {selectedExcludedCheckboxes.length > 0 && (
                <button
                  onClick={() => {
                    const updated = availableForExcluded.map((p) => ({ ...p, isSelected: false }));
                    setAvailableForExcluded(updated);
                    setFilteredAvailableForExcluded(updated);
                    setSelectedExcludedCheckboxes([]);
                    setAddExcludedSearch("");
                  }}
                  style={{
                    position: "absolute",
                    right: "5px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#d32f2f",
                    cursor: "pointer",
                    fontSize: "12px",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#ffebee",
                    borderRadius: "50%",
                  }}
                >
                  ✕
                </button>
              )}
              {showAddExcludedDropdown && (
                <div
                  style={{
                    position: "absolute",
                    width: "100%",
                    backgroundColor: "white",
                    border: "1px solid #ced4da",
                    borderRadius: "3px",
                    maxHeight: "200px",
                    overflowY: "auto",
                    zIndex: 1000,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                    marginTop: "2px",
                  }}
                >
                  {loadingAvailable ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
                      ⏳ Loading...
                    </div>
                  ) : !selectedPriorityForHidex ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                      Select Priority first
                    </div>
                  ) : filteredAvailableForExcluded.length === 0 ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                      No promotypes available
                    </div>
                  ) : (
                    <div>
                      <div
                        style={{
                          padding: "8px 10px",
                          backgroundColor: "#4caf50",
                          color: "white",
                          fontSize: "11px",
                          fontWeight: "bold",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span>AVAILABLE ({filteredAvailableForExcluded.length})</span>
                        <button
                          onClick={() => {
                            const selectable = filteredAvailableForExcluded.filter(
                              (p) =>
                                !p.cannotHide &&
                                !p.alreadyHidden &&
                                !controlxRecords.some((r) => r.controlx === p.value)
                            );
                            const allSelected = selectable.every((p) => p.isSelected);
                            const updated = filteredAvailableForExcluded.map((p) => ({
                              ...p,
                              isSelected:
                                !allSelected &&
                                !p.cannotHide &&
                                !p.alreadyHidden &&
                                !controlxRecords.some((r) => r.controlx === p.value),
                            }));
                            setFilteredAvailableForExcluded(updated);
                            const selected = updated.filter((p) => p.isSelected).map((p) => p.value);
                            setSelectedExcludedCheckboxes(selected);
                            setAddExcludedSearch(selected.length > 0 ? `${selected.length} selected` : "");
                          }}
                          style={{
                            padding: "3px 6px",
                            fontSize: "10px",
                            backgroundColor: "#007bff",
                            color: "white",
                            border: "none",
                            borderRadius: "2px",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          Select All
                        </button>
                      </div>
                      <div style={{ maxHeight: "150px", overflowY: "auto" }}>
                        {filteredAvailableForExcluded.map((promo, idx) => {
                          const isInControlx = controlxRecords.some((r) => r.controlx === promo.value);
                          const isDisabled = promo.cannotHide || promo.alreadyHidden || isInControlx;
                          const isSelected = promo.isSelected || false;
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                if (!isDisabled) {
                                  const updated = [...filteredAvailableForExcluded];
                                  updated[idx] = { ...updated[idx], isSelected: !isSelected };
                                  setFilteredAvailableForExcluded(updated);
                                  const selected = updated.filter((p) => p.isSelected).map((p) => p.value);
                                  setSelectedExcludedCheckboxes(selected);
                                  setAddExcludedSearch(selected.length > 0 ? `${selected.length} selected` : "");
                                }
                              }}
                              style={{
                                padding: "8px 10px",
                                borderBottom: idx === filteredAvailableForExcluded.length - 1 ? "none" : "1px solid #eee",
                                fontSize: "11px",
                                cursor: isDisabled ? "not-allowed" : "pointer",
                                backgroundColor: isDisabled
                                  ? "#f5f5f5"
                                  : isSelected
                                  ? "#e8f5e9"
                                  : "white",
                                color: isDisabled ? "#9e9e9e" : "#212121",
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                opacity: isDisabled ? 0.7 : 1,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                disabled={isDisabled}
                                style={{ width: "12px", height: "12px", accentColor: "#4caf50" }}
                              />
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                  <div style={{ fontWeight: "600", fontSize: "11px" }}>{promo.label || promo.value}</div>
                                  {promo.cannotHide && (
                                    <span
                                      style={{
                                        fontSize: "9px",
                                        backgroundColor: "#ffebee",
                                        color: "#c62828",
                                        padding: "1px 6px",
                                        borderRadius: "10px",
                                      }}
                                    >
                                      CANNOT HIDE
                                    </span>
                                  )}
                                  {promo.alreadyHidden && (
                                    <span
                                      style={{
                                        fontSize: "9px",
                                        backgroundColor: "#f5f5f5",
                                        color: "#616161",
                                        padding: "1px 6px",
                                        borderRadius: "10px",
                                      }}
                                    >
                                      ALREADY HIDDEN
                                    </span>
                                  )}
                                  {isInControlx && (
                                    <span
                                      style={{
                                        fontSize: "9px",
                                        backgroundColor: "#ff9800",
                                        color: "white",
                                        padding: "1px 6px",
                                        borderRadius: "10px",
                                      }}
                                    >
                                      IN CONTROL LIST
                                    </span>
                                  )}
                                </div>
                                {promo.warning && (
                                  <div style={{ fontSize: "9.5px", color: "#d32f2f", marginTop: "2px" }}>
                                    ⚠️ {promo.warning}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={addExcludedToPriority}
              disabled={selectedExcludedCheckboxes.length === 0 || isAddingExcluded}
              style={{
                width: "100%",
                padding: "10px",
                fontSize: "11px",
                backgroundColor:
                  selectedExcludedCheckboxes.length === 0 || isAddingExcluded ? "#bdbdbd" : "#4caf50",
                color: "white",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {isAddingExcluded ? "⏳ Adding..." : `➕ Add ${selectedExcludedCheckboxes.length} Selected`}
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: "15px",
              textAlign: "center",
              fontSize: "11px",
              color: "#9e9e9e",
              fontStyle: "italic",
              backgroundColor: "#fafafa",
              borderRadius: "5px",
              border: "1px dashed #bdbdbd",
            }}
          >
            <div style={{ fontSize: "24px", marginBottom: "5px" }}>➕</div>
            <div>Select a Priority to add Excluded</div>
          </div>
        )}

        {/* ADD CONTROL SECTION */}
        {showAddExcludedPanel && selectedPriorityForHidex ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: "11px", color: "#495057", margin: 0 }}>
                ADD CONTROL TO: {selectedPriorityForHidex}
              </h3>
              <span
                style={{
                  fontSize: "10px",
                  backgroundColor: selectedControlCheckboxes.length > 0 ? "#ff9800" : "#757575",
                  color: "white",
                  padding: "2px 8px",
                  borderRadius: "12px",
                  fontWeight: "bold",
                }}
              >
                {selectedControlCheckboxes.length}
              </span>
            </div>
            <div style={{ position: "relative" }} ref={addControlRef}>
              <input
                type="text"
                value={addControlSearch}
                onChange={(e) => {
                  const value = e.target.value;
                  setAddControlSearch(value);
                  if (!value || value.trim() === "") {
                    setFilteredAvailableForControl(availableForControl);
                  } else {
                    const lower = value.toLowerCase().trim();
                    const filtered = availableForControl.filter(
                      (item) =>
                        (item.value && item.value.toLowerCase().includes(lower)) ||
                        (item.label && item.label.toLowerCase().includes(lower))
                    );
                    setFilteredAvailableForControl(filtered);
                  }
                }}
                onFocus={() => {
                  setShowAddControlDropdown(true);
                  if (!addControlSearch || addControlSearch.trim() === "") {
                    setFilteredAvailableForControl(availableForControl);
                  }
                }}
                placeholder="Select promotypes to add..."
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  fontSize: "11px",
                  border: "1px solid #ced4da",
                  borderRadius: "3px",
                  cursor: "pointer",
                  backgroundColor: "white",
                }}
                autoComplete="off"
              />
              {selectedControlCheckboxes.length > 0 && (
                <button
                  onClick={() => {
                    const updated = availableForControl.map((p) => ({ ...p, isSelected: false }));
                    setAvailableForControl(updated);
                    setFilteredAvailableForControl(updated);
                    setSelectedControlCheckboxes([]);
                    setAddControlSearch("");
                  }}
                  style={{
                    position: "absolute",
                    right: "5px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#d32f2f",
                    cursor: "pointer",
                    fontSize: "12px",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#ffebee",
                    borderRadius: "50%",
                  }}
                >
                  ✕
                </button>
              )}
              {showAddControlDropdown && (
                <div
                  style={{
                    position: "absolute",
                    width: "100%",
                    backgroundColor: "white",
                    border: "1px solid #ced4da",
                    borderRadius: "3px",
                    maxHeight: "200px",
                    overflowY: "auto",
                    zIndex: 1000,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                    marginTop: "2px",
                  }}
                >
                  {loadingAvailableControl ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#6c757d" }}>
                      ⏳ Loading...
                    </div>
                  ) : !selectedPriorityForHidex ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                      Select Priority first
                    </div>
                  ) : filteredAvailableForControl.length === 0 ? (
                    <div style={{ padding: "15px 8px", textAlign: "center", fontSize: "11px", color: "#9e9e9e" }}>
                      No promotypes available
                    </div>
                  ) : (
                    <div>
                      <div
                        style={{
                          padding: "8px 10px",
                          backgroundColor: "#ff9800",
                          color: "white",
                          fontSize: "11px",
                          fontWeight: "bold",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span>AVAILABLE FOR CONTROL ({filteredAvailableForControl.length})</span>
                        <button
                          onClick={() => {
                            const selectable = filteredAvailableForControl.filter(
                              (p) => !p.alreadyControlled && !hidexRecords.some((r) => r.hidex === p.value)
                            );
                            const allSelected = selectable.every((p) => p.isSelected);
                            const updated = filteredAvailableForControl.map((p) => ({
                              ...p,
                              isSelected:
                                !allSelected && !p.alreadyControlled && !hidexRecords.some((r) => r.hidex === p.value),
                            }));
                            setFilteredAvailableForControl(updated);
                            const selected = updated.filter((p) => p.isSelected).map((p) => p.value);
                            setSelectedControlCheckboxes(selected);
                            setAddControlSearch(selected.length > 0 ? `${selected.length} selected` : "");
                          }}
                          style={{
                            padding: "3px 6px",
                            fontSize: "10px",
                            backgroundColor: "#007bff",
                            color: "white",
                            border: "none",
                            borderRadius: "2px",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          Select All
                        </button>
                      </div>
                      <div style={{ maxHeight: "150px", overflowY: "auto" }}>
                        {filteredAvailableForControl.map((promo, idx) => {
                          const isInHidex = hidexRecords.some((r) => r.hidex === promo.value);
                          const isDisabled = promo.alreadyControlled || isInHidex;
                          const isSelected = promo.isSelected || false;
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                if (!isDisabled) {
                                  const updated = [...filteredAvailableForControl];
                                  updated[idx] = { ...updated[idx], isSelected: !isSelected };
                                  setFilteredAvailableForControl(updated);
                                  const selected = updated.filter((p) => p.isSelected).map((p) => p.value);
                                  setSelectedControlCheckboxes(selected);
                                  setAddControlSearch(selected.length > 0 ? `${selected.length} selected` : "");
                                }
                              }}
                              style={{
                                padding: "8px 10px",
                                borderBottom: idx === filteredAvailableForControl.length - 1 ? "none" : "1px solid #eee",
                                fontSize: "11px",
                                cursor: isDisabled ? "not-allowed" : "pointer",
                                backgroundColor: isDisabled
                                  ? "#f5f5f5"
                                  : isSelected
                                  ? "#fff3e0"
                                  : "white",
                                color: isDisabled ? "#9e9e9e" : "#212121",
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                opacity: isDisabled ? 0.7 : 1,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                disabled={isDisabled}
                                style={{ width: "12px", height: "12px", accentColor: "#ff9800" }}
                              />
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                  <div style={{ fontWeight: "600", fontSize: "11px" }}>{promo.label || promo.value}</div>
                                  {promo.alreadyControlled && (
                                    <span
                                      style={{
                                        fontSize: "9px",
                                        backgroundColor: "#f5f5f5",
                                        color: "#616161",
                                        padding: "1px 6px",
                                        borderRadius: "10px",
                                      }}
                                    >
                                      ALREADY CONTROLLED
                                    </span>
                                  )}
                                  {isInHidex && (
                                    <span
                                      style={{
                                        fontSize: "9px",
                                        backgroundColor: "#4caf50",
                                        color: "white",
                                        padding: "1px 6px",
                                        borderRadius: "10px",
                                      }}
                                    >
                                      IN EXCLUDED LIST
                                    </span>
                                  )}
                                </div>
                                {promo.warning && (
                                  <div style={{ fontSize: "9.5px", color: "#d32f2f", marginTop: "2px" }}>
                                    ⚠️ {promo.warning}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={addControlToPriority}
              disabled={selectedControlCheckboxes.length === 0 || isAddingControl}
              style={{
                width: "100%",
                padding: "10px",
                fontSize: "11px",
                backgroundColor:
                  selectedControlCheckboxes.length === 0 || isAddingControl ? "#bdbdbd" : "#ff9800",
                color: "white",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {isAddingControl ? "⏳ Adding..." : `➕ Add ${selectedControlCheckboxes.length} Selected`}
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: "15px",
              textAlign: "center",
              fontSize: "11px",
              color: "#9e9e9e",
              fontStyle: "italic",
              backgroundColor: "#fafafa",
              borderRadius: "5px",
              border: "1px dashed #bdbdbd",
            }}
          >
            <div style={{ fontSize: "24px", marginBottom: "5px" }}>🎮</div>
            <div>Select a Priority to add Control</div>
          </div>
        )}
      </div>
    </>
  );
}