import {
  AlertLevel,
  DailyTaskDefinition,
  InventoryItem,
  InventoryKey,
  PetCareState,
} from '../types/petCare';

export const SGT_TIMEZONE = 'Asia/Singapore';

export const MED_IMAGES = {
  food: '/assets/aistudio/dogfood-Photoroom_a84a1b2c.png',
  sildenafil: '/assets/aistudio/sildenafil_1e0cc7bd.jpeg',
  nexgard: '/assets/aistudio/nexgard_85d9cc27.jpeg',
  vetmedin: '/assets/aistudio/vetmedin_49a4f6cb.png',
  antinol: '/assets/aistudio/antinol_69df28a1.jpeg',
  renalN: '/assets/aistudio/renal_n_8ea7e879.jpeg',
  heartSupplement: '/assets/aistudio/heart_supplement_d01f7d8f.jpeg',
} as const;

export const DAILY_SCHEDULE: DailyTaskDefinition[] = [
  {
    id: 'slot_0700',
    time24: '07:00',
    timeLabel: '07:00 AM',
    label: 'Morning Meal & Meds',
    displayItems: [
      {
        id: 'food_am',
        label: 'Food',
        dosage: '200 g',
        imageSrc: MED_IMAGES.food,
        isMealBar: true,
      },
      {
        id: 'sild_am',
        label: 'Sildenafil',
        dosage: '2 tabs',
        imageSrc: MED_IMAGES.sildenafil,
        tileWidthClass: 'w-[90px] sm:w-[98px]',
      },
      {
        id: 'anti_am',
        label: 'Antinol',
        dosage: '1 dose',
        imageSrc: MED_IMAGES.antinol,
        tileWidthClass: 'w-[74px] sm:w-[82px]',
      },
      {
        id: 'renal_am',
        label: 'Renal N',
        dosage: 'AM meal',
        imageSrc: MED_IMAGES.renalN,
        tileWidthClass: 'w-[74px] sm:w-[82px]',
      },
    ],
    deductions: [
      { itemKey: 'food', amount: 200 },
      { itemKey: 'sildenafil', amount: 2 },
      { itemKey: 'antinol', amount: 1 },
    ],
  },
  {
    id: 'slot_1100',
    time24: '11:00',
    timeLabel: '11:00 AM',
    label: 'Vetmedin',
    displayItems: [
      {
        id: 'vetm_11',
        label: 'Vetmedin',
        dosage: '0.35 ml',
        imageSrc: MED_IMAGES.vetmedin,
        tileWidthClass: 'w-[74px] sm:w-[82px]',
      },
    ],
    deductions: [{ itemKey: 'vetmedin', amount: 0.35 }],
  },
  {
    id: 'slot_1500',
    time24: '15:00',
    timeLabel: '03:00 PM',
    label: 'Sildenafil',
    displayItems: [
      {
        id: 'sild_15',
        label: 'Sildenafil',
        dosage: '2 tabs',
        imageSrc: MED_IMAGES.sildenafil,
        tileWidthClass: 'w-[90px] sm:w-[98px]',
      },
    ],
    deductions: [{ itemKey: 'sildenafil', amount: 2 }],
  },
  {
    id: 'slot_1700',
    time24: '17:00',
    timeLabel: '05:00 PM',
    label: 'Second Meal & Supplement',
    displayItems: [
      {
        id: 'food_pm',
        label: 'Food',
        dosage: '200 g',
        imageSrc: MED_IMAGES.food,
        isMealBar: true,
      },
      {
        id: 'heart_pm',
        label: 'Heart supplement',
        dosage: 'Heart',
        imageSrc: MED_IMAGES.heartSupplement,
        tileWidthClass: 'w-[74px] sm:w-[82px]',
      },
    ],
    deductions: [{ itemKey: 'food', amount: 200 }],
  },
  {
    id: 'slot_2300',
    time24: '23:00',
    timeLabel: '11:00 PM',
    label: 'Night Meds',
    displayItems: [
      {
        id: 'vetm_23',
        label: 'Vetmedin',
        dosage: '0.35 ml',
        imageSrc: MED_IMAGES.vetmedin,
        tileWidthClass: 'w-[74px] sm:w-[82px]',
      },
      {
        id: 'sild_23',
        label: 'Sildenafil',
        dosage: '2 tabs',
        imageSrc: MED_IMAGES.sildenafil,
        tileWidthClass: 'w-[90px] sm:w-[98px]',
      },
    ],
    deductions: [
      { itemKey: 'vetmedin', amount: 0.35 },
      { itemKey: 'sildenafil', amount: 2 },
    ],
  },
];

