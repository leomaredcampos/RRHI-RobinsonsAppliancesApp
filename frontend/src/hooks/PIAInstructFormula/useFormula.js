// useFormula.js - Custom hook para sa Formula feature
import { useState, useEffect } from "react";
import API_CONFIG from '../../../config/api.config';

const BACKEND_URL = API_CONFIG.getBaseUrl();

export default function useFormula() {
  const [formData, setFormData] = useState({
    descx: "",
    operationx: ""
  });

  const [gridData, setGridData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [writerEmail, setWriterEmail] = useState("");
  const [editingId, setEditingId] = useState(null);

  // ========== GET WRITER EMAIL ==========
  useEffect(() => {
    const getWriterEmail = () => {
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
      
      const finalEmail = savedEmail || emailFromUserInfo || topBarEmail || 
        "Leomared.Campos@robinsonsappliances.com.ph";
      
      setWriterEmail(finalEmail);
    };
    
    getWriterEmail();
  }, []);

  // ========== FETCH DATA ==========
  const fetchFormulaData = async () => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${BACKEND_URL}/api/pia-formula`, {
        signal: controller.signal,
        headers: { "x-writer-email": writerEmail }
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const responseData = await response.json();
        setGridData(Array.isArray(responseData.data) ? responseData.data : []);
      } else {
        console.warn("Failed to fetch formula data");
        setGridData([]);
      }
    } catch (error) {
      console.warn("Fetch formula error:", error.message);
      setGridData([]);
    } finally {
      setLoading(false);
    }
  };

  // ========== ADD NEW RECORD ==========
  const addNewRecord = async () => {
    if (!formData.descx || !formData.operationx) {
      alert("Please fill in Description and Operation");
      return false;
    }

    try {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const payload = {
        ...formData,
        writeremail: writerEmail,
        writemade: "Insertion"
      };

      const response = await fetch(`${BACKEND_URL}/api/pia-formula`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const result = await response.json();
        alert(result.message || "Record added successfully!");
        
        setFormData({ descx: "", operationx: "" });
        setEditingId(null);
        await fetchFormulaData();
        return true;
      } else {
        const errorText = await response.text();
        alert(`Add failed: ${errorText}`);
        return false;
      }
    } catch (error) {
      alert(`Add operation error: ${error.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ========== UPDATE RECORD ==========
  const updateRecord = async () => {
    if (!editingId) {
      alert("No record selected for update");
      return false;
    }
    if (!formData.descx || !formData.operationx) {
      alert("Please fill in Description and Operation");
      return false;
    }

    try {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const payload = {
        ...formData,
        writeremail: writerEmail,
        writemade: "Update"
      };

      const response = await fetch(`${BACKEND_URL}/api/pia-formula/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const result = await response.json();
        alert(result.message || "Record updated successfully!");
        
        setFormData({ descx: "", operationx: "" });
        setEditingId(null);
        await fetchFormulaData();
        return true;
      } else {
        const errorText = await response.text();
        alert(`Update failed: ${errorText}`);
        return false;
      }
    } catch (error) {
      alert(`Update error: ${error.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ========== DELETE SELECTED ==========
  const deleteSelected = async () => {
    if (selectedRows.length === 0) {
      alert("Please select records to delete");
      return;
    }

    if (!window.confirm(`Delete ${selectedRows.length} record(s)?`)) return;

    try {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${BACKEND_URL}/api/pia-formula`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({ 
          ids: selectedRows,
          writeremail: writerEmail,
          writemade: "deleted"
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const result = await response.json();
        alert(result.message || "Deleted successfully!");
        setSelectedRows([]);
        await fetchFormulaData();
      } else {
        const errorText = await response.text();
        alert(`Delete failed: ${errorText}`);
      }
    } catch (error) {
      alert(`Delete error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ========== HANDLE INPUT CHANGE ==========
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ========== EDIT RECORD ==========
  const handleEdit = (row) => {
    setFormData({
      descx: row.descx || "",
      operationx: row.operationx || ""
    });
    setEditingId(row.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ========== ROW SELECTION ==========
  const handleRowSelect = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (visibleIds, shouldSelect) => {
    if (shouldSelect) {
      const newSelected = [...selectedRows];
      visibleIds.forEach(id => {
        if (!newSelected.includes(id)) {
          newSelected.push(id);
        }
      });
      setSelectedRows(newSelected);
    } else {
      setSelectedRows(selectedRows.filter(id => !visibleIds.includes(id)));
    }
  };

  const clearSelection = () => setSelectedRows([]);
  
  const clearForm = () => {
    setFormData({ descx: "", operationx: "" });
    setEditingId(null);
  };

  // ========== LOAD DATA ON MOUNT ==========
  useEffect(() => {
    if (writerEmail) {
      fetchFormulaData();
    }
  }, [writerEmail]);

  return {
    formData,
    gridData,
    loading,
    selectedRows,
    editingId,
    fetchFormulaData,
    addNewRecord,
    updateRecord,
    deleteSelected,
    handleInputChange,
    handleEdit,
    handleRowSelect,
    handleSelectAll,
    clearSelection,
    clearForm
  };
}