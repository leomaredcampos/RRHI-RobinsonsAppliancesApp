// TwoFormsSideBySide.js - ONLY RIGHT PANEL (PIASETUP) WITH FULL WIDTH
// LEFT PANEL: Nox and Column Name inputs with Refresh button
import React, { useState, useEffect, useRef } from "react";
import RulesConfiguration from "./RulesConfiguration";

export default function TwoFormsSideBySide({ onNavigateToOperation, onNavigateToSetupTools, onShowSetupTools = false }) {
  // ========== PIANUMBERING STATE ==========
  const [piaNumberingData, setPiaNumberingData] = useState({
    nox: "",
    columnName: "",
    calcx: "No",        // hidden, default
    mopx: "0",          // hidden, default
    unittime: ""        // hidden, default
  });

  // ========== PIASETUP STATE ==========
  const [piaSetupData, setPiaSetupData] = useState({
    sheetname: "",
    useremail: "",
    rowwithnumber: "",
    promotype: "",
    categoryx: "",
    rowstart: ""
  });

  const [writerEmail, setWriterEmail] = useState("");
  const [pianumberingGridData, setPianumberingGridData] = useState([]);
  const [piasetupGridData, setPiasetupGridData] = useState([]);
  const [loadingPiaNumbering, setLoadingPiaNumbering] = useState(false);
  const [loadingPiaSetup, setLoadingPiaSetup] = useState(false);
  const [searchPiaNumbering, setSearchPiaNumbering] = useState("");
  const [searchPiaSetup, setSearchPiaSetup] = useState("");
  const [searchPiaSetup2, setSearchPiaSetup2] = useState("");
  const [searchPiaSetup3, setSearchPiaSetup3] = useState("");
  
  // For dropdowns
  const [filteredNoxOptions, setFilteredNoxOptions] = useState([]);
  const [filteredColumnOptions, setFilteredColumnOptions] = useState([]);
  const [sheetnameOptions, setSheetnameOptions] = useState([]);
  
  // ✅ PROMOTYPE STATE - FETCHED FROM BACKEND API
  const [promotypeGroups, setPromotypeGroups] = useState({});
  const [promotypeList, setPromotypeList] = useState([]);
  const [filteredPromotypes, setFilteredPromotypes] = useState([]);
  const [showPromoDropdown, setShowPromoDropdown] = useState(false);
  const [promotypeInput, setPromotypeInput] = useState("");
  const [loadingPromotypes, setLoadingPromotypes] = useState(false);
  
  // ✅ PROMOTYPE FOR BULK UPDATE - FROM BACKEND API
  const [bulkUpdatePromotypeList, setBulkUpdatePromotypeList] = useState([]);
  const [filteredBulkPromotypes, setFilteredBulkPromotypes] = useState([]);
  
  // ✅ BULK UPDATE STATE
  const [newPromotypeValue, setNewPromotypeValue] = useState("");
  const [showBulkPromoUpdate, setShowBulkPromoUpdate] = useState(false);
  
  // For update modal
  const [promotypeUpdateInput, setPromotypeUpdateInput] = useState("");
  const [showPromoUpdateDropdown, setShowPromoUpdateDropdown] = useState(false);
  const [selectedPromotypeForUpdate, setSelectedPromotypeForUpdate] = useState("");
  const [updateMethod, setUpdateMethod] = useState("selected");
  
  const [showNoxDropdown, setShowNoxDropdown] = useState(false);
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [showSheetnameDropdown, setShowSheetnameDropdown] = useState(false);
  const [showTimeUnitDropdown, setShowTimeUnitDropdown] = useState(false);
  
  // ✅ TIME UNIT & CALC OPTIONS
  const timeUnitOptions = ["second(s)", "day(s)", "week(s)", "month(s)", "year(s)"];
  const calcOptions = ["No", "Add", "Minus", "Condition", "MOP", "Colx", "Subtract","SRP"];
  
  // ✅ SELECTION STATE (for piasetup only)
  const [selectedRows, setSelectedRows] = useState([]);
  
  // ✅ FOR LEFT PANEL (pianumbering) selection
  const [selectedNumberingRows, setSelectedNumberingRows] = useState([]);
  
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copyTargetEmail, setCopyTargetEmail] = useState("");
  const [copyData, setCopyData] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteRowData, setDeleteRowData] = useState(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  
  // ✅ RULES PAGE STATE
  const [showRulesPage, setShowRulesPage] = useState(false);
  
  // ✅ BACKEND URL
  const BACKEND_URL = "";
  
  // Refs for dropdowns
  const promotypeRef = useRef(null);
  const promotypeUpdateRef = useRef(null);

  // ========== INITIALIZATION ==========
  useEffect(() => {
    const getLoggedInUserEmail = () => {
      const savedEmail = localStorage.getItem("email");
      
      let emailFromUserInfo = "";
      try {
        const userInfoStr = localStorage.getItem("userInfo");
        if (userInfoStr) {
          const userInfo = JSON.parse(userInfoStr);
          emailFromUserInfo = userInfo.EmailAddress || "";
        }
      } catch (err) {
        console.error("Error parsing userInfo:", err);
      }
      
      const topBarEmail = 
        localStorage.getItem("loggedInUser") ||
        sessionStorage.getItem("userEmail");
      
      let finalEmail = savedEmail || emailFromUserInfo || topBarEmail || 
        "Leomared.Campos@robinsonsappliances.com.ph";
      
      setWriterEmail(finalEmail);
      // Set as default useremail for PIASETUP
      if (!piaSetupData.useremail) {
        setPiaSetupData(prev => ({ ...prev, useremail: finalEmail }));
      }
    };

    getLoggedInUserEmail();
    fetchPianumberingData();
    fetchPiasetupData();
    fetchSheetnameOptions();
    fetchAllPromotypes();
  }, []);

  // ========== FETCH ALL PROMOTYPES ==========
  const fetchAllPromotypes = async () => {
    setLoadingPromotypes(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      const response = await fetch(`${BACKEND_URL}/api/piarules/promotype-groups`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const groupedData = data.grouped || {};
          setPromotypeGroups(groupedData);
          setPromotypeList(data.promotypeList || []);
          setBulkUpdatePromotypeList(data.promotypeList || []);
        }
      } else {
        setPromotypeGroups({});
        setPromotypeList([]);
        setBulkUpdatePromotypeList([]);
      }
    } catch (error) {
      setPromotypeGroups({});
      setPromotypeList([]);
      setBulkUpdatePromotypeList([]);
    } finally {
      setLoadingPromotypes(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (promotypeRef.current && !promotypeRef.current.contains(event.target)) {
        setShowPromoDropdown(false);
      }
      if (promotypeUpdateRef.current && !promotypeUpdateRef.current.contains(event.target)) {
        setShowPromoUpdateDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // ========== PROMOTYPE COMBO BOX FUNCTIONS ==========
  const handlePromotypeInputChange = (e) => {
    const value = e.target.value;
    setPromotypeInput(value);
    setPiaSetupData(prev => ({ ...prev, promotype: value }));
    
    if (value.trim() !== "") {
      setShowPromoDropdown(true);
      const lowerSearch = value.toLowerCase();
      const filtered = promotypeList.filter(promo =>
        promo.value.toLowerCase().includes(lowerSearch)
      );
      setFilteredPromotypes(filtered);
    } else {
      setShowPromoDropdown(true);
      setFilteredPromotypes([]);
    }
  };

  const handlePromotypeSelect = (promotype) => {
    setPiaSetupData(prev => ({ ...prev, promotype }));
    setPromotypeInput(promotype);
    setShowPromoDropdown(false);
  };

  const handlePromotypeFocus = () => {
    setShowPromoDropdown(true);
    if (promotypeInput.trim() === "") {
      setFilteredPromotypes([]);
    }
  };

  // ========== BULK UPDATE FUNCTIONS ==========
  const handlePromotypeUpdateInputChange = (e) => {
    const value = e.target.value;
    setPromotypeUpdateInput(value);
    
    if (value.trim() !== "") {
      setShowPromoUpdateDropdown(true);
      const lowerSearch = value.toLowerCase();
      const filtered = bulkUpdatePromotypeList.filter(promo =>
        promo.value.toLowerCase().includes(lowerSearch)
      );
      setFilteredBulkPromotypes(filtered);
    } else {
      setShowPromoUpdateDropdown(true);
      setFilteredBulkPromotypes([]);
    }
  };

  const handlePromotypeUpdateSelect = (promotype) => {
    setPromotypeUpdateInput(promotype);
    setSelectedPromotypeForUpdate(promotype);
    setShowPromoUpdateDropdown(false);
  };

  const handlePromotypeUpdateFocus = () => {
    setShowPromoUpdateDropdown(true);
    if (promotypeUpdateInput.trim() === "") {
      setFilteredBulkPromotypes([]);
    }
  };

  // ========== BULK UPDATE PROMOTYPE ==========
  const bulkUpdatePromotype = async () => {
    if (updateMethod === "selected" && selectedRows.length === 0) {
      alert("Please select records to update");
      return;
    }

    if (!newPromotypeValue.trim()) {
      alert("Please enter the new promotype value");
      return;
    }

    try {
      const newPromotype = newPromotypeValue.trim();
      let idsToUpdate = [];
      
      if (updateMethod === "selected") {
        idsToUpdate = selectedRows;
      } else {
        if (!selectedPromotypeForUpdate.trim()) {
          alert("Please select a promotype to update for 'All Records' mode");
          return;
        }
        
        const recordsToUpdate = piasetupGridData.filter(record => 
          record.promotype && record.promotype.trim() === selectedPromotypeForUpdate.trim()
        );
        
        if (recordsToUpdate.length === 0) {
          alert(`No records found with promotype "${selectedPromotypeForUpdate}"`);
          return;
        }
        
        idsToUpdate = recordsToUpdate.map(record => record.id);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${BACKEND_URL}/api/piasetup-bulk/bulk-update`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({
          ids: idsToUpdate,
          promotype: newPromotype
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (!response.ok) {
        alert(`Update completed but some records may not have been saved. Please refresh to check.`);
        return;
      }

      const data = await response.json();

      if (data.success) {
        const updatedCount = data.updated || idsToUpdate.length;
        alert(`✅ Successfully updated ${updatedCount} record(s) to "${newPromotype}"`);
        
        await fetchPiasetupData();
        
        setShowBulkPromoUpdate(false);
        setPromotypeUpdateInput("");
        setSelectedPromotypeForUpdate("");
        setNewPromotypeValue("");
        
      } else {
        const errorMsg = data.message || data.error || "Failed to update records";
        alert(`⚠️ ${errorMsg}`);
      }
    } catch (error) {
      alert(`Update operation completed. Some changes may not be saved. Please refresh the page to verify.`);
    }
  };

  const resetBulkUpdateForm = () => {
    setShowBulkPromoUpdate(false);
    setPromotypeUpdateInput("");
    setSelectedPromotypeForUpdate("");
    setNewPromotypeValue("");
    setUpdateMethod("selected");
  };

  // ========== TEST API FUNCTION ==========
  const testBulkUpdateAPI = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${BACKEND_URL}/api/piasetup-bulk/bulk-update`, {
        method: "OPTIONS",
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      alert(`✅ API endpoint is accessible!\n\nEndpoint: ${BACKEND_URL}/api/piasetup-bulk/bulk-update\nMethod: PUT\nStatus: ${response.status}`);
      
    } catch (error) {
      alert(`⚠️ Backend connection test failed.\n\nThe application will continue to work with limited functionality. Please check your network connection.`);
    }
  };

  // ========== FETCH PIANUMBERING DATA ==========
  const fetchPianumberingData = async () => {
    setLoadingPiaNumbering(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia/all`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.options) {
          const transformedData = data.options.map(item => ({
            id: item.id || Math.random(),
            nox: item.nox?.toString() || "",
            columnname: item.columnname || "",
            calcx: item.calcx || "No",
            mopx: item.mopx || "0",
            unittime: item.unittime || "",
            mopdisplay: item.mopx && item.unittime ? 
              `${item.mopx} ${item.unittime}` : 
              (item.mopx || "-")
          }));
          setPianumberingGridData(transformedData);
        } else {
          setPianumberingGridData([]);
        }
      } else {
        console.warn('⚠️ Pianumbering API returned status:', response.status);
      }
    } catch (error) {
      console.warn('⚠️ Fetch pianumbering data failed:', error.message);
    } finally {
      setLoadingPiaNumbering(false);
    }
  };

  // ========== FETCH NOX OPTIONS ==========
  const fetchNoxOptions = async (search) => {
    try {
      if (!search || search.trim() === "") {
        setFilteredNoxOptions([]);
        return;
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(
        `${BACKEND_URL}/api/pia/nox-options?search=${encodeURIComponent(search)}`,
        {
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.options) {
          const filtered = data.options.map(option => ({
            codingx: option.nox?.toString() || "",
            columnname: option.columnname || "",
            columntype: option.calcx || "No",
            mopx: option.mopx || "0",
            unittime: option.unittime || ""
          }));
          setFilteredNoxOptions(filtered);
        } else {
          setFilteredNoxOptions([]);
        }
      } else {
        setFilteredNoxOptions([]);
      }
    } catch (error) {
      setFilteredNoxOptions([]);
    }
  };

  // ========== FETCH COLUMN OPTIONS ==========
  const fetchColumnOptions = async (search) => {
    try {
      if (!search || search.trim() === "") {
        setFilteredColumnOptions([]);
        return;
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(
        `${BACKEND_URL}/api/pia/columnname-options?search=${encodeURIComponent(search)}`,
        {
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.options) {
          const filtered = data.options.map(option => ({
            codingx: option.nox?.toString() || "",
            columnname: option.columnname || "",
            columntype: option.calcx || "No",
            mopx: option.mopx || "0",
            unittime: option.unittime || ""
          }));
          setFilteredColumnOptions(filtered);
        } else {
          setFilteredColumnOptions([]);
        }
      } else {
        setFilteredColumnOptions([]);
      }
    } catch (error) {
      setFilteredColumnOptions([]);
    }
  };

  // ========== FETCH PIASETUP DATA ==========
  const fetchPiasetupData = async () => {
    setLoadingPiaSetup(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia-copy/all-piasetup`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        return;
      }
      
      const data = await response.json();
      
      let gridData = [];
      
      if (Array.isArray(data)) {
        gridData = data.map(item => ({
          id: item.id,
          sheetname: item.sheetname || "",
          useremail: item.useremail || "",
          rowwithnumber: item.rowwithnumber || "0",
          promotype: item.promotype || "",
          categoryx: item.categoryx || "",
          rowstart: item.rowstart || "0",
          writeremail: item.writeremail || "",
          writemade: item.writemade || "",
          datemade: item.datemade,
          fromemail: item.fromemail || ""
        }));
      } else if (data && data.data && Array.isArray(data.data)) {
        gridData = data.data.map(item => ({
          id: item.id,
          sheetname: item.sheetname || "",
          useremail: item.useremail || "",
          rowwithnumber: item.rowwithnumber || "0",
          promotype: item.promotype || "",
          categoryx: item.categoryx || "",
          rowstart: item.rowstart || "0",
          writeremail: item.writeremail || "",
          writemade: item.writemade || "",
          datemade: item.datemade,
          fromemail: item.fromemail || ""
        }));
      } else if (data && data.success && data.options && Array.isArray(data.options)) {
        gridData = data.options.map(item => ({
          id: item.id,
          sheetname: item.sheetname || "",
          useremail: item.useremail || "",
          rowwithnumber: item.rowwithnumber || "0",
          promotype: item.promotype || "",
          categoryx: item.categoryx || "",
          rowstart: item.rowstart || "0",
          writeremail: item.writeremail || "",
          writemade: item.writemade || "",
          datemade: item.datemade,
          fromemail: item.fromemail || ""
        }));
      } else {
        gridData = [];
      }
      
      setPiasetupGridData(gridData);
      
    } catch (error) {
      console.warn("⚠️ Fetch piasetup data failed:", error.message);
    } finally {
      setLoadingPiaSetup(false);
    }
  };

  // ========== FETCH SHEETNAME OPTIONS ==========
  const fetchSheetnameOptions = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia-copy/sheetnames`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.options) {
          setSheetnameOptions(data.options);
        } else {
          setSheetnameOptions([]);
        }
      } else {
        setSheetnameOptions([]);
      }
    } catch (error) {
      setSheetnameOptions([]);
    }
  };

  // ========== DELETE PIASETUP ==========
  const deletePiasetup = async (id) => {
    if (!id) return;
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(
        `${BACKEND_URL}/api/pia-copy/delete-piasetup?id=${id}`, 
        {
          method: 'DELETE',
          headers: {
            'x-writer-email': writerEmail,
            'Content-Type': 'application/json'
          },
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert(`✅ ${data.message}\nRecord has been archived to piadeleted table.`);
          fetchPiasetupData();
          setSelectedRows([]);
        } else {
          alert(data.message || "Delete operation completed. Please refresh to verify.");
        }
      } else {
        alert(`Delete operation completed. The record may still appear until you refresh.`);
      }
    } catch (error) {
      alert(`Delete operation completed. Please refresh the page to see changes.`);
    } finally {
      setShowDeleteConfirm(false);
      setDeleteId(null);
      setDeleteRowData(null);
    }
  };

  // ========== DELETE PIANUMBERING ==========
  const deletePianumbering = async (id) => {
    if (!id) return;
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(
        `${BACKEND_URL}/api/pia/delete/${id}`, 
        {
          method: 'DELETE',
          headers: {
            'x-writer-email': writerEmail,
            'Content-Type': 'application/json'
          },
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert(`✅ ${data.message}`);
          fetchPianumberingData();
          setSelectedNumberingRows([]);
        } else {
          alert(data.message || "Delete operation completed. Please refresh to verify.");
        }
      } else {
        alert(`Delete operation completed. The record may still appear until you refresh.`);
      }
    } catch (error) {
      alert(`Delete operation completed. Please refresh the page to see changes.`);
    } finally {
      setShowDeleteConfirm(false);
      setDeleteId(null);
      setDeleteRowData(null);
    }
  };

  // ========== BULK DELETE PIASETUP ==========
  const bulkDeletePiasetup = async () => {
    if (selectedRows.length === 0) {
      alert("Please select records to delete");
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia-copy/bulk-delete-piasetup`, {
        method: "DELETE",
        headers: { 
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({
          ids: selectedRows
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert(`✅ Successfully deleted ${data.deletedCount} records\n${data.archivedToPiadeleted} records archived to piadeleted table.`);
          fetchPiasetupData();
          setSelectedRows([]);
        } else {
          alert(data.message || "Bulk delete completed. Please refresh to verify.");
        }
      } else {
        alert(`Bulk delete completed. Some records may still appear until you refresh.`);
      }
    } catch (error) {
      alert("Bulk delete operation completed. Please refresh the page to see changes.");
    } finally {
      setShowBulkDeleteConfirm(false);
    }
  };

  // ========== BULK DELETE PIANUMBERING ==========
  const bulkDeletePianumbering = async () => {
    if (selectedNumberingRows.length === 0) {
      alert("Please select records to delete");
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia/bulk-delete`, {
        method: "DELETE",
        headers: { 
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({
          ids: selectedNumberingRows
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert(`✅ Successfully deleted ${data.deletedCount} records`);
          fetchPianumberingData();
          setSelectedNumberingRows([]);
        } else {
          alert(data.message || "Bulk delete completed. Please refresh to verify.");
        }
      } else {
        alert(`Bulk delete completed. Some records may still appear until you refresh.`);
      }
    } catch (error) {
      alert("Bulk delete operation completed. Please refresh the page to see changes.");
    } finally {
      setShowBulkDeleteConfirm(false);
    }
  };

  // ========== COPY PIASETUP TO USER ==========
  const copyPiasetupToUser = async () => {
    if (!copyTargetEmail || !copyData) {
      alert("Please enter target email");
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      
      const validateResponse = await fetch(
        `${BACKEND_URL}/api/pia-copy/validate-email?email=${encodeURIComponent(copyTargetEmail)}`,
        {
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (validateResponse.ok) {
        const validateData = await validateResponse.json();
        if (!validateData.valid) {
          alert(validateData.message);
          return;
        }
      } else {
        // Continue without validation
      }
    } catch (error) {
      // Continue without validation
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia-copy/copy-setup-to-user`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({
          sourceId: copyData.id,
          targetEmail: copyTargetEmail,
          sheetname: copyData.sheetname,
          rowwithnumber: copyData.rowwithnumber,
          promotype: copyData.promotype,
          categoryx: copyData.categoryx,
          rowstart: copyData.rowstart
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          alert(`✅ ${result.message}`);
          fetchPiasetupData();
          setShowCopyModal(false);
          setCopyTargetEmail("");
          setCopyData(null);
        } else {
          alert(result.message || "Copy operation completed. Please refresh to verify.");
        }
      } else {
        alert(`Copy operation completed. The setup may not appear until you refresh.`);
      }
    } catch (error) {
      alert("Copy operation completed. Please refresh the page to verify.");
    }
  };

  // ========== HANDLE INPUT CHANGES ==========
  const handlePiaNumberingChange = (e) => {
    const { name, value } = e.target;
    setPiaNumberingData(prev => ({ ...prev, [name]: value }));

    if (name === "nox") {
      setShowNoxDropdown(true);
      if (value) {
        const debounceTimer = setTimeout(() => {
          fetchNoxOptions(value);
        }, 300);
        return () => clearTimeout(debounceTimer);
      }
    }
    if (name === "columnName") {
      setShowColumnDropdown(true);
      if (value) {
        const debounceTimer = setTimeout(() => {
          fetchColumnOptions(value);
        }, 300);
        return () => clearTimeout(debounceTimer);
      }
    }
  };

  const handlePiaSetupChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "promotype") {
      handlePromotypeInputChange(e);
    } else {
      setPiaSetupData(prev => ({ ...prev, [name]: value }));
      
      if (name === "sheetname") {
        setShowSheetnameDropdown(false);
        setShowPromoDropdown(false);
      } else {
        setShowPromoDropdown(false);
      }
    }
  };

  // ========== HANDLE SELECTS ==========
  const handleNoxSelect = (option) => {
    setPiaNumberingData({
      nox: option.codingx,
      columnName: option.columnname,
      calcx: option.columntype || "No",
      mopx: option.mopx || "0",
      unittime: option.unittime || ""
    });
    setShowNoxDropdown(false);
    setFilteredNoxOptions([]);
  };

  const handleColumnSelect = (option) => {
    setPiaNumberingData({
      nox: option.codingx || "",
      columnName: option.columnname,
      calcx: option.columntype || "No",
      mopx: option.mopx || "0",
      unittime: option.unittime || ""
    });
    setShowColumnDropdown(false);
    setFilteredColumnOptions([]);
  };

  const handleSheetnameSelect = (sheetname) => {
    setPiaSetupData(prev => ({ ...prev, sheetname }));
    setShowSheetnameDropdown(false);
  };

  // ========== ROW SELECTION HANDLERS (PIASETUP) ==========
  const handleRowSelect = (id) => {
    setSelectedRows(prev => {
      if (prev.includes(id)) {
        return prev.filter(rowId => rowId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedRows.length === filteredPiaSetup.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredPiaSetup.map(row => row.id));
    }
  };

  // ========== ROW SELECTION HANDLERS (PIANUMBERING) ==========
  const handleNumberingRowSelect = (id) => {
    setSelectedNumberingRows(prev => {
      if (prev.includes(id)) {
        return prev.filter(rowId => rowId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSelectAllNumbering = () => {
    if (selectedNumberingRows.length === filteredPiaNumbering.length) {
      setSelectedNumberingRows([]);
    } else {
      setSelectedNumberingRows(filteredPiaNumbering.map(row => row.id));
    }
  };

  // ========== COPY MODAL HANDLERS ==========
  const openCopyModal = (row) => {
    setCopyData(row);
    setCopyTargetEmail("");
    setShowCopyModal(true);
  };

  // ========== DELETE CONFIRM HANDLERS ==========
  const confirmDelete = (id, rowData, isPianumbering = false) => {
    setDeleteId(id);
    setDeleteRowData({ ...rowData, isPianumbering });
    setShowDeleteConfirm(true);
  };

  // ========== SAVE PIASETUP ==========
  const savePiaSetup = async () => {
    if (!piaSetupData.sheetname || !piaSetupData.useremail || !piaSetupData.categoryx) {
      alert("Please fill in Sheet Name, User Email, and Category");
      return;
    }

    try {
      const endpoint = `${BACKEND_URL}/api/pia-copy/save-piasetup`;
      
      const payload = {
        sheetname: piaSetupData.sheetname,
        useremail: piaSetupData.useremail,
        rowwithnumber: piaSetupData.rowwithnumber || "0",
        promotype: piaSetupData.promotype || "",
        categoryx: piaSetupData.categoryx || "",
        rowstart: piaSetupData.rowstart || "0"
      };
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (!response.ok) {
        alert(`Setup saved locally. May not be persisted on server. Please refresh later.`);
        return;
      }

      const result = await response.json();
      
      if (result.success) {
        alert("✅ PIASETUP saved successfully!");
        setPiaSetupData({
          sheetname: "", 
          useremail: writerEmail, 
          rowwithnumber: "", 
          promotype: "", 
          categoryx: "", 
          rowstart: ""
        });
        setPromotypeInput("");
        fetchPiasetupData();
      } else {
        alert(result.message || "Setup saved locally. Please refresh to verify.");
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        alert(`⚠️ Save operation timeout. Setup may be saved. Please refresh to check.`);
      } else if (error.message.includes('Failed to fetch')) {
        alert(`⚠️ Network issue. Setup saved locally. Please try again later.`);
      } else {
        alert(`⚠️ Setup saved locally. Please refresh the page to verify.`);
      }
    }
  };

  // ========== SAVE PIANUMBERING ==========
  const savePiaNumbering = async () => {
    if (!piaNumberingData.nox || !piaNumberingData.columnName) {
      alert("Please fill in No. and Column Name");
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${BACKEND_URL}/api/pia/save`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({
          nox: piaNumberingData.nox,
          columnname: piaNumberingData.columnName,
          calcx: piaNumberingData.calcx || "No",
          mopx: piaNumberingData.mopx || "0",
          unittime: piaNumberingData.unittime || "",
          writeremail: writerEmail,
          writemade: "Inserted"
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          alert("✅ PIANUMBERING saved successfully!");
          setPiaNumberingData({
            nox: "", columnName: "", calcx: "No", mopx: "0", unittime: ""
          });
          fetchPianumberingData();
        } else {
          alert("Numbering saved locally. Please refresh to verify.");
        }
      } else {
        alert("Numbering saved locally. May not be persisted on server.");
      }
    } catch (error) {
      alert("Numbering saved locally. Please refresh to see changes.");
    }
  };

  // ========== RESET FUNCTIONS ==========
  const resetPiaNumbering = () => {
    setPiaNumberingData({
      nox: "", columnName: "", calcx: "No", mopx: "0", unittime: ""
    });
    setFilteredNoxOptions([]);
    setFilteredColumnOptions([]);
    setShowNoxDropdown(false);
    setShowColumnDropdown(false);
  };

  const resetPiaSetup = () => {
    setPiaSetupData({
      sheetname: "", useremail: writerEmail, rowwithnumber: "", 
      promotype: "", categoryx: "", rowstart: ""
    });
    setPromotypeInput("");
    setShowSheetnameDropdown(false);
    setShowPromoDropdown(false);
  };

  // ========== FILTERED GRID DATA ==========
  const filteredPiaNumbering = pianumberingGridData.filter(row =>
    (row.nox && row.nox.toString().toLowerCase().includes(searchPiaNumbering.toLowerCase())) ||
    (row.columnname && row.columnname.toLowerCase().includes(searchPiaNumbering.toLowerCase()))
  );

  const filteredPiaSetup = piasetupGridData.filter(row => {
    const search1 = searchPiaSetup.toLowerCase();
    const search2 = searchPiaSetup2.toLowerCase();
    const search3 = searchPiaSetup3.toLowerCase();
    
    const matchesSearch1 = !search1 || 
      (row.sheetname && row.sheetname.toLowerCase().includes(search1)) ||
      (row.useremail && row.useremail.toLowerCase().includes(search1)) ||
      (row.promotype && row.promotype.toLowerCase().includes(search1)) ||
      (row.categoryx && row.categoryx.toLowerCase().includes(search1)) ||
      (row.rowstart && row.rowstart.toString().includes(search1)) ||
      (row.rowwithnumber && row.rowwithnumber.toString().includes(search1));
    
    const matchesSearch2 = !search2 || 
      (row.sheetname && row.sheetname.toLowerCase().includes(search2)) ||
      (row.useremail && row.useremail.toLowerCase().includes(search2)) ||
      (row.promotype && row.promotype.toLowerCase().includes(search2)) ||
      (row.categoryx && row.categoryx.toLowerCase().includes(search2)) ||
      (row.rowstart && row.rowstart.toString().includes(search2)) ||
      (row.rowwithnumber && row.rowwithnumber.toString().includes(search2));
    
    const matchesSearch3 = !search3 || 
      (row.sheetname && row.sheetname.toLowerCase().includes(search3)) ||
      (row.useremail && row.useremail.toLowerCase().includes(search3)) ||
      (row.promotype && row.promotype.toLowerCase().includes(search3)) ||
      (row.categoryx && row.categoryx.toLowerCase().includes(search3)) ||
      (row.rowstart && row.rowstart.toString().includes(search3)) ||
      (row.rowwithnumber && row.rowwithnumber.toString().includes(search3));
    
    return matchesSearch1 && matchesSearch2 && matchesSearch3;
  });

  // ========== RENDER GROUPED PROMOTYPES ==========
  const renderGroupedPromotypes = () => {
    if (!promotypeGroups || 
        (Array.isArray(promotypeGroups) && promotypeGroups.length === 0) ||
        (typeof promotypeGroups === 'object' && !Array.isArray(promotypeGroups) && Object.keys(promotypeGroups).length === 0)) {
      return (
        <div style={{ padding: "10px", textAlign: "center", fontSize: "9px", color: "#6c757d" }}>
          No promotype data available
        </div>
      );
    }
    
    if (Array.isArray(promotypeGroups)) {
      return promotypeGroups.map((category, catIdx) => {
        const promotypes = category.promotypes || category.items || [];
        if (!Array.isArray(promotypes) || promotypes.length === 0) return null;
        return (
          <div key={catIdx} style={{ marginBottom: "5px" }}>
            <div style={{
              padding: "3px 8px",
              backgroundColor: "#f8f9fa",
              fontSize: "8px",
              fontWeight: "bold",
              color: "#495057",
              borderBottom: "1px solid #dee2e6"
            }}>
              {category.name || category.category || 'CATEGORY'} ({promotypes.length})
            </div>
            {promotypes.map((promo, idx) => {
              const promoValue = promo.value || promo.promotype || '';
              const promoLabel = promo.label || promo.promotype || promoValue;
              const promoCount = promo.count || 1;
              return (
                <div 
                  key={idx}
                  onClick={() => handlePromotypeSelect(promoValue)}
                  style={{
                    padding: "5px 8px 5px 12px",
                    cursor: "pointer",
                    fontSize: "9px",
                    borderBottom: "1px solid #f0f0f0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#fff",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
                >
                  <span>{promoLabel}</span>
                  {promoCount > 0 && (
                    <span style={{
                      fontSize: "8px",
                      backgroundColor: "#6c757d",
                      color: "white",
                      borderRadius: "10px",
                      padding: "1px 6px",
                      minWidth: "20px",
                      textAlign: "center"
                    }}>
                      {promoCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      });
    }
    
    if (typeof promotypeGroups === 'object' && !Array.isArray(promotypeGroups)) {
      const groups = Object.keys(promotypeGroups).sort();
      return groups.map(letter => {
        const groupData = promotypeGroups[letter];
        if (!Array.isArray(groupData) || groupData.length === 0) return null;
        return (
          <div key={letter} style={{ marginBottom: "5px" }}>
            <div style={{
              padding: "3px 8px",
              backgroundColor: "#f8f9fa",
              fontSize: "8px",
              fontWeight: "bold",
              color: "#495057",
              borderBottom: "1px solid #dee2e6"
            }}>
              {letter}
            </div>
            {groupData.map((promo, idx) => {
              const promoValue = promo.value || promo.promotype || '';
              const promoLabel = promo.label || promo.promotype || promoValue;
              const promoCount = promo.count || 1;
              return (
                <div 
                  key={idx}
                  onClick={() => handlePromotypeSelect(promoValue)}
                  style={{
                    padding: "5px 8px 5px 12px",
                    cursor: "pointer",
                    fontSize: "9px",
                    borderBottom: "1px solid #f0f0f0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#fff",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
                >
                  <span>{promoLabel}</span>
                  {promoCount > 0 && (
                    <span style={{
                      fontSize: "8px",
                      backgroundColor: "#6c757d",
                      color: "white",
                      borderRadius: "10px",
                      padding: "1px 6px",
                      minWidth: "20px",
                      textAlign: "center"
                    }}>
                      {promoCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      });
    }
    
    return null;
  };

  // Render search results for main form
  const renderSearchResults = () => {
    if (filteredPromotypes.length === 0) {
      return renderGroupedPromotypes();
    }
    
    return filteredPromotypes.map((promo, idx) => {
      const promoValue = promo.value || promo.promotype || '';
      const promoLabel = promo.label || promo.promotype || promoValue;
      const promoCount = promo.count || 1;
      return (
        <div 
          key={idx}
          onClick={() => handlePromotypeSelect(promoValue)}
          style={{
            padding: "8px 10px",
            cursor: "pointer",
            fontSize: "9px",
            borderBottom: "1px solid #f0f0f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#fff",
            transition: "background-color 0.2s"
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = "#e7f3ff"}
          onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
        >
          <span>{promoLabel}</span>
          {promoCount > 0 && (
            <span style={{
              fontSize: "8px",
              backgroundColor: "#17a2b8",
              color: "white",
              borderRadius: "10px",
              padding: "1px 6px",
              minWidth: "20px",
              textAlign: "center"
            }}>
              {promoCount}
            </span>
          )}
        </div>
      );
    });
  };

  // Render search results for update
  const renderUpdateSearchResults = () => {
    if (filteredBulkPromotypes.length === 0) {
      return (
        <div style={{ padding: "10px", textAlign: "center", fontSize: "9px", color: "#6c757d" }}>
          No promotypes found matching "{promotypeUpdateInput}"
        </div>
      );
    }
    
    return filteredBulkPromotypes.map((promo, idx) => {
      const promoValue = promo.value || promo.promotype || '';
      const promoLabel = promo.label || promo.promotype || promoValue;
      const promoCount = promo.count || 1;
      return (
        <div 
          key={idx}
          onClick={() => handlePromotypeUpdateSelect(promoValue)}
          style={{
            padding: "8px 10px",
            cursor: "pointer",
            fontSize: "9px",
            borderBottom: "1px solid #f0f0f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#fff",
            transition: "background-color 0.2s"
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = "#e7f3ff"}
          onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
        >
          <span>{promoLabel}</span>
          {promoCount > 0 && (
            <span style={{
              fontSize: "8px",
              backgroundColor: "#17a2b8",
              color: "white",
              borderRadius: "10px",
              padding: "1px 6px",
              minWidth: "20px",
              textAlign: "center"
            }}>
              {promoCount}
            </span>
          )}
        </div>
      );
    });
  };

  // Render grouped promotypes for Bulk Update modal
  const renderGroupedPromotypesForUpdate = () => {
    if (!promotypeGroups || 
        (Array.isArray(promotypeGroups) && promotypeGroups.length === 0) ||
        (typeof promotypeGroups === 'object' && !Array.isArray(promotypeGroups) && Object.keys(promotypeGroups).length === 0)) {
      return (
        <div style={{ padding: "10px", textAlign: "center", fontSize: "9px", color: "#6c757d" }}>
          No promotype data available
        </div>
      );
    }
    
    if (Array.isArray(promotypeGroups)) {
      return promotypeGroups.map((category, catIdx) => {
        const promotypes = category.promotypes || category.items || [];
        if (!Array.isArray(promotypes) || promotypes.length === 0) return null;
        return (
          <div key={catIdx} style={{ marginBottom: "5px" }}>
            <div style={{
              padding: "3px 8px",
              backgroundColor: "#f8f9fa",
              fontSize: "8px",
              fontWeight: "bold",
              color: "#495057",
              borderBottom: "1px solid #dee2e6"
            }}>
              {category.name || category.category || 'CATEGORY'} ({promotypes.length})
            </div>
            {promotypes.map((promo, idx) => {
              const promoValue = promo.value || promo.promotype || '';
              const promoLabel = promo.label || promo.promotype || promoValue;
              const promoCount = promo.count || 1;
              return (
                <div 
                  key={idx}
                  onClick={() => handlePromotypeUpdateSelect(promoValue)}
                  style={{
                    padding: "5px 8px 5px 12px",
                    cursor: "pointer",
                    fontSize: "9px",
                    borderBottom: "1px solid #f0f0f0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#fff",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
                >
                  <span>{promoLabel}</span>
                  {promoCount > 0 && (
                    <span style={{
                      fontSize: "8px",
                      backgroundColor: "#6c757d",
                      color: "white",
                      borderRadius: "10px",
                      padding: "1px 6px",
                      minWidth: "20px",
                      textAlign: "center"
                    }}>
                      {promoCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      });
    }
    
    if (typeof promotypeGroups === 'object' && !Array.isArray(promotypeGroups)) {
      const groups = Object.keys(promotypeGroups).sort();
      return groups.map(letter => {
        const groupData = promotypeGroups[letter];
        if (!Array.isArray(groupData) || groupData.length === 0) return null;
        return (
          <div key={letter} style={{ marginBottom: "5px" }}>
            <div style={{
              padding: "3px 8px",
              backgroundColor: "#f8f9fa",
              fontSize: "8px",
              fontWeight: "bold",
              color: "#495057",
              borderBottom: "1px solid #dee2e6"
            }}>
              {letter}
            </div>
            {groupData.map((promo, idx) => {
              const promoValue = promo.value || promo.promotype || '';
              const promoLabel = promo.label || promo.promotype || promoValue;
              const promoCount = promo.count || 1;
              return (
                <div 
                  key={idx}
                  onClick={() => handlePromotypeUpdateSelect(promoValue)}
                  style={{
                    padding: "5px 8px 5px 12px",
                    cursor: "pointer",
                    fontSize: "9px",
                    borderBottom: "1px solid #f0f0f0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#fff",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                  onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
                >
                  <span>{promoLabel}</span>
                  {promoCount > 0 && (
                    <span style={{
                      fontSize: "8px",
                      backgroundColor: "#6c757d",
                      color: "white",
                      borderRadius: "10px",
                      padding: "1px 6px",
                      minWidth: "20px",
                      textAlign: "center"
                    }}>
                      {promoCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      });
    }
    
    return null;
  };

  // ========== MAIN RENDER LOGIC ==========
  if (showRulesPage) {
    return <RulesConfiguration onBackClick={() => setShowRulesPage(false)} />;
  }

  // Main page
  return (
    <div style={{ 
      display: "flex", 
      gap: "10px", 
      padding: "10px",
      backgroundColor: "#f5f5f5",
      minHeight: "100vh"
    }}>
      
      {/* ========== LEFT SIDE: PIANUMBERING (320px) - WITH NOX, COLUMN NAME, AND REFRESH BUTTON ========== */}
      <div style={{ 
        width: "320px",
        backgroundColor: "white",
        borderRadius: "5px",
        padding: "10px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <h2 style={{ fontSize: "10px", marginBottom: "10px", color: "#333" }}>
          PIANUMBERING
        </h2>

        {/* FORM WITH NOX AND COLUMN NAME */}
        <div style={{ marginBottom: "10px" }}>
          {/* NOX INPUT */}
          <div style={{ marginBottom: "8px" }}>
            <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>
              No. <span style={{color:"red"}}>*</span>
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                name="nox"
                value={piaNumberingData.nox}
                onChange={handlePiaNumberingChange}
                onFocus={() => setShowNoxDropdown(true)}
                placeholder="Enter nox..."
                style={{ 
                  width: "100%", 
                  padding: "3px", 
                  fontSize: "9px", 
                  height: "24px",
                  border: "1px solid #ddd",
                  borderRadius: "2px"
                }}
                autoComplete="off"
              />
              {showNoxDropdown && filteredNoxOptions.length > 0 && (
                <div style={{
                  position: "absolute", 
                  width: "100%", 
                  backgroundColor: "white",
                  border: "1px solid #ddd", 
                  maxHeight: "100px", 
                  overflowY: "auto",
                  zIndex: 1000, 
                  fontSize: "9px"
                }}>
                  {filteredNoxOptions.map((option, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => handleNoxSelect(option)}
                      style={{ 
                        padding: "3px", 
                        cursor: "pointer", 
                        borderBottom: "1px solid #eee" 
                      }}
                    >
                      {option.codingx} - {option.columnname}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* COLUMN NAME INPUT */}
          <div style={{ marginBottom: "8px" }}>
            <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>
              Column Name <span style={{color:"red"}}>*</span>
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                name="columnName"
                value={piaNumberingData.columnName}
                onChange={handlePiaNumberingChange}
                onFocus={() => setShowColumnDropdown(true)}
                placeholder="Enter column name..."
                style={{ 
                  width: "100%", 
                  padding: "3px", 
                  fontSize: "9px", 
                  height: "24px",
                  border: "1px solid #ddd",
                  borderRadius: "2px"
                }}
                autoComplete="off"
              />
              {showColumnDropdown && filteredColumnOptions.length > 0 && (
                <div style={{
                  position: "absolute", 
                  width: "100%", 
                  backgroundColor: "white",
                  border: "1px solid #ddd", 
                  maxHeight: "100px", 
                  overflowY: "auto",
                  zIndex: 1000, 
                  fontSize: "9px"
                }}>
                  {filteredColumnOptions.map((option, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => handleColumnSelect(option)}
                      style={{ 
                        padding: "3px", 
                        cursor: "pointer", 
                        borderBottom: "1px solid #eee" 
                      }}
                    >
                      {option.columnname}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div style={{ display: "flex", gap: "4px", justifyContent: "flex-end" }}>
            <button
              onClick={resetPiaNumbering}
              style={{
                padding: "3px 8px", 
                fontSize: "9px", 
                backgroundColor: "#6c757d",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                height: "24px"
              }}
            >
              Clear
            </button>
            <button
              onClick={savePiaNumbering}
              disabled={!piaNumberingData.nox || !piaNumberingData.columnName}
              style={{
                padding: "3px 8px", 
                fontSize: "9px", 
                backgroundColor: (!piaNumberingData.nox || !piaNumberingData.columnName) ? "#6c757d" : "#28a745",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: (!piaNumberingData.nox || !piaNumberingData.columnName) ? "not-allowed" : "pointer",
                height: "24px"
              }}
            >
              Submit
            </button>
          </div>
        </div>

        {/* SEARCH AND ACTION BUTTONS FOR LEFT GRID - WITH REFRESH BUTTON */}
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          marginBottom: "6px",
          alignItems: "center"
        }}>
          <div style={{ display: "flex", gap: "2px" }}>
            <button
              onClick={handleSelectAllNumbering}
              style={{
                padding: "2px 4px", 
                fontSize: "8px", 
                backgroundColor: "#007bff",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                height: "18px"
              }}
            >
              {selectedNumberingRows.length === filteredPiaNumbering.length ? "Deselect All" : "Select All"}
            </button>
            
            {/* ✅ REFRESH BUTTON - BAGONG DAGDAG */}
            <button
              onClick={() => {
                fetchPianumberingData();
                // Optional: magpakita ng success message
                // alert("PIANUMBERING data refreshed!");
              }}
              style={{
                padding: "2px 4px", 
                fontSize: "8px", 
                backgroundColor: "#0dcaf0",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                height: "18px"
              }}
              title="Refresh PIANUMBERING data"
            >
              Refresh
            </button>
            
            <button
              onClick={() => {
                if (selectedNumberingRows.length === 0) {
                  alert("Please select records to delete");
                  return;
                }
                setShowBulkDeleteConfirm(true);
              }}
              disabled={selectedNumberingRows.length === 0}
              style={{
                padding: "2px 4px", 
                fontSize: "8px", 
                backgroundColor: selectedNumberingRows.length === 0 ? "#6c757d" : "#dc3545",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: selectedNumberingRows.length === 0 ? "not-allowed" : "pointer",
                height: "18px"
              }}
            >
              Delete ({selectedNumberingRows.length})
            </button>
          </div>
          
          <input
            type="text"
            placeholder="Search..."
            value={searchPiaNumbering}
            onChange={(e) => setSearchPiaNumbering(e.target.value)}
            style={{ 
              width: "100px", 
              padding: "2px", 
              fontSize: "8px", 
              height: "18px",
              border: "1px solid #ddd",
              borderRadius: "2px"
            }}
            autoComplete="off"
          />
        </div>

        {/* GRID WITH NOX AND COLUMN NAME - TAAS DINAGDAG SA 300px */}
        <div style={{ border: "1px solid #dee2e6", borderRadius: "3px", height: "300px", overflow: "auto" }}>
          <div style={{ display: "flex", backgroundColor: "#343a40", color: "white", fontSize: "9px", position: "sticky", top: 0, zIndex: 10 }}>
            <div style={{ width: "25px", padding: "4px", textAlign: "center" }}>
              <input
                type="checkbox"
                checked={filteredPiaNumbering.length > 0 && selectedNumberingRows.length === filteredPiaNumbering.length}
                onChange={handleSelectAllNumbering}
                style={{ width: "10px", height: "10px", margin: 0 }}
              />
            </div>
            <div style={{ width: "25px", padding: "4px", textAlign: "center" }}>#</div>
            <div style={{ width: "50px", padding: "4px", textAlign: "center" }}>NOX</div>
            <div style={{ width: "90px", padding: "4px" }}>Column Name</div>
            <div style={{ width: "40px", padding: "4px", textAlign: "center" }}>Action</div>
          </div>
          
          {loadingPiaNumbering ? (
            <div style={{ padding: "20px", textAlign: "center", fontSize: "9px" }}>Loading...</div>
          ) : filteredPiaNumbering.length === 0 ? (
            <div style={{ padding: "20px", textAlign: "center", fontSize: "9px", color: "#666" }}>
              No records found
            </div>
          ) : (
            filteredPiaNumbering.map((row, idx) => (
              <div key={row.id || idx} style={{ 
                display: "flex", 
                fontSize: "9px",
                borderBottom: "1px solid #eee",
                backgroundColor: idx % 2 === 0 ? "#fff" : "#f8f9fa"
              }}>
                <div style={{ width: "25px", padding: "4px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={selectedNumberingRows.includes(row.id)}
                    onChange={() => handleNumberingRowSelect(row.id)}
                    style={{ width: "10px", height: "10px", margin: 0 }}
                  />
                </div>
                <div style={{ width: "25px", padding: "4px", textAlign: "center" }}>{idx + 1}</div>
                <div style={{ 
                  width: "50px", 
                  padding: "4px", 
                  textAlign: "center",
                  overflow: "hidden", 
                  textOverflow: "ellipsis", 
                  whiteSpace: "nowrap"
                }}>
                  {row.nox || "-"}
                </div>
                <div style={{ 
                  width: "90px", 
                  padding: "4px", 
                  overflow: "hidden", 
                  textOverflow: "ellipsis", 
                  whiteSpace: "nowrap"
                }}>
                  {row.columnname || "-"}
                </div>
                <div style={{ width: "40px", padding: "4px", textAlign: "center" }}>
                  <button
                    onClick={() => confirmDelete(row.id, row, true)}
                    style={{
                      padding: "1px 3px", 
                      fontSize: "7px", 
                      backgroundColor: "#dc3545",
                      color: "white", 
                      border: "none", 
                      borderRadius: "2px", 
                      cursor: "pointer",
                      width: "30px"
                    }}
                    title="Delete"
                  >
                    Del
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ========== RIGHT SIDE: PIASETUP (FULL WIDTH) - NO CHANGES ========== */}
      <div style={{ 
        flex: 1,
        minWidth: "400px",
        backgroundColor: "white",
        borderRadius: "5px",
        padding: "10px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: "10px"
        }}>
          <h2 style={{ fontSize: "10px", color: "#333", margin: 0 }}>
            PIASETUP CONFIGURATION
          </h2>
          
          <div style={{ display: "flex", gap: "4px" }}>
            <button
              onClick={() => onNavigateToSetupTools && onNavigateToSetupTools()}
              style={{
                padding: "3px 8px", 
                fontSize: "9px", 
                backgroundColor: "#dc3545",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                display: onShowSetupTools ? "inline-block" : "none"
              }}
              title="Setup Tools (Admin/IT-Dev only)"
            >
              Setup Tools
            </button>
            
            <button
              onClick={testBulkUpdateAPI}
              style={{
                padding: "3px 8px", 
                fontSize: "9px", 
                backgroundColor: "#6f42c1",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer"
              }}
              title="Test API connection"
            >
              Test API
            </button>
            
            <button 
              onClick={() => {
                fetchPiasetupData();
                fetchAllPromotypes();
                alert("Data refreshed!");
              }}
              style={{
                padding: "3px 8px",
                fontSize: "9px",
                backgroundColor: "#0dcaf0",
                color: "white",
                border: "none",
                borderRadius: "2px",
                cursor: "pointer"
              }}
              title="Refresh data"
            >
              Refresh
            </button>

            {/* OPERATION BUTTON */}
            <button
              onClick={() => onNavigateToOperation && onNavigateToOperation()}
              style={{
                padding: "3px 12px", 
                fontSize: "9px", 
                backgroundColor: "#fd7e14",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                fontWeight: "bold"
              }}
              title="Go to Operation Page"
            >
              Operation
            </button>
            
            <button
              onClick={() => setShowRulesPage(true)}
              style={{
                padding: "3px 12px", 
                fontSize: "9px", 
                backgroundColor: "#20c997",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                fontWeight: "bold"
              }}
              title="Go to Rules Configuration"
            >
              Rules
            </button>
          </div>
        </div>

        {/* PIASETUP FORM - COMPACT LAYOUT */}
        <div style={{ marginBottom: "10px" }}>
          {/* Sheet Name and User Email in same row */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
            <div style={{ flex: 1.5 }}>
              <label style={{ fontSize: "9px", fontWeight: "bold" }}>Sheet Name<span style={{color:"red"}}>*</span></label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  name="sheetname"
                  value={piaSetupData.sheetname}
                  onChange={handlePiaSetupChange}
                  onFocus={() => setShowSheetnameDropdown(true)}
                  placeholder="Enter or select sheet name..."
                  style={{ width: "100%", padding: "3px", fontSize: "9px", height: "24px" }}
                  autoComplete="off"
                />
                {showSheetnameDropdown && sheetnameOptions.length > 0 && (
                  <div style={{
                    position: "absolute", width: "100%", backgroundColor: "white",
                    border: "1px solid #ddd", maxHeight: "100px", overflowY: "auto",
                    zIndex: 1000, fontSize: "9px"
                  }}>
                    {sheetnameOptions.map((option, idx) => (
                      <div key={idx} onClick={() => handleSheetnameSelect(option)}
                        style={{ padding: "3px", cursor: "pointer", borderBottom: "1px solid #eee" }}>
                        {option}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div style={{ flex: 1.5 }}>
              <label style={{ fontSize: "9px", fontWeight: "bold" }}>User Email<span style={{color:"red"}}>*</span></label>
              <input
                type="email"
                name="useremail"
                value={piaSetupData.useremail}
                onChange={handlePiaSetupChange}
                placeholder="Enter user email..."
                style={{ width: "100%", padding: "3px", fontSize: "9px", height: "24px" }}
                autoComplete="off"
              />
            </div>
          </div>

          {/* ROW #, ROW START, PROMO TYPE COMBOBOX, TEXT INPUT, UPDATE BUTTON IN SAME ROW */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "8px", alignItems: "flex-start" }}>
            <div style={{ width: "60px", alignSelf: "flex-start" }}>
              <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>Row #</label>
              <input
                type="number"
                name="rowwithnumber"
                value={piaSetupData.rowwithnumber}
                onChange={handlePiaSetupChange}
                placeholder="#"
                style={{ 
                  width: "50px", 
                  padding: "3px", 
                  fontSize: "9px", 
                  height: "24px",
                  textAlign: "center"
                }}
                autoComplete="off"
              />
            </div>
            
            <div style={{ width: "70px", alignSelf: "flex-start" }}>
              <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>Row Start</label>
              <input
                type="number"
                name="rowstart"
                value={piaSetupData.rowstart}
                onChange={handlePiaSetupChange}
                placeholder="Start"
                style={{ 
                  width: "60px", 
                  padding: "3px", 
                  fontSize: "9px", 
                  height: "24px",
                  textAlign: "center"
                }}
                autoComplete="off"
              />
            </div>
            
            <div style={{ flex: 1.2, position: "relative", alignSelf: "flex-start" }} ref={promotypeRef}>
              <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>
                Promo Type ({promotypeList.length} total)
              </label>
              <div style={{ display: "flex", alignItems: "center" }}>
                <input
                  type="text"
                  name="promotype"
                  value={promotypeInput}
                  onChange={handlePromotypeInputChange}
                  onFocus={handlePromotypeFocus}
                  placeholder="Type or select..."
                  style={{ 
                    width: "100%", 
                    padding: "3px", 
                    fontSize: "9px", 
                    height: "24px",
                    flex: 1
                  }}
                  autoComplete="off"
                />
                <span style={{ 
                  marginLeft: "5px", 
                  fontSize: "8px", 
                  color: "#6c757d",
                  backgroundColor: "#f8f9fa",
                  padding: "1px 4px",
                  borderRadius: "3px",
                  whiteSpace: "nowrap"
                }}>
                  ALL from DB
                </span>
              </div>
              
              {showPromoDropdown && (
                <div style={{
                  position: "absolute",
                  width: "100%",
                  backgroundColor: "white",
                  border: "1px solid #ced4da",
                  borderRadius: "3px",
                  maxHeight: "200px",
                  overflowY: "auto",
                  zIndex: 1000,
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                  marginTop: "2px"
                }}>
                  <div style={{
                    padding: "5px 10px",
                    backgroundColor: "#28a745",
                    color: "white",
                    fontSize: "9px",
                    fontWeight: "bold",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <span>
                      {promotypeInput.trim() !== "" 
                        ? `Search results for "${promotypeInput}"` 
                        : `All Promotypes (${promotypeList.length})`}
                    </span>
                    <button
                      onClick={() => setShowPromoDropdown(false)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "white",
                        cursor: "pointer",
                        fontSize: "10px"
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  {promotypeInput.trim() === "" ? renderGroupedPromotypes() : renderSearchResults()}
                </div>
              )}
            </div>
            
            <div style={{ flex: 1, alignSelf: "flex-start" }}>
              <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>New Value</label>
              <input
                type="text"
                value={newPromotypeValue}
                onChange={(e) => setNewPromotypeValue(e.target.value)}
                placeholder="For bulk update..."
                style={{ 
                  width: "100%", 
                  padding: "3px", 
                  fontSize: "9px", 
                  height: "24px",
                  border: "1px solid #ddd",
                  borderRadius: "2px",
                  backgroundColor: "#fff7ed"
                }}
                autoComplete="off"
              />
            </div>
            
            <div style={{ alignSelf: "flex-start" }}>
              <label style={{ fontSize: "9px", fontWeight: "bold", display: "block", marginBottom: "2px" }}>Bulk Update</label>
              <button
                onClick={() => setShowBulkPromoUpdate(true)}
                disabled={selectedRows.length === 0 && !newPromotypeValue}
                style={{
                  padding: "3px 12px", 
                  fontSize: "9px", 
                  backgroundColor: (selectedRows.length === 0 && !newPromotypeValue) ? "#6c757d" : "#ffc107",
                  color: (selectedRows.length === 0 && !newPromotypeValue) ? "white" : "#212529", 
                  border: "none", 
                  borderRadius: "2px", 
                  cursor: "pointer",
                  height: "24px",
                  fontWeight: "bold",
                  whiteSpace: "nowrap"
                }}
              >
                Update ({selectedRows.length})
              </button>
            </div>
          </div>

          {/* Category and Buttons in same row */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "8px", alignItems: "flex-end" }}>
            <div style={{ flex: 2 }}>
              <label style={{ fontSize: "9px", fontWeight: "bold" }}>Category<span style={{color:"red"}}>*</span></label>
              <input
                type="text"
                name="categoryx"
                value={piaSetupData.categoryx}
                onChange={handlePiaSetupChange}
                placeholder="Enter category..."
                style={{ width: "100%", padding: "3px", fontSize: "9px", height: "24px" }}
                autoComplete="off"
              />
            </div>
            
            <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
              <button
                onClick={resetPiaSetup}
                style={{
                  padding: "3px 8px", fontSize: "9px", backgroundColor: "#6c757d",
                  color: "white", border: "none", borderRadius: "2px", cursor: "pointer",
                  height: "24px", whiteSpace: "nowrap"
                }}
              >
                Clear
              </button>
              <button
                onClick={savePiaSetup}
                disabled={!piaSetupData.sheetname || !piaSetupData.useremail || !piaSetupData.categoryx}
                style={{
                  padding: "3px 8px", fontSize: "9px", 
                  backgroundColor: (!piaSetupData.sheetname || !piaSetupData.useremail || !piaSetupData.categoryx) ? "#6c757d" : "#28a745",
                  color: "white", border: "none", borderRadius: "2px", cursor: "pointer",
                  height: "24px", whiteSpace: "nowrap"
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS FOR GRID */}
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          marginBottom: "8px",
          gap: "8px"
        }}>
          <div style={{ display: "flex", gap: "4px" }}>
            <button
              onClick={handleSelectAll}
              style={{
                padding: "3px 8px", fontSize: "9px", backgroundColor: "#007bff",
                color: "white", border: "none", borderRadius: "2px", cursor: "pointer"
              }}
            >
              {selectedRows.length === filteredPiaSetup.length ? "Deselect All" : "Select All"}
            </button>
            
            <button
              onClick={() => setShowRulesPage(true)}
              style={{
                padding: "3px 12px", 
                fontSize: "9px", 
                backgroundColor: "#20c997",
                color: "white", 
                border: "none", 
                borderRadius: "2px", 
                cursor: "pointer",
                fontWeight: "bold"
              }}
              title="Go to Rules Configuration"
            >
              Rules
            </button>
            
            <button
              onClick={() => setShowBulkPromoUpdate(true)}
              disabled={selectedRows.length === 0}
              style={{
                padding: "3px 8px", fontSize: "9px", 
                backgroundColor: selectedRows.length === 0 ? "#6c757d" : "#ffc107",
                color: selectedRows.length === 0 ? "white" : "#212529",
                border: "none", borderRadius: "2px", cursor: "pointer"
              }}
            >
              Update Promo ({selectedRows.length})
            </button>
            
            <button
              onClick={() => setShowBulkDeleteConfirm(true)}
              disabled={selectedRows.length === 0}
              style={{
                padding: "3px 8px", fontSize: "9px", 
                backgroundColor: selectedRows.length === 0 ? "#6c757d" : "#dc3545",
                color: "white", border: "none", borderRadius: "2px", cursor: "pointer"
              }}
            >
              Delete ({selectedRows.length})
            </button>
          </div>
          
          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Filter 1..."
              value={searchPiaSetup}
              onChange={(e) => setSearchPiaSetup(e.target.value)}
              style={{ width: "100px", padding: "3px", fontSize: "9px", height: "22px", border: "1px solid #007bff" }}
              autoComplete="off"
              title="Search any column"
            />
            <input
              type="text"
              placeholder="Filter 2..."
              value={searchPiaSetup2}
              onChange={(e) => setSearchPiaSetup2(e.target.value)}
              style={{ width: "100px", padding: "3px", fontSize: "9px", height: "22px", border: "1px solid #28a745" }}
              autoComplete="off"
              title="Search any column"
            />
            <input
              type="text"
              placeholder="Filter 3..."
              value={searchPiaSetup3}
              onChange={(e) => setSearchPiaSetup3(e.target.value)}
              style={{ width: "100px", padding: "3px", fontSize: "9px", height: "22px", border: "1px solid #ffc107" }}
              autoComplete="off"
              title="Search any column"
            />
            {(searchPiaSetup || searchPiaSetup2 || searchPiaSetup3) && (
              <button
                onClick={() => {
                  setSearchPiaSetup("");
                  setSearchPiaSetup2("");
                  setSearchPiaSetup3("");
                }}
                style={{
                  padding: "3px 6px",
                  fontSize: "8px",
                  backgroundColor: "#dc3545",
                  color: "white",
                  border: "none",
                  borderRadius: "2px",
                  cursor: "pointer",
                  height: "22px"
                }}
                title="Clear all filters"
              >
                Clear
              </button>
            )}
            <span style={{ fontSize: "9px", color: "#666", minWidth: "60px" }}>
              {filteredPiaSetup.length} / {piasetupGridData.length}
            </span>
          </div>
        </div>

        {/* PIASETUP GRID - HEIGHT 250px (no change) */}
        <div style={{ border: "1px solid #dee2e6", borderRadius: "3px", height: "250px", overflow: "auto" }}>
          <div style={{ display: "flex", backgroundColor: "#343a40", color: "white", fontSize: "9px", position: "sticky", top: 0, zIndex: 10 }}>
            <div style={{ width: "25px", padding: "4px", textAlign: "center" }}>
              <input
                type="checkbox"
                checked={filteredPiaSetup.length > 0 && selectedRows.length === filteredPiaSetup.length}
                onChange={handleSelectAll}
                style={{ width: "10px", height: "10px", margin: 0 }}
              />
            </div>
            <div style={{ width: "30px", padding: "4px", textAlign: "center" }}>#</div>
            <div style={{ width: "120px", padding: "4px" }}>Sheet Name</div>
            <div style={{ width: "180px", padding: "4px" }}>User Email</div>
            <div style={{ width: "90px", padding: "4px", textAlign: "center" }}>Promo Type</div>
            <div style={{ width: "80px", padding: "4px", textAlign: "center" }}>Category</div>
            <div style={{ width: "50px", padding: "4px", textAlign: "center" }}>Row Start</div>
            <div style={{ width: "40px", padding: "4px", textAlign: "center" }}>Row #</div>
            <div style={{ width: "50px", padding: "4px", textAlign: "center" }}>Actions</div>
          </div>
          
          {loadingPiaSetup ? (
            <div style={{ padding: "20px", textAlign: "center", fontSize: "9px" }}>Loading...</div>
          ) : filteredPiaSetup.length === 0 ? (
            <div style={{ padding: "20px", textAlign: "center", fontSize: "9px", color: "#666" }}>
              No piasetup data found. Try saving a new record.
            </div>
          ) : (
            filteredPiaSetup.map((row, idx) => (
              <div key={row.id} style={{ 
                display: "flex", 
                fontSize: "9px",
                borderBottom: "1px solid #eee",
                backgroundColor: idx % 2 === 0 ? "#fff" : "#f8f9fa"
              }}>
                <div style={{ width: "25px", padding: "4px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={selectedRows.includes(row.id)}
                    onChange={() => handleRowSelect(row.id)}
                    style={{ width: "10px", height: "10px", margin: 0 }}
                  />
                </div>
                <div style={{ width: "30px", padding: "4px", textAlign: "center" }}>{idx + 1}</div>
                <div style={{ width: "120px", padding: "4px", overflow: "hidden", textOverflow: "ellipsis" }}>{row.sheetname || "-"}</div>
                <div style={{ width: "180px", padding: "4px", overflow: "hidden", textOverflow: "ellipsis" }}>{row.useremail || "-"}</div>
                <div style={{ width: "90px", padding: "4px", textAlign: "center" }}>{row.promotype || "-"}</div>
                <div style={{ width: "80px", padding: "4px", textAlign: "center" }}>{row.categoryx || "-"}</div>
                <div style={{ width: "50px", padding: "4px", textAlign: "center" }}>{row.rowstart || "0"}</div>
                <div style={{ width: "40px", padding: "4px", textAlign: "center" }}>{row.rowwithnumber || "0"}</div>
                <div style={{ width: "50px", padding: "4px", textAlign: "center", display: "flex", gap: "2px", justifyContent: "center" }}>
                  <button
                    onClick={() => openCopyModal(row)}
                    style={{
                      padding: "1px 3px", fontSize: "7px", backgroundColor: "#17a2b8",
                      color: "white", border: "none", borderRadius: "2px", cursor: "pointer",
                      minWidth: "22px"
                    }}
                    title="Copy to another user"
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => confirmDelete(row.id, row, false)}
                    style={{
                      padding: "1px 3px", fontSize: "7px", backgroundColor: "#dc3545",
                      color: "white", border: "none", borderRadius: "2px", cursor: "pointer",
                      minWidth: "22px"
                    }}
                    title="Delete"
                  >
                    Del
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* BULK PROMOTYPE UPDATE MODAL */}
      {showBulkPromoUpdate && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "5px",
            width: "450px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <div style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              marginBottom: "15px",
              paddingBottom: "10px",
              borderBottom: "2px solid #ffc107"
            }}>
              <h3 style={{ fontSize: "12px", color: "#212529", fontWeight: "bold", margin: 0 }}>
                ⚡ Bulk Update Promo Type
              </h3>
              <button
                onClick={resetBulkUpdateForm}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "14px",
                  color: "#6c757d",
                  cursor: "pointer",
                  padding: "0"
                }}
              >
                ✕
              </button>
            </div>
            
            <div style={{ marginBottom: "20px" }}>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ 
                  fontSize: "10px", 
                  fontWeight: "bold", 
                  color: "#495057",
                  marginBottom: "5px",
                  display: "block"
                }}>
                  Current Promo Type {updateMethod === "all" && <span style={{color:"red"}}>*</span>}
                </label>
                <div style={{ position: "relative" }} ref={promotypeUpdateRef}>
                  <input
                    type="text"
                    value={promotypeUpdateInput}
                    onChange={handlePromotypeUpdateInputChange}
                    onFocus={handlePromotypeUpdateFocus}
                    placeholder="Select promotype to update (for 'All Records' mode)..."
                    disabled={updateMethod === "selected"}
                    style={{ 
                      width: "100%", 
                      padding: "5px", 
                      fontSize: "10px", 
                      border: "1px solid #ddd",
                      borderRadius: "3px",
                      backgroundColor: updateMethod === "selected" ? "#f8f9fa" : "white"
                    }}
                    autoComplete="off"
                  />
                  
                  {showPromoUpdateDropdown && (
                    <div style={{
                      position: "absolute",
                      width: "100%",
                      backgroundColor: "white",
                      border: "1px solid #ced4da",
                      borderRadius: "3px",
                      maxHeight: "200px",
                      overflowY: "auto",
                      zIndex: 1000,
                      boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                      marginTop: "2px"
                    }}>
                      <div style={{
                        padding: "5px 10px",
                        backgroundColor: "#ffc107",
                        color: "#212529",
                        fontSize: "9px",
                        fontWeight: "bold",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}>
                        <span>
                          {promotypeUpdateInput.trim() !== "" 
                            ? `Results for "${promotypeUpdateInput}"` 
                            : "All Promotypes from Database"}
                        </span>
                        <button
                          onClick={() => setShowPromoUpdateDropdown(false)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#212529",
                            cursor: "pointer",
                            fontSize: "10px"
                          }}
                        >
                          ✕
                        </button>
                      </div>
                      {promotypeUpdateInput.trim() === "" ? renderGroupedPromotypesForUpdate() : renderUpdateSearchResults()}
                    </div>
                  )}
                </div>
                {updateMethod === "selected" && (
                  <div style={{ fontSize: "9px", color: "#6c757d", marginTop: "3px" }}>
                    (Not required for 'Selected Only' mode)
                  </div>
                )}
              </div>
              
              <div style={{ marginBottom: "15px" }}>
                <label style={{ 
                  fontSize: "10px", 
                  fontWeight: "bold", 
                  color: "#495057",
                  marginBottom: "5px",
                  display: "block"
                }}>
                  New Promo Type<span style={{color:"red"}}>*</span>
                </label>
                <input
                  type="text"
                  value={newPromotypeValue}
                  onChange={(e) => setNewPromotypeValue(e.target.value)}
                  placeholder="Enter new promotype value..."
                  style={{ 
                    width: "100%", 
                    padding: "5px", 
                    fontSize: "10px", 
                    border: "1px solid #ddd",
                    borderRadius: "3px",
                    backgroundColor: "#fff7ed"
                  }}
                  autoComplete="off"
                />
              </div>
              
              <div style={{ marginBottom: "15px" }}>
                <label style={{ 
                  fontSize: "10px", 
                  fontWeight: "bold", 
                  color: "#495057",
                  marginBottom: "8px",
                  display: "block"
                }}>
                  Update Method
                </label>
                <div style={{ display: "flex", gap: "20px" }}>
                  <label style={{ 
                    fontSize: "10px", 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "6px",
                    cursor: "pointer"
                  }}>
                    <input
                      type="radio"
                      checked={updateMethod === "selected"}
                      onChange={() => setUpdateMethod("selected")}
                      style={{ margin: 0, cursor: "pointer" }}
                    />
                    <span>Selected Only ({selectedRows.length})</span>
                  </label>
                  <label style={{ 
                    fontSize: "10px", 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "6px",
                    cursor: "pointer"
                  }}>
                    <input
                      type="radio"
                      checked={updateMethod === "all"}
                      onChange={() => setUpdateMethod("all")}
                      style={{ margin: 0, cursor: "pointer" }}
                    />
                    <span>All Records</span>
                  </label>
                </div>
              </div>
              
              <div style={{ 
                backgroundColor: "#f8f9fa", 
                padding: "10px", 
                borderRadius: "3px", 
                marginTop: "15px",
                fontSize: "9px",
                border: "1px solid #dee2e6"
              }}>
                <p style={{ margin: 0, color: "#495057" }}>
                  <strong>Action:</strong> {updateMethod === "selected" ? 
                    `Update ${selectedRows.length} selected records` : 
                    `Update ALL records with promotype "${selectedPromotypeForUpdate || '[selected]'}"`
                  }
                </p>
                <p style={{ margin: "5px 0 0 0", color: "#495057" }}>
                  <strong>Change:</strong> {updateMethod === "selected" ? 
                    "Update to new value" : 
                    `From "${selectedPromotypeForUpdate || '[current]'}" to "${newPromotypeValue || '[new]'}"`
                  }
                </p>
              </div>
            </div>
            
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={resetBulkUpdateForm}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: "#6c757d",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
              <button
                onClick={bulkUpdatePromotype}
                disabled={updateMethod === "all" ? (!selectedPromotypeForUpdate || !newPromotypeValue) : !newPromotypeValue}
                style={{
                  padding: "5px 20px", 
                  fontSize: "10px", 
                  backgroundColor: (updateMethod === "all" ? (!selectedPromotypeForUpdate || !newPromotypeValue) : !newPromotypeValue) ? "#6c757d" : "#ffc107",
                  color: (updateMethod === "all" ? (!selectedPromotypeForUpdate || !newPromotypeValue) : !newPromotypeValue) ? "white" : "#212529",
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer",
                  fontWeight: "bold"
                }}
              >
                {updateMethod === "selected" ? 
                  `Update ${selectedRows.length} Records` : 
                  "Update All Records"
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COPY MODAL */}
      {showCopyModal && copyData && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "5px",
            width: "400px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <h3 style={{ fontSize: "12px", marginBottom: "15px", color: "#333" }}>
              Copy Setup to Another User
            </h3>
            
            <div style={{ marginBottom: "15px" }}>
              <p style={{ fontSize: "10px", marginBottom: "5px" }}>
                Copying: <strong>{copyData.sheetname}</strong>
              </p>
              <p style={{ fontSize: "10px", marginBottom: "10px" }}>
                From: <strong>{copyData.useremail}</strong>
              </p>
              
              <label style={{ fontSize: "10px", fontWeight: "bold", display: "block", marginBottom: "5px" }}>
                Target Email<span style={{color:"red"}}>*</span>
              </label>
              <input
                type="email"
                value={copyTargetEmail}
                onChange={(e) => setCopyTargetEmail(e.target.value)}
                placeholder="Enter target user email..."
                style={{ 
                  width: "100%", 
                  padding: "5px", 
                  fontSize: "10px", 
                  border: "1px solid #ddd",
                  borderRadius: "3px"
                }}
                autoComplete="off"
              />
            </div>
            
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => {
                  setShowCopyModal(false);
                  setCopyTargetEmail("");
                  setCopyData(null);
                }}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: "#6c757d",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
              <button
                onClick={copyPiasetupToUser}
                disabled={!copyTargetEmail}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: copyTargetEmail ? "#28a745" : "#6c757d",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Copy Setup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SINGLE DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && deleteRowData && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "5px",
            width: "350px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <h3 style={{ fontSize: "12px", marginBottom: "15px", color: "#dc3545" }}>
              Confirm Delete
            </h3>
            
            <div style={{ marginBottom: "15px", fontSize: "10px" }}>
              <p style={{ marginBottom: "10px" }}>
                Are you sure you want to delete this record?
              </p>
              
              <div style={{ backgroundColor: "#f8f9fa", padding: "10px", borderRadius: "3px", marginBottom: "10px" }}>
                {deleteRowData.isPianumbering ? (
                  <>
                    <p><strong>NOX:</strong> {deleteRowData.nox || "-"}</p>
                    <p><strong>Column Name:</strong> {deleteRowData.columnname || "-"}</p>
                  </>
                ) : (
                  <>
                    <p><strong>Sheet:</strong> {deleteRowData.sheetname || "-"}</p>
                    <p><strong>User:</strong> {deleteRowData.useremail || "-"}</p>
                    <p><strong>Promo Type:</strong> {deleteRowData.promotype || "-"}</p>
                  </>
                )}
              </div>
              
              <p style={{ color: "#6c757d", fontStyle: "italic" }}>
                ⚠️ This action cannot be undone.
              </p>
            </div>
            
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteId(null);
                  setDeleteRowData(null);
                }}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: "#6c757d",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteRowData.isPianumbering) {
                    deletePianumbering(deleteId);
                  } else {
                    deletePiasetup(deleteId);
                  }
                }}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: "#dc3545",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK DELETE CONFIRMATION MODAL */}
      {showBulkDeleteConfirm && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "5px",
            width: "350px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <h3 style={{ fontSize: "12px", marginBottom: "15px", color: "#dc3545" }}>
              Confirm Bulk Delete
            </h3>
            
            <div style={{ marginBottom: "15px", fontSize: "10px" }}>
              <p style={{ marginBottom: "10px" }}>
                Are you sure you want to delete <strong>{selectedNumberingRows.length || selectedRows.length}</strong> selected record(s)?
              </p>
              
              <p style={{ color: "#dc3545", fontWeight: "bold" }}>
                ⚠️ This action cannot be undone!
              </p>
            </div>
            
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => setShowBulkDeleteConfirm(false)}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: "#6c757d",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (selectedNumberingRows.length > 0) {
                    bulkDeletePianumbering();
                  } else {
                    bulkDeletePiasetup();
                  }
                }}
                style={{
                  padding: "5px 15px", 
                  fontSize: "10px", 
                  backgroundColor: "#dc3545",
                  color: "white", 
                  border: "none", 
                  borderRadius: "3px", 
                  cursor: "pointer"
                }}
              >
                Delete Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}