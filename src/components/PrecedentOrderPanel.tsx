import { BookOpen, Check, Copy, FileText, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { CaseTelemetry, CourtCasePacket } from '../engine/types';

interface PrecedentOrderPanelProps {
  packet: CourtCasePacket;
  citedIds: string[];
  onToggleCitation: (id: string) => void;
  telemetry: CaseTelemetry;
}

export function PrecedentOrderPanel({
  packet,
  citedIds,
  onToggleCitation,
  telemetry,
}: PrecedentOrderPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(telemetry.draftOrderMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-4 py-3 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#0070F3]" />
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
              Precedent RAG &amp; Citation Verifier
            </h2>
          </div>
          <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
            {citedIds.length} SELECTED
          </span>
        </div>

        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {packet.precedents.map((prec) => {
            const isCited = citedIds.includes(prec.id);
            return (
              <div key={prec.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-[#171717] dark:text-[#EDEDED]">
                        {prec.caseName}
                      </span>
                      <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
                        {prec.citation}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-[#666666] dark:text-[#888888]">
                        {prec.court} ({prec.year})
                      </span>
                      <span className="font-mono text-[11px] text-[#0070F3]">
                        Sim {(prec.similarityScore * 100).toFixed(0)}%
                      </span>
                      {prec.verifiedInRegistry ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-500">
                          <ShieldCheck className="h-3 w-3" />
                          REGISTRY VERIFIED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] text-rose-500">
                          <ShieldAlert className="h-3 w-3" />
                          UNVERIFIED SLIP
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleCitation(prec.id)}
                    className={`shrink-0 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                      isCited
                        ? 'border-[#0070F3] bg-[#0070F3] text-[#FFFFFF]'
                        : 'border-[#EAEAEA] text-[#666666] hover:border-[#171717] hover:text-[#171717] dark:border-[#262626] dark:text-[#888888] dark:hover:border-[#EDEDED] dark:hover:text-[#EDEDED]'
                    }`}
                  >
                    {isCited ? 'Cited' : 'Cite'}
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#666666] dark:text-[#888888]">
                  {prec.holdingSummary}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-4 py-3 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#0070F3]" />
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
              Synthesized Draft Order (Markdown)
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-1 font-mono text-xs text-[#171717] transition-colors hover:border-[#0070F3] dark:border-[#262626] dark:bg-[#111111] dark:text-[#EDEDED]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Order'}
          </button>
        </div>

        <pre className="max-h-[340px] overflow-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-[#171717] dark:text-[#EDEDED]">
          {telemetry.draftOrderMarkdown}
        </pre>
      </div>
    </div>
  );
}
