import React from "react";
import { getFrozenLeftPosition, isValidValue } from './constants';

const getDisplaySpecification = (row) => {
  const validLines = [];
  if (isValidValue(row.c10)) validLines.push(row.c10.toString().trim());
  if (isValidValue(row.c11)) validLines.push(row.c11.toString().trim());
  if (validLines.length === 0 && isValidValue(row.c222)) validLines.push(row.c222.toString().trim());
  return validLines.join('\n');
};

export const TableHeader = ({ columnWidths, deptType, isPortrait = false }) => {
  const headerStyle = {
    height: "30px",
    padding: "4px 2px",
    borderRight: "1px solid #dee2e6",
    borderBottom: "1px solid #dee2e6",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: "10px",
    fontFamily: "'Robinsons', sans-serif !important",
    backgroundColor: "#f8f9fa",
    boxSizing: "border-box",
    verticalAlign: "middle"
  };

  return (
    <thead style={{ 
      position: 'sticky', 
      top: 0, 
      zIndex: 200,
      backgroundColor: '#f8f9fa'
    }}>
      <tr style={{ height: "30px" }}>
        {/* Numbering - Sticky left */}
        <th style={{ 
          ...headerStyle,
          width: columnWidths.numbering, 
          minWidth: columnWidths.numbering,
          position: 'sticky',
          left: 0,
          zIndex: 201,
          backgroundColor: '#e9ecef'
        }}>#</th>
        
        {/* Store Code - Sticky left (if visible) */}
        {columnWidths.storecode > 0 && (
          <th style={{ 
            ...headerStyle,
            width: columnWidths.storecode, 
            minWidth: columnWidths.storecode,
            position: 'sticky',
            left: columnWidths.numbering,
            zIndex: 201,
            backgroundColor: '#e9ecef'
          }}>Store Code</th>
        )}
        
        {/* SKU - Sticky left */}
        <th style={{ 
          ...headerStyle,
          width: columnWidths.sku, 
          minWidth: columnWidths.sku,
          position: 'sticky',
          left: columnWidths.numbering + (columnWidths.storecode || 0),
          zIndex: 201,
          backgroundColor: '#e9ecef'
        }}>SKU</th>
        
        {/* Non-sticky columns */}
        {columnWidths.specification > 0 && (
          <th style={{ ...headerStyle, width: columnWidths.specification, minWidth: columnWidths.specification }}>Specification</th>
        )}
        
        {columnWidths.promono > 0 && (
          <th style={{ ...headerStyle, width: columnWidths.promono, minWidth: columnWidths.promono }}>Promo No</th>
        )}
        
        {columnWidths.promotype > 0 && (
          <th style={{ ...headerStyle, width: columnWidths.promotype, minWidth: columnWidths.promotype }}>Promo Type</th>
        )}
        
        {columnWidths.sheetname > 0 && (
          <th style={{ ...headerStyle, width: columnWidths.sheetname, minWidth: columnWidths.sheetname }}>Sheet Name</th>
        )}
        
        {columnWidths.startdate > 0 && (
          <th style={{ ...headerStyle, width: columnWidths.startdate, minWidth: columnWidths.startdate }}>Start Date</th>
        )}
        
        {columnWidths.enddate > 0 && (
          <th style={{ ...headerStyle, width: columnWidths.enddate, minWidth: columnWidths.enddate }}>End Date</th>
        )}
        
        <th style={{ ...headerStyle, width: columnWidths.actions, minWidth: columnWidths.actions }}>🖨️ Print</th>
      </tr>
    </thead>
  );
};

