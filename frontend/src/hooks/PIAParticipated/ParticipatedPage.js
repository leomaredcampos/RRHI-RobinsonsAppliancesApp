// ParticipatedPage.js - Main page para sa Participated feature
import React, { useState } from "react";
import useParticipated from "./useParticipated";

// ==========================
// MESSAGE BOX COMPONENT
// ==========================
const MessageBox = ({ message, type = "info", onClose }) => {
  const typeStyles = {
    info: { bg: '#dbeafe', border: '#93c5fd', text: '#1e40af', icon: 'ℹ️' },
    success: { bg: '#d1fae5', border: '#6ee7b7', text: '#065f46', icon: '✅' },
    warning: { bg: '#fef3c7', border: '#fcd34d', text: '#92400e', icon: '⚠️' },
    error: { bg: '#fee2e2', border: '#fca5a5', text: '#991b1b', icon: '❌' }
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <div style={{
      position: 'fixed', top: '20px', right: '20px', background: style.bg,
      border: `1px solid ${style.border}`, borderRadius: '8px', padding: '16px',
      minWidth: '300px', maxWidth: '400px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 9999, animation: 'slideIn 0.3s ease-out',
      display: 'flex', alignItems: 'flex-start', gap: '12px'
    }}>
      <div style={{ fontSize: '18px', flexShrink: 0 }}>{style.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: style.text, marginBottom: '4px' }}>
          {type === 'success' ? 'Success' : type === 'warning' ? 'Warning' : 'Notification'}
        </div>
        <div style={{ fontSize: '13px', color: style.text, opacity: 0.9, lineHeight: '1.4' }}>
          {message}
        </div>
      </div>
      <button onClick={onClose} style={{
        background: 'transparent', border: 'none', color: style.text, cursor: 'pointer',
        fontSize: '18px', padding: '0', opacity: 0.7, flexShrink: 0,
        width: '20px', height: '20px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', borderRadius: '4px'
      }}
      onMouseEnter={e => e.currentTarget.style.opacity = '1'}
      onMouseLeave={e => e.currentTarget.style.opacity = '0.7'}>
        ×
      </button>
    </div>
  );
};

