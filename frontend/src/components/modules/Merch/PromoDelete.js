"use client";

import React, { useState, useEffect } from "react";

const BACKEND_URL = "";

export default function PromoDelete({ onBack, userInfo }) {
  const [email, setEmail] = useState("");
  const [promoNo, setPromoNo] = useState("");
  const [promoType, setPromoType] = useState("");
  const [sheetname, setSheetname] = useState("");
  
  const [promoTypeOptions, setPromoTypeOptions] = useState([]);
  const [sheetnameOptions, setSheetnameOptions] = useState([]);
  
  const [promoExists, setPromoExists] = useState(false);
  const [canClick, setCanClick] = useState(true);
  const [clickCount, setClickCount] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // success, error, info

  useEffect(() => {
    const userEmail = userInfo?.EmailAddress || localStorage.getItem("email") || "";
    setEmail(userEmail);
    
    if (userEmail) {
      fetchPromoTypes(userEmail);
      checkClickLimit(userEmail);
    }
  }, [userInfo]);

  useEffect(() => {
    if (email && promoType) {
      fetchSheetnames(email, promoType);
    } else {
      setSheetnameOptions([]);
      setSheetname("");
    }
  }, [promoType]);

  useEffect(() => {
    if (promoNo && promoType && sheetname) {
      checkPromoExists();
    } else {
      setPromoExists(false);
    }
  }, [promoNo, promoType, sheetname]);

  const fetchPromoTypes = async (userEmail) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/promo-types?email=${encodeURIComponent(userEmail)}`);
      const data = await response.json();
      if (data.success) {
        setPromoTypeOptions(data.options || []);
      }
    } catch (error) {
      console.error("Error fetching promo types:", error);
    }
  };

  const fetchSheetnames = async (userEmail, promotype) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/sheetnames?email=${encodeURIComponent(userEmail)}&promotype=${encodeURIComponent(promotype)}`);
      const data = await response.json();
      if (data.success) {
        setSheetnameOptions(data.options || []);
      }
    } catch (error) {
      console.error("Error fetching sheetnames:", error);
    }
  };

  const checkPromoExists = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/check-promo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promono: promoNo, promotype: promoType, sheetname })
      });
      const data = await response.json();
      if (data.success) {
        setPromoExists(data.exists);
      }
    } catch (error) {
      console.error("Error checking promo:", error);
      setPromoExists(false);
    }
  };

  const checkClickLimit = async (userEmail) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/check-click-limit?email=${encodeURIComponent(userEmail)}`);
      const data = await response.json();
      if (data.success) {
        setCanClick(data.canClick);
        setClickCount(data.currentCount);
      }
    } catch (error) {
      console.error("Error checking click limit:", error);
    }
  };

  const incrementClick = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/increment-click`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (data.success) {
        await checkClickLimit(email);
      }
    } catch (error) {
      console.error("Error incrementing click:", error);
    }
  };

  const handleDeactivate = async () => {
    if (!canClick) {
      setMessage("Daily click limit reached (3 clicks per day)");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/deactivate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promono: promoNo, promotype: promoType, sheetname, email })
      });

      const data = await response.json();

      if (data.success) {
        await incrementClick();
        setMessage("Deactivation succeed");
        setMessageType("success");
        setPromoNo("");
        setPromoType("");
        setSheetname("");
        setPromoExists(false);
      } else {
        setMessage(data.message || "Deactivation failed");
        setMessageType("error");
      }
    } catch (error) {
      setMessage("Error: " + error.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleAllDeactivate = async () => {
    if (!canClick) {
      setMessage("Daily click limit reached (3 clicks per day)");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-delete/all-deactivate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (data.success) {
        await incrementClick();
        setMessage(`All deactivation succeed (${data.rowsAffected} records)`);
        setMessageType("success");
      } else {
        setMessage(data.message || "All deactivation failed");
        setMessageType("error");
      }
    } catch (error) {
      setMessage("Error: " + error.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const isDeactivateDisabled = !promoNo || !promoType || !sheetname || !promoExists || !canClick || loading;
  const isAllDeactivateDisabled = !canClick || loading;

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={{ margin: 0 }}>Promo Deletion</h2>
        <button
          onClick={onBack}
          style={{
            padding: "8px 16px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Back
        </button>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
          Promo No *
        </label>
        <input
          type="text"
          value={promoNo}
          onChange={(e) => setPromoNo(e.target.value)}
          placeholder="Enter promo number"
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #ced4da",
            borderRadius: "4px",
            boxSizing: "border-box"
          }}
        />
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
          Promo Type *
        </label>
        <select
          value={promoType}
          onChange={(e) => setPromoType(e.target.value)}
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #ced4da",
            borderRadius: "4px",
            boxSizing: "border-box"
          }}
        >
          <option value="">Select promo type</option>
          {promoTypeOptions.map((opt, idx) => (
            <option key={idx} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
          Sheetname *
        </label>
        <select
          value={sheetname}
          onChange={(e) => setSheetname(e.target.value)}
          disabled={!promoType}
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #ced4da",
            borderRadius: "4px",
            boxSizing: "border-box",
            backgroundColor: !promoType ? "#f0f0f0" : "white"
          }}
        >
          <option value="">Select sheetname</option>
          {sheetnameOptions.map((opt, idx) => (
            <option key={idx} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "15px", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
        <div style={{ fontSize: "12px", color: "#6c757d" }}>
          Click limit: {clickCount}/3 today
        </div>
        {!canClick && (
          <div style={{ fontSize: "12px", color: "#dc3545", marginTop: "5px" }}>
            Daily limit reached. Try again tomorrow.
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <button
          onClick={handleDeactivate}
          disabled={isDeactivateDisabled}
          style={{
            flex: 1,
            padding: "10px",
            backgroundColor: isDeactivateDisabled ? "#e9ecef" : "#dc3545",
            color: isDeactivateDisabled ? "#6c757d" : "white",
            border: "none",
            borderRadius: "4px",
            cursor: isDeactivateDisabled ? "not-allowed" : "pointer",
            fontWeight: "600"
          }}
        >
          {loading ? "Processing..." : "Deactivate"}
        </button>

        <button
          onClick={handleAllDeactivate}
          disabled={isAllDeactivateDisabled}
          style={{
            flex: 1,
            padding: "10px",
            backgroundColor: isAllDeactivateDisabled ? "#e9ecef" : "#dc3545",
            color: isAllDeactivateDisabled ? "#6c757d" : "white",
            border: "none",
            borderRadius: "4px",
            cursor: isAllDeactivateDisabled ? "not-allowed" : "pointer",
            fontWeight: "600"
          }}
        >
          {loading ? "Processing..." : "All Deactivate"}
        </button>
      </div>

      {message && (
        <div
          style={{
            padding: "10px",
            borderRadius: "4px",
            backgroundColor: messageType === "success" ? "#d4edda" : messageType === "error" ? "#f8d7da" : "#d1ecf1",
            color: messageType === "success" ? "#155724" : messageType === "error" ? "#721c24" : "#0c5460",
            border: `1px solid ${messageType === "success" ? "#c3e6cb" : messageType === "error" ? "#f5c6cb" : "#bee5eb"}`
          }}
        >
          {message}
        </div>
      )}
    </div>
  );
}
