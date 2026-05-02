import React, { useState, useEffect } from 'react';
import AvailabilityGrid from './AvailabilityGrid';

export default function AvailabilityPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/pia-availability')
      .then(res => res.json())
      .then(json => {
        if (json.success && Array.isArray(json.data)) {
          setData(json.data); // ✅ TAMA: kunin ang array mula sa json.data
        } else {
          setData([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch error:', err);
        setData([]);
        setLoading(false);
      });
  }, []);

  const handleRowSelect = (id) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (ids, select) => {
    if (select) {
      setSelectedRows(prev => [...new Set([...prev, ...ids])]);
    } else {
      setSelectedRows(prev => prev.filter(id => !ids.includes(id)));
    }
  };

  const handleEdit = (row) => {
    console.log('Edit row:', row);
    // buksan modal o form
  };

  return (
    <AvailabilityGrid
      data={data}               // ✅ array na ito
      loading={loading}
      selectedRows={selectedRows}
      onRowSelect={handleRowSelect}
      onSelectAll={handleSelectAll}
      onEdit={handleEdit}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      totalRecords={data.length}
    />
  );
}