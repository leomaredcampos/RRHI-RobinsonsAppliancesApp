// useParticipated.js - Custom hook para sa Participated feature
import { useState, useEffect } from "react";
import API_CONFIG from '../../../config/api.config';

const BACKEND_URL = API_CONFIG.getBaseUrl();

export default function useParticipated() {
  const [formData, setFormData] = useState({
    columnname: "",
    mopx: "",
    descx: "",
    triggeredby: "",
    triggeredby2: "",
    arrangex: "",
    arrangey: "",
    sheetname: "",
    conditionx: ""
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
  const fetchParticipatedData = async () => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${BACKEND_URL}/api/pia-participated`, {
        signal: controller.signal,
        headers: { "x-writer-email": writerEmail }
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const responseData = await response.json();
        setGridData(Array.isArray(responseData.data) ? responseData.data : []);
      } else {
        console.warn("Failed to fetch participated data");
        setGridData([]);
      }
    } catch (error) {
      console.warn("Fetch participated error:", error.message);
      setGridData([]);
    } finally {
      setLoading(false);
    }
  };

  // ========== ADD NEW RECORD ==========
  const addNewRecord = async () => {
    if (!formData.columnname || !formData.mopx) {
      alert("Please fill in Column Name and MOP");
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

      const response = await fetch(`${BACKEND_URL}/api/pia-participated`, {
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
        
        // Reset form
        setFormData({
          columnname: "",
          mopx: "",
          descx: "",
          triggeredby: "",
          triggeredby2: "",
          arrangex: "",
          arrangey: "",
          sheetname: "",
          conditionx: ""
        });
        setEditingId(null);
        
        // Refresh data
        await fetchParticipatedData();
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
    if (!formData.columnname || !formData.mopx) {
      alert("Please fill in Column Name and MOP");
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

      const response = await fetch(`${BACKEND_URL}/api/pia-participated/${editingId}`, {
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
        
        // Reset form
        setFormData({
          columnname: "",
          mopx: "",
          descx: "",
          triggeredby: "",
          triggeredby2: "",
          arrangex: "",
          arrangey: "",
          sheetname: "",
          conditionx: ""
        });
        setEditingId(null);
        
        // Refresh data
        await fetchParticipatedData();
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

      const response = await fetch(`${BACKEND_URL}/api/pia-participated`, {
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
        await fetchParticipatedData();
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
      columnname: row.columnname || "",
      mopx: row.mopx || "",
      descx: row.descx || "",
      triggeredby: row.triggeredby || "",
      triggeredby2: row.triggeredby2 || "",
      arrangex: row.arrangex || "",
      arrangey: row.arrangey || "",
      sheetname: row.sheetname || "",
      conditionx: row.conditionx || ""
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
    setFormData({
      columnname: "",
      mopx: "",
      descx: "",
      triggeredby: "",
      triggeredby2: "",
      arrangex: "",
      arrangey: "",
      sheetname: "",
      conditionx: ""
    });
    setEditingId(null);
  };

  // ========== LOAD DATA ON MOUNT ==========
  useEffect(() => {
    if (writerEmail) {
      fetchParticipatedData();
    }
  }, [writerEmail]);

  return {
    formData,
    gridData,
    loading,
    selectedRows,
    writerEmail,
    editingId,
    fetchParticipatedData,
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