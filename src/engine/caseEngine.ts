import type { CaseReviewConfig, CaseTelemetry, CourtCasePacket } from './types';

/**
 * Computes judicial transcription QA, DPDP PII compliance, precedent grounding,
 * and synthesizes a structured Draft Order in Markdown for bench review.
 */
export function evaluateCasePacket(
  packet: CourtCasePacket,
  config: CaseReviewConfig
): CaseTelemetry {
  const totalSegments = packet.transcript.length;
  const confSum = packet.transcript.reduce((acc, seg) => acc + seg.confidence, 0);
  const avgAsrConfidence =
    totalSegments > 0 ? Math.round((confSum / totalSegments) * 1000) / 10 : 0;

  let belowFloorCount = 0;
  let verifiedSegments = 0;
  let flaggedSegments = 0;
  let totalPiiTokens = 0;

  for (const seg of packet.transcript) {
    if (seg.confidence * 100 < config.asrConfidenceFloor) {
      belowFloorCount += 1;
    }
    const state = config.segmentStates[seg.id] ?? seg.defaultReview;
    if (state === 'verified') verifiedSegments += 1;
    if (state === 'flagged') flaggedSegments += 1;
    totalPiiTokens += seg.piiCount;
  }

  const piiExposedCount = config.redactPii ? 0 : totalPiiTokens;

  const citedPrecedents = packet.precedents.filter((p) =>
    config.citedPrecedentIds.includes(p.id)
  );
  const citedCount = citedPrecedents.length;
  const verifiedCitations = citedPrecedents.filter((p) => p.verifiedInRegistry).length;
  const citationGroundingPct =
    citedCount > 0 ? Math.round((verifiedCitations / citedCount) * 100) : 0;

  const hasUnverifiedCitation = citedPrecedents.some((p) => !p.verifiedInRegistry);

  let orderReadiness: CaseTelemetry['orderReadiness'] = 'READY_FOR_BENCH';
  if (piiExposedCount > 0 || (config.strictGrounding && hasUnverifiedCitation) || citedCount === 0) {
    orderReadiness = 'BLOCKED_PII_OR_CITATION';
  } else if (flaggedSegments > 0 || belowFloorCount > 0) {
    orderReadiness = 'REVIEW_REQUIRED';
  }

  const benchMinutesSaved = Math.max(
    6,
    Math.round(totalSegments * 3.5 + citedCount * 4.5 - flaggedSegments * 2)
  );

  const citationBlock =
    citedPrecedents.length > 0
      ? citedPrecedents
          .map(
            (p, idx) =>
              `${idx + 1}. **${p.caseName}** (${p.citation}) — *${p.court}, ${p.year}* [${
                p.verifiedInRegistry ? 'REGISTRY_VERIFIED' : 'UNVERIFIED_EXTERNAL'
              }]\n   - Ratio: ${p.holdingSummary}`
          )
          .join('\n')
      : '_No precedents selected for citation._';

  const keySubmissions = packet.transcript
    .filter((s) => (config.segmentStates[s.id] ?? s.defaultReview) !== 'flagged')
    .slice(0, 3)
    .map((s) => {
      const body = config.redactPii ? s.redactedText : s.text;
      return `- **[${s.timestamp} | ${s.speaker}]** ${body}`;
    })
    .join('\n');

  const draftOrderMarkdown = `# ${packet.courtName.toUpperCase()}
**Case:** ${packet.docketNumber} — ${packet.title}
**Bench:** ${packet.bench}
**Stage:** ${packet.hearingStage}
**Provisions:** ${packet.statutoryProvisions.join(', ')}
**DPDP Redaction:** ${config.redactPii ? 'ENABLED (0 PII tokens exposed)' : `DISABLED (${piiExposedCount} PII tokens exposed)`}

## 1. Recorded Oral Submissions (${verifiedSegments}/${totalSegments} verified)
${keySubmissions || '- _All segments flagged for manual stenographer review._'}

## 2. Relied-Upon Precedents (Grounding: ${citationGroundingPct}%)
${citationBlock}

## 3. Operative Draft Direction (${packet.recommendedOrderType})
Having heard learned counsel for both sides and perused the ${citedCount} cited authorities, the matter is listed for ${
    orderReadiness === 'READY_FOR_BENCH'
      ? 'immediate bench signature and uploading to the court portal.'
      : 'stenographic verification of flagged segments and compliance clearance prior to uploading.'
  }`;

  return {
    avgAsrConfidence,
    belowFloorCount,
    verifiedSegments,
    flaggedSegments,
    totalPiiTokens,
    piiExposedCount,
    citationGroundingPct,
    citedCount,
    benchMinutesSaved,
    orderReadiness,
    draftOrderMarkdown,
  };
}
