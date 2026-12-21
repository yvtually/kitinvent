import { Minus, Pencil, RotateCcw, Syringe } from 'lucide-react';
import { InventoryKey, PetCareState } from '../types/petCare';
import {
  computeDiaperRollingAverage,
  evaluateInventoryHealth,
  formatNumberClean,
  formatReadableDate,
  LibrelaScheduleInfo,
  NexgardScheduleInfo,
} from '../utils/sgtTime';

interface InventorySectionProps {
  state: PetCareState;
  todayKey: string;
  nexgardSchedule: NexgardScheduleInfo | null;
  librelaSchedule: LibrelaScheduleInfo | null;
  onEditItem: (key: InventoryKey) => void;
  onEditLibrela: () => void;
  onLogDiaperUsed: (delta: 1 | -1) => void;
  onLogLibrelaToday: () => void;
}

const CARD_ORDER: InventoryKey[] = [
  'food',
  'vetmedin',
  'sildenafil',
  'antinol',
  'nexgard',
  'diapers',
];

function getAlertStyles(alertLevel: 'ok' | 'yellow' | 'red') {
  if (alertLevel === 'red') {
    return {
      cardBg: 'bg-vermilion-soft',
      topBand: 'bg-vermilion text-cream',
      barFill: 'bg-vermilion',
    };
  }
  if (alertLevel === 'yellow') {
    return {
      cardBg: 'bg-mustard-soft',
      topBand: 'bg-mustard text-ink',
      barFill: 'bg-mustard',
    };
  }
  return {
    cardBg: 'bg-cream',
    topBand: 'bg-sage text-cream',
    barFill: 'bg-sage',
  };
}

