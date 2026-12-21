import { SgtParts } from '../utils/sgtTime';

interface HeaderProps {
  sgtNow: SgtParts;
  caretaker: string;
  onOpenCaretakerModal: () => void;
  onOpenSetupModal: () => void;
}

export function Header({
  sgtNow,
  caretaker,
  onOpenCaretakerModal,
  onOpenSetupModal,
}: HeaderProps) {
  return (
    <header className="ac-card relative mb-4 bg-cream px-3.5 py-3 sm:mb-5 sm:px-5 sm:py-3.5">
      {/* Smaller Setup button tucked cleanly into the top-right corner */}
      <button
        type="button"
        onClick={onOpenSetupModal}
        className="absolute top-2 right-2 border border-ink bg-sand/85 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] text-ink uppercase transition-colors hover:bg-sand sm:top-2.5 sm:right-3"
      >
        Setup
      </button>

      <div className="flex items-end justify-between gap-3 pt-1">
        {/* Obvious SGT Date & Time focal display */}
        <div className="min-w-0">
          <p className="font-mono text-xs font-bold tracking-[0.16em] text-terracotta uppercase tabular-nums sm:text-sm">
            {sgtNow.fullHeaderLabel}
          </p>
          <p className="mt-0.5 font-mono text-3xl font-bold leading-none tracking-tight text-ink tabular-nums sm:text-4xl">
            {sgtNow.time12}
            <span className="ml-1.5 text-xs font-bold tracking-wider text-ink-muted uppercase sm:text-sm">
              SGT
            </span>
          </p>
        </div>

        {/* Caretaker On-Duty badge */}
        <button
          type="button"
          onClick={onOpenCaretakerModal}
          className="ac-btn mt-5 min-h-[36px] bg-turquoise px-3 py-1.5 font-mono text-xs font-bold tracking-[0.06em] text-cream uppercase whitespace-nowrap shrink-0 hover:bg-[#498d8f] sm:mt-4 sm:px-3.5"
          title="Change caretaker on duty"
        >
          On Duty: {caretaker || 'Select'}
        </button>
      </div>
    </header>
  );
}
