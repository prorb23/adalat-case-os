export type SpeakerRole = 'BENCH' | 'PETITIONER_COUNSEL' | 'RESPONDENT_COUNSEL';

export type ReviewState = 'verified' | 'flagged' | 'unreviewed';

export interface TranscriptSegment {
  id: string;
  timestamp: string;
  speaker: SpeakerRole;
  languageTag: 'EN' | 'HI-EN' | 'KN-EN';
  text: string;
  redactedText: string;
  piiCount: number;
  confidence: number;
  statuteRef?: string;
  defaultReview: ReviewState;
}

export interface PrecedentCitation {
  id: string;
  caseName: string;
  citation: string;
  court: string;
  year: number;
  statuteTags: string[];
  similarityScore: number;
  holdingSummary: string;
  defaultCited: boolean;
  verifiedInRegistry: boolean;
}

export interface CourtCasePacket {
  id: string;
  docketNumber: string;
  courtName: string;
  bench: string;
  title: string;
  matterType: 'Criminal Quashing' | 'Constitutional Writ' | 'Commercial IP';
  filingDate: string;
  hearingStage: string;
  statutoryProvisions: string[];
  recommendedOrderType: string;
  transcript: TranscriptSegment[];
  precedents: PrecedentCitation[];
}

export interface CaseReviewConfig {
  redactPii: boolean;
  strictGrounding: boolean;
  asrConfidenceFloor: number;
  segmentStates: Record<string, ReviewState>;
  citedPrecedentIds: string[];
}

export interface CaseTelemetry {
  avgAsrConfidence: number;
  belowFloorCount: number;
  verifiedSegments: number;
  flaggedSegments: number;
  totalPiiTokens: number;
  piiExposedCount: number;
  citationGroundingPct: number;
  citedCount: number;
  benchMinutesSaved: number;
  orderReadiness: 'READY_FOR_BENCH' | 'REVIEW_REQUIRED' | 'BLOCKED_PII_OR_CITATION';
  draftOrderMarkdown: string;
}
