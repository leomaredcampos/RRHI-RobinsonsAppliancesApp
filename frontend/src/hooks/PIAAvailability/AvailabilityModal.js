// AvailabilityModal.js - Modal component para sa Availability feature
import React, { useState, useEffect } from "react";

const purposeOptions = [
  "Trigger",
  "month indicator",
  "excluded",
  "control"
];

export default function AvailabilityModal({
  isOpen = false,
  onClose,
  onSave,
  initialData = null,
  isSaving = false
}) {
  const [formData, setFormData] = useState({
    columnname: "",
    mopx: "",
    purposex: "",
    notapplied: "",
    appliedto: "",
    stoperx: ""
  });

  // Kapag nagbago ang initialData (e.g., for editing), i-populate ang form
  useEffect(() => {
    if (initialData) {
      setFormData({
        columnname: initialData.columnname || "",
        mopx: initialData.mopx || "",
        purposex: initialData.purposex || "",
        notapplied: initialData.notapplied || "",
        appliedto: initialData.appliedto || "",
        stoperx: initialData.stoperx || ""
      });
    } else {
      // Reset form para sa bagong record
      setFormData({
        columnname: "",
        mopx: "",
        purposex: "",
        notapplied: "",
        appliedto: "",
        stoperx: ""
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (!formData.columnname || !formData.mopx) {
      alert("Please fill in Column Name and Mode of Payment");
      return;
    }
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        width: '600px',
        maxWidth: '90%',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
      }}>
        {/* Header */}
        <div style={{
          padding: '12px 20px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#f9fafb'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#374151', margin: 0 }}>
            {initialData ? 'Edit Availability Record' : 'Add New Availability Record'}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: '#6b7280',
              lineHeight: 1,
              padding: '0 4px'
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
              Column Name *
            </label>
            <input
              type="text"
              name="columnname"
              value={formData.columnname}
              onChange={handleChange}
              placeholder="e.g., c247"
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
              Mode of Payment *
            </label>
            <input
              type="text"
              name="mopx"
              value={formData.mopx}
              onChange={handleChange}
              placeholder="e.g., 6 mos. Financing"
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
              Purpose
            </label>
            <select
              name="purposex"
              value={formData.purposex}
              onChange={handleChange}
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                backgroundColor: 'white'
              }}
            >
              <option value="">Select purpose</option>
              {purposeOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
              Not Applied To
            </label>
            <input
              type="text"
              name="notapplied"
              value={formData.notapplied}
              onChange={handleChange}
              placeholder="e.g., Financing"
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
              Applied To
            </label>
            <input
              type="text"
              name="appliedto"
              value={formData.appliedto}
              onChange={handleChange}
              placeholder="e.g., Regular - Depletion"
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '4px' }}>
              Stop When
            </label>
            <input
              type="text"
              name="stoperx"
              value={formData.stoperx}
              onChange={handleChange}
              placeholder="e.g., c247"
              disabled={isSaving}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 20px',
          borderTop: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px'
        }}>
          <button
            onClick={onClose}
            disabled={isSaving}
            style={{
              padding: '6px 12px',
              background: 'white',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              fontSize: '11px',
              fontWeight: '500'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!formData.columnname || !formData.mopx || isSaving}
            style={{
              padding: '6px 16px',
              background: (!formData.columnname || !formData.mopx || isSaving) ? '#9ca3af' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: (!formData.columnname || !formData.mopx || isSaving) ? 'not-allowed' : 'pointer',
              fontSize: '11px',
              fontWeight: '500'
            }}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}