import { describe, expect, it } from 'vitest';
import { COURT_CASE_PACKETS } from '../../data/courtCases';
import { evaluateCasePacket } from '../caseEngine';

describe('evaluateCasePacket', () => {
  it('blocks bench readiness when DPDP PII redaction is disabled on a packet with PII', () => {
    const packet = COURT_CASE_PACKETS[0];
    const result = evaluateCasePacket(packet, {
      redactPii: false,
      strictGrounding: true,
      asrConfidenceFloor: 85,
      segmentStates: {},
      citedPrecedentIds: ['prec-bhajan-lal'],
    });

    expect(result.piiExposedCount).toBeGreaterThan(0);
    expect(result.orderReadiness).toBe('BLOCKED_PII_OR_CITATION');
    expect(result.draftOrderMarkdown).toContain('DISABLED');
  });

  it('marks packet as REVIEW_REQUIRED when a segment is flagged or below confidence floor', () => {
    const packet = COURT_CASE_PACKETS[0];
    const result = evaluateCasePacket(packet, {
      redactPii: true,
      strictGrounding: true,
      asrConfidenceFloor: 85,
      segmentStates: { 'seg-3': 'flagged' },
      citedPrecedentIds: ['prec-bhajan-lal', 'prec-lalit-chaturvedi'],
    });

    expect(result.piiExposedCount).toBe(0);
    expect(result.flaggedSegments).toBe(1);
    expect(result.citationGroundingPct).toBe(100);
    expect(result.orderReadiness).toBe('REVIEW_REQUIRED');
  });

  it('blocks readiness when strict grounding is enabled and an unverified citation is included', () => {
    const packet = COURT_CASE_PACKETS[0];
    const result = evaluateCasePacket(packet, {
      redactPii: true,
      strictGrounding: true,
      asrConfidenceFloor: 80,
      segmentStates: { 'seg-3': 'verified' },
      citedPrecedentIds: ['prec-bhajan-lal', 'prec-unverified-hc'],
    });

    expect(result.citationGroundingPct).toBe(50);
    expect(result.orderReadiness).toBe('BLOCKED_PII_OR_CITATION');
  });
});
