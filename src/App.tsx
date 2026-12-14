import { useEffect, useMemo, useState } from 'react';
import { CaseHeader } from './components/CaseHeader';
import { CaseKpiStrip } from './components/CaseKpiStrip';
import { PrecedentOrderPanel } from './components/PrecedentOrderPanel';
import { TranscriptWorkbench } from './components/TranscriptWorkbench';
import { COURT_CASE_PACKETS } from './data/courtCases';
import { evaluateCasePacket } from './engine/caseEngine';
import type { CaseReviewConfig, ReviewState } from './engine/types';

export function App() {
  const [isDark, setIsDark] = useState(true);
  const [selectedId, setSelectedId] = useState(COURT_CASE_PACKETS[0].id);

  const selectedPacket = useMemo(
    () => COURT_CASE_PACKETS.find((p) => p.id === selectedId) ?? COURT_CASE_PACKETS[0],
    [selectedId]
  );

  const [configByCase, setConfigByCase] = useState<Record<string, CaseReviewConfig>>(() => {
    const initial: Record<string, CaseReviewConfig> = {};
    for (const pkt of COURT_CASE_PACKETS) {
      initial[pkt.id] = {
        redactPii: true,
        strictGrounding: true,
        asrConfidenceFloor: 85,
        segmentStates: {},
        citedPrecedentIds: pkt.precedents.filter((p) => p.defaultCited).map((p) => p.id),
      };
    }
    return initial;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const currentConfig = configByCase[selectedPacket.id];

  const telemetry = useMemo(
    () => evaluateCasePacket(selectedPacket, currentConfig),
    [selectedPacket, currentConfig]
  );

  const updateCurrentConfig = (updater: (prev: CaseReviewConfig) => CaseReviewConfig) => {
    setConfigByCase((prev) => ({
      ...prev,
      [selectedPacket.id]: updater(prev[selectedPacket.id]),
    }));
  };

  const handleSetSegmentState = (segmentId: string, state: ReviewState) => {
    updateCurrentConfig((prev) => ({
      ...prev,
      segmentStates: {
        ...prev.segmentStates,
        [segmentId]: state,
      },
    }));
  };

  const handleToggleCitation = (precId: string) => {
    updateCurrentConfig((prev) => {
      const exists = prev.citedPrecedentIds.includes(precId);
      return {
        ...prev,
        citedPrecedentIds: exists
          ? prev.citedPrecedentIds.filter((id) => id !== precId)
          : [...prev.citedPrecedentIds, precId],
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] transition-colors dark:bg-[#000000] dark:text-[#EDEDED]">
      <CaseHeader
        packets={COURT_CASE_PACKETS}
        selectedId={selectedPacket.id}
        onSelectPacket={setSelectedId}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        readiness={telemetry.orderReadiness}
      />

      <main className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[#171717] dark:text-[#EDEDED]">
              {selectedPacket.title}
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#666666] dark:text-[#888888]">
              {selectedPacket.hearingStage} • Filed {selectedPacket.filingDate} •{' '}
              {selectedPacket.statutoryProvisions.join(' | ')}
            </p>
          </div>
        </div>

        <CaseKpiStrip packet={selectedPacket} telemetry={telemetry} />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TranscriptWorkbench
              packet={selectedPacket}
              config={currentConfig}
              onToggleRedact={() =>
                updateCurrentConfig((prev) => ({ ...prev, redactPii: !prev.redactPii }))
              }
              onToggleStrictGrounding={() =>
                updateCurrentConfig((prev) => ({
                  ...prev,
                  strictGrounding: !prev.strictGrounding,
                }))
              }
              onConfidenceFloorChange={(val) =>
                updateCurrentConfig((prev) => ({ ...prev, asrConfidenceFloor: val }))
              }
              onSetSegmentState={handleSetSegmentState}
            />
          </div>

          <div className="lg:col-span-5">
            <PrecedentOrderPanel
              packet={selectedPacket}
              citedIds={currentConfig.citedPrecedentIds}
              onToggleCitation={handleToggleCitation}
              telemetry={telemetry}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
