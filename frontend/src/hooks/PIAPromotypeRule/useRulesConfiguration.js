// hooks/PIAPromotypeRule/useRulesConfiguration.js
import { useState, useEffect, useRef } from "react";
import API_CONFIG from '../../../config/api.config';

export default function useRulesConfiguration({
  onBackClick,
  writerEmail: propWriterEmail,
  BACKEND_URL = API_CONFIG.getBaseUrl()
}) {
  // ✅ MODE STATE
  const [ruleMode, setRuleMode] = useState("excluded"); // "excluded" or "control"

  // ✅ PROMOTYPE STATE
  const [promotypeList, setPromotypeList] = useState([]);
  const [groupedPromotypes, setGroupedPromotypes] = useState([]);
  const [loadingPromotypes, setLoadingPromotypes] = useState(false);

  // ✅ LEFT PANEL STATE
  const [leftPanelPromotypeSearch, setLeftPanelPromotypeSearch] = useState("");
  const [selectedLeftPromotype, setSelectedLeftPromotype] = useState("");
  const [showLeftPromotypeDropdown, setShowLeftPromotypeDropdown] = useState(false);
  const [filteredLeftPromotypes, setFilteredLeftPromotypes] = useState([]);
  const [filteredGroupedPromotypes, setFilteredGroupedPromotypes] = useState([]);

  // ✅ PRIORITY LIST
  const [priorityList, setPriorityList] = useState([]);
  const [groupedPriorityList, setGroupedPriorityList] = useState([]);
  const [filteredPriority, setFilteredPriority] = useState([]);
  const [filteredGroupedPriority, setFilteredGroupedPriority] = useState([]);
  const [prioritySearch, setPrioritySearch] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [selectedPriorityForHidex, setSelectedPriorityForHidex] = useState("");
  const [loadingPriority, setLoadingPriority] = useState(false);
  const [selectedPriorityCheckboxes, setSelectedPriorityCheckboxes] = useState([]);

  // ✅ MIDDLE PANEL - EXCLUDED
  const [hidexList, setHidexList] = useState([]);
  const [hidexRecords, setHidexRecords] = useState([]);
  const [loadingHidex, setLoadingHidex] = useState(false);
  const [selectedHidexRecords, setSelectedHidexRecords] = useState([]);

  // ✅ MIDDLE PANEL - CONTROL
  const [controlxRecords, setControlxRecords] = useState([]);
  const [loadingControlx, setLoadingControlx] = useState(false);
  const [selectedControlxRecords, setSelectedControlxRecords] = useState([]);

  // ✅ RIGHT PANEL - CREATE NEW RULES
  const [rightPanelPromotype1Search, setRightPanelPromotype1Search] = useState("");
  const [selectedRightPromotype1, setSelectedRightPromotype1] = useState("");
  const [showRightPromotype1Dropdown, setShowRightPromotype1Dropdown] = useState(false);
  const [filteredRightPromotypes1, setFilteredRightPromotypes1] = useState([]);

  // For Excluded mode
  const [rightPanelPromotype2Search, setRightPanelPromotype2Search] = useState("");
  const [selectedRightPromotype2, setSelectedRightPromotype2] = useState([]);
  const [showRightPromotype2Dropdown, setShowRightPromotype2Dropdown] = useState(false);
  const [filteredRightPromotypes2, setFilteredRightPromotypes2] = useState([]);

  // For Control mode
  const [rightPanelControlSearch, setRightPanelControlSearch] = useState("");
  const [selectedRightControl, setSelectedRightControl] = useState([]);
  const [showRightControlDropdown, setShowRightControlDropdown] = useState(false);
  const [filteredRightControl, setFilteredRightControl] = useState([]);

  // ✅ DATA GRIDS
  const [excludedRulesGrid, setExcludedRulesGrid] = useState([]);
  const [controlRulesGrid, setControlRulesGrid] = useState([]);
  const [selectedExcludedGridRows, setSelectedExcludedGridRows] = useState([]);
  const [selectedControlGridRows, setSelectedControlGridRows] = useState([]);

  // ✅ WRITER EMAIL
  const [writerEmail, setWriterEmail] = useState(propWriterEmail || "");

  // ✅ ADD EXCLUDED PANEL (RIGHTMOST)
  const [showBatchActions, setShowBatchActions] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingExcluded, setIsAddingExcluded] = useState(false);
  const [addExcludedSearch, setAddExcludedSearch] = useState("");
  const [availableForExcluded, setAvailableForExcluded] = useState([]);
  const [filteredAvailableForExcluded, setFilteredAvailableForExcluded] = useState([]);
  const [showAddExcludedDropdown, setShowAddExcludedDropdown] = useState(false);
  const [selectedExcludedCheckboxes, setSelectedExcludedCheckboxes] = useState([]);
  const [loadingAvailable, setLoadingAvailable] = useState(false);
  const [showAddExcludedPanel, setShowAddExcludedPanel] = useState(false);
  const [loadingPromotypes2, setLoadingPromotypes2] = useState(false);

  // ✅ ADD CONTROL PANEL (RIGHTMOST)
  const [isAddingControl, setIsAddingControl] = useState(false);
  const [addControlSearch, setAddControlSearch] = useState("");
  const [availableForControl, setAvailableForControl] = useState([]);
  const [filteredAvailableForControl, setFilteredAvailableForControl] = useState([]);
  const [showAddControlDropdown, setShowAddControlDropdown] = useState(false);
  const [selectedControlCheckboxes, setSelectedControlCheckboxes] = useState([]);
  const [loadingAvailableControl, setLoadingAvailableControl] = useState(false);

  // ✅ CHRONOLOGY (backward compatibility)
  const [chronologyErrors, setChronologyErrors] = useState([]);
  const [excludingShowxList, setExcludingShowxList] = useState({});
  const [isSavingExcluded, setIsSavingExcluded] = useState(false);
  const [isSavingControl, setIsSavingControl] = useState(false);

  // Refs
  const leftPromotypeRef = useRef(null);
  const rightPromotype1Ref = useRef(null);
  const rightPromotype2Ref = useRef(null);
  const rightControlRef = useRef(null);
  const addExcludedRef = useRef(null);
  const addControlRef = useRef(null);

  // ==================== FETCH FUNCTIONS ====================

  const fetchPromotypesFromPiasetup = async () => {
    setLoadingPromotypes(true);
    console.log("🔍 Fetching promotypes from piasetup...");
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/promotypes-for-left-panel`);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setGroupedPromotypes(data.grouped || []);
          const flatPromotypeList = [];
          data.grouped?.forEach(category => {
            category.promotypes?.forEach(promo => {
              flatPromotypeList.push({ ...promo, category: category.name });
            });
          });
          setPromotypeList(flatPromotypeList);
          setFilteredLeftPromotypes(flatPromotypeList);
          setFilteredGroupedPromotypes(data.grouped || []);
        } else {
          // fallback
          setGroupedPromotypes([{ name: "Exhibit", promotypes: [{ value: "Exhibit", label: "Exhibit" }] }]);
          setPromotypeList([{ value: "Exhibit", label: "Exhibit", category: "Exhibit" }]);
        }
      } else {
        // fallback
        setGroupedPromotypes([{ name: "Exhibit", promotypes: [{ value: "Exhibit", label: "Exhibit" }] }]);
        setPromotypeList([{ value: "Exhibit", label: "Exhibit", category: "Exhibit" }]);
      }
    } catch (error) {
      console.error("❌ Error fetching promotypes:", error);
      setGroupedPromotypes([{ name: "Exhibit", promotypes: [{ value: "Exhibit", label: "Exhibit" }] }]);
      setPromotypeList([{ value: "Exhibit", label: "Exhibit", category: "Exhibit" }]);
    } finally {
      setLoadingPromotypes(false);
    }
  };

  const fetchPriorityFromSimpleBackend = async () => {
    setLoadingPriority(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/priority-left/left-panel-priority`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          const groupedByCategory = {};
          data.data.forEach(item => {
            const category = item.category || "OTHER";
            if (!groupedByCategory[category]) {
              groupedByCategory[category] = { name: category, priorityList: [], count: 0 };
            }
            const priorityItem = {
              id: `priority-${Date.now()}-${Math.random()}`,
              showx: item.showx,
              hidexCount: item.hidexCount || 0,
              hasHidex: item.hasHidex || false,
              category: category,
              isSelected: false
            };
            groupedByCategory[category].priorityList.push(priorityItem);
            groupedByCategory[category].count++;
          });
          const categoryGroups = Object.values(groupedByCategory).sort((a, b) => a.name.localeCompare(b.name));
          categoryGroups.forEach(cat => cat.priorityList.sort((a, b) => a.showx.localeCompare(b.showx)));
          setGroupedPriorityList(categoryGroups);
          setFilteredGroupedPriority(categoryGroups);
          const flat = [];
          categoryGroups.forEach(cat => cat.priorityList.forEach(p => flat.push(p)));
          setPriorityList(flat);
          setFilteredPriority(flat);
        } else {
          // fallback
          const fb = [{ name: "Exhibit", priorityList: [{ id: "p1", showx: "Exhibit", hidexCount: 0, hasHidex: false, category: "Exhibit", isSelected: false }], count: 1 }];
          setGroupedPriorityList(fb);
          setFilteredGroupedPriority(fb);
          setPriorityList([{ id: "p1", showx: "Exhibit", hidexCount: 0, hasHidex: false, category: "Exhibit", isSelected: false }]);
        }
      } else {
        // fallback
        const fb = [{ name: "Exhibit", priorityList: [{ id: "p1", showx: "Exhibit", hidexCount: 0, hasHidex: false, category: "Exhibit", isSelected: false }], count: 1 }];
        setGroupedPriorityList(fb);
        setFilteredGroupedPriority(fb);
        setPriorityList([{ id: "p1", showx: "Exhibit", hidexCount: 0, hasHidex: false, category: "Exhibit", isSelected: false }]);
      }
    } catch (error) {
      console.error("❌ Error fetching priority:", error);
      const fb = [{ name: "Exhibit", priorityList: [{ id: "p1", showx: "Exhibit", hidexCount: 0, hasHidex: false, category: "Exhibit", isSelected: false }], count: 1 }];
      setGroupedPriorityList(fb);
      setFilteredGroupedPriority(fb);
      setPriorityList([{ id: "p1", showx: "Exhibit", hidexCount: 0, hasHidex: false, category: "Exhibit", isSelected: false }]);
    } finally {
      setLoadingPriority(false);
    }
  };

  const fetchAvailableForPriority = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/available-for-priority`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.availablePromotypes) {
          const unique = [];
          const seen = new Set();
          data.availablePromotypes.forEach(p => {
            if (p && p.value && !seen.has(p.value)) {
              seen.add(p.value);
              unique.push({ ...p, isSelected: false });
            }
          });
          setFilteredRightPromotypes1(unique);
        } else {
          setFilteredRightPromotypes1([]);
        }
      } else {
        setFilteredRightPromotypes1([]);
      }
    } catch (error) {
      console.error("❌ fetchAvailableForPriority error:", error);
      setFilteredRightPromotypes1([]);
    }
  };

  const fetchAvailableForExcluded = async (selectedPriority) => {
    if (!selectedPriority) return;
    setLoadingPromotypes2(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/available-for-excluded?selectedPriority=${encodeURIComponent(selectedPriority)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.availablePromotypes) {
          const promotypesThatHide = data.promotypesThatHide || [];
          const alreadyHidden = data.alreadyHidden || [];
          const unique = [];
          const seen = new Set();
          data.availablePromotypes.forEach(p => {
            if (p && p.value && !seen.has(p.value)) {
              seen.add(p.value);
              unique.push({
                ...p,
                isSelected: selectedRightPromotype2.includes(p.value),
                cannotHide: promotypesThatHide.includes(p.value),
                alreadyHidden: alreadyHidden.includes(p.value),
                warning: promotypesThatHide.includes(p.value)
                  ? `⚠️ Cannot hide - already hides "${selectedPriority}"`
                  : alreadyHidden.includes(p.value)
                  ? `⚠️ Already hidden by "${selectedPriority}"`
                  : null
              });
            }
          });
          setFilteredRightPromotypes2(unique);
          setExcludingShowxList(prev => ({ ...prev, [selectedPriority]: promotypesThatHide }));
        } else {
          setFilteredRightPromotypes2([]);
        }
      } else {
        setFilteredRightPromotypes2([]);
      }
    } catch (error) {
      console.error("❌ fetchAvailableForExcluded error:", error);
      setFilteredRightPromotypes2([]);
    } finally {
      setLoadingPromotypes2(false);
    }
  };

  const fetchAvailableForControl = async (selectedPriority) => {
    if (!selectedPriority) return;
    setLoadingAvailableControl(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/available-for-control?selectedPriority=${encodeURIComponent(selectedPriority)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.availablePromotypes) {
          const alreadyControlled = data.alreadyControlled || [];
          const unique = [];
          const seen = new Set();
          data.availablePromotypes.forEach(p => {
            if (p && p.value && !seen.has(p.value)) {
              seen.add(p.value);
              unique.push({
                ...p,
                isSelected: selectedRightControl.includes(p.value),
                alreadyControlled: alreadyControlled.includes(p.value),
                warning: alreadyControlled.includes(p.value) ? `⚠️ Already controlled by "${selectedPriority}"` : null
              });
            }
          });
          setFilteredRightControl(unique);
        } else {
          setFilteredRightControl([]);
        }
      } else {
        setFilteredRightControl([]);
      }
    } catch (error) {
      console.error("❌ fetchAvailableForControl error:", error);
      setFilteredRightControl([]);
    } finally {
      setLoadingAvailableControl(false);
    }
  };

  const fetchHidexRecordsForPriority = async (showx) => {
    if (!showx) return;
    setLoadingHidex(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/get-all-records-by-showx?showx=${encodeURIComponent(showx)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.records) {
          const records = data.records.map(r => ({ ...r, isSelected: false }));
          setHidexRecords(records);
          setSelectedHidexRecords([]);
        } else {
          setHidexRecords([]);
        }
      } else {
        setHidexRecords([]);
      }
    } catch (error) {
      console.error("❌ fetchHidexRecordsForPriority error:", error);
      setHidexRecords([]);
    } finally {
      setLoadingHidex(false);
    }
  };

  const fetchControlxRecordsForPriority = async (showx) => {
    if (!showx) return;
    setLoadingControlx(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/get-controlx-by-showx?showx=${encodeURIComponent(showx)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.records) {
          const records = data.records.map(r => ({ ...r, isSelected: false }));
          setControlxRecords(records);
          setSelectedControlxRecords([]);
        } else {
          setControlxRecords([]);
        }
      } else {
        setControlxRecords([]);
      }
    } catch (error) {
      console.error("❌ fetchControlxRecordsForPriority error:", error);
      setControlxRecords([]);
    } finally {
      setLoadingControlx(false);
    }
  };

  const fetchAvailableForAddingExcluded = async (showx) => {
    if (!showx) return;
    setLoadingAvailable(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/available-for-adding-excluded?selectedPriority=${encodeURIComponent(showx)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.availablePromotypes) {
          const promotypesThatHide = data.promotypesThatHide || [];
          const alreadyHidden = data.alreadyHidden || [];
          const unique = [];
          const seen = new Set();
          data.availablePromotypes.forEach(p => {
            if (p && p.value && !seen.has(p.value)) {
              seen.add(p.value);
              unique.push({
                ...p,
                isSelected: selectedExcludedCheckboxes.includes(p.value),
                cannotHide: promotypesThatHide.includes(p.value),
                alreadyHidden: alreadyHidden.includes(p.value),
                warning: promotypesThatHide.includes(p.value)
                  ? `⚠️ Cannot hide - already hides "${showx}"`
                  : alreadyHidden.includes(p.value)
                  ? `⚠️ Already hidden by "${showx}"`
                  : null
              });
            }
          });
          setAvailableForExcluded(unique);
          setFilteredAvailableForExcluded(unique);
        } else {
          setAvailableForExcluded([]);
          setFilteredAvailableForExcluded([]);
        }
      } else {
        setAvailableForExcluded([]);
        setFilteredAvailableForExcluded([]);
      }
    } catch (error) {
      console.error("❌ fetchAvailableForAddingExcluded error:", error);
      setAvailableForExcluded([]);
      setFilteredAvailableForExcluded([]);
    } finally {
      setLoadingAvailable(false);
    }
  };

  const fetchAvailableForAddingControl = async (showx) => {
    if (!showx) return;
    setLoadingAvailableControl(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/available-for-control?selectedPriority=${encodeURIComponent(showx)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.availablePromotypes) {
          const alreadyControlled = data.alreadyControlled || [];
          const unique = [];
          const seen = new Set();
          data.availablePromotypes.forEach(p => {
            if (p && p.value && !seen.has(p.value)) {
              seen.add(p.value);
              unique.push({
                ...p,
                isSelected: selectedControlCheckboxes.includes(p.value),
                alreadyControlled: alreadyControlled.includes(p.value),
                warning: alreadyControlled.includes(p.value) ? `⚠️ Already controlled by "${showx}"` : null
              });
            }
          });
          setAvailableForControl(unique);
          setFilteredAvailableForControl(unique);
        } else {
          setAvailableForControl([]);
          setFilteredAvailableForControl([]);
        }
      } else {
        setAvailableForControl([]);
        setFilteredAvailableForControl([]);
      }
    } catch (error) {
      console.error("❌ fetchAvailableForAddingControl error:", error);
      setAvailableForControl([]);
      setFilteredAvailableForControl([]);
    } finally {
      setLoadingAvailableControl(false);
    }
  };

  // ==================== ACTION FUNCTIONS ====================

  const addExcludedToPriority = async () => {
    if (!selectedPriorityForHidex) {
      alert("Please select a Priority first");
      return;
    }
    if (selectedExcludedCheckboxes.length === 0) {
      alert("Please select at least one promotype to add");
      return;
    }
    const valid = [...selectedExcludedCheckboxes];
    if (!confirm(`Add ${valid.length} promotype(s) to "${selectedPriorityForHidex}"?`)) return;
    setIsAddingExcluded(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/update-piacontrol-excluded`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showx: selectedPriorityForHidex, hidex: valid, writeremail: writerEmail })
      });
      if (response && response.ok) {
        const data = await response.json();
        if (data.success) {
          let msg = `✅ Successfully added ${valid.length} promotype(s)!`;
          if (data.warnings?.length) msg += `\n\nWarnings:\n${data.warnings.join('\n')}`;
          alert(msg);
          await fetchControlxRecordsForPriority(selectedPriorityForHidex);
          await fetchHidexRecordsForPriority(selectedPriorityForHidex);
          fetchAvailableForAddingControl(selectedPriorityForHidex);
          fetchAvailableForAddingExcluded(selectedPriorityForHidex);
          fetchAvailableForExcluded(selectedPriorityForHidex);
          fetchAvailableForControl(selectedPriorityForHidex);
          fetchPriorityFromSimpleBackend();
          setAddExcludedSearch("");
          setSelectedExcludedCheckboxes([]);
        } else {
          alert(`⚠️ Failed: ${data.message || 'Unknown error'}`);
        }
      } else {
        alert('⚠️ Network error');
      }
    } catch (error) {
      console.error("❌ addExcludedToPriority error:", error);
      alert('⚠️ Error adding Excluded.');
    } finally {
      setIsAddingExcluded(false);
    }
  };

  const addControlToPriority = async () => {
    if (!selectedPriorityForHidex) {
      alert("Please select a Priority first");
      return;
    }
    if (selectedControlCheckboxes.length === 0) {
      alert("Please select at least one promotype to add");
      return;
    }
    const valid = [...selectedControlCheckboxes];
    if (!confirm(`Add ${valid.length} promotype(s) to Control List of "${selectedPriorityForHidex}"?`)) return;
    setIsAddingControl(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/piarules/add-control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showx: selectedPriorityForHidex, controlx: valid, writeremail: writerEmail })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert(`✅ Added ${valid.length} promotype(s) to Control List!`);
          await fetchControlxRecordsForPriority(selectedPriorityForHidex);
          await fetchHidexRecordsForPriority(selectedPriorityForHidex);
          fetchAvailableForAddingControl(selectedPriorityForHidex);
          fetchAvailableForAddingExcluded(selectedPriorityForHidex);
          fetchAvailableForExcluded(selectedPriorityForHidex);
          fetchAvailableForControl(selectedPriorityForHidex);
          setAddControlSearch("");
          setSelectedControlCheckboxes([]);
        } else {
          alert(`⚠️ Failed: ${data.message || 'Unknown error'}`);
        }
      } else {
        alert('⚠️ Network error');
      }
    } catch (error) {
      console.error("❌ addControlToPriority error:", error);
      alert('⚠️ Error adding Control items');
    } finally {
      setIsAddingControl(false);
    }
  };

  const deleteSelectedHidexRecords = async () => {
    if (selectedHidexRecords.length === 0) return;
    if (!selectedPriorityForHidex) {
      alert("No Priority selected");
      return;
    }
    if (!confirm(`Delete ${selectedHidexRecords.length} selected Excluded items?`)) return;
    setIsDeleting(true);
    try {
      const deleted = [];
      for (const id of selectedHidexRecords) {
        const res = await fetch(`${BACKEND_URL}/api/piarules/delete-specific-hidex`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, writeremail: writerEmail })
        });
        if (res && res.ok) {
          const data = await res.json();
          if (data.success) deleted.push(id);
        }
      }
      if (deleted.length) {
        alert(`✅ Deleted ${deleted.length} Excluded items!`);
        await fetchHidexRecordsForPriority(selectedPriorityForHidex);
        await fetchControlxRecordsForPriority(selectedPriorityForHidex);
        fetchPriorityFromSimpleBackend();
        fetchAvailableForAddingExcluded(selectedPriorityForHidex);
        fetchAvailableForAddingControl(selectedPriorityForHidex);
      } else {
        alert('⚠️ No items deleted');
      }
    } catch (error) {
      console.error("❌ deleteSelectedHidexRecords error:", error);
      alert('⚠️ Error deleting Excluded items');
    } finally {
      setIsDeleting(false);
    }
  };

  const deleteSelectedControlxRecords = async () => {
    if (selectedControlxRecords.length === 0) return;
    if (!selectedPriorityForHidex) {
      alert("No Priority selected");
      return;
    }
    if (!confirm(`Delete ${selectedControlxRecords.length} selected Control items?`)) return;
    setIsDeleting(true);
    try {
      const deleted = [];
      for (const id of selectedControlxRecords) {
        const res = await fetch(`${BACKEND_URL}/api/piarules/delete-control-record`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, writeremail: writerEmail })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success) deleted.push(id);
        }
      }
      if (deleted.length) {
        alert(`✅ Deleted ${deleted.length} Control items!`);
        await fetchControlxRecordsForPriority(selectedPriorityForHidex);
        await fetchHidexRecordsForPriority(selectedPriorityForHidex);
        fetchAvailableForAddingControl(selectedPriorityForHidex);
        fetchAvailableForAddingExcluded(selectedPriorityForHidex);
      } else {
        alert('⚠️ No items deleted');
      }
    } catch (error) {
      console.error("❌ deleteSelectedControlxRecords error:", error);
      alert('⚠️ Error deleting Control items');
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePriorityClick = async (priorityItem) => {
    setSelectedPriorityForHidex(priorityItem.showx);
    try {
      await fetchHidexRecordsForPriority(priorityItem.showx);
      await fetchControlxRecordsForPriority(priorityItem.showx);
      fetchAvailableForAddingExcluded(priorityItem.showx);
      fetchAvailableForAddingControl(priorityItem.showx);
      setShowAddExcludedPanel(true);
    } catch (error) {
      console.error("❌ handlePriorityClick error:", error);
      setShowAddExcludedPanel(true);
    }
  };

  const searchRightPromotype1 = (searchTerm) => {
    const lower = searchTerm.toLowerCase().trim();
    if (!lower) {
      setFilteredRightPromotypes1(filteredRightPromotypes1);
      setShowRightPromotype1Dropdown(true);
      return;
    }
    const filtered = filteredRightPromotypes1.filter(p =>
      (p.value && p.value.toLowerCase().includes(lower)) ||
      (p.label && p.label.toLowerCase().includes(lower))
    );
    setFilteredRightPromotypes1(filtered);
    setShowRightPromotype1Dropdown(true);
  };

  const handleRightPromotype1Select = async (promotype) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/piarules/can-be-showx?promotype=${encodeURIComponent(promotype)}`);
      if (res && res.ok) {
        const data = await res.json();
        if (!data.canBeShowx) {
          alert(`❌ "${promotype}" cannot be used as Priority`);
          setSelectedRightPromotype1("");
          setRightPanelPromotype1Search("");
          return;
        }
      }
    } catch (error) {
      console.error("❌ can-be-showx check error:", error);
    }
    setSelectedRightPromotype1(promotype);
    setRightPanelPromotype1Search(promotype);
    setShowRightPromotype1Dropdown(false);
    setSelectedRightPromotype2([]);
    setSelectedRightControl([]);
    setRightPanelPromotype2Search("");
    setRightPanelControlSearch("");
    await fetchAvailableForExcluded(promotype);
    await fetchAvailableForControl(promotype);
  };

  const searchRightPromotype2 = async (searchTerm) => {
    setRightPanelPromotype2Search(searchTerm);
    if (!selectedRightPromotype1) {
      alert("Please select a Priority first");
      return;
    }
    await fetchAvailableForExcluded(selectedRightPromotype1);
    setShowRightPromotype2Dropdown(true);
  };

  const handleSecondComboboxFocus = async () => {
    if (!selectedRightPromotype1) {
      alert("Please select a Priority first");
      return;
    }
    setShowRightPromotype2Dropdown(true);
    await fetchAvailableForExcluded(selectedRightPromotype1);
  };

  const handleMultiSelectCheckboxChange = async (promotypeValue) => {
    const isSelected = selectedRightPromotype2.includes(promotypeValue);
    let updated;
    if (isSelected) {
      updated = selectedRightPromotype2.filter(v => v !== promotypeValue);
    } else {
      const promoData = filteredRightPromotypes2.find(p => p.value === promotypeValue);
      if (promoData?.cannotHide) {
        alert(`❌ Cannot select "${promotypeValue}" - already hides "${selectedRightPromotype1}"`);
        return;
      }
      if (promoData?.alreadyHidden) {
        alert(`❌ Already hidden by "${selectedRightPromotype1}"`);
        return;
      }
      if (controlxRecords.some(r => r.controlx === promotypeValue)) {
        alert(`❌ Already in CONTROL list`);
        return;
      }
      updated = [...selectedRightPromotype2, promotypeValue];
    }
    setSelectedRightPromotype2(updated);
    const updatedFiltered = filteredRightPromotypes2.map(p =>
      p.value === promotypeValue ? { ...p, isSelected: !isSelected } : p
    );
    setFilteredRightPromotypes2(updatedFiltered);
    const text = updated.length ? `${updated.length} selected: ${updated.join(', ')}` : "Select EXCLUDED...";
    setRightPanelPromotype2Search(text);
  };

  const handleSelectAllMultiSelect = async () => {
    const selectable = filteredRightPromotypes2.filter(p =>
      !p.cannotHide && !p.alreadyHidden && p.value !== selectedRightPromotype1 &&
      !controlxRecords.some(r => r.controlx === p.value)
    );
    const allSelected = selectable.length > 0 && selectable.every(p => selectedRightPromotype2.includes(p.value));
    if (allSelected) {
      setSelectedRightPromotype2([]);
      setRightPanelPromotype2Search("");
      setFilteredRightPromotypes2(filteredRightPromotypes2.map(p => ({ ...p, isSelected: false })));
    } else {
      const vals = selectable.map(p => p.value);
      const newSelected = [...new Set([...selectedRightPromotype2, ...vals])];
      setSelectedRightPromotype2(newSelected);
      setFilteredRightPromotypes2(filteredRightPromotypes2.map(p => ({ ...p, isSelected: newSelected.includes(p.value) })));
      setRightPanelPromotype2Search(`${newSelected.length} selected: ${newSelected.join(', ')}`);
    }
  };

  const clearMultiSelectSelections = () => {
    setSelectedRightPromotype2([]);
    setRightPanelPromotype2Search("");
    setFilteredRightPromotypes2(filteredRightPromotypes2.map(p => ({ ...p, isSelected: false })));
  };

  const searchRightControl = async (searchTerm) => {
    setRightPanelControlSearch(searchTerm);
    if (!selectedRightPromotype1) {
      alert("Please select a Priority first");
      return;
    }
    await fetchAvailableForControl(selectedRightPromotype1);
    setShowRightControlDropdown(true);
  };

  const handleControlComboboxFocus = async () => {
    if (!selectedRightPromotype1) {
      alert("Please select a Priority first");
      return;
    }
    setShowRightControlDropdown(true);
    await fetchAvailableForControl(selectedRightPromotype1);
  };

  const handleControlCheckboxChange = async (promotypeValue) => {
    const isSelected = selectedRightControl.includes(promotypeValue);
    let updated;
    if (isSelected) {
      updated = selectedRightControl.filter(v => v !== promotypeValue);
    } else {
      const promoData = filteredRightControl.find(p => p.value === promotypeValue);
      if (promoData?.alreadyControlled) {
        alert(`❌ Already controlled by "${selectedRightPromotype1}"`);
        return;
      }
      if (hidexRecords.some(r => r.hidex === promotypeValue)) {
        alert(`❌ Already in EXCLUDED list`);
        return;
      }
      updated = [...selectedRightControl, promotypeValue];
    }
    setSelectedRightControl(updated);
    const updatedFiltered = filteredRightControl.map(p =>
      p.value === promotypeValue ? { ...p, isSelected: !isSelected } : p
    );
    setFilteredRightControl(updatedFiltered);
    const text = updated.length ? `${updated.length} selected: ${updated.join(', ')}` : "Select CONTROL...";
    setRightPanelControlSearch(text);
  };

  const handleSelectAllControl = async () => {
    const selectable = filteredRightControl.filter(p =>
      !p.alreadyControlled && p.value !== selectedRightPromotype1 &&
      !hidexRecords.some(r => r.hidex === p.value)
    );
    const allSelected = selectable.length > 0 && selectable.every(p => selectedRightControl.includes(p.value));
    if (allSelected) {
      setSelectedRightControl([]);
      setRightPanelControlSearch("");
      setFilteredRightControl(filteredRightControl.map(p => ({ ...p, isSelected: false })));
    } else {
      const vals = selectable.map(p => p.value);
      const newSelected = [...new Set([...selectedRightControl, ...vals])];
      setSelectedRightControl(newSelected);
      setFilteredRightControl(filteredRightControl.map(p => ({ ...p, isSelected: newSelected.includes(p.value) })));
      setRightPanelControlSearch(`${newSelected.length} selected: ${newSelected.join(', ')}`);
    }
  };

  const clearControlSelections = () => {
    setSelectedRightControl([]);
    setRightPanelControlSearch("");
    setFilteredRightControl(filteredRightControl.map(p => ({ ...p, isSelected: false })));
  };

  const addToExcludedGrid = async () => {
    if (!selectedRightPromotype1) { alert("Select Priority"); return; }
    if (selectedRightPromotype2.length === 0) { alert("Select at least one Excluded"); return; }
    const cannotHide = excludingShowxList[selectedRightPromotype1] || [];
    const newRules = [];
    for (const p of selectedRightPromotype2) {
      if (p === selectedRightPromotype1) continue;
      if (excludedRulesGrid.some(r => r.showx === selectedRightPromotype1 && r.hidex === p)) continue;
      newRules.push({ id: Date.now() + Math.random(), showx: selectedRightPromotype1, hidex: p, status: "pending" });
    }
    if (newRules.length === 0) { alert("No new rules"); return; }
    setExcludedRulesGrid(prev => [...prev, ...newRules]);
    alert(`Added ${newRules.length} rules to Excluded grid`);
    setSelectedRightPromotype2([]);
    setRightPanelPromotype2Search("");
  };

  const addAllRemainingToExcludedGrid = async () => {
    if (!selectedRightPromotype1) { alert("Select Priority"); return; }
    const cannotHide = excludingShowxList[selectedRightPromotype1] || [];
    const valid = filteredRightPromotypes2.filter(p =>
      !cannotHide.includes(p.value) && !p.cannotHide && !p.alreadyHidden &&
      p.value !== selectedRightPromotype1 && !controlxRecords.some(r => r.controlx === p.value)
    );
    const newRules = [];
    for (const p of valid) {
      if (excludedRulesGrid.some(r => r.showx === selectedRightPromotype1 && r.hidex === p.value)) continue;
      newRules.push({ id: Date.now() + Math.random(), showx: selectedRightPromotype1, hidex: p.value, status: "pending" });
    }
    if (newRules.length === 0) { alert("All already in grid"); return; }
    setExcludedRulesGrid(prev => [...prev, ...newRules]);
    alert(`Added ${newRules.length} new rules to Excluded grid`);
    setSelectedRightPromotype2([]);
    setRightPanelPromotype2Search("");
  };

  const addToControlGrid = async () => {
    if (!selectedRightPromotype1) { alert("Select Priority"); return; }
    if (selectedRightControl.length === 0) { alert("Select at least one Control"); return; }
    const newRules = [];
    for (const p of selectedRightControl) {
      if (p === selectedRightPromotype1) continue;
      if (controlRulesGrid.some(r => r.showx === selectedRightPromotype1 && r.controlx === p)) continue;
      newRules.push({ id: Date.now() + Math.random(), showx: selectedRightPromotype1, controlx: p, status: "pending" });
    }
    if (newRules.length === 0) { alert("No new rules"); return; }
    setControlRulesGrid(prev => [...prev, ...newRules]);
    alert(`Added ${newRules.length} rules to Control grid`);
    setSelectedRightControl([]);
    setRightPanelControlSearch("");
  };

  const addAllRemainingToControlGrid = async () => {
    if (!selectedRightPromotype1) { alert("Select Priority"); return; }
    const valid = filteredRightControl.filter(p =>
      !p.alreadyControlled && p.value !== selectedRightPromotype1 &&
      !hidexRecords.some(r => r.hidex === p.value)
    );
    const newRules = [];
    for (const p of valid) {
      if (controlRulesGrid.some(r => r.showx === selectedRightPromotype1 && r.controlx === p.value)) continue;
      newRules.push({ id: Date.now() + Math.random(), showx: selectedRightPromotype1, controlx: p.value, status: "pending" });
    }
    if (newRules.length === 0) { alert("All already in grid"); return; }
    setControlRulesGrid(prev => [...prev, ...newRules]);
    alert(`Added ${newRules.length} new rules to Control grid`);
    setSelectedRightControl([]);
    setRightPanelControlSearch("");
  };

  const addToGrid = async () => {
    if (ruleMode === "excluded") await addToExcludedGrid();
    else await addToControlGrid();
  };

  const addAllRemainingToGrid = async () => {
    if (ruleMode === "excluded") await addAllRemainingToExcludedGrid();
    else await addAllRemainingToControlGrid();
  };

  const removeSelectedFromGrid = () => {
    if (ruleMode === "excluded") {
      if (selectedExcludedGridRows.length === 0) { alert("Select rows to remove"); return; }
      setExcludedRulesGrid(prev => prev.filter(r => !selectedExcludedGridRows.includes(r.id)));
      setSelectedExcludedGridRows([]);
    } else {
      if (selectedControlGridRows.length === 0) { alert("Select rows to remove"); return; }
      setControlRulesGrid(prev => prev.filter(r => !selectedControlGridRows.includes(r.id)));
      setSelectedControlGridRows([]);
    }
  };

  const clearGrid = () => {
    if (ruleMode === "excluded") {
      if (excludedRulesGrid.length === 0) { alert("Grid empty"); return; }
      if (confirm(`Remove all ${excludedRulesGrid.length} excluded rules?`)) {
        setExcludedRulesGrid([]);
        setSelectedExcludedGridRows([]);
      }
    } else {
      if (controlRulesGrid.length === 0) { alert("Grid empty"); return; }
      if (confirm(`Remove all ${controlRulesGrid.length} control rules?`)) {
        setControlRulesGrid([]);
        setSelectedControlGridRows([]);
      }
    }
  };

  const saveRulesToBackend = async () => {
    if (ruleMode === "excluded") await saveExcludedRulesToBackend();
    else await saveControlRulesToBackend();
  };

  const saveExcludedRulesToBackend = async () => {
    if (excludedRulesGrid.length === 0) { alert("No excluded rules to save"); return; }
    setIsSavingExcluded(true);
    try {
      const byShowx = {};
      excludedRulesGrid.forEach(r => {
        if (!byShowx[r.showx]) byShowx[r.showx] = new Set();
        byShowx[r.showx].add(r.hidex);
      });
      let success = 0, errors = 0;
      const messages = [];
      for (const [showx, hidexSet] of Object.entries(byShowx)) {
        const hidexArr = Array.from(hidexSet);
        const checkRes = await fetch(`${BACKEND_URL}/api/piarules/check-if-in-hidex?promotype=${encodeURIComponent(showx)}`);
        let cannotHide = [];
        if (checkRes.ok) {
          const checkData = await checkRes.json();
          if (checkData.success) cannotHide = checkData.excludingShowx || [];
        }
        const invalid = hidexArr.filter(h => cannotHide.includes(h) || h === showx);
        if (invalid.length) {
          messages.push(`❌ "${showx}": Cannot hide - ${invalid.join(', ')}`);
          errors++;
          continue;
        }
        const valid = hidexArr.filter(h => h !== showx);
        if (!valid.length) {
          messages.push(`❌ "${showx}": No valid hidex`);
          errors++;
          continue;
        }
        const res = await fetch(`${BACKEND_URL}/api/piarules/save-piacontrol`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ showx, hidex: valid, writeremail: writerEmail })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            success++;
            if (data.warnings?.length) messages.push(`⚠️ "${showx}": ${data.warnings.join(', ')}`);
          } else {
            errors++;
            messages.push(`❌ "${showx}": ${data.message || 'Unknown error'}`);
          }
        } else {
          errors++;
          messages.push(`❌ "${showx}": HTTP ${res.status}`);
        }
      }
      if (success > 0) {
        let msg = `✅ Saved ${success} Excluded rule(s)!`;
        if (messages.length) msg += `\n\nDetails:\n${messages.join('\n')}`;
        alert(msg);
        setExcludedRulesGrid([]);
        setSelectedExcludedGridRows([]);
        setSelectedRightPromotype1("");
        setSelectedRightPromotype2([]);
        setRightPanelPromotype1Search("");
        setRightPanelPromotype2Search("");
        setFilteredRightPromotypes2([]);
        setExcludingShowxList({});
        fetchPriorityFromSimpleBackend();
        fetchAvailableForPriority();
      } else {
        alert(`❌ Failed to save any rules:\n\n${messages.join('\n')}`);
      }
    } catch (error) {
      console.error("❌ saveExcludedRulesToBackend error:", error);
      alert("⚠️ Error saving excluded rules");
    } finally {
      setIsSavingExcluded(false);
    }
  };

  const saveControlRulesToBackend = async () => {
    if (controlRulesGrid.length === 0) { alert("No control rules to save"); return; }
    setIsSavingControl(true);
    try {
      const byShowx = {};
      controlRulesGrid.forEach(r => {
        if (!byShowx[r.showx]) byShowx[r.showx] = new Set();
        byShowx[r.showx].add(r.controlx);
      });
      let success = 0, errors = 0;
      const messages = [];
      for (const [showx, controlxSet] of Object.entries(byShowx)) {
        const controlxArr = Array.from(controlxSet);
        const valid = controlxArr.filter(c => c !== showx);
        if (!valid.length) {
          messages.push(`❌ "${showx}": No valid controlx`);
          errors++;
          continue;
        }
        const res = await fetch(`${BACKEND_URL}/api/piarules/add-control`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ showx, controlx: valid, writeremail: writerEmail })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            success++;
            if (data.warnings?.length) messages.push(`⚠️ "${showx}": ${data.warnings.join(', ')}`);
          } else {
            errors++;
            messages.push(`❌ "${showx}": ${data.message || 'Unknown error'}`);
          }
        } else {
          errors++;
          messages.push(`❌ "${showx}": HTTP ${res.status}`);
        }
      }
      if (success > 0) {
        let msg = `✅ Saved ${success} Control rule(s)!`;
        if (messages.length) msg += `\n\nDetails:\n${messages.join('\n')}`;
        alert(msg);
        setControlRulesGrid([]);
        setSelectedControlGridRows([]);
        setSelectedRightPromotype1("");
        setSelectedRightControl([]);
        setRightPanelPromotype1Search("");
        setRightPanelControlSearch("");
        setFilteredRightControl([]);
        fetchPriorityFromSimpleBackend();
        fetchAvailableForPriority();
      } else {
        alert(`❌ Failed to save any rules:\n\n${messages.join('\n')}`);
      }
    } catch (error) {
      console.error("❌ saveControlRulesToBackend error:", error);
      alert("⚠️ Error saving control rules");
    } finally {
      setIsSavingControl(false);
    }
  };

  // ==================== FILTER FUNCTIONS ====================

  const filterGroupedPromotypesBySearch = (searchTerm) => {
    const lower = searchTerm.toLowerCase().trim();
    if (!lower) {
      setFilteredGroupedPromotypes(groupedPromotypes);
      const flat = [];
      groupedPromotypes.forEach(cat => cat.promotypes?.forEach(p => flat.push({ ...p, category: cat.name })));
      setFilteredLeftPromotypes(flat);
      return;
    }
    const filteredGroups = [];
    groupedPromotypes.forEach(cat => {
      const filtered = cat.promotypes?.filter(p =>
        (p.value && p.value.toLowerCase().includes(lower)) ||
        (p.label && p.label.toLowerCase().includes(lower))
      );
      if (filtered?.length) filteredGroups.push({ ...cat, promotypes: filtered });
    });
    setFilteredGroupedPromotypes(filteredGroups);
    const flat = [];
    filteredGroups.forEach(cat => cat.promotypes?.forEach(p => flat.push({ ...p, category: cat.name })));
    setFilteredLeftPromotypes(flat);
  };

  const filterGroupedPriorityBySearch = (searchTerm) => {
    const lower = searchTerm.toLowerCase().trim();
    if (!lower) {
      setFilteredGroupedPriority(groupedPriorityList);
      const flat = [];
      groupedPriorityList.forEach(cat => cat.priorityList?.forEach(p => flat.push(p)));
      setFilteredPriority(flat);
      return;
    }
    const filteredGroups = [];
    groupedPriorityList.forEach(cat => {
      const filtered = cat.priorityList?.filter(p => p.showx && p.showx.toLowerCase().includes(lower));
      if (filtered?.length) filteredGroups.push({ ...cat, priorityList: filtered });
    });
    setFilteredGroupedPriority(filteredGroups);
    const flat = [];
    filteredGroups.forEach(cat => cat.priorityList?.forEach(p => flat.push(p)));
    setFilteredPriority(flat);
  };

  const filterAvailableForControl = (searchTerm) => {
    const lower = searchTerm.toLowerCase().trim();
    if (!lower) setFilteredAvailableForControl(availableForControl);
    else {
      const filtered = availableForControl.filter(item =>
        (item.value && item.value.toLowerCase().includes(lower)) ||
        (item.label && item.label.toLowerCase().includes(lower))
      );
      setFilteredAvailableForControl(filtered);
    }
  };

  // ==================== PRIORITY CHECKBOX HANDLERS ====================

  const handlePriorityCheckboxChange = (priorityId) => {
    const updated = priorityList.map(item =>
      item.id === priorityId ? { ...item, isSelected: !item.isSelected } : item
    );
    setPriorityList(updated);
    const updatedGrouped = groupedPriorityList.map(cat => ({
      ...cat,
      priorityList: cat.priorityList.map(item =>
        item.id === priorityId ? { ...item, isSelected: !item.isSelected } : item
      )
    }));
    setGroupedPriorityList(updatedGrouped);
    setFilteredGroupedPriority(updatedGrouped);
    const selected = updated.filter(i => i.isSelected).map(i => i.id);
    setSelectedPriorityCheckboxes(selected);
    setShowBatchActions(selected.length > 0);
  };

  const handleSelectAllPriority = () => {
    const allSelected = priorityList.every(i => i.isSelected);
    const updated = priorityList.map(i => ({ ...i, isSelected: !allSelected }));
    setPriorityList(updated);
    const updatedGrouped = groupedPriorityList.map(cat => ({
      ...cat,
      priorityList: cat.priorityList.map(i => ({ ...i, isSelected: !allSelected }))
    }));
    setGroupedPriorityList(updatedGrouped);
    setFilteredGroupedPriority(updatedGrouped);
    const selected = !allSelected ? updated.map(i => i.id) : [];
    setSelectedPriorityCheckboxes(selected);
    setShowBatchActions(!allSelected);
  };

  const clearPrioritySelections = () => {
    const updated = priorityList.map(i => ({ ...i, isSelected: false }));
    setPriorityList(updated);
    const updatedGrouped = groupedPriorityList.map(cat => ({
      ...cat,
      priorityList: cat.priorityList.map(i => ({ ...i, isSelected: false }))
    }));
    setGroupedPriorityList(updatedGrouped);
    setFilteredGroupedPriority(updatedGrouped);
    setSelectedPriorityCheckboxes([]);
    setShowBatchActions(false);
  };

  const deleteSelectedPriority = async () => {
    if (selectedPriorityCheckboxes.length === 0) { alert("Select Priority to delete"); return; }
    if (!confirm(`Delete ${selectedPriorityCheckboxes.length} selected Priority?`)) return;
    setIsDeleting(true);
    try {
      const selectedShowx = priorityList.filter(i => i.isSelected).map(i => i.showx);
      let deleted = 0;
      for (const showx of selectedShowx) {
        const recRes = await fetch(`${BACKEND_URL}/api/piarules/get-all-records-by-showx?showx=${encodeURIComponent(showx)}`);
        if (recRes.ok) {
          const recData = await recRes.json();
          if (recData.success && recData.records) {
            for (const rec of recData.records) {
              const delRes = await fetch(`${BACKEND_URL}/api/piarules/delete-specific-hidex`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: rec.id, writeremail: writerEmail })
              });
              if (delRes && delRes.ok) {
                const delData = await delRes.json();
                if (delData.success) deleted++;
              }
            }
          }
        }
      }
      if (deleted) alert(`✅ Deleted ${deleted} Priority records!`);
      else alert('⚠️ No records deleted');
      await fetchPriorityFromSimpleBackend();
      clearPrioritySelections();
      setHidexRecords([]);
      setControlxRecords([]);
      setSelectedPriorityForHidex("");
      setShowAddExcludedPanel(false);
    } catch (error) {
      console.error("❌ deleteSelectedPriority error:", error);
      alert('⚠️ Error deleting Priority');
    } finally {
      setIsDeleting(false);
    }
  };

  // ==================== RELOAD FUNCTION ====================

  const reloadAllData = () => {
    setSelectedLeftPromotype("");
    setLeftPanelPromotypeSearch("");
    setSelectedRightPromotype1("");
    setRightPanelPromotype1Search("");
    setSelectedRightPromotype2([]);
    setRightPanelPromotype2Search("");
    setSelectedRightControl([]);
    setRightPanelControlSearch("");
    setSelectedPriorityForHidex("");
    setShowAddExcludedPanel(false);
    setHidexRecords([]);
    setControlxRecords([]);
    setExcludedRulesGrid([]);
    setControlRulesGrid([]);
    setSelectedExcludedCheckboxes([]);
    setSelectedControlCheckboxes([]);
    setAvailableForExcluded([]);
    setAvailableForControl([]);
    setFilteredRightPromotypes2([]);
    setFilteredRightControl([]);
    setExcludingShowxList({});
    fetchPromotypesFromPiasetup();
    fetchPriorityFromSimpleBackend();
    fetchAvailableForPriority();
    console.log("🔄 RulesConfiguration reloaded!");
  };

  // ==================== INITIALIZATION & CLICK OUTSIDE ====================

  useEffect(() => {
    const getLoggedInUserEmail = () => {
      if (propWriterEmail) {
        setWriterEmail(propWriterEmail);
        return;
      }
      const saved = localStorage.getItem("email");
      let userEmail = "";
      try {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        userEmail = userInfo.EmailAddress || "";
      } catch (err) {
        console.error("Error parsing userInfo:", err);
      }
      const topBar = localStorage.getItem("loggedInUser") || sessionStorage.getItem("userEmail");
      setWriterEmail(saved || userEmail || topBar || "Leomared.Campos@robinsonsappliances.com.ph");
    };
    getLoggedInUserEmail();
    fetchPromotypesFromPiasetup();
    fetchPriorityFromSimpleBackend();
    fetchAvailableForPriority();

    const handleClickOutside = (event) => {
      if (leftPromotypeRef.current && !leftPromotypeRef.current.contains(event.target)) setShowLeftPromotypeDropdown(false);
      if (rightPromotype1Ref.current && !rightPromotype1Ref.current.contains(event.target)) setShowRightPromotype1Dropdown(false);
      if (rightPromotype2Ref.current && !rightPromotype2Ref.current.contains(event.target)) setShowRightPromotype2Dropdown(false);
      if (rightControlRef.current && !rightControlRef.current.contains(event.target)) setShowRightControlDropdown(false);
      if (addExcludedRef.current && !addExcludedRef.current.contains(event.target)) setShowAddExcludedDropdown(false);
      if (addControlRef.current && !addControlRef.current.contains(event.target)) setShowAddControlDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    filterGroupedPromotypesBySearch(leftPanelPromotypeSearch);
  }, [leftPanelPromotypeSearch, groupedPromotypes]);

  useEffect(() => {
    filterGroupedPriorityBySearch(prioritySearch);
  }, [prioritySearch, groupedPriorityList]);

  // ==================== RETURN ====================

  return {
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
  };
}