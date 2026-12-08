import React, { useMemo, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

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
      <div className="lw-cal-header">
        <button
          type="button"
          onClick={prevMonth}
          className="lw-btn-outline"
          style={{ padding: '7px 12px', borderRadius: 10 }}
        >
          <ChevronRight size={18} />
        </button>

        <h3 style={{ fontSize: 19, fontWeight: 800, color: 'var(--ink)' }}>
          {MONTHS_AR[viewMonth]} {viewYear}
        </h3>

        <button
          type="button"
          onClick={nextMonth}
          className="lw-btn-outline"
          style={{ padding: '7px 12px', borderRadius: 10 }}
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <div className="lw-cal-grid">
        {DAYS_AR.map((dayName) => (
          <div key={dayName} className="lw-cal-day-name">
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
            'lw-cal-cell',
            isPast ? 'past' : '',
            isBooked ? 'booked' : '',
            isSelected ? 'selected' : '',
            inRange ? 'in-range' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <motion.button
              key={dateStr}
              type="button"
              disabled={isPast || isBooked}
              whileHover={!isPast && !isBooked ? { scale: 1.06 } : undefined}
              whileTap={!isPast && !isBooked ? { scale: 0.94 } : undefined}
              onClick={() => handleDayClick(dateStr)}
              className={cls}
              title={isBooked ? 'محجوز بالكامل' : dateStr}
            >
              <span>{day}</span>
              {isBooked && <span style={{ fontSize: 9, fontWeight: 700 }}>محجوز</span>}
            </motion.button>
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
          color: 'var(--muted)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 4,
              background: 'var(--bg-ivory)',
              border: '1px solid var(--border-gold)',
            }}
          />
          متاح
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 4,
              background: 'var(--gold-gradient)',
            }}
          />
          الفترة المختارة
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 4,
              background: 'var(--danger-bg)',
              border: '1px solid rgba(185,28,28,0.3)',
            }}
          />
          محجوز بالكامل
        </span>
      </div>
    </div>
  );
}
