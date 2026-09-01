import React, { useState, useEffect } from 'react';
import { Search, History, HelpCircle, ArrowRight } from 'lucide-react';
import { searchService, type SearchResult } from '../services/searchService';
import type { SearchLog } from '../types';

export const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [logs, setLogs] = useState<SearchLog[]>([]);

  const handleSearch = (val: string) => {
    setQuery(val);
    const searchId = `search-${Date.now()}`;
    const res = searchService.globalSearch(val, searchId);
    setResults(res);
  };

  useEffect(() => {
    setLogs(searchService.getSearchLogs());
  }, [results]);

  const getEntityColor = (type: string) => {
    if (type === 'product') return '#10b981';
    if (type === 'customer') return '#10b981';
    return '#f59e0b';
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Search size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Unified Global Search Center
        </h1>
      </div>

      {/* SEARCH BOX INPUT */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem'
      }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '600px', margin: '0 auto' }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search instantly across products, orders, or customers (e.g. Charlie, Headphone, ord-001)..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            style={{
              width: '100%', padding: '0.75rem 1rem 0.75rem 3rem',
              border: '1px solid var(--border-color, #cbd5e1)', borderRadius: '10px',
              fontSize: '1rem', backgroundColor: 'var(--card-bg, #ffffff)',
              color: 'var(--text-main, #334155)', outline: 'none', boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* SEARCH RESULTS CARD */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem', minHeight: '300px'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0' }}>Search Match Results ({results.length})</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {results.length === 0 ? (
              <div style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                <HelpCircle size={32} style={{ marginBottom: '0.5rem', color: '#94a3b8' }} />
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Type above to search products, customers, and orders.</p>
              </div>
            ) : (
              results.map(res => (
                <div
                  key={res.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--border-color, #e2e8f0)',
                    borderRadius: '8px', padding: '0.75rem 1rem', cursor: 'pointer', transition: 'all 0.15s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-main, #f8fafc)'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span style={{
                    backgroundColor: getEntityColor(res.type) + '20',
                    color: getEntityColor(res.type),
                    padding: '0.2rem 0.5rem', borderRadius: '4px',
                    fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase'
                  }}>
                    {res.type}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>{res.title}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>{res.subtitle}</span>
                  </div>
                  <ArrowRight size={16} color="var(--text-muted, #94a3b8)" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* RECENT SEARCH LOGS TRACKER */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <History size={18} color="#10b981" /> Recent Queries Audit
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {logs.slice(0, 8).map(log => (
              <div key={log.searchId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>"{log.query}"</span>
                <span style={{ color: 'var(--text-muted, #64748b)' }}>{log.resultsCount} hits</span>
              </div>
            ))}
            {logs.length === 0 && (
              <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.8rem' }}>No search queries logged.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearch;
