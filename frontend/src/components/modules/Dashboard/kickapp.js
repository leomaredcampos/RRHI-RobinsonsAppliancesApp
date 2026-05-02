// C:\Users\Leomared.Campos\Desktop\rrhiapp\frontend\src\components\modules\Dashboard\kickapp.js
import React, { useState, useEffect } from 'react';

export default function KickApp({ onBack, userInfo }) {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteInProgress, setDeleteInProgress] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [newStoreCode, setNewStoreCode] = useState('');
  const [newStoreDesc, setNewStoreDesc] = useState('');
  const [newRegion, setNewRegion] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newBU, setNewBU] = useState('');
  const [adding, setAdding] = useState(false);

  const writerEmail = userInfo?.EmailAddress;

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }
    const term = searchTerm.toLowerCase().trim();
    const filtered = users.filter(user =>
      user.email.toLowerCase().includes(term) ||
      (user.store_codes && user.store_codes.some(code => code && code.toLowerCase().includes(term))) ||
      (user.store_descriptions && user.store_descriptions.some(desc => desc && desc.toLowerCase().includes(term))) ||
      (user.regions && user.regions.some(reg => reg && reg.toLowerCase().includes(term))) ||
      (user.bus && user.bus.some(bu => bu && bu.toLowerCase().includes(term)))
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const url = `/api/kickapp/all-users${
        writerEmail ? `?writerEmail=${encodeURIComponent(writerEmail)}` : ''
      }`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
        setFilteredUsers(data.users);
      } else {
        setError(data.message || 'Failed to load users');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (email) => {
    if (!window.confirm(`Are you sure you want to delete user ${email}?`)) return;
    setDeleteInProgress(email);
    setError('');
    try {
      const response = await fetch('/api/kickapp/delete-user', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, writerEmail }),
      });
      const data = await response.json();
      if (data.success) {
        setUsers(users.filter(u => u.email !== email));
        setFilteredUsers(filteredUsers.filter(u => u.email !== email));
      } else {
        setError(data.message || 'Delete failed');
      }
    } catch (err) {
      setError('Network error. Could not delete.');
    } finally {
      setDeleteInProgress(null);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newStoreCode || !newStoreDesc || !newRegion || !newEmail || !newBU) {
      setError('All fields are required');
      return;
    }
    setAdding(true);
    setError('');
    try {
      const response = await fetch('/api/kickapp/add-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeCode: newStoreCode,
          storeDescription: newStoreDesc,
          region: newRegion,
          email: newEmail,
          bu: newBU,
          writerEmail,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setNewStoreCode('');
        setNewStoreDesc('');
        setNewRegion('');
        setNewEmail('');
        setNewBU('');
        fetchUsers();
      } else {
        setError(data.message || 'Add failed');
      }
    } catch (err) {
      setError('Network error. Could not add user.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div style={{
      padding: '2px',
      maxWidth: '1400px',
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px'
    }}>
      {/* ===== ROW 1: SEARCH + LOGGED IN + BACK (aligned with table columns) ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '80px 300px 300px 350px 80px 80px', // added BU column
        gap: '2px',
        marginBottom: '2px',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: '2px',
        height: '28px'
      }}>
        {/* Search input spans first 3 columns (Store Code, Store Description, Region) */}
        <div style={{ gridColumn: 'span 3' }}>
          <input
            type="text"
            placeholder="Search (auto-filter)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              height: '24px',
              padding: '0 5px',
              border: '1px solid #ced4da',
              borderRadius: '2px',
              fontSize: '11px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Logged in text (aligned with Email Address column) */}
        <div style={{
          width: '100%',
          height: '24px',
          lineHeight: '24px',
          fontSize: '11px',
          textAlign: 'left',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          <strong>Logged in:</strong> {writerEmail}
        </div>

        {/* Back button (aligned with Delete column) */}
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={onBack}
            style={{
              width: '80px',
              height: '24px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '2px',
              cursor: 'pointer',
              fontSize: '11px'
            }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* ===== ROW 2: ADD FORM ===== */}
      <form onSubmit={handleAddUser} style={{ marginBottom: '2px' }}>
        <div style={{
          display: 'flex',
          gap: '2px',
          height: '28px',
          alignItems: 'center'
        }}>
          <input
            type="text"
            placeholder="Store Code"
            value={newStoreCode}
            onChange={(e) => setNewStoreCode(e.target.value)}
            style={{ width: '80px', height: '28px', padding: '0 5px', border: '1px solid #ced4da', borderRadius: '2px', fontSize: '11px' }}
          />
          <input
            type="text"
            placeholder="Store Description"
            value={newStoreDesc}
            onChange={(e) => setNewStoreDesc(e.target.value)}
            style={{ width: '300px', height: '28px', padding: '0 5px', border: '1px solid #ced4da', borderRadius: '2px', fontSize: '11px' }}
          />
          <input
            type="text"
            placeholder="Region"
            value={newRegion}
            onChange={(e) => setNewRegion(e.target.value)}
            style={{ width: '300px', height: '28px', padding: '0 5px', border: '1px solid #ced4da', borderRadius: '2px', fontSize: '11px' }}
          />
          <input
            type="email"
            placeholder="Email Address"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            style={{ width: '350px', height: '28px', padding: '0 5px', border: '1px solid #ced4da', borderRadius: '2px', fontSize: '11px' }}
          />
          <input
            type="text"
            placeholder="BU"
            value={newBU}
            onChange={(e) => setNewBU(e.target.value)}
            style={{ width: '80px', height: '28px', padding: '0 5px', border: '1px solid #ced4da', borderRadius: '2px', fontSize: '11px' }}
          />
          <button
            type="submit"
            disabled={adding}
            style={{ width: '80px', height: '28px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '2px', cursor: 'pointer', fontSize: '11px' }}
          >
            {adding ? '...' : 'Submit'}
          </button>
        </div>
      </form>

      {/* Error display */}
      {error && (
        <div style={{ marginBottom: '2px', padding: '0 5px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '2px', height: '28px', lineHeight: '28px', fontSize: '11px' }}>
          Error: {error}
        </div>
      )}

      {/* ===== ROW 3: DATAGRID ===== */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '10px', fontSize: '11px', height: '28px', lineHeight: '28px' }}>Loading users...</div>
      ) : (
        <>
          <div style={{ marginBottom: '2px', height: '28px', lineHeight: '28px', fontSize: '11px', padding: '0 5px', backgroundColor: '#f8f9fa' }}>
            Showing {filteredUsers.length} of {users.length} users
          </div>

          <div style={{ overflowX: 'auto', maxHeight: '65vh', overflowY: 'auto' }}>
            <table style={{ width: 'max-content', minWidth: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f2f2f2' }}>
                  <th style={{ width: '80px', padding: '2px', textAlign: 'left', borderBottom: '1px solid #ddd', height: '28px', lineHeight: '28px', position: 'sticky', top: 0, left: 0, zIndex: 30, backgroundColor: '#f2f2f2' }}>Store Code</th>
                  <th style={{ width: '300px', padding: '2px', textAlign: 'left', borderBottom: '1px solid #ddd', height: '28px', lineHeight: '28px', position: 'sticky', top: 0, left: 80, zIndex: 30, backgroundColor: '#f2f2f2' }}>Store Description</th>
                  <th style={{ width: '300px', padding: '2px', textAlign: 'left', borderBottom: '1px solid #ddd', height: '28px', lineHeight: '28px', position: 'sticky', top: 0, left: 380, zIndex: 30, backgroundColor: '#f2f2f2' }}>Region</th>
                  <th style={{ width: '350px', padding: '2px', textAlign: 'left', borderBottom: '1px solid #ddd', height: '28px', lineHeight: '28px', position: 'sticky', top: 0, left: 680, zIndex: 30, backgroundColor: '#f2f2f2', boxShadow: '3px 0 5px -2px rgba(0,0,0,0.15)', borderRight: '2px solid #adb5bd' }}>Email Address</th>
                  <th style={{ width: '80px', padding: '2px', textAlign: 'left', borderBottom: '1px solid #ddd', height: '28px', lineHeight: '28px', position: 'sticky', top: 0, zIndex: 20, backgroundColor: '#f2f2f2' }}>BU</th>
                  <th style={{ width: '80px', padding: '2px', textAlign: 'center', borderBottom: '1px solid #ddd', height: '28px', lineHeight: '28px', position: 'sticky', top: 0, zIndex: 20, backgroundColor: '#f2f2f2' }}>Delete</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan="6" style={{ padding: '2px', textAlign: 'center', height: '28px', lineHeight: '28px' }}>{searchTerm ? 'No matching users found.' : 'No users found.'}</td></tr>
                ) : (
                  filteredUsers.map((user, i) => {
                    const bg = i % 2 === 0 ? '#ffffff' : '#f8f9fa';
                    return (
                    <tr key={user.email} style={{ borderBottom: '1px solid #ddd' }}>
                      <td style={{ padding: '2px', height: '28px', lineHeight: '28px', position: 'sticky', left: 0, zIndex: 10, backgroundColor: bg }}>{ user.store_codes?.join(', ') || '—'}</td>
                      <td style={{ padding: '2px', height: '28px', lineHeight: '28px', position: 'sticky', left: 80, zIndex: 10, backgroundColor: bg }}>{user.store_descriptions?.join(', ') || '—'}</td>
                      <td style={{ padding: '2px', height: '28px', lineHeight: '28px', position: 'sticky', left: 380, zIndex: 10, backgroundColor: bg }}>{user.regions?.join(', ') || '—'}</td>
                      <td style={{ padding: '2px', height: '28px', lineHeight: '28px', position: 'sticky', left: 680, zIndex: 10, backgroundColor: bg, boxShadow: '3px 0 5px -2px rgba(0,0,0,0.15)', borderRight: '2px solid #adb5bd' }}>{user.email}</td>
                      <td style={{ padding: '2px', height: '28px', lineHeight: '28px', backgroundColor: bg }}>{user.bus?.join(', ') || '—'}</td>
                      <td style={{ padding: '2px', textAlign: 'center', height: '28px', lineHeight: '28px', backgroundColor: bg }}>
                        <button
                          onClick={() => handleDelete(user.email)}
                          disabled={deleteInProgress === user.email}
                          style={{ height: '24px', padding: '0 8px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '2px', cursor: deleteInProgress === user.email ? 'not-allowed' : 'pointer', opacity: deleteInProgress === user.email ? 0.6 : 1, fontSize: '11px' }}
                        >
                          {deleteInProgress === user.email ? '...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}