export function InventorySection({
  state,
  todayKey,
  nexgardSchedule,
  librelaSchedule,
  onEditItem,
  onEditLibrela,
  onLogDiaperUsed,
  onLogLibrelaToday,
}: InventorySectionProps) {
  const diaperStats = computeDiaperRollingAverage(state.diaperUsageByDate);
  const diapersUsedToday = state.diaperUsageByDate[todayKey] || 0;

  const librelaAlertLevel: 'ok' | 'yellow' | 'red' =
    !librelaSchedule
      ? 'ok'
      : librelaSchedule.daysUntilDue < 0
      ? 'red'
      : librelaSchedule.daysUntilDue <= 7
      ? 'yellow'
      : 'ok';

  const librelaStyles = getAlertStyles(librelaAlertLevel);
  const librelaBandLabel = !librelaSchedule
    ? '6-WEEK CYCLE'
    : librelaSchedule.daysUntilDue < 0
    ? `OVERDUE · ${Math.abs(librelaSchedule.daysUntilDue)}D LATE`
    : librelaSchedule.daysUntilDue === 0
    ? 'DUE TODAY'
    : librelaSchedule.daysUntilDue <= 7
    ? `DUE SOON · ${librelaSchedule.daysUntilDue}D`
    : '6-WEEK SCHEDULE';

  const librelaRunwayPercent = librelaSchedule
    ? Math.min(100, Math.max(0, (librelaSchedule.daysUntilDue / 42) * 100))
    : 100;

  return (
    <section aria-labelledby="inventory-monitor-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
        <h2
          id="inventory-monitor-heading"
          className="text-base font-bold tracking-[0.14em] text-ink uppercase"
        >
          Inventory &amp; Supply Monitor
        </h2>
        <span className="font-mono text-xs text-ink-muted">
          Yellow ≤ 30d · Red ≤ 14d
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CARD_ORDER.map((key) => {
          const item = state.inventory[key];
          const health = evaluateInventoryHealth(key, item, state);
          const styles = getAlertStyles(health.alertLevel);

          return (
            <article
              key={key}
              className={`ac-card flex flex-col justify-between ${styles.cardBg}`}
            >
              {/* Crisp top status band (no thick left border) */}
              <div
                className={`flex items-center justify-between gap-2 border-b-2 border-ink px-3.5 py-1.5 ${styles.topBand}`}
              >
                <h3 className="text-xs font-bold tracking-[0.14em] uppercase">
                  {item.name}
                </h3>
                <span className="font-mono text-[11px] font-bold tracking-wider uppercase tabular-nums">
                  {health.statusLabel}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  {/* Main quantity */}
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-mono text-3xl font-bold tracking-tight text-ink tabular-nums">
                      {formatNumberClean(item.qty)}
                      <span className="ml-1.5 text-sm font-bold text-ink-muted uppercase">
                        {item.unit}
                      </span>
                    </div>

                    {health.daysLeft !== null && (
                      <div className="text-right font-mono text-xs font-bold text-ink tabular-nums">
                        ~{health.daysLeft}d left
                      </div>
                    )}
                  </div>

                  {/* Flat segmented runway bar */}
                  <div
                    className="mt-3 h-2.5 w-full border-2 border-ink bg-sand"
                    aria-hidden="true"
                  >
                    <div
                      className={`h-full transition-[width] duration-200 ${styles.barFill}`}
                      style={{ width: `${health.runwayPercent}%` }}
                    />
                  </div>

                  {/* Supply-specific telemetry */}
                  <div className="mt-3 space-y-1 font-mono text-xs text-ink-muted tabular-nums">
                    {key === 'nexgard' && (
                      <>
                        <p>Schedule: Monthly on the 18th (1 dose)</p>
                        <p>
                          Next due:{' '}
                          <strong className="text-ink">
                            {nexgardSchedule
                              ? formatReadableDate(
                                  nexgardSchedule.nextUpcomingDateKey
                                )
                              : '—'}
                          </strong>
                        </p>
                      </>
                    )}

                    {key === 'diapers' && (
                      <>
                        <p>
                          Today:{' '}
                          <strong className="text-ink">
                            {diapersUsedToday} used
                          </strong>
                          {' · '}
                          Avg:{' '}
                          <strong className="text-ink">
                            {diaperStats.trackedDays > 0
                              ? `${diaperStats.averagePerDay.toFixed(1)}/day`
                              : '—'}
                          </strong>
                        </p>
                        <p>
                          {diaperStats.trackedDays > 0
                            ? `Rolling average across ${diaperStats.trackedDays} logged day${
                                diaperStats.trackedDays === 1 ? '' : 's'
                              }`
                            : 'Tap -1 Used to track real daily average'}
                        </p>
                      </>
                    )}

                    {key !== 'nexgard' && key !== 'diapers' && (
                      <p>
                        Daily rate:{' '}
                        <strong className="text-ink">
                          {formatNumberClean(item.dailyRate ?? 0)} {item.unit}/day
                        </strong>
                      </p>
                    )}
                  </div>
                </div>

                {/* Card actions + Audit caption */}
                <div className="mt-4 border-t-2 border-dashed border-ink/30 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {key === 'diapers' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onLogDiaperUsed(1)}
                            className="ac-btn inline-flex min-h-[40px] items-center gap-1 bg-terracotta px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#b55c40]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            1 Used
                          </button>
                          {diapersUsedToday > 0 && (
                            <button
                              type="button"
                              onClick={() => onLogDiaperUsed(-1)}
                              className="ac-btn inline-flex min-h-[40px] items-center justify-center bg-cream px-2.5 py-1.5 text-xs font-bold text-ink hover:bg-sand"
                              title="Undo 1 diaper logged today"
                              aria-label="Undo 1 diaper logged today"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => onEditItem(key)}
                        className="ac-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cream px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-ink uppercase whitespace-nowrap shrink-0 hover:bg-sand"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 font-mono text-[11px] text-ink-muted">
                    Last edited by{' '}
                    <strong className="text-ink">{item.lastEditedBy}</strong> ·{' '}
                    {item.lastEditedAt}
                  </p>
                </div>
              </div>
            </article>
          );
        })}

        {/* Card 6: Librela Vax Countdown Card */}
        <article
          className={`ac-card flex flex-col justify-between ${librelaStyles.cardBg}`}
        >
          <div
            className={`flex items-center justify-between gap-2 border-b-2 border-ink px-3.5 py-1.5 ${
              librelaAlertLevel === 'ok'
                ? 'bg-turquoise text-cream'
                : librelaStyles.topBand
            }`}
          >
            <h3 className="text-xs font-bold tracking-[0.14em] uppercase">
              Librela Vax
            </h3>
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase tabular-nums">
              {librelaBandLabel}
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-mono text-2xl font-bold tracking-tight text-ink tabular-nums">
                  {!librelaSchedule
                    ? '—'
                    : librelaSchedule.daysUntilDue < 0
                    ? `${Math.abs(librelaSchedule.daysUntilDue)}d overdue`
                    : librelaSchedule.daysUntilDue === 0
                    ? 'Due Today'
                    : `${librelaSchedule.daysUntilDue}d left`}
                </div>
                <span className="font-mono text-xs font-bold text-ink-muted uppercase">
                  6-Wk Cycle
                </span>
              </div>

              <div
                className="mt-3 h-2.5 w-full border-2 border-ink bg-sand"
                aria-hidden="true"
              >
                <div
                  className={`h-full transition-[width] duration-200 ${
                    librelaAlertLevel === 'ok'
                      ? 'bg-turquoise'
                      : librelaStyles.barFill
                  }`}
                  style={{ width: `${librelaRunwayPercent}%` }}
                />
              </div>

              <div className="mt-3 space-y-1 font-mono text-xs text-ink-muted tabular-nums">
                <p>
                  Next due:{' '}
                  <strong className="text-ink">
                    {librelaSchedule
                      ? formatReadableDate(librelaSchedule.nextDueDateKey)
                      : '—'}
                  </strong>
                </p>
                <p>
                  Last given:{' '}
                  <strong className="text-ink">
                    {formatReadableDate(state.librelaLastDate)}
                  </strong>
                </p>
                {librelaSchedule?.snappedFromWeekday && (
                  <p className="text-[11px] text-terracotta">
                    42d mark ({formatReadableDate(librelaSchedule.raw42DayKey)})
                    snapped forward to weekend
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 border-t-2 border-dashed border-ink/30 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onLogLibrelaToday}
                  disabled={Boolean(state.completedToday['periodic_librela'])}
                  className="ac-btn inline-flex min-h-[40px] items-center gap-1.5 bg-turquoise px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#498d8f]"
                >
                  <Syringe className="h-3.5 w-3.5" aria-hidden="true" />
                  {state.completedToday['periodic_librela']
                    ? 'Logged Today'
                    : 'Given Today'}
                </button>

                <button
                  type="button"
                  onClick={onEditLibrela}
                  className="ac-btn inline-flex min-h-[40px] items-center gap-1.5 bg-cream px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-ink uppercase whitespace-nowrap shrink-0 hover:bg-sand"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
              </div>

              <p className="mt-2.5 font-mono text-[11px] text-ink-muted">
                Last edited by{' '}
                <strong className="text-ink">{state.librelaEditedBy}</strong> ·{' '}
                {state.librelaEditedAt}
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
