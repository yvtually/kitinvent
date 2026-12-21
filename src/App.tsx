import { useState } from 'react';
import { DailyChecklist } from './components/DailyChecklist';
import { HandoffNoteCard } from './components/HandoffNoteCard';
import { Header } from './components/Header';
import { InventorySection } from './components/InventorySection';
import {
  CaretakerModal,
  EditLibrelaModal,
  EditStockModal,
  OnboardingModal,
} from './components/Modals';
import { OverdueBanner } from './components/OverdueBanner';
import { usePetCareStore } from './hooks/usePetCareStore';
import { InventoryKey } from './types/petCare';

export default function App() {
  const {
    sgtNow,
    caretaker,
    setCaretaker,
    state,
    initializeInventory,
    nexgardSchedule,
    librelaSchedule,
    unacknowledgedOverdueTasks,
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
  } = usePetCareStore();

  const [caretakerModalManualOpen, setCaretakerModalManualOpen] =
    useState(false);
  const [setupModalManualOpen, setSetupModalManualOpen] = useState(false);
  const [editingItemKey, setEditingItemKey] = useState<InventoryKey | null>(
    null
  );
  const [editingLibrela, setEditingLibrela] = useState(false);

  // Automatic first-load onboarding gates (Caretaker first, then Inventory Setup)
  const needsCaretaker = !caretaker.trim();
  const isCaretakerModalOpen = needsCaretaker || caretakerModalManualOpen;
  const needsOnboarding = !needsCaretaker && (!state || !state.initialized);
  const isOnboardingModalOpen = needsOnboarding || setupModalManualOpen;

  return (
    <div className="min-h-screen bg-sand px-3 py-3 text-ink sm:px-6 sm:py-5 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-6xl">
        <Header
          sgtNow={sgtNow}
          caretaker={caretaker}
          onOpenCaretakerModal={() => setCaretakerModalManualOpen(true)}
          onOpenSetupModal={() => setSetupModalManualOpen(true)}
        />

        {state && state.initialized ? (
          <main>
            <OverdueBanner
              overdueTasks={unacknowledgedOverdueTasks}
              stockAlerts={unacknowledgedStockAlerts}
              acknowledgedActiveAlertCount={acknowledgedActiveAlertCount}
              onCompleteOverdue={completeTask}
              onAcknowledgeAlert={acknowledgeAlert}
              onAdjustStock={(key) => setEditingItemKey(key)}
              onReopenAcknowledged={reopenAcknowledgedAlertsToday}
            />

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-8">
              {/* Left Column: Daily Checklist + Completed Log + Daily Handoff Note */}
              <div className="space-y-5 lg:col-span-5">
                <DailyChecklist
                  activeTasks={dailyActiveTasks}
                  completedToday={completedTodayList}
                  onComplete={completeTask}
                  onUndo={undoCompletedTask}
                />

                <HandoffNoteCard
                  note={state.handoffNote}
                  onSave={saveHandoffNote}
                />
              </div>

              {/* Right Column: Inventory & Supply Monitor */}
              <div className="lg:col-span-7">
                <InventorySection
                  state={state}
                  todayKey={sgtNow.dateKey}
                  nexgardSchedule={nexgardSchedule}
                  librelaSchedule={librelaSchedule}
                  onEditItem={(key) => setEditingItemKey(key)}
                  onEditLibrela={() => setEditingLibrela(true)}
                  onLogDiaperUsed={logDiaperUsed}
                  onLogLibrelaToday={logLibrelaToday}
                />
              </div>
            </div>
          </main>
        ) : (
          <main className="ac-card bg-cream px-6 py-12 text-center">
            <p className="font-mono text-xs font-bold tracking-[0.2em] text-terracotta uppercase">
              Awaiting Initial Ledger Dispatch
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-[0.1em] text-ink uppercase">
              Complete Setup To Activate Dashboard
            </h2>
            <p className="mx-auto mt-2 max-w-md font-mono text-xs text-ink-muted">
              Confirm who is on duty and enter starting inventory levels to begin
              tracking daily meals, medications, and supply runway.
            </p>
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  needsCaretaker
                    ? setCaretakerModalManualOpen(true)
                    : setSetupModalManualOpen(true)
                }
                className="ac-btn min-h-[44px] bg-turquoise px-5 py-2 text-xs font-bold tracking-[0.14em] text-cream uppercase hover:bg-[#498d8f]"
              >
                Open Setup
              </button>
            </div>
          </main>
        )}

        <footer className="mt-10 border-t-2 border-ink/25 pt-4 text-center font-mono text-[11px] tracking-wider text-ink-muted uppercase">
          Asia/Singapore (UTC+8) · Saved Locally · Ready For Firestore Live Sync
        </footer>
      </div>

      {/* Modals */}
      <CaretakerModal
        isOpen={isCaretakerModalOpen}
        canDismiss={!needsCaretaker}
        currentName={caretaker}
        knownCaretakers={state?.knownCaretakers ?? []}
        onConfirm={(name) => {
          setCaretaker(name);
          setCaretakerModalManualOpen(false);
        }}
        onClose={() => setCaretakerModalManualOpen(false)}
      />

      <OnboardingModal
        isOpen={isOnboardingModalOpen}
        canDismiss={!needsOnboarding}
        sgtNow={sgtNow}
        existingState={state}
        onSave={(payload) => {
          initializeInventory(payload);
          setSetupModalManualOpen(false);
        }}
        onClose={() => setSetupModalManualOpen(false)}
      />

      <EditStockModal
        item={editingItemKey && state ? state.inventory[editingItemKey] : null}
        onSave={updateInventoryOverride}
        onClose={() => setEditingItemKey(null)}
      />

      <EditLibrelaModal
        isOpen={editingLibrela && Boolean(state)}
        currentLastDate={state?.librelaLastDate ?? sgtNow.dateKey}
        todayKey={sgtNow.dateKey}
        onSave={updateLibrelaDate}
        onClose={() => setEditingLibrela(false)}
      />
    </div>
  );
}
