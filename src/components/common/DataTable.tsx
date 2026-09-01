import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Download, Eye, Edit, Trash2 } from 'lucide-react';
import Pagination from './Pagination';

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKey?: keyof T;
  actions?: {
    onView?: (row: T) => void;
    onEdit?: (row: T) => void;
    onDelete?: (row: T) => void;
  };
  exportFileName?: string;
  itemsPerPage?: number;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = 'Search...',
  searchKey,
  actions,
  exportFileName = 'table-export',
  itemsPerPage = 10
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Search filter
  const filteredData = useMemo(() => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    
    return data.filter(row => {
      if (searchKey) {
        const val = row[searchKey];
        return String(val ?? '').toLowerCase().includes(query);
      }
      // Global row search if no key is specified
      return Object.values(row).some(val => 
        String(val ?? '').toLowerCase().includes(query)
      );
    });
  }, [data, searchQuery, searchKey]);

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    
    const sorted = [...filteredData].sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];

      // Handle nested values or custom renders via key string path if needed,
      // but simple comparison works for primitive properties.
      if (typeof valA === 'string') {
        return valA.localeCompare(valB as string) * (sortDirection === 'asc' ? 1 : -1);
      }
      
      if (typeof valA === 'number') {
        return ((valA as number) - (valB as number)) * (sortDirection === 'asc' ? 1 : -1);
      }

      return 0;
    });

    return sorted;
  }, [filteredData, sortKey, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(start, start + itemsPerPage);
  }, [sortedData, currentPage, itemsPerPage]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortKey(null);
      }
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    const headers = columns.map(c => `"${c.header}"`).join(',');
    const rows = sortedData.map(row => 
      columns.map(col => {
        let val = row[col.key as string];
        if (val === undefined || val === null) return '""';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',')
    );
    
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${exportFileName}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
          style={{
            padding: '0.5rem 1rem',
            border: '1px solid var(--border-color, #cbd5e1)',
            borderRadius: '8px',
            fontSize: '0.875rem',
            width: '250px',
            backgroundColor: 'var(--card-bg, #ffffff)',
            color: 'var(--text-main, #334155)'
          }}
        />
        <button
          onClick={handleExportCSV}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--card-bg, #ffffff)',
            border: '1px solid var(--border-color, #cbd5e1)',
            borderRadius: '8px',
            fontSize: '0.875rem',
            fontWeight: 500,
            cursor: 'pointer',
            color: 'var(--text-main, #334155)'
          }}
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div style={{
        overflowX: 'auto',
        border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px',
        backgroundColor: 'var(--card-bg, #ffffff)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  onClick={() => col.sortable !== false && handleSort(col.key as string)}
                  style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    color: 'var(--text-dark, #0f172a)',
                    cursor: col.sortable !== false ? 'pointer' : 'default',
                    userSelect: 'none',
                    width: col.width
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {col.header}
                    {col.sortable !== false && sortKey === col.key && (
                      sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                    )}
                  </div>
                </th>
              ))}
              {actions && <th style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-dark, #0f172a)', textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                  No matching records found.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rIdx) => (
                <tr key={rIdx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} style={{ padding: '0.75rem 1rem', color: 'var(--text-main, #334155)' }}>
                      {col.render ? col.render(row) : row[col.key as string]}
                    </td>
                  ))}
                  {actions && (
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {actions.onView && (
                          <button
                            onClick={() => actions.onView!(row)}
                            aria-label="View"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#10b981', padding: 4 }}
                          >
                            <Eye size={16} />
                          </button>
                        )}
                        {actions.onEdit && (
                          <button
                            onClick={() => actions.onEdit!(row)}
                            aria-label="Edit"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#eab308', padding: 4 }}
                          >
                            <Edit size={16} />
                          </button>
                        )}
                        {actions.onDelete && (
                          <button
                            onClick={() => actions.onDelete!(row)}
                            aria-label="Delete"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 4 }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <Pagination
            currentPage={currentPage}
            totalItems={sortedData.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}

export default DataTable;