export const TableRow = ({ row, index, columnWidths, deptType, isPortrait = false, onPrint, loading, printMode }) => {
  const displaySpec = getDisplaySpecification(row);
  const isEvenRow = index % 2 === 0;
  const bgColor = isEvenRow ? "#ffffff" : "#f8f9fa";
  const frozenBgColor = isEvenRow ? "#f1f3f4" : "#e9ecef";

  const cellStyle = {
    padding: "2px 4px",
    borderRight: "1px solid #ecf0f1",
    fontSize: "10px",
    fontFamily: "'Robinsons', sans-serif !important",
    textAlign: "center",
    verticalAlign: "middle",
    wordBreak: "break-word"
  };

  return (
    <tr style={{ backgroundColor: bgColor }}>
      {/* Numbering - Sticky left */}
      <td style={{ 
        ...cellStyle,
        width: columnWidths.numbering, 
        minWidth: columnWidths.numbering,
        position: 'sticky',
        left: 0,
        zIndex: 90,
        backgroundColor: frozenBgColor,
        fontWeight: 'bold'
      }}>
        {index + 1}
      </td>
      
      {/* Store Code - Sticky left (if visible) */}
      {columnWidths.storecode > 0 && (
        <td style={{ 
          ...cellStyle,
          width: columnWidths.storecode, 
          minWidth: columnWidths.storecode,
          position: 'sticky',
          left: columnWidths.numbering,
          zIndex: 90,
          backgroundColor: frozenBgColor
        }}>
          {row.storecode || '-'}
        </td>
      )}
      
      {/* SKU - Sticky left */}
      <td style={{ 
        ...cellStyle,
        width: columnWidths.sku, 
        minWidth: columnWidths.sku,
        position: 'sticky',
        left: columnWidths.numbering + (columnWidths.storecode || 0),
        zIndex: 90,
        backgroundColor: frozenBgColor,
        whiteSpace: 'normal'
      }}>
        {row.c9 || '-'}
      </td>
      
      {/* Non-sticky columns */}
      {columnWidths.specification > 0 && (
        <td style={{ 
          ...cellStyle, 
          width: columnWidths.specification, 
          minWidth: columnWidths.specification,
          whiteSpace: 'normal'
        }}>
          {displaySpec || '-'}
        </td>
      )}
      
      {columnWidths.promono > 0 && (
        <td style={{ ...cellStyle, width: columnWidths.promono, minWidth: columnWidths.promono }}>
          {row.promono || '-'}
        </td>
      )}
      
      {columnWidths.promotype > 0 && (
        <td style={{ ...cellStyle, width: columnWidths.promotype, minWidth: columnWidths.promotype }}>
          {row.promotype || '-'}
        </td>
      )}
      
      {columnWidths.sheetname > 0 && (
        <td style={{ ...cellStyle, width: columnWidths.sheetname, minWidth: columnWidths.sheetname }}>
          {row.sheetname || '-'}
        </td>
      )}
      
      {columnWidths.startdate > 0 && (
        <td style={{ ...cellStyle, width: columnWidths.startdate, minWidth: columnWidths.startdate }}>
          {row.startdate || '-'}
        </td>
      )}
      
      {columnWidths.enddate > 0 && (
        <td style={{ ...cellStyle, width: columnWidths.enddate, minWidth: columnWidths.enddate }}>
          {row.enddate || '-'}
        </td>
      )}
      
      <td style={{ 
        ...cellStyle, 
        width: columnWidths.actions, 
        minWidth: columnWidths.actions,
        padding: "0"
      }}>
        <div style={{ display: "flex", gap: "2px", justifyContent: "center" }}>
          <button
            onClick={() => onPrint('big', row)}
            disabled={loading || printMode}
            style={{
              padding: "1px 4px",
              fontSize: "8px",
              fontFamily: "'Robinsons', sans-serif !important",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "2px",
              cursor: loading || printMode ? "not-allowed" : "pointer",
              height: "20px",
              minWidth: "35px"
            }}
          >Big</button>
          <button
            onClick={() => onPrint('small', row)}
            disabled={loading || printMode}
            style={{
              padding: "1px 4px",
              fontSize: "8px",
              fontFamily: "'Robinsons', sans-serif !important",
              backgroundColor: "#17a2b8",
              color: "white",
              border: "none",
              borderRadius: "2px",
              cursor: loading || printMode ? "not-allowed" : "pointer",
              height: "20px",
              minWidth: "35px"
            }}
          >Small</button>
        </div>
      </td>
    </tr>
  );
};