export default function ParticipatedPage({ onBack }) {
  const {
    formData,
    gridData,
    loading,
    selectedRows,
    editingId,
    addNewRecord,
    updateRecord,
    deleteSelected,
    handleInputChange,
    handleEdit,
    handleRowSelect,
    handleSelectAll,
    clearSelection,
    clearForm
  } = useParticipated();

  const [searchTerm, setSearchTerm] = useState("");
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageBoxContent, setMessageBoxContent] = useState({ message: "", type: "info" });

  // Filter grid data based on search term
  const filteredGridData = gridData.filter(row => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (row.columnname && row.columnname.toLowerCase().includes(term)) ||
      (row.mopx && row.mopx.toLowerCase().includes(term)) ||
      (row.descx && row.descx.toLowerCase().includes(term)) ||
      (row.triggeredby && row.triggeredby.toLowerCase().includes(term)) ||
      (row.triggeredby2 && row.triggeredby2.toLowerCase().includes(term)) ||
      (row.arrangex && row.arrangex.toString().toLowerCase().includes(term)) ||
      (row.arrangey && row.arrangey.toString().toLowerCase().includes(term)) ||
      (row.sheetname && row.sheetname.toLowerCase().includes(term)) ||
      (row.conditionx && row.conditionx.toLowerCase().includes(term))
    );
  });

  const showMessage = (message, type = "info") => {
    setMessageBoxContent({ message, type });
    setShowMessageBox(true);
    setTimeout(() => setShowMessageBox(false), 3000);
  };

  const handleAdd = async () => {
    const success = await addNewRecord();
    if (success) {
      showMessage("Record added successfully!", "success");
    }
  };

  const handleUpdate = async () => {
    const success = await updateRecord();
    if (success) {
      showMessage("Record updated successfully!", "success");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedRows.length === 0) {
      showMessage("Please select records to delete", "warning");
      return;
    }
    await deleteSelected();
    clearSelection();
  };

  // Conditionx options
  const conditionOptions = ["", "All"];

  return (
    <div style={{
      maxWidth: '1400px', margin: '20px auto', background: 'white',
      borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af, #3b82f6)', padding: '5px 5px',
        color: 'white', height: '25px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '11px', fontWeight: '600' }}>Participated Configuration</div>
          <div style={{ fontSize: '11px', background: 'rgba(255,255,255,0.2)', padding: '2px 2px', borderRadius: '10px' }}>
            v1.0
          </div>
        </div>
        {onBack && (
          <div onClick={onBack} style={{
            color: 'white', fontSize: '11px', cursor: 'pointer', display: 'flex',
            alignItems: 'center', gap: '2px', fontWeight: '500', padding: '2px 2px',
            borderRadius: '6px', background: 'rgba(255,255,255,0.15)', transition: 'all 0.2s',
            border: '1px solid rgba(255,255,255,0.2)', height: '32px'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
            <span style={{ fontSize: '11px' }}>←</span>
            <span style={{ fontSize: '11px' }}>Back to Operation</span>
          </div>
        )}
      </div>

      {/* BODY */}
      <div style={{ padding: '20px' }}>
        {/* ===== FORM SECTION ===== */}
        <div style={{
          background: '#f9fafb', padding: '12px 16px', borderRadius: '8px',
          border: '1px solid #e5e7eb', marginBottom: '20px'
        }}>
          {/* FIRST ROW - Column Name, MOP, Descx */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 0.3fr 0.3fr 0.3fr',
            gap: '2px',
            marginBottom: '2px'
          }}>
            {/* Column Name - col1 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Column Name *
              </label>
              <input
                type="text"
                name="columnname"
                value={formData.columnname}
                onChange={handleInputChange}
                placeholder="e.g., c247"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* MOP - col2 (TEXT INPUT na lang) */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                MOP *
              </label>
              <input
                type="text"
                name="mopx"
                value={formData.mopx}
                onChange={handleInputChange}
                placeholder="e.g., 6 mos. Financing"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Descx - col3 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Description
              </label>
              <input
                type="text"
                name="descx"
                value={formData.descx}
                onChange={handleInputChange}
                placeholder="e.g., Item, Extended, Addon"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Triggeredby - col4 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Triggered By
              </label>
              <input
                type="text"
                name="triggeredby"
                value={formData.triggeredby}
                onChange={handleInputChange}
                placeholder="e.g., c265"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Triggeredby2 - col5 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Triggered By 2
              </label>
              <input
                type="text"
                name="triggeredby2"
                value={formData.triggeredby2}
                onChange={handleInputChange}
                placeholder="e.g., c236"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Arrangex - col6 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Arrange X
              </label>
              <input
                type="number"
                name="arrangex"
                value={formData.arrangex}
                onChange={handleInputChange}
                placeholder="1"
                min="1"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* SECOND ROW - Arrangey, Sheetname, Conditionx + Buttons */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 0.3fr 0.3fr 0.3fr',
            gap: '12px'
          }}>
            {/* Arrangey - col1 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Arrange Y
              </label>
              <input
                type="text"
                name="arrangey"
                value={formData.arrangey}
                onChange={handleInputChange}
                placeholder="e.g., 2"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Sheetname - col2 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Sheet Name
              </label>
              <input
                type="text"
                name="sheetname"
                value={formData.sheetname}
                onChange={handleInputChange}
                placeholder="e.g., ACER"
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Conditionx - col3 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                Condition
              </label>
              <select
                name="conditionx"
                value={formData.conditionx}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                  borderRadius: '4px', height: '28px', boxSizing: 'border-box', backgroundColor: 'white' }}
              >
                {conditionOptions.map(opt => (
                  <option key={opt} value={opt}>{opt || '(none)'}</option>
                ))}
              </select>
            </div>

            {/* Clear button - col4 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px', opacity: 0 }}>
                Hidden
              </label>
              <button
                onClick={clearForm}
                style={{
                  width: '100%', padding: '4px 0', background: 'white', color: '#6b7280',
                  border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer',
                  fontSize: '11px', height: '28px', transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                Clear
              </button>
            </div>

            {/* Add button - col5 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px', opacity: 0 }}>
                Hidden
              </label>
              <button
                onClick={handleAdd}
                disabled={!formData.columnname || !formData.mopx || editingId !== null}
                style={{
                  width: '100%', padding: '4px 0',
                  background: (!formData.columnname || !formData.mopx || editingId !== null) ? '#9ca3af' : '#10b981',
                  color: 'white', border: 'none', borderRadius: '4px',
                  cursor: (!formData.columnname || !formData.mopx || editingId !== null) ? 'not-allowed' : 'pointer',
                  fontSize: '11px', fontWeight: '500', height: '28px', transition: 'all 0.2s'
                }}
              >
                Add
              </button>
            </div>

            {/* Update button - col6 */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px', opacity: 0 }}>
                Hidden
              </label>
              <button
                onClick={handleUpdate}
                disabled={!formData.columnname || !formData.mopx || editingId === null}
                style={{
                  width: '100%', padding: '4px 0',
                  background: (!formData.columnname || !formData.mopx || editingId === null) ? '#9ca3af' : '#f59e0b',
                  color: 'white', border: 'none', borderRadius: '4px',
                  cursor: (!formData.columnname || !formData.mopx || editingId === null) ? 'not-allowed' : 'pointer',
                  fontSize: '11px', fontWeight: '500', height: '28px', transition: 'all 0.2s'
                }}
              >
                Update
              </button>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS AND SEARCH */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => handleSelectAll(filteredGridData.map(r => r.id), selectedRows.length !== filteredGridData.length)}
              style={{
                padding: '2px 2px', background: '#3b82f6', color: 'white', border: 'none',
                borderRadius: '2px', cursor: 'pointer', fontSize: '11px', height: '25px'
              }}
            >
              {selectedRows.length === filteredGridData.length && filteredGridData.length > 0 ? 'Deselect All' : 'Select All'}
            </button>
            <button
              onClick={handleDeleteSelected}
              disabled={selectedRows.length === 0}
              style={{
                padding: '4px 2px', background: selectedRows.length === 0 ? '#9ca3af' : '#dc3545',
                color: 'white', border: 'none', borderRadius: '4px',
                cursor: selectedRows.length === 0 ? 'not-allowed' : 'pointer', fontSize: '11px', height: '28px'
              }}
            >
              Delete Selected ({selectedRows.length})
            </button>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="text" placeholder="Search records..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '200px', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
            />
            <span style={{ fontSize: '10px', color: '#6b7280' }}>
              {filteredGridData.length} / {gridData.length}
            </span>
          </div>
        </div>

        {/* GRID SECTION - Fixed height 250px */}
        <div style={{
          border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'auto',
          height: '250px', maxHeight: '250px'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', minWidth: '1200px' }}>
            <thead style={{ background: '#f3f4f6', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
              <tr>
                <th style={{ padding: '2px 2px', textAlign: 'center', width: '30px', background: '#f3f4f6' }}>
                  <input
                    type="checkbox"
                    checked={selectedRows.length === filteredGridData.length && filteredGridData.length > 0}
                    onChange={() => handleSelectAll(filteredGridData.map(r => r.id), selectedRows.length !== filteredGridData.length)}
                    style={{ margin: 0 }}
                  />
                </th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>#</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Column Name</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>MOP</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Description</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Triggered By</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Triggered By 2</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Arrange X</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Arrange Y</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Sheet Name</th>
                <th style={{ padding: '2px 2px', textAlign: 'left', background: '#f3f4f6' }}>Condition</th>
                <th style={{ padding: '2px 2px', textAlign: 'center', background: '#f3f4f6' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="12" style={{ padding: '2px', textAlign: 'center', color: '#6b7280' }}>Loading...</td></tr>
              ) : filteredGridData.length === 0 ? (
                <tr><td colSpan="12" style={{ padding: '2px', textAlign: 'center', color: '#6b7280' }}>No records found</td></tr>
              ) : (
                filteredGridData.map((row, index) => (
                  <tr key={row.id || index} style={{ borderBottom: '1px solid #f3f4f6' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '2px 2px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(row.id)}
                        onChange={() => handleRowSelect(row.id)}
                        style={{ margin: 0 }}
                      />
                    </td>
                    <td style={{ padding: '2px 2px' }}>{index + 1}</td>
                    <td style={{ padding: '2px 2px' }}>{row.columnname}</td>
                    <td style={{ padding: '2px 2px' }}>{row.mopx}</td>
                    <td style={{ padding: '2px 2px' }}>{row.descx}</td>
                    <td style={{ padding: '2px 2px' }}>{row.triggeredby}</td>
                    <td style={{ padding: '2px 2px' }}>{row.triggeredby2}</td>
                    <td style={{ padding: '2px 2px' }}>{row.arrangex}</td>
                    <td style={{ padding: '2px 2px' }}>{row.arrangey}</td>
                    <td style={{ padding: '2px 2px' }}>{row.sheetname}</td>
                    <td style={{ padding: '2px 2px' }}>{row.conditionx}</td>
                    <td style={{ padding: '2px 2px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleEdit(row)}
                        style={{
                          padding: '2px 2px', background: '#17a2b8', color: 'white', border: 'none',
                          borderRadius: '4px', cursor: 'pointer', fontSize: '10px', fontWeight: '500',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#138496'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#17a2b8'; e.currentTarget.style.transform = 'scale(1)'; }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER INFO */}
        <div style={{ marginTop: '12px', fontSize: '10px', color: '#6b7280', textAlign: 'right' }}>
          * Required fields
        </div>
      </div>

      {/* MESSAGE BOX */}
      {showMessageBox && (
        <MessageBox
          message={messageBoxContent.message}
          type={messageBoxContent.type}
          onClose={() => setShowMessageBox(false)}
        />
      )}

      <style jsx>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}