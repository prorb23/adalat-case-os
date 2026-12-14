import { AlertTriangle, CheckCircle2, EyeOff, Lock } from 'lucide-react';
import type { CaseReviewConfig, CourtCasePacket, ReviewState } from '../engine/types';

interface TranscriptWorkbenchProps {
  packet: CourtCasePacket;
  config: CaseReviewConfig;
  onToggleRedact: () => void;
  onToggleStrictGrounding: () => void;
  onConfidenceFloorChange: (val: number) => void;
  onSetSegmentState: (segmentId: string, state: ReviewState) => void;
}

const SPEAKER_LABELS: Record<string, string> = {
  BENCH: 'BENCH',
  PETITIONER_COUNSEL: 'PETITIONER',
  RESPONDENT_COUNSEL: 'RESPONDENT',
};

export function TranscriptWorkbench({
  packet,
  config,
  onToggleRedact,
  onToggleStrictGrounding,
  onConfidenceFloorChange,
  onSetSegmentState,
}: TranscriptWorkbenchProps) {
  return (
    <div className="flex flex-col rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#0A0A0A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] px-4 py-3 dark:border-[#262626]">
        <div>
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
            Courtroom ASR Transcript &amp; Verification
          </h2>
          <p className="text-xs text-[#666666] dark:text-[#888888]">
            {packet.courtName} • {packet.bench}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRedact}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
              config.redactPii
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-500'
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            DPDP PII Mask: {config.redactPii ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={onToggleStrictGrounding}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
              config.strictGrounding
                ? 'border-[#0070F3]/40 bg-[#0070F3]/10 text-[#0070F3]'
                : 'border-[#EAEAEA] text-[#666666] dark:border-[#262626] dark:text-[#888888]'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Strict Citation Gate: {config.strictGrounding ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-b border-[#EAEAEA] bg-[#FAFAFA] px-4 py-2.5 dark:border-[#262626] dark:bg-[#050505]">
        <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
          ASR CONFIDENCE QA FLOOR
        </span>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={75}
            max={98}
            step={1}
            value={config.asrConfidenceFloor}
            onChange={(e) => onConfidenceFloorChange(Number(e.target.value))}
            className="h-1.5 w-32 cursor-pointer accent-[#0070F3]"
          />
          <span className="w-12 text-right font-mono text-xs font-medium tabular-nums text-[#171717] dark:text-[#EDEDED]">
            {config.asrConfidenceFloor}%
          </span>
        </div>
      </div>

      <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
        {packet.transcript.map((seg) => {
          const state = config.segmentStates[seg.id] ?? seg.defaultReview;
          const confPct = Math.round(seg.confidence * 100);
          const belowFloor = confPct < config.asrConfidenceFloor;
          const displayText = config.redactPii ? seg.redactedText : seg.text;

          return (
            <div key={seg.id} className="p-4 transition-colors hover:bg-[#FAFAFA] dark:hover:bg-[#111111]/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
                    {seg.timestamp}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      seg.speaker === 'BENCH'
                        ? 'bg-[#0070F3]/15 text-[#0070F3]'
                        : 'bg-[#EAEAEA] text-[#171717] dark:bg-[#222222] dark:text-[#EDEDED]'
                    }`}
                  >
                    {SPEAKER_LABELS[seg.speaker]}
                  </span>
                  <span className="rounded border border-[#EAEAEA] px-1.5 py-0.5 font-mono text-[10px] text-[#666666] dark:border-[#262626] dark:text-[#888888]">
                    {seg.languageTag}
                  </span>
                  {seg.statuteRef && (
                    <span className="rounded border border-[#0070F3]/30 bg-[#0070F3]/5 px-1.5 py-0.5 font-mono text-[10px] text-[#0070F3]">
                      {seg.statuteRef}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      belowFloor ? 'text-amber-500' : 'text-[#666666] dark:text-[#888888]'
                    }`}
                  >
                    ASR {confPct}%
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onSetSegmentState(seg.id, state === 'verified' ? 'unreviewed' : 'verified')
                    }
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      state === 'verified'
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                        : 'border-[#EAEAEA] text-[#666666] hover:border-emerald-500/40 dark:border-[#262626] dark:text-[#888888]'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Verify
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSetSegmentState(seg.id, state === 'flagged' ? 'unreviewed' : 'flagged')
                    }
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      state === 'flagged'
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                        : 'border-[#EAEAEA] text-[#666666] hover:border-amber-500/40 dark:border-[#262626] dark:text-[#888888]'
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    Flag
                  </button>
                </div>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#171717] dark:text-[#EDEDED]">
                {displayText}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
