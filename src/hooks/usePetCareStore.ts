import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActiveTaskView,
  CompletedTaskEntry,
  InventoryKey,
  OnboardingPayload,
  PetCareState,
  StockAlertView,
} from '../types/petCare';
import {
  DEFAULT_HOUSEHOLD_ID,
  loadLocalCaretaker,
  loadLocalLedgerState,
  persistLedgerState,
  saveLocalCaretaker,
  subscribeToLedgerSync,
} from '../services/firestoreSync';
import {
  computeLibrelaSchedule,
  computeNexgardSchedule,
  DAILY_SCHEDULE,
  evaluateInventoryHealth,
  formatNumberClean,
  formatReadableDate,
  getPreviousMonthKey,
  getSgtAuditStamp,
  getSgtParts,
  MED_IMAGES,
  roundQty,
  SgtParts,
} from '../utils/sgtTime';

function buildInitialState(
  payload: OnboardingPayload,
  caretakerName: string,
  now: Date
): PetCareState {
  const parts = getSgtParts(now);
  const stamp = getSgtAuditStamp(now);
  const actor = caretakerName.trim() || 'Caretaker';

  // Determine initial Nexgard completion state so before-18th onboarding doesn't trigger a false prior-month overdue
  let nexgardLastCompletedMonth: string | null = null;
  let nexgardLastCompletedDate: string | null = null;

  if (parts.day < 18) {
    nexgardLastCompletedMonth = getPreviousMonthKey(parts.year, parts.month);
  } else if (payload.nexgardAlreadyGivenThisMonth) {
    nexgardLastCompletedMonth = parts.monthKey;
    nexgardLastCompletedDate = `${parts.monthKey}-18`;
  }

  return {
    version: 1,
    initialized: true,
    initializedDate: parts.dateKey,
    lastDailyResetDate: parts.dateKey,
    completedToday: {},
    acknowledgedAlertsToday: {},
    nexgardLastCompletedMonth,
    nexgardLastCompletedDate,
    librelaLastDate: payload.librelaLastDate || parts.dateKey,
    librelaEditedBy: actor,
    librelaEditedAt: stamp,
    diaperUsageByDate: {},
    inventory: {
      food: {
        key: 'food',
        name: 'Food',
        qty: roundQty(Math.max(0, payload.food)),
        unit: 'g',
        dailyRate: 400,
        lastEditedBy: actor,
        lastEditedAt: stamp,
      },
      vetmedin: {
        key: 'vetmedin',
        name: 'Vetmedin',
        qty: roundQty(Math.max(0, payload.vetmedin)),
        unit: 'ml',
        dailyRate: 0.7,
        lastEditedBy: actor,
        lastEditedAt: stamp,
      },
      sildenafil: {
        key: 'sildenafil',
        name: 'Sildenafil',
        qty: roundQty(Math.max(0, payload.sildenafil)),
        unit: 'tabs',
        dailyRate: 6,
        lastEditedBy: actor,
        lastEditedAt: stamp,
      },
      antinol: {
        key: 'antinol',
        name: 'Antinol',
        qty: roundQty(Math.max(0, payload.antinol)),
        unit: 'doses',
        dailyRate: 1,
        lastEditedBy: actor,
        lastEditedAt: stamp,
      },
      nexgard: {
        key: 'nexgard',
        name: 'Nexgard',
        qty: roundQty(Math.max(0, payload.nexgard)),
        unit: 'doses',
        dailyRate: null,
        lastEditedBy: actor,
        lastEditedAt: stamp,
      },
      diapers: {
        key: 'diapers',
        name: 'Diapers',
        qty: roundQty(Math.max(0, payload.diapers)),
        unit: 'pcs',
        dailyRate: null,
        lastEditedBy: actor,
        lastEditedAt: stamp,
      },
    },
    handoffNote: {
      text: '',
      updatedBy: '',
      updatedAt: '',
    },
    knownCaretakers: actor ? [actor] : [],
    updatedAtIso: now.toISOString(),
  };
}

