// useAvailability.js - Custom hook para sa Availability feature (with Add & Update)
import { useState, useEffect } from "react";

const BACKEND_URL = "http://192.168.100.6:3001";

export default function useAvailability() {
  const [formData, setFormData] = useState({
    columnname: "",
    mopx: "",
    purposex: "",
    notapplied: "",
    appliedto: "",
    stoperx: ""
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
  const fetchAvailabilityData = async () => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${BACKEND_URL}/api/pia-availability`, {
        signal: controller.signal,
        headers: { "x-writer-email": writerEmail }
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const responseData = await response.json();
        setGridData(Array.isArray(responseData.data) ? responseData.data : []);
      } else {
        console.warn("Failed to fetch availability data");
        setGridData([]);
      }
    } catch (error) {
      console.warn("Fetch availability error:", error.message);
      setGridData([]);
    } finally {
      setLoading(false);
    }
  };

  // ========== ADD NEW RECORD (POST) ==========
  const addNewRecord = async () => {
    if (!formData.columnname || !formData.mopx) {
      alert("Please fill in Column Name and Mode of Payment");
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

      const response = await fetch(`${BACKEND_URL}/api/pia-availability`, {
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
        
        // Reset form and clear editingId
        setFormData({
          columnname: "",
          mopx: "",
          purposex: "",
          notapplied: "",
          appliedto: "",
          stoperx: ""
        });
        setEditingId(null);
        
        // Refresh data
        await fetchAvailabilityData();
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

  // ========== UPDATE EXISTING RECORD (PUT) ==========
  const updateCurrentRecord = async () => {
    if (!editingId) {
      alert("No record selected for update");
      return false;
    }
    if (!formData.columnname || !formData.mopx) {
      alert("Please fill in Column Name and Mode of Payment");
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

      const response = await fetch(`${BACKEND_URL}/api/pia-availability/${editingId}`, {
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
        
        // Reset form and clear editingId
        setFormData({
          columnname: "",
          mopx: "",
          purposex: "",
          notapplied: "",
          appliedto: "",
          stoperx: ""
        });
        setEditingId(null);
        
        // Refresh data
        await fetchAvailabilityData();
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

  // ========== DELETE SELECTED (soft delete) ==========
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

      const response = await fetch(`${BACKEND_URL}/api/pia-availability`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-writer-email": writerEmail
        },
        body: JSON.stringify({ 
          ids: selectedRows,
          writeremail: writerEmail,
          writemade: "Deleted"
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const result = await response.json();
        alert(result.message || "Deleted successfully!");
        setSelectedRows([]);
        await fetchAvailabilityData();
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
      purposex: row.purposex || "",
      notapplied: row.notapplied || "",
      appliedto: row.appliedto || "",
      stoperx: row.stoperx || ""
    });
    setEditingId(row.id);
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
      purposex: "",
      notapplied: "",
      appliedto: "",
      stoperx: ""
    });
    setEditingId(null);
  };

  // ========== LOAD DATA ON MOUNT ==========
  useEffect(() => {
    if (writerEmail) {
      fetchAvailabilityData();
    }
  }, [writerEmail]);

  return {
    formData,
    gridData,
    loading,
    selectedRows,
    writerEmail,
    editingId,
    setFormData,
    fetchAvailabilityData,
    addNewRecord,
    updateCurrentRecord,
    deleteSelected,
    handleInputChange,
    handleEdit,
    handleRowSelect,
    handleSelectAll,
    clearSelection,
    clearForm
  };
}