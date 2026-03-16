/**
 * Ovulation Calculator — script.js
 * All calculations are client-side. No data leaves the browser.
 *
 * Core formulae:
 *   Ovulation day  = LMP + (cycleLength - 14)
 *   Fertile window = ovulationDay - 5  ..  ovulationDay
 *   Next period    = LMP + cycleLength
 *
 * Conception probability relative to ovulation day:
 *   -5 → 10%   -4 → 12%   -3 → 16%   -2 → 27%
 *   -1 → 33%    0 → 20%   +1 →  0%
 */

'use strict';

/* ============================================================
   CONSTANTS
   ============================================================ */

const CONCEPTION_PROBS = [
  { dayOffset: -5, pct: 10,  cls: 'low',      label: '5 days before' },
  { dayOffset: -4, pct: 12,  cls: 'low',      label: '4 days before' },
  { dayOffset: -3, pct: 16,  cls: 'moderate', label: '3 days before' },
  { dayOffset: -2, pct: 27,  cls: 'high',     label: '2 days before' },
  { dayOffset: -1, pct: 33,  cls: 'peak',     label: '1 day before' },
  { dayOffset:  0, pct: 20,  cls: 'high',     label: 'Ovulation day' },
  { dayOffset:  1, pct: 0,   cls: 'none',     label: '1 day after'   },
];

const DAY_NAMES  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const SHORT_MONTH = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec'
];

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */

/** Add `n` days to a Date, returning a new Date (no mutation). */
function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

/** Return true if two Date objects fall on the same calendar day. */
function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth()    === b.getMonth()    &&
    a.getDate()     === b.getDate()
  );
}

/** Format a Date as "Mon DD, YYYY". */
function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
    year:  'numeric',
  });
}

/** Format a Date as "DayOfWeek, Month DD". */
function formatDow(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month:   'long',
    day:     'numeric',
  });
}

/**
 * Parse the value from a date input (YYYY-MM-DD) into a local Date
 * without timezone shift.
 */
function parseLocalDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/* ============================================================
   CALCULATION ENGINE
   ============================================================ */

/**
 * Given LMP, cycleLength (days), and periodLength (days),
 * return an object with all key cycle dates.
 */
function calculateCycle(lmp, cycleLength, periodLength) {
  const lutealPhase  = 14;
  const ovulationDay = addDays(lmp, cycleLength - lutealPhase);
  const fertileStart = addDays(ovulationDay, -5);
  const fertileEnd   = ovulationDay;              // day of ovulation is last fertile day
  const nextPeriod   = addDays(lmp, cycleLength);
  const periodEnd    = addDays(lmp, periodLength - 1);

  return { ovulationDay, fertileStart, fertileEnd, nextPeriod, periodEnd, lmp };
}

/**
 * Generate cycle data for `numCycles` future cycles starting from `lmp`.
 * Returns an array of cycle objects.
 */
function generateCycles(lmp, cycleLength, periodLength, numCycles) {
  const cycles = [];
  for (let i = 0; i < numCycles; i++) {
    const cycleLmp = addDays(lmp, i * cycleLength);
    cycles.push(calculateCycle(cycleLmp, cycleLength, periodLength));
  }
  return cycles;
}

/* ============================================================
   DAY-TYPE RESOLVER
   Classifies a calendar date against multiple cycle objects.
   ============================================================ */

/**
 * Given a Date `d` and an array of cycle data objects,
 * returns the highest-priority class string for that day.
 *
 * Priority (highest first):
 *   day-ovulation > day-fertile-N > day-period > day-next-period
 */
