export type InventoryKey =
  | 'food'
  | 'vetmedin'
  | 'sildenafil'
  | 'antinol'
  | 'nexgard'
  | 'diapers';

export type AlertLevel = 'ok' | 'yellow' | 'red';

export type TaskKind = 'daily' | 'nexgard' | 'librela' | 'diaper_daily';

export interface TaskDeduction {
  itemKey: InventoryKey;
  amount: number;
}

export interface TaskDisplayItem {
  id: string;
  label: string;
  dosage: string;
  imageSrc?: string;
  /** Renders as a prominent full-width meal callout bar (used for Food at 7am & 5pm) */
  isMealBar?: boolean;
  /** Optional width class tuned to image aspect ratio for easy viewing */
  tileWidthClass?: string;
}

export interface DailyTaskDefinition {
  id: string;
  time24: string;
  timeLabel: string;
  label: string;
  displayItems: TaskDisplayItem[];
  deductions: TaskDeduction[];
}

export interface InventoryItem {
  key: InventoryKey;
  name: string;
  qty: number;
  unit: string;
  /** Daily consumption rate for scheduled consumables (null for Nexgard & Diapers) */
  dailyRate: number | null;
  lastEditedBy: string;
  lastEditedAt: string;
}

export interface CompletedTaskEntry {
  id: string;
  title: string;
  timeLabel: string;
  doseLabel: string;
  kind: TaskKind;
  deductions: TaskDeduction[];
  /** Legacy fields kept optional for backward compatibility with existing localStorage entries */
  itemKey?: InventoryKey | 'librela';
  doseDeducted?: number;
  completedBy: string;
  completedAt: string;
  completedAtIso: string;
  /** Snapshot values so UNDO cleanly restores periodic task schedules & diaper logs */
  previousNexgardMonth?: string | null;
  previousNexgardDate?: string | null;
  previousLibrelaLastDate?: string | null;
  diaperCountLogged?: number;
  diaperDateKey?: string;
}

export interface HandoffNote {
  text: string;
  updatedBy: string;
  updatedAt: string;
}

export interface AcknowledgedAlertEntry {
  level: 'yellow' | 'red' | 'overdue';
  by: string;
  at: string;
}

export interface StockAlertView {
  alertKey: string;
  itemKey: InventoryKey;
  name: string;
  qtyLabel: string;
  detailLabel: string;
  statusLabel: string;
  level: 'yellow' | 'red';
}

export interface PetCareState {
  version: number;
  initialized: boolean;
  initializedDate: string; // YYYY-MM-DD (SGT)
  lastDailyResetDate: string; // YYYY-MM-DD (SGT)
  completedToday: Record<string, CompletedTaskEntry>;
  /** Alerts acknowledged for today (auto-resets at midnight SGT) */
  acknowledgedAlertsToday: Record<string, AcknowledgedAlertEntry>;
  /** YYYY-MM of the most recent Nexgard monthly cycle satisfied (e.g. "2026-12") */
  nexgardLastCompletedMonth: string | null;
  nexgardLastCompletedDate: string | null;
  /** YYYY-MM-DD of the most recent Librela injection */
  librelaLastDate: string;
  librelaEditedBy: string;
  librelaEditedAt: string;
  /** Actual logged diaper usage counts keyed by YYYY-MM-DD (SGT) */
  diaperUsageByDate: Record<string, number>;
  inventory: Record<InventoryKey, InventoryItem>;
  handoffNote: HandoffNote;
  knownCaretakers: string[];
  updatedAtIso: string;
}

export interface ActiveTaskView {
  id: string;
  kind: TaskKind;
  timeLabel: string;
  title: string;
  displayItems: TaskDisplayItem[];
  doseLabel: string;
  deductions: TaskDeduction[];
  isOverdue: boolean;
  overdueDetail?: string;
}

export interface OnboardingPayload {
  food: number;
  vetmedin: number;
  sildenafil: number;
  antinol: number;
  nexgard: number;
  diapers: number;
  librelaLastDate: string;
  nexgardAlreadyGivenThisMonth: boolean;
}
