import { Moon, Scale, ShieldCheck, Sun } from 'lucide-react';
import type { CourtCasePacket } from '../engine/types';

interface CaseHeaderProps {
  packets: CourtCasePacket[];
  selectedId: string;
  onSelectPacket: (id: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  readiness: 'READY_FOR_BENCH' | 'REVIEW_REQUIRED' | 'BLOCKED_PII_OR_CITATION';
}

export function CaseHeader({
  packets,
  selectedId,
  onSelectPacket,
  isDark,
  onToggleTheme,
  readiness,
}: CaseHeaderProps) {
  const badgeStyles =
    readiness === 'READY_FOR_BENCH'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
      : readiness === 'REVIEW_REQUIRED'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
      : 'border-rose-500/30 bg-rose-500/10 text-rose-500';

  const badgeLabel =
    readiness === 'READY_FOR_BENCH'
      ? 'READY FOR BENCH'
      : readiness === 'REVIEW_REQUIRED'
      ? 'REVIEW REQUIRED'
      : 'BLOCKED: PII / CITATION';

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-[#FFFFFF]/90 backdrop-blur-md dark:border-[#262626] dark:bg-[#000000]/90">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] dark:border-[#262626] dark:bg-[#0A0A0A]">
            <Scale className="h-4 w-4 text-[#0070F3]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-[#171717] dark:text-[#EDEDED]">
                Adalat CaseOS
              </span>
              <span className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#666666] dark:border-[#262626] dark:bg-[#111111] dark:text-[#888888]">
                JUDICIAL BENCH v2.6
              </span>
            </div>
            <p className="text-xs text-[#666666] dark:text-[#888888]">
              Multilingual ASR Transcription, Precedent RAG &amp; Draft Order Synthesis
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-0.5 dark:border-[#262626] dark:bg-[#0A0A0A]">
            {packets.map((pkt) => {
              const active = pkt.id === selectedId;
              return (
                <button
                  key={pkt.id}
                  type="button"
                  onClick={() => onSelectPacket(pkt.id)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                    active
                      ? 'bg-[#171717] text-[#FFFFFF] dark:bg-[#EDEDED] dark:text-[#000000]'
                      : 'text-[#666666] hover:text-[#171717] dark:text-[#888888] dark:hover:text-[#EDEDED]'
                  }`}
                >
                  {pkt.docketNumber}
                </button>
              );
            })}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium ${badgeStyles}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {badgeLabel}
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark or light theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FFFFFF] text-[#666666] transition-colors hover:border-[#171717] hover:text-[#171717] dark:border-[#262626] dark:bg-[#0A0A0A] dark:text-[#888888] dark:hover:border-[#EDEDED] dark:hover:text-[#EDEDED]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
