import type { CaseTelemetry, CourtCasePacket } from '../engine/types';

interface CaseKpiStripProps {
  packet: CourtCasePacket;
  telemetry: CaseTelemetry;
}

export function CaseKpiStrip({ packet, telemetry }: CaseKpiStripProps) {
  const cards = [
    {
      label: 'AVG ASR CONFIDENCE',
      value: `${telemetry.avgAsrConfidence.toFixed(1)}%`,
      sub: `${telemetry.verifiedSegments}/${packet.transcript.length} segments verified`,
      accent: telemetry.belowFloorCount === 0 ? 'text-emerald-500' : 'text-amber-500',
    },
    {
      label: 'CITATION GROUNDING',
      value: `${telemetry.citationGroundingPct}%`,
      sub: `${telemetry.citedCount} precedents relied upon`,
      accent:
        telemetry.citationGroundingPct === 100 ? 'text-[#0070F3]' : 'text-rose-500',
    },
    {
      label: 'DPDP PII EXPOSURE',
      value: `${telemetry.piiExposedCount}`,
      sub:
        telemetry.piiExposedCount === 0
          ? `${telemetry.totalPiiTokens} sensitive tokens masked`
          : `${telemetry.piiExposedCount} tokens unredacted`,
      accent: telemetry.piiExposedCount === 0 ? 'text-emerald-500' : 'text-rose-500',
    },
    {
      label: 'BENCH TIME SAVED',
      value: `${telemetry.benchMinutesSaved} min`,
      sub: packet.matterType,
      accent: 'text-[#171717] dark:text-[#EDEDED]',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#EAEAEA] sm:grid-cols-2 lg:grid-cols-4 dark:border-[#262626] dark:bg-[#262626]">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex flex-col justify-between bg-[#FFFFFF] px-4 py-3.5 dark:bg-[#0A0A0A]"
        >
          <span className="font-mono text-[11px] tracking-wider text-[#666666] dark:text-[#888888]">
            {card.label}
          </span>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className={`font-mono text-2xl font-semibold tabular-nums ${card.accent}`}>
              {card.value}
            </span>
          </div>
          <span className="mt-1 text-xs text-[#666666] dark:text-[#888888]">{card.sub}</span>
        </div>
      ))}
    </section>
  );
}
