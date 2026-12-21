import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { ActiveTaskView, CompletedTaskEntry } from '../types/petCare';

interface DailyChecklistProps {
  activeTasks: ActiveTaskView[];
  completedToday: CompletedTaskEntry[];
  onComplete: (task: ActiveTaskView, count?: number) => void;
  onUndo: (taskId: string) => void;
}

const DIAPER_COUNTS = [1, 2, 3, 4, 5] as const;

export function DailyChecklist({
  activeTasks,
  completedToday,
  onComplete,
  onUndo,
}: DailyChecklistProps) {
  const [completedOpen, setCompletedOpen] = useState(false);
  const [selectedDiapers, setSelectedDiapers] = useState<number>(1);

  return (
    <section aria-labelledby="daily-checklist-heading" className="space-y-3">
      {/* Section Header */}
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-1.5">
        <h2
          id="daily-checklist-heading"
          className="text-sm font-bold tracking-[0.14em] text-ink uppercase sm:text-base"
        >
          Daily Care Checklist
        </h2>
        <span className="font-mono text-xs font-bold tracking-wider text-ink-muted uppercase tabular-nums">
          {activeTasks.length} Remaining
        </span>
      </div>

      {/* Disappearing Active Task List */}
      {activeTasks.length === 0 ? (
        <div className="ac-card bg-sage-soft px-4 py-5 text-center">
          <span className="ac-stamp inline-block bg-sage px-3 py-1 text-xs text-cream">
            All Clear For Today
          </span>
          <p className="mt-2.5 font-mono text-xs text-ink sm:text-sm">
            Every scheduled meal and medication for today has been logged.
          </p>
          <p className="mt-1 font-mono text-[11px] text-ink-muted">
            Checklist automatically resets at 12:00 AM SGT.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5" role="list">
          {activeTasks.map((task) => {
            const isDueTodayPeriodic =
              task.kind === 'nexgard' || task.kind === 'librela';
            const isDiaperDaily = task.kind === 'diaper_daily';
            const mealBarItems = task.displayItems.filter(
              (item) => item.isMealBar || !item.imageSrc
            );
            const imageItems = task.displayItems.filter(
              (item) => Boolean(item.imageSrc) && !item.isMealBar
            );
            const hasOnlyImageItems =
              mealBarItems.length === 0 && imageItems.length > 0;

            return (
              <li
                key={task.id}
                className={`ac-card px-3.5 py-3 ${
                  isDueTodayPeriodic ? 'bg-mustard-soft' : 'bg-cream'
                }`}
              >
                {/* Top row: Bold obvious scheduled time + title on left, Done button on right */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span
                      className={`ac-stamp px-2.5 py-1 text-base leading-none tracking-[0.06em] tabular-nums sm:text-lg ${
                        isDueTodayPeriodic
                          ? 'bg-mustard text-ink'
                          : 'bg-ink text-cream'
                      }`}
                    >
                      {task.timeLabel}
                    </span>
                    {!hasOnlyImageItems && !isDiaperDaily && (
                      <span className="truncate text-xs font-bold tracking-[0.08em] text-ink-muted uppercase sm:text-sm">
                        {task.title}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onComplete(
                        task,
                        isDiaperDaily ? selectedDiapers : undefined
                      )
                    }
                    className="ac-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 bg-turquoise px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#498d8f] sm:min-h-[42px] sm:px-4"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Done
                  </button>
                </div>

                {/* Diaper 1-5 selector for end-of-day diaper count */}
                {isDiaperDaily && (
                  <div
                    className="mt-2.5 flex items-center gap-2"
                    role="radiogroup"
                    aria-label="Diapers used today"
                  >
                    {DIAPER_COUNTS.map((count) => {
                      const isSelected = selectedDiapers === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setSelectedDiapers(count)}
                          className={`ac-btn flex h-[40px] w-[42px] items-center justify-center font-mono text-sm font-bold tabular-nums ${
                            isSelected
                              ? 'bg-terracotta text-cream'
                              : 'bg-sand text-ink hover:bg-cream'
                          }`}
                        >
                          {count}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* High-visibility Food meal bar with image as the first item at 7am & 5pm */}
                {mealBarItems.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5" role="list">
                    {mealBarItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2.5 border-2 border-ink bg-terracotta px-2.5 py-1.5 text-cream"
                      >
                        <div className="flex items-center gap-2.5">
                          {item.imageSrc && (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-white p-1">
                              <img
                                src={item.imageSrc}
                                alt={item.label}
                                title={item.label}
                                referrerPolicy="no-referrer"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <span className="text-base font-bold tracking-[0.14em] uppercase">
                            {item.label}
                          </span>
                        </div>
                        <span className="border-2 border-ink bg-cream px-2.5 py-1 font-mono text-sm font-bold text-ink tabular-nums">
                          {item.dosage}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Medication & supplement image tiles strictly on 1 horizontal line */}
                {imageItems.length > 0 && (
                  <div className="mt-2.5 flex flex-nowrap items-stretch gap-2">
                    {imageItems.map((item) => (
                      <figure
                        key={item.id}
                        className={`flex min-w-0 flex-col border-2 border-ink bg-cream ${
                          imageItems.length >= 3
                            ? 'flex-1 max-w-[116px]'
                            : item.tileWidthClass || 'w-[84px] sm:w-[92px]'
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
                        <figcaption className="truncate border-t-2 border-ink bg-sand/85 px-1 py-1 text-center font-mono text-[11px] font-bold leading-tight text-ink tabular-nums">
                          {item.dosage}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Collapsible Completed Today Log */}
      <div className="ac-card bg-cream">
        <button
          type="button"
          onClick={() => setCompletedOpen((prev) => !prev)}
          aria-expanded={completedOpen}
          className="flex min-h-[44px] w-full items-center justify-between gap-3 bg-sage-soft/75 px-3.5 py-2.5 text-left transition-colors hover:bg-sage-soft"
        >
          <div className="flex items-center gap-2.5">
            <span className="ac-stamp bg-sage px-2 py-0.5 text-[11px] text-cream tabular-nums">
              {completedToday.length}
            </span>
            <span className="text-xs font-bold tracking-[0.14em] text-ink uppercase sm:text-sm">
              Completed Today
            </span>
          </div>
          {completedOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
          )}
        </button>

        {completedOpen && (
          <div className="border-t-2 border-ink bg-cream px-3.5 py-1.5">
            {completedToday.length === 0 ? (
              <p className="py-2.5 font-mono text-xs text-ink-muted">
                No tasks checked off yet today.
              </p>
            ) : (
              <ul className="divide-y divide-dashed divide-ink/40" role="list">
                {completedToday.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-mono text-xs font-bold text-sage tabular-nums">
                          {entry.timeLabel}
                        </span>
                        <span className="text-sm font-bold tracking-wide text-ink uppercase">
                          {entry.title}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                        Logged at {entry.completedAt} SGT · by{' '}
                        <strong className="text-ink">{entry.completedBy}</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onUndo(entry.id)}
                      className="ac-btn inline-flex min-h-[38px] items-center gap-1 bg-cream px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-ink uppercase whitespace-nowrap shrink-0 hover:bg-sand"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Undo
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
