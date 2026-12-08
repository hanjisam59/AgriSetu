import { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react';

function CalendarPicker({ value, onChange, min, max, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const minDate = min ? new Date(min + 'T00:00:00') : null;
  const maxDate = max ? new Date(max + 'T00:00:00') : null;
  const selectedDate = value ? new Date(value + 'T00:00:00') : null;

  const initialView = selectedDate || (maxDate ? new Date(maxDate) : new Date());
  const [viewYear, setViewYear] = useState(initialView.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialView.getMonth());

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (value) {
      const d = new Date(value + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const canGoPrev = !minDate || new Date(viewYear, viewMonth, 1) > new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const canGoNext = !maxDate || new Date(viewYear, viewMonth, 1) < new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const handleSelectDay = (day) => {
    const m = String(viewMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    const dateStr = `${viewYear}-${m}-${d}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
  };

  const handleToday = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;
    onChange(todayStr);
    setIsOpen(false);
  };

  const displayValue = value ? (() => {
    try {
      const [y, m, d] = value.split('-');
      if (y && m && d) return `${d}-${m}-${y}`;
      return value;
    } catch (_) {
      return value;
    }
  })() : '';

  return (
    <div className="relative" ref={containerRef}>
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`input-field flex items-center justify-between cursor-pointer py-2 pr-3 select-none ${
          disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'hover:border-brand-primary'
        }`}
      >
        <span className={displayValue ? 'text-brand-dark font-medium' : 'text-gray-400'}>
          {displayValue || 'Select date'}
        </span>
        <div className="flex items-center gap-1.5">
          {displayValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-0.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <Calendar className="w-4 h-4 text-brand-primary" />
        </div>
      </div>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 w-72 transition-all">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrev}
              className={`p-1.5 rounded-lg border border-gray-200 transition-colors ${
                canGoPrev ? 'hover:bg-gray-50 text-brand-dark' : 'opacity-30 cursor-not-allowed text-gray-300'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-sm text-brand-dark">
              {monthNames[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              disabled={!canGoNext}
              className={`p-1.5 rounded-lg border border-gray-200 transition-colors ${
                canGoNext ? 'hover:bg-gray-50 text-brand-dark' : 'opacity-30 cursor-not-allowed text-gray-300'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
              <span key={w} className="text-[11px] font-semibold text-neutral-muted py-1">
                {w}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="h-8" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateObj = new Date(viewYear, viewMonth, day);
              dateObj.setHours(0, 0, 0, 0);

              const isBeforeMin = minDate && dateObj < minDate;
              const isAfterMax = maxDate && dateObj > maxDate;
              const isDisabled = isBeforeMin || isAfterMax;

              const isSelected =
                selectedDate &&
                selectedDate.getFullYear() === viewYear &&
                selectedDate.getMonth() === viewMonth &&
                selectedDate.getDate() === day;

              const isToday =
                new Date().getFullYear() === viewYear &&
                new Date().getMonth() === viewMonth &&
                new Date().getDate() === day;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-8 mx-auto flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-brand-primary text-white shadow-sm'
                      : isDisabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : isToday
                      ? 'border border-brand-primary text-brand-primary hover:bg-brand-light'
                      : 'text-brand-dark hover:bg-brand-light'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100 text-xs">
            <button
              type="button"
              onClick={handleToday}
              className="text-brand-primary font-semibold hover:underline"
            >
              Today
            </button>
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="text-neutral-muted hover:text-brand-dark"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FilterPanel({ filters, onFilterChange, onReset, isOpen, onToggle, disabled = false }) {
  return (
    <>
      <button
        onClick={onToggle}
        className={`btn-outline gap-2 ${isOpen ? 'bg-brand-primary text-white' : ''}`}
      >
        <SlidersHorizontal className="w-4 h-4" />
        Filters
      </button>
      {isOpen && (
        <div className="card p-4 mt-3">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-brand-dark">Filters</h4>
            <button onClick={onReset} className="text-xs text-brand-primary hover:underline">
              Reset All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filters.map((filter) => (
              <div key={filter.key}>
                <label className="text-xs font-medium text-neutral-muted mb-1 block">
                  {filter.label}
                </label>
                {filter.type === 'date' ? (
                  <CalendarPicker
                    value={filter.value}
                    onChange={(val) => onFilterChange(filter.key, val)}
                    min={filter.min}
                    max={filter.max}
                    disabled={disabled}
                  />
                ) : filter.type === 'select' ? (
                  <select
                    value={filter.value}
                    onChange={(e) => onFilterChange(filter.key, e.target.value)}
                    disabled={disabled}
                    className={`input-field text-sm py-2 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <option value="">All</option>
                    {filter.options.map((opt) => (
                      <option key={opt.value || opt} value={opt.value || opt}>
                        {opt.label || opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div>
                    <input
                      type="text"
                      list={filter.options && filter.options.length > 0 ? `list-${filter.key}` : undefined}
                      value={filter.value || ''}
                      onChange={(e) => onFilterChange(filter.key, e.target.value)}
                      placeholder={filter.placeholder || ''}
                      disabled={disabled}
                      className={`input-field text-sm py-2 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    />
                    {filter.options && filter.options.length > 0 && (
                      <datalist id={`list-${filter.key}`}>
                        {filter.options.map((opt) => (
                          <option key={opt.value || opt} value={opt.value || opt} />
                        ))}
                      </datalist>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
