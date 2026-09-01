import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 0',
        width: '100%'
      }}
    >
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>
        Showing{' '}
        <strong>
          {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
        </strong>{' '}
        to{' '}
        <strong>
          {Math.min(currentPage * itemsPerPage, totalItems)}
        </strong>{' '}
        of <strong>{totalItems}</strong> entries
      </div>

      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.4rem',
            borderRadius: '6px',
            border: '1px solid var(--border-color, #cbd5e1)',
            backgroundColor: 'var(--card-bg, #ffffff)',
            color: currentPage === 1 ? '#cbd5e1' : 'var(--text-main, #1e293b)',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <ChevronLeft size={16} />
        </button>

        {/* Page indicators */}
        {Array.from({ length: totalPages }).map((_, idx) => {
          const pageNum = idx + 1;
          const isSelected = currentPage === pageNum;
          return (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              style={{
                minWidth: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                border: isSelected ? '1px solid #10b981' : '1px solid var(--border-color, #cbd5e1)',
                backgroundColor: isSelected ? '#10b981' : 'var(--card-bg, #ffffff)',
                color: isSelected ? '#ffffff' : 'var(--text-main, #1e293b)',
                fontWeight: isSelected ? '700' : '500',
                cursor: 'pointer',
                fontSize: '0.85rem',
                transition: 'all 0.2s'
              }}
            >
              {pageNum}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.4rem',
            borderRadius: '6px',
            border: '1px solid var(--border-color, #cbd5e1)',
            backgroundColor: 'var(--card-bg, #ffffff)',
            color: currentPage === totalPages ? '#cbd5e1' : 'var(--text-main, #1e293b)',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
export default Pagination;
