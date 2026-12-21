import { AlertTriangle, Check, CheckCircle2, Pencil } from 'lucide-react';
import { ActiveTaskView, InventoryKey, StockAlertView } from '../types/petCare';

interface OverdueBannerProps {
  overdueTasks: ActiveTaskView[];
  stockAlerts: StockAlertView[];
  acknowledgedActiveAlertCount: number;
  onCompleteOverdue: (task: ActiveTaskView) => void;
  onAcknowledgeAlert: (
    alertKey: string,
    level: 'yellow' | 'red' | 'overdue'
  ) => void;
  onAdjustStock: (itemKey: InventoryKey) => void;
  onReopenAcknowledged: () => void;
}

export function OverdueBanner({
  overdueTasks,
  stockAlerts,
  acknowledgedActiveAlertCount,
  onCompleteOverdue,
  onAcknowledgeAlert,
  onAdjustStock,
  onReopenAcknowledged,
}: OverdueBannerProps) {
  const hasVisibleAlerts = overdueTasks.length > 0 || stockAlerts.length > 0;

  if (!hasVisibleAlerts && acknowledgedActiveAlertCount === 0) {
    return null;
  }

  return (
    <div className="mb-4 space-y-3 sm:mb-5">
      {/* 1. Missed / Overdue Periodic Care (reappears daily until checked DONE) */}
      {overdueTasks.length > 0 && (
        <section
          aria-label="Missed and overdue tasks"
          className="border-2 border-ink bg-vermilion shadow-[3px_3px_0px_#2D2621]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink px-3.5 py-2 text-cream sm:px-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h2 className="text-xs font-bold tracking-[0.14em] uppercase sm:text-sm">
                Overdue Periodic Care
              </h2>
            </div>
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase tabular-nums">
              Daily Reminder
            </span>
          </div>

          <div className="divide-y-2 divide-ink bg-vermilion-soft">
            {overdueTasks.map((task) => {
              const imageItems = task.displayItems.filter((item) =>
                Boolean(item.imageSrc)
              );
              const hasImages = imageItems.length > 0;

              return (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-3 px-3.5 py-3 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="ac-stamp bg-vermilion px-2 py-0.5 text-[11px] text-cream">
                        {task.timeLabel}
                      </span>
                      {!hasImages && (
                        <span className="text-sm font-bold tracking-wide text-ink uppercase sm:text-base">
                          {task.title}
                        </span>
                      )}
                    </div>

                    {hasImages ? (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        {imageItems.map((item) => (
                          <figure
                            key={item.id}
                            className={`flex flex-col border-2 border-ink bg-cream ${
                              item.tileWidthClass || 'w-[78px] sm:w-[86px]'
                            }`}
                          >
                            <div className="flex h-[68px] w-full items-center justify-center bg-white p-1 sm:h-[76px]">
                              <img
                                src={item.imageSrc}
                                alt={item.label}
                                title={item.label}
                                referrerPolicy="no-referrer"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                            <figcaption className="border-t-2 border-ink bg-sand/85 px-1 py-1 text-center font-mono text-[11px] font-bold leading-tight text-ink tabular-nums">
                              {item.dosage}
                            </figcaption>
                          </figure>
                        ))}
                        {task.overdueDetail && (
                          <p className="font-mono text-xs text-ink-muted tabular-nums">
                            {task.overdueDetail}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
                        {task.doseLabel}
                        {task.overdueDetail ? ` · ${task.overdueDetail}` : ''}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onAcknowledgeAlert(`overdue_${task.id}`, 'overdue')
                      }
                      className="ac-btn inline-flex min-h-[40px] items-center justify-center gap-1 bg-cream px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-ink uppercase whitespace-nowrap shrink-0 hover:bg-sand"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Ack
                    </button>
                    <button
                      type="button"
                      onClick={() => onCompleteOverdue(task)}
                      className="ac-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 bg-terracotta px-4 py-1.5 text-xs font-bold tracking-[0.12em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#b55c40]"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Done
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Low-Stock Alerts (reappears daily until inventory is adjusted) */}
      {stockAlerts.length > 0 && (
        <section
          aria-label="Daily stock alerts"
          className="border-2 border-ink bg-mustard shadow-[3px_3px_0px_#2D2621]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink px-3.5 py-2 text-ink sm:px-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h2 className="text-xs font-bold tracking-[0.14em] uppercase sm:text-sm">
                Stock Alerts · Acknowledge Daily
              </h2>
            </div>
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase tabular-nums">
              {stockAlerts.length} Item{stockAlerts.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="divide-y-2 divide-ink bg-cream">
            {stockAlerts.map((alert) => {
              const isRed = alert.level === 'red';
              return (
                <div
                  key={alert.alertKey}
                  className={`flex flex-col justify-between gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:px-5 ${
                    isRed ? 'bg-vermilion-soft' : 'bg-mustard-soft'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`ac-stamp px-2 py-0.5 text-[11px] ${
                          isRed
                            ? 'bg-vermilion text-cream'
                            : 'bg-mustard text-ink'
                        }`}
                      >
                        {alert.statusLabel}
                      </span>
                      <span className="text-sm font-bold tracking-wide text-ink uppercase sm:text-base">
                        {alert.name}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
                      On hand: <strong className="text-ink">{alert.qtyLabel}</strong>{' '}
                      · {alert.detailLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(alert.itemKey)}
                      className="ac-btn inline-flex min-h-[40px] items-center justify-center gap-1 bg-cream px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-ink uppercase whitespace-nowrap shrink-0 hover:bg-sand"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Adjust
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAcknowledgeAlert(alert.alertKey, alert.level)
                      }
                      className="ac-btn inline-flex min-h-[40px] items-center justify-center gap-1 bg-turquoise px-3.5 py-1.5 text-xs font-bold tracking-[0.1em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#498d8f]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Acknowledge
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quiet 1-line strip when active alerts have been acknowledged for today */}
      {acknowledgedActiveAlertCount > 0 && (
        <div className="flex items-center justify-between gap-2 border-2 border-ink bg-cream px-3.5 py-2 font-mono text-xs text-ink-muted">
          <span>
            {acknowledgedActiveAlertCount} active alert
            {acknowledgedActiveAlertCount === 1 ? '' : 's'} acknowledged for today
            (repeats tomorrow until resolved)
          </span>
          <button
            type="button"
            onClick={onReopenAcknowledged}
            className="font-bold text-ink underline underline-offset-2 hover:text-terracotta whitespace-nowrap shrink-0"
          >
            Show
          </button>
        </div>
      )}
    </div>
  );
}
