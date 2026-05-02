// SQLQueryTool.js - PostgreSQL Query Tool
import React, { useState, useRef, useEffect } from 'react';

export default function SQLQueryTool({ userInfo, onBack }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [editorHeight, setEditorHeight] = useState(40);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef(null);

  const userEmail = userInfo?.EmailAddress || 'unknown';

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const newHeight = ((e.clientY - containerRect.top) / containerRect.height) * 100;
      if (newHeight > 20 && newHeight < 80) {
        setEditorHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const executeQuery = async () => {
    if (!query.trim()) {
      setError('Please enter a SQL query');
      return;
    }

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const response = await fetch('/api/developer/execute-sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: query.trim(),
          userEmail 
        })
      });

      const data = await response.json();

      if (data.success) {
        setResults(data);
        setHistory(prev => [{
          query: query.trim(),
          timestamp: new Date().toISOString(),
          rowCount: data.rowCount,
          success: true
        }, ...prev.slice(0, 9)]);
      } else {
        setError(data.message || 'Query failed');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const sampleQueries = [
    { label: 'Show Tables', query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;" },
    { label: 'Table Info', query: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'accesstbl' ORDER BY ordinal_position;" },
    { label: 'Count Records', query: "SELECT COUNT(*) as total FROM accesstbl;" },
    { label: 'Truncate Table', query: "TRUNCATE TABLE test_table RESTART IDENTITY;" },
    { label: 'Create Table', query: "CREATE TABLE test_table (\n  id SERIAL PRIMARY KEY,\n  name VARCHAR(100),\n  created_at TIMESTAMP DEFAULT NOW()\n);" },
    { label: 'Drop Table', query: "DROP TABLE IF EXISTS test_table;" }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 15px', backgroundColor: '#2c3e50', color: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold' }}>🛠️ SQL Query Tool</div>
          <div style={{ fontSize: '11px', opacity: 0.8 }}>PostgreSQL • {userEmail}</div>
          <button
            onClick={executeQuery}
            disabled={loading}
            style={{ padding: '4px 12px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '3px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '11px', fontWeight: 'bold', marginLeft: '10px' }}
          >
            {loading ? '⏳ Executing...' : '▶️ Execute (F5)'}
          </button>
          <button
            onClick={() => { setQuery(''); setResults(null); setError(''); }}
            style={{ padding: '4px 12px', backgroundColor: '#95a5a6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '11px' }}
          >
            🗑️ Clear
          </button>
        </div>
        <button onClick={onBack} style={{ padding: '4px 12px', backgroundColor: '#34495e', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '11px' }}>
          ← Back to Dashboard
        </button>
      </div>

      {/* MAIN CONTENT - RESIZABLE SPLIT VIEW */}
      <div ref={containerRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* TOP PANEL - QUERY EDITOR */}
        <div style={{ height: `${editorHeight}%`, display: 'flex', flexDirection: 'column', borderBottom: '2px solid #34495e' }}>
          <div style={{ padding: '6px 15px', backgroundColor: '#34495e', color: 'white', fontSize: '11px', fontWeight: 'bold' }}>
            📝 Query Editor
          </div>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'F5' || (e.ctrlKey && e.key === 'Enter')) {
                e.preventDefault();
                executeQuery();
              }
            }}
            placeholder="-- Enter your SQL query here\n-- Press F5 or Ctrl+Enter to execute\n-- Example: SELECT * FROM accesstbl LIMIT 10;"
            style={{ 
              flex: 1, 
              padding: '10px', 
              border: 'none', 
              fontSize: '11px', 
              fontFamily: 'Consolas, Monaco, "Courier New", monospace', 
              resize: 'none', 
              backgroundColor: '#2c3e50',
              color: '#ecf0f1',
              outline: 'none',
              lineHeight: '1.5'
            }}
          />
        </div>

        {/* RESIZER */}
        <div
          onMouseDown={() => setIsResizing(true)}
          style={{ 
            height: '8px', 
            backgroundColor: '#34495e', 
            cursor: 'ns-resize', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            userSelect: 'none'
          }}
        >
          <div style={{ width: '50px', height: '4px', backgroundColor: '#7f8c8d', borderRadius: '2px' }}></div>
        </div>

        {/* BOTTOM PANEL - RESULTS/OUTPUT */}
        <div style={{ height: `${100 - editorHeight}%`, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: 'white' }}>
          {/* TABS */}
          <div style={{ display: 'flex', backgroundColor: '#ecf0f1', borderBottom: '1px solid #bdc3c7' }}>
            <div style={{ padding: '6px 15px', backgroundColor: 'white', borderRight: '1px solid #bdc3c7', fontSize: '11px', fontWeight: 'bold', color: '#2c3e50' }}>
              📊 Results
            </div>
            <div style={{ padding: '6px 15px', fontSize: '11px', color: '#7f8c8d', cursor: 'pointer' }}
              onClick={() => setHistory(prev => [...prev])}
            >
              📜 History ({history.length})
            </div>
          </div>

          {/* RESULTS CONTENT */}
          <div style={{ flex: 1, overflow: 'auto', padding: '10px', display: 'flex', flexDirection: 'column' }}>
            {/* ERROR */}
            {error && (
              <div style={{ padding: '10px 12px', backgroundColor: '#e74c3c', color: 'white', borderRadius: '3px', fontSize: '11px', marginBottom: '10px', fontFamily: 'monospace' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>❌ Error:</div>
                <div>{error}</div>
              </div>
            )}

            {/* SUCCESS RESULTS */}
            {results && (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                <div style={{ padding: '8px 12px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '3px', fontSize: '11px', marginBottom: '10px', border: '1px solid #c3e6cb', flexShrink: 0 }}>
                  ✅ Query executed successfully • <strong>{results.rowCount}</strong> row(s) affected • {results.executionTime}
                </div>
                
                {results.rows && results.rows.length > 0 && (
                  <div style={{ flex: 1, border: '1px solid #dee2e6', borderRadius: '3px', overflow: 'auto', minHeight: 0 }}>
                    <table style={{ width: 'max-content', minWidth: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#34495e', color: 'white', position: 'sticky', top: 0, zIndex: 10 }}>
                          {Object.keys(results.rows[0]).map((col, idx) => (
                            <th key={idx} style={{ 
                              padding: '6px 10px', 
                              textAlign: 'left', 
                              fontWeight: 'bold', 
                              borderRight: '1px solid #2c3e50', 
                              whiteSpace: 'nowrap',
                              minWidth: '150px',
                              maxWidth: '400px',
                              resize: 'horizontal',
                              overflow: 'hidden',
                              height: '22px',
                              fontSize: '11px'
                            }}>
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} style={{ backgroundColor: rowIdx % 2 === 0 ? 'white' : '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
                            {Object.values(row).map((val, colIdx) => (
                              <td key={colIdx} style={{ 
                                padding: '4px 10px', 
                                borderRight: '1px solid #dee2e6', 
                                fontFamily: 'Consolas, monospace', 
                                fontSize: '11px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                minWidth: '150px',
                                maxWidth: '400px',
                                height: '22px'
                              }}>
                                {val === null ? <span style={{ color: '#95a5a6', fontStyle: 'italic' }}>NULL</span> : String(val)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {results.message && !results.rows?.length && (
                  <div style={{ padding: '10px 12px', backgroundColor: '#d1ecf1', color: '#0c5460', borderRadius: '3px', fontSize: '11px', border: '1px solid #bee5eb' }}>
                    ℹ️ {results.message}
                  </div>
                )}
              </div>
            )}

            {/* EMPTY STATE */}
            {!results && !error && (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#95a5a6' }}>
                <div style={{ fontSize: '36px', marginBottom: '10px', opacity: 0.3 }}>📊</div>
                <div style={{ fontSize: '11px', fontWeight: '500', marginBottom: '6px' }}>No results to display</div>
                <div style={{ fontSize: '11px' }}>Execute a query to see results here</div>
              </div>
            )}

            {/* QUERY HISTORY */}
            {history.length > 0 && (
              <div style={{ marginTop: '15px', borderTop: '1px solid #dee2e6', paddingTop: '10px' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', color: '#2c3e50' }}>📜 Recent Queries:</div>
                {history.slice(0, 5).map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => setQuery(item.query)}
                    style={{ 
                      padding: '6px 10px', 
                      marginBottom: '4px', 
                      backgroundColor: '#ecf0f1', 
                      borderRadius: '3px', 
                      cursor: 'pointer', 
                      fontSize: '11px', 
                      fontFamily: 'Consolas, monospace', 
                      color: '#2c3e50',
                      border: '1px solid #bdc3c7',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#d5dbdb'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ecf0f1'}
                  >
                    {item.query.substring(0, 120)}{item.query.length > 120 ? '...' : ''} <span style={{ color: '#27ae60', fontWeight: 'bold' }}>({item.rowCount} rows)</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