function getDayClass(d, cycles) {
  for (const cycle of cycles) {
    // Ovulation — highest priority
    if (sameDay(d, cycle.ovulationDay)) {
      return { cls: 'day-ovulation', title: 'Ovulation Day' };
    }
  }

  for (const cycle of cycles) {
    // Fertile window (day-fertile-5 closest to ovulation = brightest)
    if (d >= cycle.fertileStart && d < cycle.ovulationDay) {
      const diff = Math.round((cycle.ovulationDay - d) / 86400000); // days before ovulation
      // diff is 1–5; 1 = brightest (day-fertile-5)
      const intensity = 6 - diff; // 1→5, 2→4, 3→3, 4→2, 5→1
      return {
        cls: `day-fertile-${intensity}`,
        title: `Fertile Window (${diff} day${diff > 1 ? 's' : ''} before ovulation)`,
      };
    }
  }

  for (const cycle of cycles) {
    // Period days
    if (d >= cycle.lmp && d <= cycle.periodEnd) {
      const dayNum = Math.round((d - cycle.lmp) / 86400000) + 1;
      return { cls: 'day-period', title: `Period Day ${dayNum}` };
    }
  }

  for (const cycle of cycles) {
    // Next-period prediction dot (first day of next cycle)
    if (sameDay(d, cycle.nextPeriod)) {
      return { cls: 'day-next-period', title: 'Predicted Next Period' };
    }
  }

  return null;
}

/* ============================================================
   RENDER FUNCTIONS
   ============================================================ */

/** Render the key-date summary cards. */
function renderKeyDates(cycle) {
  document.getElementById('ovulationDate').textContent = formatDate(cycle.ovulationDay);
  document.getElementById('ovulationDow').textContent  = formatDow(cycle.ovulationDay);

  document.getElementById('fertileRange').textContent =
    `${formatDate(cycle.fertileStart)} – ${formatDate(cycle.fertileEnd)}`;

  document.getElementById('nextPeriodDate').textContent = formatDate(cycle.nextPeriod);
  document.getElementById('nextPeriodDow').textContent  = formatDow(cycle.nextPeriod);
}

