// AvailabilityForm.js - Form component para sa Availability feature
import React from "react";

const purposeOptions = [
  "Trigger",
  "month indicator",
  "excluded",
  "control"
];

export default function AvailabilityForm({ 
  formData, 
  onChange, 
  onSave, 
  onClear,
  isSaving = false 
}) {
  return (
    <div style={{
      background: '#f9fafb',
      padding: '10px',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      marginBottom: '20px'
    }}>
      <div style={{ fontSize: '11px', fontWeight: '600', color: '#374151', marginBottom: '11px' }}>
        Add / Edit Availability Record
      </div>
      
      {/* Row 1: Column Name, MOP, Purpose */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '11px', marginBottom: '11px' }}>
        <div>
          <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
            Column Name *
          </label>
          <input
            type="text"
            name="columnname"
            value={formData.columnname || ''}
            onChange={onChange}
            placeholder="e.g., c247"
            disabled={isSaving}
            style={{
              width: '100%',
              padding: '4px 8px',
              fontSize: '11px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              height: '28px',
              boxSizing: 'border-box',
              backgroundColor: isSaving ? '#f3f4f6' : 'white'
            }}
          />
        </div>
        
        <div>
          <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
            Mode of Payment *
          </label>
          <input
            type="text"
            name="mopx"
            value={formData.mopx || ''}
            onChange={onChange}
            placeholder="e.g., 6 mos. Financing"
            disabled={isSaving}
            style={{
              width: '100%',
              padding: '4px 8px',
              fontSize: '11px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              height: '28px',
              boxSizing: 'border-box',
              backgroundColor: isSaving ? '#f3f4f6' : 'white'
            }}
          />
        </div>
        
        <div>
          <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
            Purpose
          </label>
          <select
            name="purposex"
            value={formData.purposex || ''}
            onChange={onChange}
            disabled={isSaving}
            style={{
              width: '100%',
              padding: '4px 8px',
              fontSize: '11px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              height: '28px',
              boxSizing: 'border-box',
              backgroundColor: isSaving ? '#f3f4f6' : 'white'
            }}
          >
            <option value="">Select purpose</option>
            {purposeOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Not Applied To, Applied To, Stop When */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '11px', marginBottom: '5px' }}>
        <div>
          <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
            Not Applied To
          </label>
          <input
            type="text"
            name="notapplied"
            value={formData.notapplied || ''}
            onChange={onChange}
            placeholder="e.g., Financing"
            disabled={isSaving}
            style={{
              width: '100%',
              padding: '4px 8px',
              fontSize: '11px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              height: '28px',
              boxSizing: 'border-box',
              backgroundColor: isSaving ? '#f3f4f6' : 'white'
            }}
          />
        </div>
        
        <div>
          <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
            Applied To
          </label>
          <input
            type="text"
            name="appliedto"
            value={formData.appliedto || ''}
            onChange={onChange}
            placeholder="e.g., Regular - Depletion"
            disabled={isSaving}
            style={{
              width: '100%',
              padding: '4px 8px',
              fontSize: '11px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              height: '28px',
              boxSizing: 'border-box',
              backgroundColor: isSaving ? '#f3f4f6' : 'white'
            }}
          />
        </div>
        
        <div>
          <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
            Stop When
          </label>
          <input
            type="text"
            name="stoperx"
            value={formData.stoperx || ''}
            onChange={onChange}
            placeholder="e.g., c247"
            disabled={isSaving}
            style={{
              width: '100%',
              padding: '4px 8px',
              fontSize: '11px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              height: '28px',
              boxSizing: 'border-box',
              backgroundColor: isSaving ? '#f3f4f6' : 'white'
            }}
          />
        </div>
      </div>

      {/* FORM BUTTONS */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          onClick={onClear}
          disabled={isSaving}
          style={{
            padding: '4px 11px',
            background: 'white',
            color: '#6b7280',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            cursor: isSaving ? 'not-allowed' : 'pointer',
            fontSize: '11px',
            height: '28px',
            opacity: isSaving ? 0.6 : 1
          }}
          onMouseEnter={e => !isSaving && (e.currentTarget.style.background = '#f9fafb')}
          onMouseLeave={e => !isSaving && (e.currentTarget.style.background = 'white')}
        >
          Clear
        </button>
        <button
          onClick={onSave}
          disabled={!formData.columnname || !formData.mopx || isSaving}
          style={{
            padding: '4px 5px',
            background: (!formData.columnname || !formData.mopx || isSaving) ? '#9ca3af' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: (!formData.columnname || !formData.mopx || isSaving) ? 'not-allowed' : 'pointer',
            fontSize: '11px',
            fontWeight: '500',
            height: '28px'
          }}
        >
          {isSaving ? 'Saving...' : 'Save Record'}
        </button>
      </div>
    </div>
  );
}