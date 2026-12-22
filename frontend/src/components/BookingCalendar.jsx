import React, { useMemo, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

const MONTHS_AR = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const DAYS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

function formatYmd(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export default function BookingCalendar({
  bookedDates = [],
  startDate,
  endDate,
  onSelectRange,
}) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates]);

  const cells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      list.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push(d);
    }
    return list;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (dateStr) => {
    if (dateStr < todayStr || bookedSet.has(dateStr)) return;

    if (!startDate || (startDate && endDate && startDate !== endDate)) {
      onSelectRange(dateStr, dateStr);
    } else if (dateStr < startDate) {
      onSelectRange(dateStr, startDate);
    } else {
      onSelectRange(startDate, dateStr);
    }
  };

  return (
    <div>
      <div className="ds-cal-header">
        <button
          type="button"
          onClick={prevMonth}
          className="ds-btn-outline-subtle"
          style={{ width: 38, height: 38, padding: 0, borderRadius: '50%' }}
        >
          <ChevronRight size={18} />
        </button>

        <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ab-ink)' }}>
          {MONTHS_AR[viewMonth]} {viewYear}
        </h3>

        <button
          type="button"
          onClick={nextMonth}
          className="ds-btn-outline-subtle"
          style={{ width: 38, height: 38, padding: 0, borderRadius: '50%' }}
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <div className="ds-cal-grid">
        {DAYS_AR.map((dayName) => (
          <div key={dayName} className="ds-cal-day-name">
            {dayName}
          </div>
        ))}

        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;
          const dateStr = formatYmd(viewYear, viewMonth, day);
          const isPast = dateStr < todayStr;
          const isBooked = bookedSet.has(dateStr);
          const isSelected = dateStr === startDate || dateStr === endDate;
          const inRange =
            startDate && endDate && dateStr > startDate && dateStr < endDate;

          const cls = [
            'ds-cal-cell',
            isPast ? 'past' : '',
            isBooked ? 'booked' : '',
            isSelected ? 'selected' : '',
            inRange ? 'in-range' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isPast || isBooked}
              onClick={() => handleDayClick(dateStr)}
              className={cls}
              title={isBooked ? 'محجوز بالكامل' : dateStr}
            >
              <span>{day}</span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 18,
          marginTop: 18,
          fontSize: 12.5,
          color: 'var(--ab-muted)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              border: '1px solid var(--ab-hairline)',
              background: '#fff',
            }}
          />
          متاح
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: 'var(--ab-ink)',
            }}
          />
          المحدد
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: 'var(--ab-error-bg)',
              border: '1px solid rgba(193,53,21,0.35)',
            }}
          />
          محجوز بالكامل
        </span>
      </div>
    </div>
  );
}