/** Render the conception probability bar chart. */
function renderProbChart(cycle) {
  const container = document.getElementById('probChart');
  container.innerHTML = '';

  const maxPct = Math.max(...CONCEPTION_PROBS.map(p => p.pct));

  CONCEPTION_PROBS.forEach(({ dayOffset, pct, cls, label }) => {
    const date    = addDays(cycle.ovulationDay, dayOffset);
    const isOvDay = dayOffset === 0;
    const isPeak  = dayOffset === -1;
    const heightPct = maxPct > 0 ? (pct / maxPct) * 100 : 0;

    const wrap = document.createElement('div');
    wrap.className = 'prob-bar-wrap';

    const pctLabel = document.createElement('div');
    pctLabel.className = 'prob-pct';
    pctLabel.textContent = pct > 0 ? `${pct}%` : '0%';

    const bar = document.createElement('div');
    bar.className = `prob-bar ${cls}`;
    // We set height via inline style so the CSS transition animates from 0
    bar.style.height = '0%';
    // Delay to trigger animation after paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.height = `${Math.max(heightPct, 2)}%`;
      });
    });
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${label}: ${pct}%`);

    const dayLabel = document.createElement('div');
    dayLabel.className = 'prob-day-label' + (isOvDay || isPeak ? ' highlight' : '');
    // Show short date and relative label
    const shortDate = `${SHORT_MONTH[date.getMonth()]} ${date.getDate()}`;
    if (isOvDay) {
      dayLabel.innerHTML = `${shortDate}<br><strong>Ov.</strong>`;
    } else {
      dayLabel.innerHTML = `${shortDate}<br>${dayOffset > 0 ? '+' : ''}${dayOffset}d`;
    }

    wrap.appendChild(pctLabel);
    wrap.appendChild(bar);
    wrap.appendChild(dayLabel);
    container.appendChild(wrap);
  });
}

/**
 * Build a single-month mini calendar.
 * @param {number} year
 * @param {number} month  0-based
 * @param {Array}  cycles  array of cycle objects for day classification
 */
function buildMiniCalendar(year, month, cycles) {
  const today     = new Date();
  const firstDay  = new Date(year, month, 1);
  const lastDay   = new Date(year, month + 1, 0);
  const startDow  = firstDay.getDay(); // 0 = Sunday

  const wrapper = document.createElement('div');
  wrapper.className = 'mini-calendar';

  // Header
  const header = document.createElement('div');
  header.className = 'mini-cal-header';
  header.textContent = `${MONTH_NAMES[month]} ${year}`;
  wrapper.appendChild(header);

  const grid = document.createElement('div');
  grid.className = 'mini-cal-grid';

  // Day-of-week headers
  DAY_NAMES.forEach(name => {
    const cell = document.createElement('div');
    cell.className = 'mini-cal-dow';
    cell.textContent = name.charAt(0);
    grid.appendChild(cell);
  });

  // Empty cells before month starts
  for (let i = 0; i < startDow; i++) {
    const empty = document.createElement('div');
    empty.className = 'mini-cal-day empty';
    grid.appendChild(empty);
  }

  // Day cells
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const cell = document.createElement('div');
    cell.className = 'mini-cal-day';

    if (sameDay(date, today)) {
      cell.classList.add('today');
    }

    const dayInfo = getDayClass(date, cycles);
    if (dayInfo) {
      cell.classList.add(dayInfo.cls);
      cell.setAttribute('title', dayInfo.title);
    }

    cell.textContent = d;
    grid.appendChild(cell);
  }

  wrapper.appendChild(grid);
  return wrapper;
}

/** Render 3 months of mini calendars starting from LMP month. */
function renderCalendars(lmp, cycles) {
  const container = document.getElementById('calendarsContainer');
  container.innerHTML = '';

  // Start from the month containing LMP, show 3 months
  const startYear  = lmp.getFullYear();
  const startMonth = lmp.getMonth();

  for (let i = 0; i < 3; i++) {
    let month = startMonth + i;
    let year  = startYear;
    while (month > 11) { month -= 12; year++; }
    const cal = buildMiniCalendar(year, month, cycles);
    container.appendChild(cal);
  }
}

/* ============================================================
   MAIN CONTROLLER
   ============================================================ */

function runCalculation() {
  const lmpInput    = document.getElementById('lmpDate');
  const cycleInput  = document.getElementById('cycleLength');
  const periodInput = document.getElementById('periodLength');

  // --- Validate ---
  if (!lmpInput.value) {
    lmpInput.style.borderColor = 'var(--accent-pink)';
    lmpInput.focus();
    return;
  }
  lmpInput.style.borderColor = '';

  const lmp         = parseLocalDate(lmpInput.value);
  const cycleLength = parseInt(cycleInput.value, 10)  || 28;
  const periodLength= parseInt(periodInput.value, 10) || 5;

  if (isNaN(lmp.getTime())) return;
  if (cycleLength < 21 || cycleLength > 35) return;
  if (periodLength < 1 || periodLength > 10) return;

  // --- Calculate 3 cycles for calendar coverage ---
  const cycles = generateCycles(lmp, cycleLength, periodLength, 3);
  const primaryCycle = cycles[0];

  // --- Render ---
  renderKeyDates(primaryCycle);
  renderProbChart(primaryCycle);
  renderCalendars(lmp, cycles);

  // --- Show results ---
  const resultsEl = document.getElementById('resultsSection');
  resultsEl.hidden = false;

  // Smooth scroll to results
  setTimeout(() => {
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

/* ============================================================
   SLIDER ↔ NUMBER INPUT SYNC
   ============================================================ */

function syncInputs(rangeId, numberId, min, max) {
  const range  = document.getElementById(rangeId);
  const number = document.getElementById(numberId);

  range.addEventListener('input', () => {
    number.value = range.value;
  });

  number.addEventListener('input', () => {
    const val = Math.min(max, Math.max(min, parseInt(number.value, 10) || min));
    range.value  = val;
    number.value = val;
  });

  number.addEventListener('blur', () => {
    const val = Math.min(max, Math.max(min, parseInt(number.value, 10) || min));
    range.value  = val;
    number.value = val;
  });
}

/* ============================================================
   FORM SUBMIT
   ============================================================ */

document.getElementById('calcForm').addEventListener('submit', (e) => {
  e.preventDefault();
  runCalculation();
});

/* ============================================================
   INIT
   ============================================================ */

(function init() {
  // Set default LMP to today
  const today  = new Date();
  const yyyy   = today.getFullYear();
  const mm     = String(today.getMonth() + 1).padStart(2, '0');
  const dd     = String(today.getDate()).padStart(2, '0');
  document.getElementById('lmpDate').value = `${yyyy}-${mm}-${dd}`;

  // Wire sliders
  syncInputs('cycleLengthRange',  'cycleLength',  21, 35);
  syncInputs('periodLengthRange', 'periodLength',  1, 10);

  // Run immediately on load so users see sample output
  runCalculation();
})();