export interface SgtParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: string;
  dateKey: string; // YYYY-MM-DD
  monthKey: string; // YYYY-MM
  time12: string; // 07:05 PM
  fullHeaderLabel: string; // MON, 21 DEC 2026
}

export function getSgtParts(now: Date = new Date()): SgtParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: SGT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const pick = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const year = Number(pick('year'));
  const month = Number(pick('month'));
  const day = Number(pick('day'));
  let hour = Number(pick('hour'));
  if (hour === 24) hour = 0;
  const minute = Number(pick('minute'));
  const weekday = pick('weekday').toUpperCase();

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const dateKey = `${year}-${mm}-${dd}`;
  const monthKey = `${year}-${mm}`;

  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const time12 = `${String(hour12).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0'
  )} ${period}`;

  const monthNames = [
    'JAN',
    'FEB',
    'MAR',
    'APR',
    'MAY',
    'JUN',
    'JUL',
    'AUG',
    'SEP',
    'OCT',
    'NOV',
    'DEC',
  ];

  const fullHeaderLabel = `${weekday}, ${dd} ${monthNames[month - 1]} ${year}`;

  return {
    year,
    month,
    day,
    hour,
    minute,
    weekday,
    dateKey,
    monthKey,
    time12,
    fullHeaderLabel,
  };
}

export function getSgtAuditStamp(now: Date = new Date()): string {
  const p = getSgtParts(now);
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${String(p.day).padStart(2, '0')} ${monthNames[p.month - 1]} · ${p.time12}`;
}

export function parseDateKeyToUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function utcMsToDateKey(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Returns signed integer days from dateKeyA to dateKeyB (positive if B is after A). */
export function diffCalendarDays(dateKeyA: string, dateKeyB: string): number {
  const msA = parseDateKeyToUtcMs(dateKeyA);
  const msB = parseDateKeyToUtcMs(dateKeyB);
  return Math.round((msB - msA) / 86_400_000);
}

export function formatReadableDate(dateKey: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return '—';
  const ms = parseDateKeyToUtcMs(dateKey);
  const dt = new Date(ms);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${days[dt.getUTCDay()]}, ${String(dt.getUTCDate()).padStart(2, '0')} ${
    months[dt.getUTCMonth()]
  } ${dt.getUTCFullYear()}`;
}

