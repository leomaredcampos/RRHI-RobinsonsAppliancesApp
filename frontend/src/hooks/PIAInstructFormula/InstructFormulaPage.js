// InstructFormulaPage.js - Main page para sa Instruct & Formula
import React, { useState } from "react";
import useInstruct from "./useInstruct";
import useFormula from "./useFormula";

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
      position: 'fixed', top: '5px', right: '20px', background: style.bg,
      border: `1px solid ${style.border}`, borderRadius: '8px', padding: '16px',
      minWidth: '300px', maxWidth: '400px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 9999, animation: 'slideIn 0.3s ease-out',
      display: 'flex', alignItems: 'flex-start', gap: '12px'
    }}>
      <div style={{ fontSize: '11px', flexShrink: 0 }}>{style.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: style.text, marginBottom: '4px' }}>
          {type === 'success' ? 'Success' : type === 'warning' ? 'Warning' : 'Notification'}
        </div>
        <div style={{ fontSize: '11px', color: style.text, opacity: 0.9, lineHeight: '1.4' }}>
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

export default function InstructFormulaPage({ onBack }) {
  // Instruct hook
  const instruct = useInstruct();
  // Formula hook
  const formula = useFormula();

  const [activeTab, setActiveTab] = useState("formula"); // "instruct" or "formula" - formula muna
  const [searchTerm, setSearchTerm] = useState("");
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageBoxContent, setMessageBoxContent] = useState({ message: "", type: "info" });

  const showMessage = (message, type = "info") => {
    setMessageBoxContent({ message, type });
    setShowMessageBox(true);
    setTimeout(() => setShowMessageBox(false), 3000);
  };

  // Filter functions
  const filteredInstructData = instruct.gridData.filter(row => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (row.columnname && row.columnname.toLowerCase().includes(term)) ||
      (row.termsx && row.termsx.toLowerCase().includes(term)) ||
      (row.mopmaster && row.mopmaster.toLowerCase().includes(term))
    );
  });

  const filteredFormulaData = formula.gridData.filter(row => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (row.descx && row.descx.toLowerCase().includes(term)) ||
      (row.operationx && row.operationx.toLowerCase().includes(term))
    );
  });

  // Operation options for formula
  const operationOptions = ["Add", "Minus"];

  return (
    <div style={{
      maxWidth: '1400px', margin: '20px auto', background: 'white',
      borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af, #3b82f6)', padding: '12px 30px',
        color: 'white', height: '25px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '11px', fontWeight: '600' }}>Instruct & Formula Configuration</div>
          <div style={{ fontSize: '10px', background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '10px' }}>
            v1.0
          </div>
        </div>
        {onBack && (
          <div onClick={onBack} style={{
            color: 'white', fontSize: '11px', cursor: 'pointer', display: 'flex',
            alignItems: 'center', gap: '2px', fontWeight: '500', padding: '6px 12px',
            borderRadius: '2px', background: 'rgba(255,255,255,0.15)', transition: 'all 0.2s',
            border: '1px solid rgba(255,255,255,0.2)', height: '32px'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
            <span style={{ fontSize: '11px' }}>←</span>
            <span style={{ fontSize: '11px' }}>Back to Operation</span>
          </div>
        )}
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb', padding: '0 20px' }}>
        <button
          onClick={() => setActiveTab("instruct")}
          style={{
            padding: '10px 20px',
            fontSize: '11px',
            fontWeight: activeTab === "instruct" ? '600' : '400',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === "instruct" ? '2px solid #3b82f6' : '2px solid transparent',
            color: activeTab === "instruct" ? '#3b82f6' : '#6b7280',
            cursor: 'pointer',
            marginBottom: '-2px'
          }}
        >
          Instruct
        </button>
        <button
          onClick={() => setActiveTab("formula")}
          style={{
            padding: '10px 20px',
            fontSize: '11px',
            fontWeight: activeTab === "formula" ? '600' : '400',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === "formula" ? '2px solid #3b82f6' : '2px solid transparent',
            color: activeTab === "formula" ? '#3b82f6' : '#6b7280',
            cursor: 'pointer',
            marginBottom: '-2px'
          }}
        >
          Formula
        </button>
      </div>

      {/* BODY */}
      <div style={{ padding: '20px' }}>
        {/* ===== INSTRUCT SECTION ===== */}
        {activeTab === "instruct" && (
          <>
            {/* FORM SECTION - Instruct */}
            <div style={{
              background: '#f9fafb', padding: '11px 12px', borderRadius: '8px',
              border: '1px solid #e5e7eb', marginBottom: '20px'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 0.5fr 0.3fr 0.3fr 0.3fr',
                gap: '2px'
              }}>
                {/* Column Name */}
                <div>
                  <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                    Column Name *
                  </label>
                  <input
                    type="text"
                    name="columnname"
                    value={instruct.formData.columnname}
                    onChange={instruct.handleInputChange}
                    placeholder="e.g., c236"
                    style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                      borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* Terms X */}
                <div>
                  <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                    Terms X
                  </label>
                  <input
                    type="text"
                    name="termsx"
                    value={instruct.formData.termsx}
                    onChange={instruct.handleInputChange}
                    placeholder="e.g.,  mos. Financing"
                    style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                      borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* MOP Master - TEXT INPUT na, hindi select */}
                <div>
                  <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                    MOP Master
                  </label>
                  <input
                    type="text"
                    name="mopmaster"
                    value={instruct.formData.mopmaster}
                    onChange={instruct.handleInputChange}
                    placeholder="e.g., mopx, mopy, or custom"
                    style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                      borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* Buttons */}
                <div>
                  <label style={{ opacity: 0, fontSize: '10px', display: 'block', marginBottom: '2px' }}>.</label>
                  <button
                    onClick={instruct.clearForm}
                    style={{
                      width: '100%', padding: '4px 0', background: 'white', color: '#6b7280',
                      border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer',
                      fontSize: '11px', height: '28px'
                    }}
                  >
                    Clear
                  </button>
                </div>
                <div>
                  <label style={{ opacity: 0, fontSize: '10px', display: 'block', marginBottom: '2px' }}>.</label>
                  <button
                    onClick={async () => {
                      const success = await instruct.addNewRecord();
                      if (success) showMessage("Record added successfully!", "success");
                    }}
                    disabled={!instruct.formData.columnname || instruct.editingId !== null}
                    style={{
                      width: '100%', padding: '4px 0',
                      background: (!instruct.formData.columnname || instruct.editingId !== null) ? '#9ca3af' : '#10b981',
                      color: 'white', border: 'none', borderRadius: '4px',
                      cursor: (!instruct.formData.columnname || instruct.editingId !== null) ? 'not-allowed' : 'pointer',
                      fontSize: '11px', height: '28px'
                    }}
                  >
                    Add
                  </button>
                </div>
                <div>
                  <label style={{ opacity: 0, fontSize: '10px', display: 'block', marginBottom: '2px' }}>.</label>
                  <button
                    onClick={async () => {
                      const success = await instruct.updateRecord();
                      if (success) showMessage("Record updated successfully!", "success");
                    }}
                    disabled={!instruct.formData.columnname || instruct.editingId === null}
                    style={{
                      width: '100%', padding: '4px 0',
                      background: (!instruct.formData.columnname || instruct.editingId === null) ? '#9ca3af' : '#f59e0b',
                      color: 'white', border: 'none', borderRadius: '4px',
                      cursor: (!instruct.formData.columnname || instruct.editingId === null) ? 'not-allowed' : 'pointer',
                      fontSize: '11px', height: '28px'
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
                  onClick={() => instruct.handleSelectAll(filteredInstructData.map(r => r.id), instruct.selectedRows.length !== filteredInstructData.length)}
                  style={{
                    padding: '4px 12px', background: '#3b82f6', color: 'white', border: 'none',
                    borderRadius: '4px', cursor: 'pointer', fontSize: '11px', height: '28px'
                  }}
                >
                  {instruct.selectedRows.length === filteredInstructData.length && filteredInstructData.length > 0 ? 'Deselect All' : 'Select All'}
                </button>
                <button
                  onClick={async () => {
                    await instruct.deleteSelected();
                    instruct.clearSelection();
                  }}
                  disabled={instruct.selectedRows.length === 0}
                  style={{
                    padding: '4px 12px', background: instruct.selectedRows.length === 0 ? '#9ca3af' : '#dc3545',
                    color: 'white', border: 'none', borderRadius: '4px',
                    cursor: instruct.selectedRows.length === 0 ? 'not-allowed' : 'pointer', fontSize: '11px', height: '28px'
                  }}
                >
                  Delete Selected ({instruct.selectedRows.length})
                </button>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text" placeholder="Search instruct..." value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '200px', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                    borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
                />
                <span style={{ fontSize: '10px', color: '#6b7280' }}>
                  {filteredInstructData.length} / {instruct.gridData.length}
                </span>
              </div>
            </div>

            {/* GRID SECTION - Instruct */}
            <div style={{
              border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'auto',
              height: '250px', maxHeight: '250px'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', minWidth: '800px' }}>
                <thead style={{ background: '#f3f4f6', position: 'sticky', top: 0, zIndex: 10 }}>
                  <tr>
                    <th style={{ padding: '8px 4px', textAlign: 'center', width: '30px' }}>
                      <input
                        type="checkbox"
                        checked={instruct.selectedRows.length === filteredInstructData.length && filteredInstructData.length > 0}
                        onChange={() => instruct.handleSelectAll(filteredInstructData.map(r => r.id), instruct.selectedRows.length !== filteredInstructData.length)}
                      />
                    </th>
                    <th style={{ padding: '8px 4px', textAlign: 'left' }}>#</th>
                    <th style={{ padding: '8px 4px', textAlign: 'left' }}>Column Name</th>
                    <th style={{ padding: '8px 4px', textAlign: 'left' }}>Terms X</th>
                    <th style={{ padding: '8px 4px', textAlign: 'left' }}>MOP Master</th>
                    <th style={{ padding: '8px 4px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {instruct.loading ? (
                    <tr><td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#6b7280' }}>Loading...</td></tr>
                  ) : filteredInstructData.length === 0 ? (
                    <tr><td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#6b7280' }}>No records found</td></tr>
                  ) : (
                    filteredInstructData.map((row, index) => (
                      <tr key={row.id || index} style={{ borderBottom: '1px solid #f3f4f6' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '2px 2px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={instruct.selectedRows.includes(row.id)}
                            onChange={() => instruct.handleRowSelect(row.id)}
                          />
                        </td>
                        <td style={{ padding: '2px 2px' }}>{index + 1}</td>
                        <td style={{ padding: '2px 2px' }}>{row.columnname}</td>
                        <td style={{ padding: '2px 2px' }}>{row.termsx}</td>
                        <td style={{ padding: '2px 2px' }}>{row.mopmaster}</td>
                        <td style={{ padding: '2px 2px', textAlign: 'center' }}>
                          <button
                            onClick={() => instruct.handleEdit(row)}
                            style={{
                              padding: '2px 8px', background: '#17a2b8', color: 'white', border: 'none',
                              borderRadius: '4px', cursor: 'pointer', fontSize: '10px'
                            }}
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
          </>
        )}

        {/* ===== FORMULA SECTION - UPDATED ===== */}
        {activeTab === "formula" && (
          <>
            {/* FORM SECTION - Formula */}
            <div style={{
              background: '#f9fafb', padding: '12px 16px', borderRadius: '8px',
              border: '1px solid #e5e7eb', marginBottom: '20px'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 0.8fr 0.3fr 0.3fr 0.3fr', /* 5 columns: desc, operation, buttons */
                gap: '12px',
                alignItems: 'end'
              }}>
                {/* Description */}
                <div>
                  <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                    Description *
                  </label>
                  <input
                    type="text"
                    name="descx"
                    value={formula.formData.descx}
                    onChange={formula.handleInputChange}
                    placeholder="e.g., Extended, Item, Add on"
                    style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                      borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
                  />
                </div>

                {/* Operation */}
                <div>
                  <label style={{ fontSize: '10px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '2px' }}>
                    Operation *
                  </label>
                  <select
                    name="operationx"
                    value={formula.formData.operationx}
                    onChange={formula.handleInputChange}
                    style={{ width: '100%', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                      borderRadius: '4px', height: '28px', boxSizing: 'border-box', backgroundColor: 'white' }}
                  >
                    <option value="">Select</option>
                    {operationOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {/* Clear button */}
                <div>
                  <label style={{ opacity: 0, fontSize: '10px', display: 'block', marginBottom: '2px' }}>Hidden</label>
                  <button
                    onClick={formula.clearForm}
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

                {/* Add button */}
                <div>
                  <label style={{ opacity: 0, fontSize: '10px', display: 'block', marginBottom: '2px' }}>Hidden</label>
                  <button
                    onClick={async () => {
                      const success = await formula.addNewRecord();
                      if (success) showMessage("Record added successfully!", "success");
                    }}
                    disabled={!formula.formData.descx || !formula.formData.operationx || formula.editingId !== null}
                    style={{
                      width: '100%', padding: '4px 0',
                      background: (!formula.formData.descx || !formula.formData.operationx || formula.editingId !== null) ? '#9ca3af' : '#10b981',
                      color: 'white', border: 'none', borderRadius: '4px',
                      cursor: (!formula.formData.descx || !formula.formData.operationx || formula.editingId !== null) ? 'not-allowed' : 'pointer',
                      fontSize: '11px', fontWeight: '500', height: '28px', transition: 'all 0.2s'
                    }}
                  >
                    Add
                  </button>
                </div>

                {/* Update button */}
                <div>
                  <label style={{ opacity: 0, fontSize: '10px', display: 'block', marginBottom: '2px' }}>Hidden</label>
                  <button
                    onClick={async () => {
                      const success = await formula.updateRecord();
                      if (success) showMessage("Record updated successfully!", "success");
                    }}
                    disabled={!formula.formData.descx || !formula.formData.operationx || formula.editingId === null}
                    style={{
                      width: '100%', padding: '4px 0',
                      background: (!formula.formData.descx || !formula.formData.operationx || formula.editingId === null) ? '#9ca3af' : '#f59e0b',
                      color: 'white', border: 'none', borderRadius: '4px',
                      cursor: (!formula.formData.descx || !formula.formData.operationx || formula.editingId === null) ? 'not-allowed' : 'pointer',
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
                  onClick={() => formula.handleSelectAll(filteredFormulaData.map(r => r.id), formula.selectedRows.length !== filteredFormulaData.length)}
                  style={{
                    padding: '4px 12px', background: '#3b82f6', color: 'white', border: 'none',
                    borderRadius: '4px', cursor: 'pointer', fontSize: '11px', height: '28px'
                  }}
                >
                  {formula.selectedRows.length === filteredFormulaData.length && filteredFormulaData.length > 0 ? 'Deselect All' : 'Select All'}
                </button>
                <button
                  onClick={async () => {
                    await formula.deleteSelected();
                    formula.clearSelection();
                  }}
                  disabled={formula.selectedRows.length === 0}
                  style={{
                    padding: '4px 12px', background: formula.selectedRows.length === 0 ? '#9ca3af' : '#dc3545',
                    color: 'white', border: 'none', borderRadius: '4px',
                    cursor: formula.selectedRows.length === 0 ? 'not-allowed' : 'pointer', fontSize: '11px', height: '28px'
                  }}
                >
                  Delete Selected ({formula.selectedRows.length})
                </button>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text" placeholder="Search formula..." value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '200px', padding: '4px 8px', fontSize: '11px', border: '1px solid #d1d5db',
                    borderRadius: '4px', height: '28px', boxSizing: 'border-box' }}
                />
                <span style={{ fontSize: '10px', color: '#6b7280' }}>
                  {filteredFormulaData.length} / {formula.gridData.length}
                </span>
              </div>
            </div>

            {/* GRID SECTION - Formula */}
            <div style={{
              border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'auto',
              height: '250px', maxHeight: '250px'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', minWidth: '600px' }}>
                <thead style={{ background: '#f3f4f6', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                  <tr>
                    <th style={{ padding: '8px 4px', textAlign: 'center', width: '30px', background: '#f3f4f6' }}>
                      <input
                        type="checkbox"
                        checked={formula.selectedRows.length === filteredFormulaData.length && filteredFormulaData.length > 0}
                        onChange={() => formula.handleSelectAll(filteredFormulaData.map(r => r.id), formula.selectedRows.length !== filteredFormulaData.length)}
                      />
                    </th>
                    <th style={{ padding: '8px 4px', textAlign: 'left', background: '#f3f4f6' }}>#</th>
                    <th style={{ padding: '8px 4px', textAlign: 'left', background: '#f3f4f6' }}>Description</th>
                    <th style={{ padding: '8px 4px', textAlign: 'left', background: '#f3f4f6' }}>Operation</th>
                    <th style={{ padding: '8px 4px', textAlign: 'center', background: '#f3f4f6' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {formula.loading ? (
                    <tr><td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#6b7280' }}>Loading...</td></tr>
                  ) : filteredFormulaData.length === 0 ? (
                    <tr><td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#6b7280' }}>No records found</td></tr>
                  ) : (
                    filteredFormulaData.map((row, index) => (
                      <tr key={row.id || index} style={{ borderBottom: '1px solid #f3f4f6' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '2px 2px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={formula.selectedRows.includes(row.id)}
                            onChange={() => formula.handleRowSelect(row.id)}
                          />
                        </td>
                        <td style={{ padding: '2px 2px' }}>{index + 1}</td>
                        <td style={{ padding: '2px 2px' }}>{row.descx}</td>
                        <td style={{ padding: '2px 2px' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '2px 6px',
                            borderRadius: '10px',
                            fontSize: '10px',
                            fontWeight: '500',
                            backgroundColor: row.operationx === 'Add' ? '#d1fae5' : '#fee2e2',
                            color: row.operationx === 'Add' ? '#065f46' : '#991b1b'
                          }}>
                            {row.operationx}
                          </span>
                        </td>
                        <td style={{ padding: '2px 2px', textAlign: 'center' }}>
                          <button
                            onClick={() => formula.handleEdit(row)}
                            style={{
                              padding: '2px 8px', background: '#17a2b8', color: 'white', border: 'none',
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
          </>
        )}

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