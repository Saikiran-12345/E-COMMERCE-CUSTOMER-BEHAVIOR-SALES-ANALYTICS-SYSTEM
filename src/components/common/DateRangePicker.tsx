import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

interface DateRangePickerProps {
  onChange: (range: DateRange) => void;
  initialRange?: DateRange;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  onChange,
  initialRange
}) => {
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const getPastDateStr = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(initialRange?.startDate || getPastDateStr(30));
  const [endDate, setEndDate] = useState(initialRange?.endDate || getTodayStr());
  const [activePreset, setActivePreset] = useState<string>('30days');

  const handlePresetClick = (preset: string, start: string, end: string) => {
    setActivePreset(preset);
    setStartDate(start);
    setEndDate(end);
    onChange({ startDate: start, endDate: end });
  };

  const handleCustomDateChange = (type: 'start' | 'end', value: string) => {
    setActivePreset('custom');
    if (type === 'start') {
      setStartDate(value);
      onChange({ startDate: value, endDate });
    } else {
      setEndDate(value);
      onChange({ startDate, endDate: value });
    }
  };

  const buttonStyle = (isActive: boolean): React.CSSProperties => ({
    padding: '0.4rem 0.8rem',
    borderRadius: '6px',
    border: '1px solid var(--border-color, #cbd5e1)',
    backgroundColor: isActive ? '#10b981' : 'var(--card-bg, #ffffff)',
    color: isActive ? '#ffffff' : 'var(--text-main, #334155)',
    fontSize: '0.8rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s'
  });

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      flexWrap: 'wrap',
      backgroundColor: 'var(--card-bg, #ffffff)',
      padding: '0.5rem 1rem',
      borderRadius: '8px',
      border: '1px solid var(--border-color, #e2e8f0)',
      width: 'fit-content'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted, #64748b)' }}>
        <Calendar size={16} />
        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Period:</span>
      </div>

      <div style={{ display: 'flex', gap: '0.35rem' }}>
        <button
          type="button"
          onClick={() => handlePresetClick('today', getTodayStr(), getTodayStr())}
          style={buttonStyle(activePreset === 'today')}
        >
          Today
        </button>
        <button
          type="button"
          onClick={() => handlePresetClick('7days', getPastDateStr(7), getTodayStr())}
          style={buttonStyle(activePreset === '7days')}
        >
          7D
        </button>
        <button
          type="button"
          onClick={() => handlePresetClick('30days', getPastDateStr(30), getTodayStr())}
          style={buttonStyle(activePreset === '30days')}
        >
          30D
        </button>
        <button
          type="button"
          onClick={() => handlePresetClick('90days', getPastDateStr(90), getTodayStr())}
          style={buttonStyle(activePreset === '90days')}
        >
          90D
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <input
          type="date"
          value={startDate}
          max={endDate}
          onChange={(e) => handleCustomDateChange('start', e.target.value)}
          aria-label="Start date"
          style={{
            padding: '0.35rem 0.5rem',
            borderRadius: '6px',
            border: '1px solid var(--border-color, #cbd5e1)',
            fontSize: '0.8rem',
            backgroundColor: 'var(--card-bg, #ffffff)',
            color: 'var(--text-main, #334155)',
            outline: 'none'
          }}
        />
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>to</span>
        <input
          type="date"
          value={endDate}
          min={startDate}
          max={getTodayStr()}
          onChange={(e) => handleCustomDateChange('end', e.target.value)}
          aria-label="End date"
          style={{
            padding: '0.35rem 0.5rem',
            borderRadius: '6px',
            border: '1px solid var(--border-color, #cbd5e1)',
            fontSize: '0.8rem',
            backgroundColor: 'var(--card-bg, #ffffff)',
            color: 'var(--text-main, #334155)',
            outline: 'none'
          }}
        />
      </div>
    </div>
  );
};

export default DateRangePicker;