export function getPreviousMonthKey(year: number, month: number): string {
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  return `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
}

export function getNextMonthKey(year: number, month: number): string {
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
}

export interface LibrelaScheduleInfo {
  raw42DayKey: string;
  nextDueDateKey: string;
  snappedFromWeekday: boolean;
  daysUntilDue: number; // < 0 means overdue, 0 means due today, > 0 means future
  status: 'overdue' | 'due-today' | 'upcoming';
}

/**
 * Librela Vax: Every 6 weeks (42 days after last dose),
 * automatically snapping forward to the next Saturday if the 42-day mark lands on Mon-Fri.
 * If the 42-day mark lands on Saturday (6) or Sunday (0), keep that weekend day.
 */
export function computeLibrelaSchedule(
  lastDateKey: string,
  todayKey: string
): LibrelaScheduleInfo {
  const baseMs = parseDateKeyToUtcMs(lastDateKey);
  const rawDate = new Date(baseMs);
  rawDate.setUTCDate(rawDate.getUTCDate() + 42);
  const raw42DayKey = utcMsToDateKey(rawDate.getTime());

  const dayOfWeek = rawDate.getUTCDay(); // 0 = Sun, 1..5 = Mon..Fri, 6 = Sat
  let snappedFromWeekday = false;

  if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    rawDate.setUTCDate(rawDate.getUTCDate() + (6 - dayOfWeek));
    snappedFromWeekday = true;
  }

  const nextDueDateKey = utcMsToDateKey(rawDate.getTime());
  const daysUntilDue = diffCalendarDays(todayKey, nextDueDateKey);

  let status: LibrelaScheduleInfo['status'] = 'upcoming';
  if (daysUntilDue < 0) status = 'overdue';
  else if (daysUntilDue === 0) status = 'due-today';

  return {
    raw42DayKey,
    nextDueDateKey,
    snappedFromWeekday,
    daysUntilDue,
    status,
  };
}

export interface NexgardScheduleInfo {
  cycleMonthKey: string; // YYYY-MM that is currently due/overdue or next up
  dueDateKey: string; // YYYY-MM-18
  nextUpcomingDateKey: string; // YYYY-MM-18 of next uncompleted cycle
  daysOverdue: number;
  status: 'completed' | 'due-today' | 'overdue' | 'upcoming';
}

/**
 * Nexgard: Monthly on the 18th (1 dose).
 * If missed on the 18th, carries over into MISSED / OVERDUE until checked off.
 */
export function computeNexgardSchedule(
  lastCompletedMonth: string | null,
  todayParts: SgtParts
): NexgardScheduleInfo {
  const currentCycleMonth =
    todayParts.day >= 18
      ? todayParts.monthKey
      : getPreviousMonthKey(todayParts.year, todayParts.month);
  const currentCycleDueDate = `${currentCycleMonth}-18`;

  const alreadySatisfied =
    lastCompletedMonth !== null && lastCompletedMonth >= currentCycleMonth;

  if (alreadySatisfied) {
    const nextMonthKey =
      todayParts.day >= 18
        ? getNextMonthKey(todayParts.year, todayParts.month)
        : todayParts.monthKey;
    const nextDue = `${nextMonthKey}-18`;
    return {
      cycleMonthKey: nextMonthKey,
      dueDateKey: nextDue,
      nextUpcomingDateKey: nextDue,
      daysOverdue: 0,
      status: todayParts.day === 18 ? 'completed' : 'upcoming',
    };
  }

  const diff = diffCalendarDays(currentCycleDueDate, todayParts.dateKey);
  if (diff === 0) {
    return {
      cycleMonthKey: currentCycleMonth,
      dueDateKey: currentCycleDueDate,
      nextUpcomingDateKey: currentCycleDueDate,
      daysOverdue: 0,
      status: 'due-today',
    };
  }

  return {
    cycleMonthKey: currentCycleMonth,
    dueDateKey: currentCycleDueDate,
    nextUpcomingDateKey: currentCycleDueDate,
    daysOverdue: Math.max(1, diff),
    status: 'overdue',
  };
}

export function roundQty(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatNumberClean(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return Number(value.toFixed(maxDecimals)).toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
  });
}

/**
 * Rolling daily diaper usage average strictly from actual logged usage days
 * (most recent 30 logged dates with usage > 0).
 */
export function computeDiaperRollingAverage(
  usageByDate: Record<string, number>
): { averagePerDay: number; trackedDays: number; totalLogged: number } {
  const entries = Object.entries(usageByDate)
    .filter(([, count]) => typeof count === 'number' && count > 0)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 30);

  if (entries.length === 0) {
    return { averagePerDay: 0, trackedDays: 0, totalLogged: 0 };
  }

  const totalLogged = entries.reduce((sum, [, count]) => sum + count, 0);
  return {
    averagePerDay: totalLogged / entries.length,
    trackedDays: entries.length,
    totalLogged,
  };
}

export interface InventoryHealth {
  alertLevel: AlertLevel;
  daysLeft: number | null;
  statusLabel: string;
  runwayPercent: number; // 0..100 for flat segmented bar
}

export function evaluateInventoryHealth(
  key: InventoryKey,
  item: InventoryItem,
  state: PetCareState
): InventoryHealth {
  if (key === 'nexgard') {
    const doses = item.qty;
    const runwayPercent = Math.min(100, Math.max(0, (doses / 6) * 100));
    if (doses <= 1) {
      return {
        alertLevel: 'red',
        daysLeft: null,
        statusLabel: 'CRITICAL · ≤ 1 DOSE',
        runwayPercent,
      };
    }
    if (doses <= 2) {
      return {
        alertLevel: 'yellow',
        daysLeft: null,
        statusLabel: 'LOW STOCK · 2 DOSES',
        runwayPercent,
      };
    }
    return {
      alertLevel: 'ok',
      daysLeft: null,
      statusLabel: 'STOCK NOMINAL',
      runwayPercent,
    };
  }

  const effectiveDaily =
    key === 'diapers'
      ? computeDiaperRollingAverage(state.diaperUsageByDate).averagePerDay
      : item.dailyRate ?? 0;

  if (effectiveDaily <= 0) {
    return {
      alertLevel: 'ok',
      daysLeft: null,
      statusLabel: key === 'diapers' ? 'AWAITING USAGE LOG' : 'RATE NOT SET',
      runwayPercent: item.qty > 0 ? 100 : 0,
    };
  }

  const exactDays = item.qty / effectiveDaily;
  const daysLeft = Math.floor(exactDays);
  const runwayPercent = Math.min(100, Math.max(0, (exactDays / 60) * 100));

  if (exactDays <= 14) {
    return {
      alertLevel: 'red',
      daysLeft,
      statusLabel: 'CRITICAL · ≤ 14D',
      runwayPercent,
    };
  }
  if (exactDays <= 30) {
    return {
      alertLevel: 'yellow',
      daysLeft,
      statusLabel: 'LOW STOCK · ≤ 30D',
      runwayPercent,
    };
  }
  return {
    alertLevel: 'ok',
    daysLeft,
    statusLabel: 'STOCK NOMINAL',
    runwayPercent,
  };
}