export function usePetCareStore() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [caretaker, setCaretakerState] = useState<string>(() =>
    loadLocalCaretaker()
  );
  const [state, setState] = useState<PetCareState | null>(() =>
    loadLocalLedgerState()
  );

  // Live SGT clock tick every 15 seconds (also drives midnight SGT rollover)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const sgtNow: SgtParts = useMemo(() => getSgtParts(now), [now]);

  // Subscribe to remote Firestore updates (when configured) or cross-tab localStorage sync
  useEffect(() => {
    return subscribeToLedgerSync((syncedState) => {
      setState(syncedState);
    }, DEFAULT_HOUSEHOLD_ID);
  }, []);

  // Midnight Asia/Singapore rollover for disappearing daily checklist & daily alert acknowledgments
  useEffect(() => {
    if (!state || !state.initialized) return;
    if (state.lastDailyResetDate !== sgtNow.dateKey) {
      const rolledOver: PetCareState = {
        ...state,
        lastDailyResetDate: sgtNow.dateKey,
        completedToday: {},
        acknowledgedAlertsToday: {},
        updatedAtIso: new Date().toISOString(),
      };
      setState(rolledOver);
      persistLedgerState(rolledOver);
    }
  }, [state, sgtNow.dateKey]);

  const commitState = useCallback(
    (updater: (prev: PetCareState) => PetCareState) => {
      setState((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        const stamped: PetCareState = {
          ...next,
          updatedAtIso: new Date().toISOString(),
        };
        persistLedgerState(stamped);
        return stamped;
      });
    },
    []
  );

  const setCaretaker = useCallback(
    (rawName: string) => {
      const clean = rawName.trim();
      if (!clean) return;
      saveLocalCaretaker(clean);
      setCaretakerState(clean);

      setState((prev) => {
        if (!prev) return prev;
        const existing = prev.knownCaretakers || [];
        if (existing.some((n) => n.toLowerCase() === clean.toLowerCase())) {
          return prev;
        }
        const next: PetCareState = {
          ...prev,
          knownCaretakers: [...existing, clean].slice(-8),
          updatedAtIso: new Date().toISOString(),
        };
        persistLedgerState(next);
        return next;
      });
    },
    []
  );

  const initializeInventory = useCallback(
    (payload: OnboardingPayload) => {
      const fresh = buildInitialState(payload, caretaker || 'Caretaker', new Date());
      setState(fresh);
      persistLedgerState(fresh);
    },
    [caretaker]
  );

  const nexgardSchedule = useMemo(() => {
    if (!state) return null;
    return computeNexgardSchedule(state.nexgardLastCompletedMonth, sgtNow);
  }, [state, sgtNow]);

  const librelaSchedule = useMemo(() => {
    if (!state) return null;
    return computeLibrelaSchedule(state.librelaLastDate, sgtNow.dateKey);
  }, [state, sgtNow.dateKey]);

  const { overdueTasks, dailyActiveTasks } = useMemo(() => {
    if (!state) {
      return {
        overdueTasks: [] as ActiveTaskView[],
        dailyActiveTasks: [] as ActiveTaskView[],
      };
    }

    const overdue: ActiveTaskView[] = [];
    const active: ActiveTaskView[] = [];

    // 1. Periodic Nexgard (18th of every month)
    if (nexgardSchedule && !state.completedToday['periodic_nexgard']) {
      if (nexgardSchedule.status === 'overdue') {
        overdue.push({
          id: 'periodic_nexgard',
          kind: 'nexgard',
          timeLabel: 'MISSED 18TH',
          title: 'Nexgard Monthly Dose',
          displayItems: [
            {
              id: 'nexgard_overdue',
              label: 'Nexgard',
              dosage: '1 dose',
              imageSrc: MED_IMAGES.nexgard,
              tileWidthClass: 'w-[78px] sm:w-[86px]',
            },
          ],
          doseLabel: '1 dose',
          deductions: [{ itemKey: 'nexgard', amount: 1 }],
          isOverdue: true,
          overdueDetail: `Due ${formatReadableDate(nexgardSchedule.dueDateKey)} (${
            nexgardSchedule.daysOverdue
          }d overdue)`,
        });
      } else if (nexgardSchedule.status === 'due-today') {
        active.push({
          id: 'periodic_nexgard',
          kind: 'nexgard',
          timeLabel: 'DUE TODAY',
          title: 'Nexgard Monthly Dose',
          displayItems: [
            {
              id: 'nexgard_today',
              label: 'Nexgard',
              dosage: '1 dose',
              imageSrc: MED_IMAGES.nexgard,
              tileWidthClass: 'w-[78px] sm:w-[86px]',
            },
          ],
          doseLabel: '1 dose · Monthly 18th',
          deductions: [{ itemKey: 'nexgard', amount: 1 }],
          isOverdue: false,
        });
      }
    }

    // 2. Periodic Librela Vax (42 days + weekend snap forward)
    if (librelaSchedule && !state.completedToday['periodic_librela']) {
      if (librelaSchedule.status === 'overdue') {
        const daysLate = Math.abs(librelaSchedule.daysUntilDue);
        overdue.push({
          id: 'periodic_librela',
          kind: 'librela',
          timeLabel: 'OVERDUE VAX',
          title: 'Librela Injection',
          displayItems: [
            {
              id: 'librela_overdue',
              label: 'Librela Injection',
              dosage: '6-week vet injection',
            },
          ],
          doseLabel: '6-week vet injection',
          deductions: [],
          isOverdue: true,
          overdueDetail: `Due ${formatReadableDate(
            librelaSchedule.nextDueDateKey
          )} (${daysLate}d overdue)`,
        });
      } else if (librelaSchedule.status === 'due-today') {
        active.push({
          id: 'periodic_librela',
          kind: 'librela',
          timeLabel: 'DUE TODAY',
          title: 'Librela Injection',
          displayItems: [
            {
              id: 'librela_today',
              label: 'Librela Injection',
              dosage: '6-week weekend vax',
            },
          ],
          doseLabel: '6-week weekend vax',
          deductions: [],
          isOverdue: false,
        });
      }
    }

    // 3. Disappearing Daily Tasks (combined by time slot)
    for (const def of DAILY_SCHEDULE) {
      if (!state.completedToday[def.id]) {
        active.push({
          id: def.id,
          kind: 'daily',
          timeLabel: def.timeLabel,
          title: def.label,
          displayItems: def.displayItems,
          doseLabel: def.displayItems
            .map((item) => `${item.label} · ${item.dosage}`)
            .join(' · '),
          deductions: def.deductions,
          isOverdue: false,
        });
      }
    }

    // 4. End-of-day Diapers Used check-off (last daily item)
    if (!state.completedToday['daily_diapers']) {
      active.push({
        id: 'daily_diapers',
        kind: 'diaper_daily',
        timeLabel: 'DIAPERS USED TODAY',
        title: 'Diapers Used Today',
        displayItems: [],
        doseLabel: 'Select 1–5 diapers used',
        deductions: [],
        isOverdue: false,
      });
    }

    return { overdueTasks: overdue, dailyActiveTasks: active };
  }, [state, nexgardSchedule, librelaSchedule]);

  const stockAlerts: StockAlertView[] = useMemo(() => {
    if (!state) return [];
    const keys: InventoryKey[] = [
      'food',
      'vetmedin',
      'sildenafil',
      'antinol',
      'nexgard',
      'diapers',
    ];
    const alerts: StockAlertView[] = [];
    for (const key of keys) {
      const item = state.inventory[key];
      if (!item) continue;
      const health = evaluateInventoryHealth(key, item, state);
      if (health.alertLevel === 'yellow' || health.alertLevel === 'red') {
        alerts.push({
          alertKey: `stock_${key}`,
          itemKey: key,
          name: item.name,
          qtyLabel: `${formatNumberClean(item.qty)} ${item.unit}`,
          detailLabel:
            health.daysLeft !== null
              ? `~${health.daysLeft}d left`
              : `${formatNumberClean(item.qty)} ${item.unit} remaining`,
          statusLabel: health.statusLabel,
          level: health.alertLevel,
        });
      }
    }
    return alerts;
  }, [state]);

  const acknowledgedMap = state?.acknowledgedAlertsToday || {};

  const unacknowledgedOverdueTasks = useMemo(() => {
    return overdueTasks.filter(
      (task) => !acknowledgedMap[`overdue_${task.id}`]
    );
  }, [overdueTasks, acknowledgedMap]);

  const unacknowledgedStockAlerts = useMemo(() => {
    return stockAlerts.filter((alert) => {
      const ack = acknowledgedMap[alert.alertKey];
      if (!ack) return true;
      // Re-alert immediately today if severity escalated from yellow to red
      if (ack.level === 'yellow' && alert.level === 'red') return true;
      return false;
    });
  }, [stockAlerts, acknowledgedMap]);

  const acknowledgedActiveAlertCount = useMemo(() => {
    const overdueAcked = overdueTasks.length - unacknowledgedOverdueTasks.length;
    const stockAcked = stockAlerts.length - unacknowledgedStockAlerts.length;
    return overdueAcked + stockAcked;
  }, [
    overdueTasks.length,
    unacknowledgedOverdueTasks.length,
    stockAlerts.length,
    unacknowledgedStockAlerts.length,
  ]);

  const acknowledgeAlert = useCallback(
    (alertKey: string, level: 'yellow' | 'red' | 'overdue') => {
      const actor = caretaker.trim() || 'Caretaker';
      const parts = getSgtParts(new Date());

      commitState((prev) => ({
        ...prev,
        acknowledgedAlertsToday: {
          ...(prev.acknowledgedAlertsToday || {}),
          [alertKey]: {
            level,
            by: actor,
            at: parts.time12,
          },
        },
      }));
    },
    [caretaker, commitState]
  );

  const reopenAcknowledgedAlertsToday = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      acknowledgedAlertsToday: {},
    }));
  }, [commitState]);

  const completedTodayList: CompletedTaskEntry[] = useMemo(() => {
    if (!state) return [];
    return Object.values(state.completedToday).sort((a, b) =>
      b.completedAtIso.localeCompare(a.completedAtIso)
    );
  }, [state]);

  const completeTask = useCallback(
    (task: ActiveTaskView, overrideCount?: number) => {
      const actor = caretaker.trim() || 'Caretaker';
      const rightNow = new Date();
      const parts = getSgtParts(rightNow);
      const auditStamp = getSgtAuditStamp(rightNow);

      commitState((prev) => {
        if (prev.completedToday[task.id]) return prev;

        const nextInventory = { ...prev.inventory };
        let nextNexgardMonth = prev.nexgardLastCompletedMonth;
        let nextNexgardDate = prev.nexgardLastCompletedDate;
        let nextLibrelaLast = prev.librelaLastDate;
        let nextLibrelaEditedBy = prev.librelaEditedBy;
        let nextLibrelaEditedAt = prev.librelaEditedAt;
        const nextDiaperUsageByDate = { ...prev.diaperUsageByDate };

        const entry: CompletedTaskEntry = {
          id: task.id,
          title: task.title,
          timeLabel: task.timeLabel,
          doseLabel: task.doseLabel,
          kind: task.kind,
          deductions: task.deductions,
          completedBy: actor,
          completedAt: parts.time12,
          completedAtIso: rightNow.toISOString(),
        };

        if (task.kind === 'nexgard') {
          const sched = computeNexgardSchedule(
            prev.nexgardLastCompletedMonth,
            parts
          );
          entry.previousNexgardMonth = prev.nexgardLastCompletedMonth;
          entry.previousNexgardDate = prev.nexgardLastCompletedDate;

          nextNexgardMonth = sched.cycleMonthKey;
          nextNexgardDate = parts.dateKey;
          nextInventory.nexgard = {
            ...prev.inventory.nexgard,
            qty: roundQty(Math.max(0, prev.inventory.nexgard.qty - 1)),
            lastEditedBy: actor,
            lastEditedAt: auditStamp,
          };
        } else if (task.kind === 'librela') {
          entry.previousLibrelaLastDate = prev.librelaLastDate;
          nextLibrelaLast = parts.dateKey;
          nextLibrelaEditedBy = actor;
          nextLibrelaEditedAt = auditStamp;
        } else if (task.kind === 'diaper_daily') {
          const count = Math.min(5, Math.max(1, Math.round(overrideCount ?? 1)));
          entry.title = `Diapers Used (${count})`;
          entry.doseLabel = `${count} diaper${count === 1 ? '' : 's'}`;
          entry.deductions = [{ itemKey: 'diapers', amount: count }];
          entry.diaperCountLogged = count;
          entry.diaperDateKey = parts.dateKey;

          nextInventory.diapers = {
            ...prev.inventory.diapers,
            qty: roundQty(Math.max(0, prev.inventory.diapers.qty - count)),
            lastEditedBy: actor,
            lastEditedAt: auditStamp,
          };
          nextDiaperUsageByDate[parts.dateKey] =
            (nextDiaperUsageByDate[parts.dateKey] || 0) + count;
        } else {
          for (const deduction of task.deductions) {
            const target = nextInventory[deduction.itemKey];
            if (target) {
              nextInventory[deduction.itemKey] = {
                ...target,
                qty: roundQty(Math.max(0, target.qty - deduction.amount)),
              };
            }
          }
        }

        return {
          ...prev,
          nexgardLastCompletedMonth: nextNexgardMonth,
          nexgardLastCompletedDate: nextNexgardDate,
          librelaLastDate: nextLibrelaLast,
          librelaEditedBy: nextLibrelaEditedBy,
          librelaEditedAt: nextLibrelaEditedAt,
          diaperUsageByDate: nextDiaperUsageByDate,
          inventory: nextInventory,
          completedToday: {
            ...prev.completedToday,
            [task.id]: entry,
          },
        };
      });
    },
    [caretaker, commitState]
  );

  const undoCompletedTask = useCallback(
    (taskId: string) => {
      commitState((prev) => {
        const entry = prev.completedToday[taskId];
        if (!entry) return prev;

        const nextInventory = { ...prev.inventory };
        let nextNexgardMonth = prev.nexgardLastCompletedMonth;
        let nextNexgardDate = prev.nexgardLastCompletedDate;
        let nextLibrelaLast = prev.librelaLastDate;
        const nextDiaperUsageByDate = { ...prev.diaperUsageByDate };

        const deductionsList =
          entry.deductions && entry.deductions.length > 0
            ? entry.deductions
            : entry.itemKey &&
              entry.itemKey !== 'librela' &&
              typeof entry.doseDeducted === 'number'
            ? [{ itemKey: entry.itemKey, amount: entry.doseDeducted }]
            : [];

        if (entry.kind === 'nexgard') {
          nextNexgardMonth = entry.previousNexgardMonth ?? null;
          nextNexgardDate = entry.previousNexgardDate ?? null;
          const refund = deductionsList[0]?.amount ?? 1;
          nextInventory.nexgard = {
            ...prev.inventory.nexgard,
            qty: roundQty(prev.inventory.nexgard.qty + refund),
          };
        } else if (entry.kind === 'librela') {
          if (entry.previousLibrelaLastDate) {
            nextLibrelaLast = entry.previousLibrelaLastDate;
          }
        } else if (entry.kind === 'diaper_daily') {
          const refund = entry.diaperCountLogged ?? deductionsList[0]?.amount ?? 1;
          nextInventory.diapers = {
            ...prev.inventory.diapers,
            qty: roundQty(prev.inventory.diapers.qty + refund),
          };
          if (entry.diaperDateKey) {
            const current = nextDiaperUsageByDate[entry.diaperDateKey] || 0;
            const remaining = Math.max(0, current - refund);
            if (remaining === 0) {
              delete nextDiaperUsageByDate[entry.diaperDateKey];
            } else {
              nextDiaperUsageByDate[entry.diaperDateKey] = remaining;
            }
          }
        } else {
          for (const deduction of deductionsList) {
            const target = nextInventory[deduction.itemKey];
            if (target) {
              nextInventory[deduction.itemKey] = {
                ...target,
                qty: roundQty(target.qty + deduction.amount),
              };
            }
          }
        }

        const remainingCompleted = { ...prev.completedToday };
        delete remainingCompleted[taskId];

        return {
          ...prev,
          nexgardLastCompletedMonth: nextNexgardMonth,
          nexgardLastCompletedDate: nextNexgardDate,
          librelaLastDate: nextLibrelaLast,
          diaperUsageByDate: nextDiaperUsageByDate,
          inventory: nextInventory,
          completedToday: remainingCompleted,
        };
      });
    },
    [commitState]
  );

  const logDiaperUsed = useCallback(
    (delta: 1 | -1 = 1) => {
      const actor = caretaker.trim() || 'Caretaker';
      const rightNow = new Date();
      const parts = getSgtParts(rightNow);
      const auditStamp = getSgtAuditStamp(rightNow);

      commitState((prev) => {
        const currentTodayCount = prev.diaperUsageByDate[parts.dateKey] || 0;
        if (delta === -1 && currentTodayCount <= 0) return prev;

        const nextTodayCount = Math.max(0, currentTodayCount + delta);
        const nextUsageMap = { ...prev.diaperUsageByDate };
        if (nextTodayCount === 0) {
          delete nextUsageMap[parts.dateKey];
        } else {
          nextUsageMap[parts.dateKey] = nextTodayCount;
        }

        const nextQty = roundQty(Math.max(0, prev.inventory.diapers.qty - delta));

        return {
          ...prev,
          diaperUsageByDate: nextUsageMap,
          inventory: {
            ...prev.inventory,
            diapers: {
              ...prev.inventory.diapers,
              qty: nextQty,
              lastEditedBy: actor,
              lastEditedAt: auditStamp,
            },
          },
        };
      });
    },
    [caretaker, commitState]
  );

  const logLibrelaToday = useCallback(() => {
    completeTask({
      id: 'periodic_librela',
      kind: 'librela',
      timeLabel: 'LIBRELA VAX',
      title: 'Librela Injection',
      displayItems: [
        {
          id: 'librela_now',
          label: 'Librela Injection',
          dosage: '6-week vet injection',
        },
      ],
      doseLabel: '6-week vet injection',
      deductions: [],
      isOverdue: false,
    });
  }, [completeTask]);

  const updateInventoryOverride = useCallback(
    (key: InventoryKey, qty: number, dailyRate: number | null) => {
      const actor = caretaker.trim() || 'Caretaker';
      const auditStamp = getSgtAuditStamp(new Date());

      commitState((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [key]: {
            ...prev.inventory[key],
            qty: roundQty(Math.max(0, qty)),
            dailyRate:
              key === 'nexgard' || key === 'diapers'
                ? null
                : roundQty(Math.max(0, dailyRate ?? prev.inventory[key].dailyRate ?? 0)),
            lastEditedBy: actor,
            lastEditedAt: auditStamp,
          },
        },
      }));
    },
    [caretaker, commitState]
  );

  const updateLibrelaDate = useCallback(
    (lastDateKey: string) => {
      if (!lastDateKey) return;
      const actor = caretaker.trim() || 'Caretaker';
      const auditStamp = getSgtAuditStamp(new Date());

      commitState((prev) => ({
        ...prev,
        librelaLastDate: lastDateKey,
        librelaEditedBy: actor,
        librelaEditedAt: auditStamp,
      }));
    },
    [caretaker, commitState]
  );

  const saveHandoffNote = useCallback(
    (text: string) => {
      const actor = caretaker.trim() || 'Caretaker';
      const auditStamp = getSgtAuditStamp(new Date());

      commitState((prev) => ({
        ...prev,
        handoffNote: {
          text: text.trim(),
          updatedBy: actor,
          updatedAt: auditStamp,
        },
      }));
    },
    [caretaker, commitState]
  );

  return {
    sgtNow,
    caretaker,
    setCaretaker,
    state,
    initializeInventory,
    nexgardSchedule,
    librelaSchedule,
    overdueTasks,
    unacknowledgedOverdueTasks,
    stockAlerts,
    unacknowledgedStockAlerts,
    acknowledgedActiveAlertCount,
    acknowledgeAlert,
    reopenAcknowledgedAlertsToday,
    dailyActiveTasks,
    completedTodayList,
    completeTask,
    undoCompletedTask,
    logDiaperUsed,
    logLibrelaToday,
    updateInventoryOverride,
    updateLibrelaDate,
    saveHandoffNote,
  };
}
