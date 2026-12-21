import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  InventoryItem,
  InventoryKey,
  OnboardingPayload,
  PetCareState,
} from '../types/petCare';
import {
  computeLibrelaSchedule,
  formatReadableDate,
  SgtParts,
} from '../utils/sgtTime';

interface CaretakerModalProps {
  isOpen: boolean;
  canDismiss: boolean;
  currentName: string;
  knownCaretakers: string[];
  onConfirm: (name: string) => void;
  onClose: () => void;
}

const DEFAULT_PRESETS = ['Alex', 'Sam', 'Mom', 'Sitter'];

export function CaretakerModal({
  isOpen,
  canDismiss,
  currentName,
  knownCaretakers,
  onConfirm,
  onClose,
}: CaretakerModalProps) {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (isOpen) {
      setName(currentName);
    }
  }, [isOpen, currentName]);

  if (!isOpen) return null;

  const suggestions = Array.from(
    new Set([...knownCaretakers, ...DEFAULT_PRESETS])
  ).slice(0, 6);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onConfirm(name.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="caretaker-modal-title"
    >
      <div className="w-full max-w-md border-[3px] border-ink bg-cream shadow-[5px_5px_0px_#2D2621]">
        <div className="flex items-center justify-between border-b-2 border-ink bg-turquoise px-5 py-3 text-cream">
          <h2
            id="caretaker-modal-title"
            className="text-sm font-bold tracking-[0.16em] uppercase"
          >
            Who Is On Duty?
          </h2>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-cream text-ink hover:bg-sand"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="font-mono text-xs text-ink-muted">
            No passwords required. Your name tags completed tasks, stock edits,
            and handoff notes on this device.
          </p>

          <div>
            <label
              htmlFor="caretaker-name-input"
              className="mb-1.5 block font-mono text-xs font-bold tracking-wider text-ink uppercase"
            >
              Caretaker Name
            </label>
            <input
              id="caretaker-name-input"
              type="text"
              autoFocus
              required
              maxLength={32}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name..."
              className="min-h-[44px] w-full border-2 border-ink bg-sand/70 px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted/70"
            />
          </div>

          <div>
            <p className="mb-2 font-mono text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Quick Select
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setName(preset)}
                  className={`ac-btn min-h-[36px] px-3 py-1 font-mono text-xs font-bold uppercase ${
                    name.trim().toLowerCase() === preset.toLowerCase()
                      ? 'bg-terracotta text-cream'
                      : 'bg-sand text-ink hover:bg-cream'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t-2 border-ink/20 pt-4">
            {canDismiss && (
              <button
                type="button"
                onClick={onClose}
                className="ac-btn min-h-[44px] bg-cream px-4 py-2 text-xs font-bold tracking-[0.12em] text-ink uppercase hover:bg-sand"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={!name.trim()}
              className="ac-btn min-h-[44px] bg-turquoise px-5 py-2 text-xs font-bold tracking-[0.12em] text-cream uppercase hover:bg-[#498d8f]"
            >
              Confirm Duty
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface OnboardingModalProps {
  isOpen: boolean;
  canDismiss: boolean;
  sgtNow: SgtParts;
  existingState: PetCareState | null;
  onSave: (payload: OnboardingPayload) => void;
  onClose: () => void;
}

export function OnboardingModal({
  isOpen,
  canDismiss,
  sgtNow,
  existingState,
  onSave,
  onClose,
}: OnboardingModalProps) {
  const [food, setFood] = useState('12000');
  const [vetmedin, setVetmedin] = useState('25');
  const [sildenafil, setSildenafil] = useState('180');
  const [antinol, setAntinol] = useState('60');
  const [nexgard, setNexgard] = useState('3');
  const [diapers, setDiapers] = useState('90');
  const [librelaLastDate, setLibrelaLastDate] = useState(sgtNow.dateKey);
  const [nexgardGiven, setNexgardGiven] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (existingState) {
      setFood(String(existingState.inventory.food.qty));
      setVetmedin(String(existingState.inventory.vetmedin.qty));
      setSildenafil(String(existingState.inventory.sildenafil.qty));
      setAntinol(String(existingState.inventory.antinol?.qty ?? 60));
      setNexgard(String(existingState.inventory.nexgard.qty));
      setDiapers(String(existingState.inventory.diapers.qty));
      setLibrelaLastDate(existingState.librelaLastDate || sgtNow.dateKey);
      setNexgardGiven(
        existingState.nexgardLastCompletedMonth === sgtNow.monthKey
      );
    } else {
      setFood('12000');
      setVetmedin('25');
      setSildenafil('180');
      setAntinol('60');
      setNexgard('3');
      setDiapers('90');
      setLibrelaLastDate(sgtNow.dateKey);
      setNexgardGiven(false);
    }
  }, [isOpen, existingState, sgtNow.dateKey, sgtNow.monthKey]);

  if (!isOpen) return null;

  const previewLibrela = computeLibrelaSchedule(
    librelaLastDate || sgtNow.dateKey,
    sgtNow.dateKey
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      food: Math.max(0, Number(food) || 0),
      vetmedin: Math.max(0, Number(vetmedin) || 0),
      sildenafil: Math.max(0, Number(sildenafil) || 0),
      antinol: Math.max(0, Number(antinol) || 0),
      nexgard: Math.max(0, Number(nexgard) || 0),
      diapers: Math.max(0, Number(diapers) || 0),
      librelaLastDate: librelaLastDate || sgtNow.dateKey,
      nexgardAlreadyGivenThisMonth: nexgardGiven,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div className="my-auto w-full max-w-lg border-[3px] border-ink bg-cream shadow-[5px_5px_0px_#2D2621]">
        <div className="flex items-center justify-between border-b-2 border-ink bg-terracotta px-5 py-3 text-cream">
          <h2
            id="onboarding-modal-title"
            className="text-sm font-bold tracking-[0.16em] uppercase"
          >
            {existingState ? 'Reset / Re-Initialize Inventory' : 'Initial Stock Setup'}
          </h2>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-cream text-ink hover:bg-sand"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="font-mono text-xs text-ink-muted">
            Enter current starting quantities on hand so low-stock runway alerts
            and scheduled doses stay accurate.
          </p>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="setup-food"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Food (g)
              </label>
              <input
                id="setup-food"
                type="number"
                min="0"
                step="1"
                required
                value={food}
                onChange={(e) => setFood(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="setup-vetmedin"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Vetmedin (ml)
              </label>
              <input
                id="setup-vetmedin"
                type="number"
                min="0"
                step="0.05"
                required
                value={vetmedin}
                onChange={(e) => setVetmedin(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="setup-sildenafil"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Sildenafil (tabs)
              </label>
              <input
                id="setup-sildenafil"
                type="number"
                min="0"
                step="1"
                required
                value={sildenafil}
                onChange={(e) => setSildenafil(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="setup-antinol"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Antinol (doses)
              </label>
              <input
                id="setup-antinol"
                type="number"
                min="0"
                step="1"
                required
                value={antinol}
                onChange={(e) => setAntinol(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="setup-nexgard"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Nexgard (doses)
              </label>
              <input
                id="setup-nexgard"
                type="number"
                min="0"
                step="1"
                required
                value={nexgard}
                onChange={(e) => setNexgard(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="setup-diapers"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Diapers (pcs)
              </label>
              <input
                id="setup-diapers"
                type="number"
                min="0"
                step="1"
                required
                value={diapers}
                onChange={(e) => setDiapers(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="setup-librela"
                className="mb-1 block font-mono text-xs font-bold text-ink uppercase"
              >
                Last Librela Date
              </label>
              <input
                id="setup-librela"
                type="date"
                required
                value={librelaLastDate}
                onChange={(e) => setLibrelaLastDate(e.target.value)}
                className="min-h-[42px] w-full border-2 border-ink bg-sand/70 px-3 py-1.5 font-mono text-sm text-ink tabular-nums"
              />
            </div>
          </div>

          <div className="border-2 border-ink bg-sand/60 px-3.5 py-2.5 font-mono text-xs text-ink">
            Next Librela Vax (42d + weekend snap):{' '}
            <strong>{formatReadableDate(previewLibrela.nextDueDateKey)}</strong>
          </div>

          {sgtNow.day >= 18 && (
            <label className="flex cursor-pointer items-center gap-2.5 border-2 border-ink bg-cream px-3.5 py-2.5 font-mono text-xs text-ink">
              <input
                type="checkbox"
                checked={nexgardGiven}
                onChange={(e) => setNexgardGiven(e.target.checked)}
                className="h-4 w-4 accent-turquoise"
              />
              <span>
                This month&apos;s Nexgard dose (18th) was already given
              </span>
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t-2 border-ink/20 pt-4">
            {canDismiss && (
              <button
                type="button"
                onClick={onClose}
                className="ac-btn min-h-[44px] bg-cream px-4 py-2 text-xs font-bold tracking-[0.12em] text-ink uppercase hover:bg-sand"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="ac-btn min-h-[44px] bg-turquoise px-5 py-2 text-xs font-bold tracking-[0.12em] text-cream uppercase hover:bg-[#498d8f]"
            >
              Save Starting Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditStockModalProps {
  item: InventoryItem | null;
  onSave: (key: InventoryKey, qty: number, dailyRate: number | null) => void;
  onClose: () => void;
}

const RESTOCK_PRESETS: Record<InventoryKey, number[]> = {
  food: [2000, 5000, 12000],
  vetmedin: [10, 25, 50],
  sildenafil: [30, 60, 120],
  antinol: [30, 60, 90],
  nexgard: [1, 3, 6],
  diapers: [30, 60, 90],
};

export function EditStockModal({
  item,
  onSave,
  onClose,
}: EditStockModalProps) {
  const [qty, setQty] = useState('0');
  const [dailyRate, setDailyRate] = useState('0');

  useEffect(() => {
    if (!item) return;
    setQty(String(item.qty));
    setDailyRate(item.dailyRate !== null ? String(item.dailyRate) : '');
  }, [item]);

  if (!item) return null;

  const hasDailyRate = item.key !== 'nexgard' && item.key !== 'diapers';
  const presets = RESTOCK_PRESETS[item.key];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      item.key,
      Math.max(0, Number(qty) || 0),
      hasDailyRate ? Math.max(0, Number(dailyRate) || 0) : null
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-stock-modal-title"
    >
      <div className="w-full max-w-md border-[3px] border-ink bg-cream shadow-[5px_5px_0px_#2D2621]">
        <div className="flex items-center justify-between border-b-2 border-ink bg-sand px-5 py-3 text-ink">
          <h2
            id="edit-stock-modal-title"
            className="text-sm font-bold tracking-[0.16em] uppercase"
          >
            Edit {item.name} Stock
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-cream text-ink hover:bg-sand"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="edit-qty-input"
              className="mb-1.5 block font-mono text-xs font-bold text-ink uppercase"
            >
              Current Stock ({item.unit})
            </label>
            <input
              id="edit-qty-input"
              type="number"
              min="0"
              step={item.key === 'vetmedin' ? '0.05' : '1'}
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="min-h-[44px] w-full border-2 border-ink bg-sand/70 px-3 py-2 font-mono text-base font-bold text-ink tabular-nums"
            />
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Quick Add Restock
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() =>
                    setQty((prev) =>
                      String(
                        Math.round(((Number(prev) || 0) + amount) * 100) / 100
                      )
                    )
                  }
                  className="ac-btn min-h-[36px] bg-sand px-3 py-1 font-mono text-xs font-bold text-ink tabular-nums hover:bg-cream"
                >
                  +{amount} {item.unit}
                </button>
              ))}
            </div>
          </div>

          {hasDailyRate && (
            <div>
              <label
                htmlFor="edit-daily-input"
                className="mb-1.5 block font-mono text-xs font-bold text-ink uppercase"
              >
                Daily Consumption Rate ({item.unit}/day)
              </label>
              <input
                id="edit-daily-input"
                type="number"
                min="0"
                step={item.key === 'vetmedin' ? '0.05' : '1'}
                required
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
                className="min-h-[44px] w-full border-2 border-ink bg-sand/70 px-3 py-2 font-mono text-sm text-ink tabular-nums"
              />
            </div>
          )}

          {item.key === 'diapers' && (
            <p className="border-2 border-ink bg-sand/50 p-3 font-mono text-xs text-ink-muted">
              Diaper runway is calculated strictly from actual logged{' '}
              <strong className="text-ink">-1 USED</strong> daily clicks.
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t-2 border-ink/20 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="ac-btn min-h-[44px] bg-cream px-4 py-2 text-xs font-bold tracking-[0.12em] text-ink uppercase hover:bg-sand"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ac-btn min-h-[44px] bg-turquoise px-5 py-2 text-xs font-bold tracking-[0.12em] text-cream uppercase hover:bg-[#498d8f]"
            >
              Save Override
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditLibrelaModalProps {
  isOpen: boolean;
  currentLastDate: string;
  todayKey: string;
  onSave: (lastDateKey: string) => void;
  onClose: () => void;
}

export function EditLibrelaModal({
  isOpen,
  currentLastDate,
  todayKey,
  onSave,
  onClose,
}: EditLibrelaModalProps) {
  const [dateVal, setDateVal] = useState(currentLastDate);

  useEffect(() => {
    if (isOpen) {
      setDateVal(currentLastDate || todayKey);
    }
  }, [isOpen, currentLastDate, todayKey]);

  if (!isOpen) return null;

  const preview = computeLibrelaSchedule(dateVal || todayKey, todayKey);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateVal) return;
    onSave(dateVal);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-librela-modal-title"
    >
      <div className="w-full max-w-md border-[3px] border-ink bg-cream shadow-[5px_5px_0px_#2D2621]">
        <div className="flex items-center justify-between border-b-2 border-ink bg-turquoise px-5 py-3 text-cream">
          <h2
            id="edit-librela-modal-title"
            className="text-sm font-bold tracking-[0.16em] uppercase"
          >
            Edit Librela Vax Date
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-cream text-ink hover:bg-sand"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="edit-librela-date-input"
              className="mb-1.5 block font-mono text-xs font-bold text-ink uppercase"
            >
              Last Librela Injection Date
            </label>
            <input
              id="edit-librela-date-input"
              type="date"
              required
              value={dateVal}
              onChange={(e) => setDateVal(e.target.value)}
              className="min-h-[44px] w-full border-2 border-ink bg-sand/70 px-3 py-2 font-mono text-sm text-ink tabular-nums"
            />
          </div>

          <div className="space-y-1 border-2 border-ink bg-sand/60 p-3 font-mono text-xs text-ink">
            <p>
              42-day mark:{' '}
              <strong>{formatReadableDate(preview.raw42DayKey)}</strong>
            </p>
            <p>
              Next due (weekend snap):{' '}
              <strong className="text-terracotta">
                {formatReadableDate(preview.nextDueDateKey)}
              </strong>
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t-2 border-ink/20 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="ac-btn min-h-[44px] bg-cream px-4 py-2 text-xs font-bold tracking-[0.12em] text-ink uppercase hover:bg-sand"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ac-btn min-h-[44px] bg-turquoise px-5 py-2 text-xs font-bold tracking-[0.12em] text-cream uppercase hover:bg-[#498d8f]"
            >
              Update Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
