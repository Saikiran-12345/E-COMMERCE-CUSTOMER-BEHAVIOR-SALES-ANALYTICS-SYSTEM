import React, { useState, useEffect } from 'react';
import { Calendar, Info } from 'lucide-react';
import { cohortService } from '../services/cohortService';
import type { CohortData } from '../types';

export const CohortAnalysis: React.FC = () => {
  const [cohorts, setCohorts] = useState<CohortData[]>([]);

  useEffect(() => {
    setCohorts(cohortService.generateCohortAnalysis());
  }, []);

  const getHeatmapColor = (pct: number) => {
    if (pct === 100) return '#4f46e5'; // Deep Indigo for birth month
    if (pct > 50) return 'rgba(16, 185, 129, 0.9)'; // strong retention green
    if (pct > 30) return 'rgba(16, 185, 129, 0.6)'; // moderate retention green
    if (pct > 15) return 'rgba(245, 158, 11, 0.5)'; // low-mid retention orange
    if (pct > 5) return 'rgba(239, 68, 68, 0.3)'; // poor retention red
    if (pct > 0) return 'rgba(239, 68, 68, 0.1)'; // churn alert red
    return 'var(--bg-main, #f8fafc)';
  };

  const getTextColor = (pct: number) => {
    if (pct === 100 || pct > 50) return '#ffffff';
    if (pct > 15) return 'var(--text-dark, #0f172a)';
    return 'var(--text-muted, #64748b)';
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Calendar size={26} color="#4f46e5" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Customer Retention Cohort Analysis
        </h1>
      </div>

      {/* COHORT INFO PANEL */}
      <div style={{
        backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px',
        padding: '1rem 1.25rem', color: '#0369a1', fontSize: '0.875rem', lineHeight: '1.5',
        display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '1.5rem'
      }}>
        <Info size={20} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
        <div>
          <strong>What is Cohort Analysis?</strong><br />
          Cohorts group customers by their registration month (Cohort Group). The grid displays the percentage of those customers who returned to make additional purchases in subsequent months. Deep green cells indicate sustained customer loyalty, while red cells alert you to rapid churn.
        </div>
      </div>

      {/* COHORT HEATMAP GRID */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.25rem', overflow: 'hidden'
      }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0' }}>Monthly Acquisition Cohort Matrix</h2>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'center' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 700, color: 'var(--text-dark, #0f172a)' }}>Cohort Month</th>
                <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700, color: 'var(--text-dark, #0f172a)' }}>Customers</th>
                <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700, color: 'var(--text-dark, #0f172a)' }}>Avg LTV</th>
                {Array.from({ length: 12 }).map((_, idx) => (
                  <th key={idx} style={{ padding: '0.75rem 0.5rem', fontWeight: 700, color: 'var(--text-dark, #0f172a)' }}>Month {idx}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.length === 0 ? (
                <tr>
                  <td colSpan={15} style={{ padding: '2.5rem', color: 'var(--text-muted, #64748b)' }}>No cohort metrics calculated.</td>
                </tr>
              ) : (
                cohorts.map((cohort, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 700, color: 'var(--text-dark, #0f172a)', whiteSpace: 'nowrap' }}>
                      {cohort.cohortMonth}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{cohort.cohortSize}</td>
                    <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: '#10b981' }}>${cohort.avgLTV.toFixed(2)}</td>
                    {cohort.retentionByMonth.map((pct, mIdx) => (
                      <td
                        key={mIdx}
                        style={{
                          padding: '0.75rem 0.5rem',
                          backgroundColor: getHeatmapColor(pct),
                          color: getTextColor(pct),
                          fontWeight: 600,
                          transition: 'all 0.15s'
                        }}
                      >
                        {pct.toFixed(0)}%
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '0.5rem',
          marginTop: '1rem',
          fontSize: '0.75rem',
          color: 'var(--text-muted, #64748b)'
        }}>
          <span>Churn (0%)</span>
          <div style={{ width: '12px', height: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', backgroundColor: 'rgba(239, 68, 68, 0.3)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', backgroundColor: 'rgba(245, 158, 11, 0.5)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', backgroundColor: 'rgba(16, 185, 129, 0.6)', borderRadius: '2px' }} />
          <div style={{ width: '12px', height: '12px', backgroundColor: 'rgba(16, 185, 129, 0.9)', borderRadius: '2px' }} />
          <span>Loyalty (100%)</span>
        </div>
      </div>
    </div>
  );
};

export default CohortAnalysis;
