// components/modules/Merch/RulesConfiguration.js
import React from "react";
import useRulesConfiguration from "../../../hooks/PIAPromotypeRule/useRulesConfiguration";
import LeftMiddlePanel from "../../../hooks/PIAPromotypeRule/LeftMiddlePanel";
import RightPanels from "../../../hooks/PIAPromotypeRule/RightPanels";

export default function RulesConfiguration({ 
  onBackClick,
  writerEmail: propWriterEmail,
  BACKEND_URL = ""
}) {
  // Get all state and functions from the custom hook
  const {
    // mode
    ruleMode, setRuleMode,
    // left panel
    leftPanelPromotypeSearch, setLeftPanelPromotypeSearch,
    selectedLeftPromotype, setSelectedLeftPromotype,
    showLeftPromotypeDropdown, setShowLeftPromotypeDropdown,
    filteredLeftPromotypes, filteredGroupedPromotypes,
    groupedPromotypes, loadingPromotypes,
    // priority
    priorityList, groupedPriorityList, filteredPriority, filteredGroupedPriority,
    prioritySearch, setPrioritySearch,
    selectedPriority, setSelectedPriority,
    selectedPriorityForHidex, setSelectedPriorityForHidex,
    loadingPriority,
    selectedPriorityCheckboxes, setSelectedPriorityCheckboxes,
    showBatchActions, setShowBatchActions,
    isDeleting,
    // middle panel
    hidexRecords, loadingHidex, selectedHidexRecords, setSelectedHidexRecords,
    controlxRecords, loadingControlx, selectedControlxRecords, setSelectedControlxRecords,
    // right panel
    rightPanelPromotype1Search, setRightPanelPromotype1Search,
    selectedRightPromotype1, setSelectedRightPromotype1,
    showRightPromotype1Dropdown, setShowRightPromotype1Dropdown,
    filteredRightPromotypes1,
    rightPanelPromotype2Search, setRightPanelPromotype2Search,
    selectedRightPromotype2, setSelectedRightPromotype2,
    showRightPromotype2Dropdown, setShowRightPromotype2Dropdown,
    filteredRightPromotypes2,
    rightPanelControlSearch, setRightPanelControlSearch,
    selectedRightControl, setSelectedRightControl,
    showRightControlDropdown, setShowRightControlDropdown,
    filteredRightControl,
    // grids
    excludedRulesGrid, setExcludedRulesGrid,
    controlRulesGrid, setControlRulesGrid,
    selectedExcludedGridRows, setSelectedExcludedGridRows,
    selectedControlGridRows, setSelectedControlGridRows,
    // add excluded/control
    addExcludedSearch, setAddExcludedSearch,
    availableForExcluded, filteredAvailableForExcluded, setFilteredAvailableForExcluded,
    showAddExcludedDropdown, setShowAddExcludedDropdown,
    selectedExcludedCheckboxes, setSelectedExcludedCheckboxes,
    loadingAvailable, showAddExcludedPanel, setShowAddExcludedPanel,
    addControlSearch, setAddControlSearch,
    availableForControl, filteredAvailableForControl, setFilteredAvailableForControl,
    showAddControlDropdown, setShowAddControlDropdown,
    selectedControlCheckboxes, setSelectedControlCheckboxes,
    loadingAvailableControl,
    isAddingExcluded, isAddingControl,
    // chronology remnants
    excludingShowxList, isSavingExcluded, isSavingControl,
    // refs
    leftPromotypeRef, rightPromotype1Ref, rightPromotype2Ref, rightControlRef,
    addExcludedRef, addControlRef,
    // writer email
    writerEmail,
    // functions
    fetchPromotypesFromPiasetup,
    fetchPriorityFromSimpleBackend,
    fetchAvailableForPriority,
    fetchAvailableForExcluded,
    fetchAvailableForControl,
    fetchHidexRecordsForPriority,
    fetchControlxRecordsForPriority,
    fetchAvailableForAddingExcluded,
    fetchAvailableForAddingControl,
    addExcludedToPriority,
    addControlToPriority,
    deleteSelectedHidexRecords,
    deleteSelectedControlxRecords,
    handlePriorityClick,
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
    addToExcludedGrid,
    addAllRemainingToExcludedGrid,
    addToControlGrid,
    addAllRemainingToControlGrid,
    removeSelectedFromGrid,
    clearGrid,
    saveRulesToBackend,
    saveExcludedRulesToBackend,
    saveControlRulesToBackend,
    filterGroupedPromotypesBySearch,
    filterGroupedPriorityBySearch,
    filterAvailableForControl,
    handlePriorityCheckboxChange,
    handleSelectAllPriority,
    clearPrioritySelections,
    deleteSelectedPriority,
    reloadAllData
  } = useRulesConfiguration({ onBackClick, writerEmail: propWriterEmail, BACKEND_URL });

  return (
    <div style={{ backgroundColor: "white", padding: "10px", minHeight: "100vh" }}>
      {/* HEADER */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: "10px",
        borderBottom: "2px solid #007bff",
        paddingBottom: "5px"
      }}>
        <div>
          <h1 style={{ fontSize: "11px", color: "#333", margin: 0 }}>
            📋 RULES CONFIGURATION - EXCLUDED + CONTROL (NO CHRONOLOGY)
          </h1>
          <div style={{ fontSize: "9px", color: "#28a745", marginTop: "2px" }}>
            ✅ Categories: {groupedPromotypes.length} | Total Promotypes: {priorityList.length} | Priority: {priorityList.length}
          </div>
        </div>
        
        <div style={{ display: "flex", gap: "5px" }}>
          <button
            onClick={reloadAllData}
            style={{
              padding: "3px 8px", 
              fontSize: "9px", 
              backgroundColor: "#28a745",
              color: "white", 
              border: "none", 
              borderRadius: "2px", 
              cursor: "pointer"
            }}
          >
            🔄 Reload Rules
          </button>
          
          <button
            onClick={() => fetchPriorityFromSimpleBackend()}
            style={{
              padding: "3px 8px", 
              fontSize: "9px", 
              backgroundColor: "#0dcaf0",
              color: "white", 
              border: "none", 
              borderRadius: "2px", 
              cursor: "pointer"
            }}
          >
            Refresh Priority
          </button>
          
          <button
            onClick={onBackClick}
            style={{
              padding: "3px 10px", 
              fontSize: "9px", 
              backgroundColor: "#6c757d",
              color: "white", 
              border: "none", 
              borderRadius: "2px", 
              cursor: "pointer"
            }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* MAIN CONTENT - 4 COLUMNS */}
      <div style={{ 
        display: "flex", 
        gap: "10px", 
        height: "calc(100vh - 120px)",
        overflow: "hidden"
      }}>
        
        {/* LEFT AND MIDDLE PANELS */}
        <LeftMiddlePanel
          // left panel props
          leftPanelPromotypeSearch={leftPanelPromotypeSearch}
          setLeftPanelPromotypeSearch={setLeftPanelPromotypeSearch}
          selectedLeftPromotype={selectedLeftPromotype}
          setSelectedLeftPromotype={setSelectedLeftPromotype}
          showLeftPromotypeDropdown={showLeftPromotypeDropdown}
          setShowLeftPromotypeDropdown={setShowLeftPromotypeDropdown}
          filteredGroupedPromotypes={filteredGroupedPromotypes}
          groupedPromotypes={groupedPromotypes}
          loadingPromotypes={loadingPromotypes}
          leftPromotypeRef={leftPromotypeRef}
          // priority props
          priorityList={priorityList}
          groupedPriorityList={groupedPriorityList}
          filteredGroupedPriority={filteredGroupedPriority}
          prioritySearch={prioritySearch}
          setPrioritySearch={setPrioritySearch}
          selectedPriorityCheckboxes={selectedPriorityCheckboxes}
          showBatchActions={showBatchActions}
          isDeleting={isDeleting}
          loadingPriority={loadingPriority}
          selectedPriorityForHidex={selectedPriorityForHidex}
          // middle panel props
          hidexRecords={hidexRecords}
          loadingHidex={loadingHidex}
          selectedHidexRecords={selectedHidexRecords}
          setSelectedHidexRecords={setSelectedHidexRecords}
          controlxRecords={controlxRecords}
          loadingControlx={loadingControlx}
          selectedControlxRecords={selectedControlxRecords}
          setSelectedControlxRecords={setSelectedControlxRecords}
          // functions
          filterGroupedPromotypesBySearch={filterGroupedPromotypesBySearch}
          filterGroupedPriorityBySearch={filterGroupedPriorityBySearch}
          handlePriorityCheckboxChange={handlePriorityCheckboxChange}
          handleSelectAllPriority={handleSelectAllPriority}
          clearPrioritySelections={clearPrioritySelections}
          deleteSelectedPriority={deleteSelectedPriority}
          handlePriorityClick={handlePriorityClick}
          deleteSelectedHidexRecords={deleteSelectedHidexRecords}
          deleteSelectedControlxRecords={deleteSelectedControlxRecords}
        />

        {/* RIGHT AND RIGHTMOST PANELS */}
        <RightPanels
          // mode
          ruleMode={ruleMode}
          setRuleMode={setRuleMode}
          // right panel props
          rightPanelPromotype1Search={rightPanelPromotype1Search}
          setRightPanelPromotype1Search={setRightPanelPromotype1Search}
          selectedRightPromotype1={selectedRightPromotype1}
          showRightPromotype1Dropdown={showRightPromotype1Dropdown}
          setShowRightPromotype1Dropdown={setShowRightPromotype1Dropdown}
          filteredRightPromotypes1={filteredRightPromotypes1}
          rightPanelPromotype2Search={rightPanelPromotype2Search}
          setRightPanelPromotype2Search={setRightPanelPromotype2Search}
          selectedRightPromotype2={selectedRightPromotype2}
          showRightPromotype2Dropdown={showRightPromotype2Dropdown}
          setShowRightPromotype2Dropdown={setShowRightPromotype2Dropdown}
          filteredRightPromotypes2={filteredRightPromotypes2}
          rightPanelControlSearch={rightPanelControlSearch}
          setRightPanelControlSearch={setRightPanelControlSearch}
          selectedRightControl={selectedRightControl}
          showRightControlDropdown={showRightControlDropdown}
          setShowRightControlDropdown={setShowRightControlDropdown}
          filteredRightControl={filteredRightControl}
          // grids
          excludedRulesGrid={excludedRulesGrid}
          controlRulesGrid={controlRulesGrid}
          selectedExcludedGridRows={selectedExcludedGridRows}
          setSelectedExcludedGridRows={setSelectedExcludedGridRows}
          selectedControlGridRows={selectedControlGridRows}
          setSelectedControlGridRows={setSelectedControlGridRows}
          // add excluded/control
          addExcludedSearch={addExcludedSearch}
          setAddExcludedSearch={setAddExcludedSearch}
          availableForExcluded={availableForExcluded}
          filteredAvailableForExcluded={filteredAvailableForExcluded}
          setFilteredAvailableForExcluded={setFilteredAvailableForExcluded}
          showAddExcludedDropdown={showAddExcludedDropdown}
          setShowAddExcludedDropdown={setShowAddExcludedDropdown}
          selectedExcludedCheckboxes={selectedExcludedCheckboxes}
          setSelectedExcludedCheckboxes={setSelectedExcludedCheckboxes}
          loadingAvailable={loadingAvailable}
          showAddExcludedPanel={showAddExcludedPanel}
          addControlSearch={addControlSearch}
          setAddControlSearch={setAddControlSearch}
          availableForControl={availableForControl}
          filteredAvailableForControl={filteredAvailableForControl}
          setFilteredAvailableForControl={setFilteredAvailableForControl}
          showAddControlDropdown={showAddControlDropdown}
          setShowAddControlDropdown={setShowAddControlDropdown}
          selectedControlCheckboxes={selectedControlCheckboxes}
          setSelectedControlCheckboxes={setSelectedControlCheckboxes}
          loadingAvailableControl={loadingAvailableControl}
          isAddingExcluded={isAddingExcluded}
          isAddingControl={isAddingControl}
          // other data
          selectedPriorityForHidex={selectedPriorityForHidex}
          hidexRecords={hidexRecords}
          controlxRecords={controlxRecords}
          excludingShowxList={excludingShowxList}
          isSavingExcluded={isSavingExcluded}
          isSavingControl={isSavingControl}
          // refs
          rightPromotype1Ref={rightPromotype1Ref}
          rightPromotype2Ref={rightPromotype2Ref}
          rightControlRef={rightControlRef}
          addExcludedRef={addExcludedRef}
          addControlRef={addControlRef}
          // functions
          searchRightPromotype1={searchRightPromotype1}
          handleRightPromotype1Select={handleRightPromotype1Select}
          searchRightPromotype2={searchRightPromotype2}
          handleSecondComboboxFocus={handleSecondComboboxFocus}
          handleMultiSelectCheckboxChange={handleMultiSelectCheckboxChange}
          handleSelectAllMultiSelect={handleSelectAllMultiSelect}
          clearMultiSelectSelections={clearMultiSelectSelections}
          searchRightControl={searchRightControl}
          handleControlComboboxFocus={handleControlComboboxFocus}
          handleControlCheckboxChange={handleControlCheckboxChange}
          handleSelectAllControl={handleSelectAllControl}
          clearControlSelections={clearControlSelections}
          addToGrid={addToGrid}
          addAllRemainingToGrid={addAllRemainingToGrid}
          removeSelectedFromGrid={removeSelectedFromGrid}
          clearGrid={clearGrid}
          saveRulesToBackend={saveRulesToBackend}
          filterAvailableForControl={filterAvailableForControl}
          addExcludedToPriority={addExcludedToPriority}
          addControlToPriority={addControlToPriority}
        />
      </div>
    </div>
  );
}