import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { claimEvidence, knowledgeRecords } from '../db/schema.ts';

export type EvidenceVerdict =
  | 'VERIFIED'
  | 'CORROBORATED'
  | 'PUBLISHED'
  | 'PENDING'
  | 'DISPUTED'
  | 'OUTDATED'
  | 'UNVERIFIED';

export interface ClaimEvaluationInput {
  id?: number;
  claimKey: string;
  claim: string;
  stance: string; // 'supports' | 'disputes' | 'contextualizes'
  sourcePublisher: string;
  sourceCategory: string; // 'official_ethiopian' | 'independent_ethiopian' | 'international_media' | 'international_org' | 'research_industry'
  originEventSignature?: string | null;
  sourceUrl: string;
  excerpt: string;
  publishedDate: string;
  requiresHumanReview?: boolean;
  humanReviewedBy?: string | null;
}

export interface EvaluatedClaimCluster {
  claimKey: string;
  claim: string;
  verdict: EvidenceVerdict;
  totalArticles: number;
  independentOriginCount: number;
  echoDuplicatesDetected: number;
  officialSourcesCount: number;
  independentSourcesCount: number;
  hasConflict: boolean;
  isOutdated: boolean;
  requiresHumanReview: boolean;
  humanReviewed: boolean;
  latestPublishedDate: string;
  oldestPublishedDate: string;
  explanation: string;
  evidenceItems: ClaimEvaluationInput[];
}

export function evaluateClaimCluster(
  claimKey: string,
  items: ClaimEvaluationInput[],
  referenceNow = new Date()
): EvaluatedClaimCluster {
  const sorted = [...items].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  const representativeClaim = sorted[0]?.claim || '';

  const supporting = sorted.filter((i) => i.stance !== 'disputes');
  const disputing = sorted.filter((i) => i.stance === 'disputes');

  // Deduplicate press-release / wire echoes: multiple articles sharing originEventSignature count as ONE independent origin
  const uniqueOrigins = new Map<string, ClaimEvaluationInput>();
  for (const item of supporting) {
    const originSig =
      item.originEventSignature && item.originEventSignature.trim().length > 0
        ? `origin:${item.originEventSignature.trim().toLowerCase()}`
        : `pub:${item.sourcePublisher.toLowerCase()}:${item.sourceUrl.toLowerCase()}`;
    if (!uniqueOrigins.has(originSig)) {
      uniqueOrigins.set(originSig, item);
    }
  }

  const independentOriginCount = uniqueOrigins.size;
  const echoDuplicatesDetected = Math.max(0, supporting.length - independentOriginCount);

  const distinctCategories = new Set(Array.from(uniqueOrigins.values()).map((i) => i.sourceCategory));
  const officialSourcesCount = Array.from(uniqueOrigins.values()).filter(
    (i) => i.sourceCategory === 'official_ethiopian'
  ).length;
  const independentSourcesCount = Array.from(uniqueOrigins.values()).filter(
    (i) => i.sourceCategory !== 'official_ethiopian'
  ).length;

  const latestDateStr = sorted[0]?.publishedDate || '';
  const oldestDateStr = sorted[sorted.length - 1]?.publishedDate || '';
  const latestMs = Date.parse(latestDateStr);
  const ageDays = Number.isNaN(latestMs)
    ? 0
    : Math.floor((referenceNow.getTime() - latestMs) / (1000 * 60 * 60 * 24));
  const isOutdated = ageDays > 540;

  const requiresHumanReview = sorted.some((i) => Boolean(i.requiresHumanReview));
  const humanReviewed = sorted.some((i) => Boolean(i.humanReviewedBy));
  const hasConflict = disputing.length > 0;

  let verdict: EvidenceVerdict = 'UNVERIFIED';
  let explanation = '';

  if (hasConflict) {
    verdict = 'DISPUTED';
    explanation = `${supporting.length} supporting vs ${disputing.length} disputing source(s) identified (${independentOriginCount} independent origin(s)).`;
  } else if (isOutdated) {
    verdict = 'OUTDATED';
    explanation = `Latest supporting source is from ${latestDateStr} (${ageDays} days old) and requires fresh corroboration.`;
  } else if (independentOriginCount >= 2 && distinctCategories.size >= 2 && humanReviewed) {
    verdict = 'VERIFIED';
    explanation = `Corroborated across ${independentOriginCount} independent origins (${distinctCategories.size} source categories) with editorial human review.`;
  } else if (independentOriginCount >= 2 && (independentSourcesCount >= 1 || distinctCategories.size >= 2)) {
    verdict = 'CORROBORATED';
    explanation = `Corroborated across ${independentOriginCount} independent origin(s)${echoDuplicatesDetected > 0 ? ` (${echoDuplicatesDetected} shared press-release echo deduplicated)` : ''}.`;
  } else if (supporting.length >= 1) {
    verdict = 'PUBLISHED';
    explanation =
      echoDuplicatesDetected > 0
        ? `Supported by ${supporting.length} articles tracing back to 1 shared original release (${echoDuplicatesDetected} echo(es) collapsed).`
        : `Attributed to 1 primary origin (${sorted[0]?.sourcePublisher || 'source'}); independent corroboration pending.`;
  } else {
    verdict = 'PENDING';
    explanation = 'Awaiting primary source evidence.';
  }

  return {
    claimKey,
    claim: representativeClaim,
    verdict,
    totalArticles: sorted.length,
    independentOriginCount,
    echoDuplicatesDetected,
    officialSourcesCount,
    independentSourcesCount,
    hasConflict,
    isOutdated,
    requiresHumanReview,
    humanReviewed,
    latestPublishedDate: latestDateStr,
    oldestPublishedDate: oldestDateStr,
    explanation,
    evidenceItems: sorted,
  };
}

let claimsSeededOnce = false;

export async function ensureCorroboratedClaimsBaseline(): Promise<void> {
  if (claimsSeededOnce) return;

  const existing = await db.select().from(claimEvidence);
  const existingKeys = new Set(existing.map((e) => `${e.knowledgeRecordId}:${e.claimKey || e.claim}`));

  const targetRecords = await db
    .select({ id: knowledgeRecords.id, slug: knowledgeRecords.slug })
    .from(knowledgeRecords);
  const recordBySlug = new Map(targetRecords.map((r) => [r.slug, r.id]));

  const baselineClaims: Array<{
    slug: string;
    claimKey: string;
    claim: string;
    stance: string;
    sourcePublisher: string;
    sourceCategory: string;
    originEventSignature: string | null;
    sourceUrl: string;
    excerpt: string;
    publishedDate: string;
    confidenceStatus: string;
    requiresHumanReview: boolean;
    humanReviewedBy?: string;
    reviewNotes?: string;
  }> = [
    {
      slug: 'ethiopia-economic-reform-fx-liberalization-2024',
      claimKey: 'eth-fx-reform-2024-impact',
      claim: 'Ethiopia transitioned to a market-clearing Birr exchange rate in July 2024 paired with a $3.4B IMF ECF.',
      stance: 'supports',
      sourcePublisher: 'International Monetary Fund',
      sourceCategory: 'international_org',
      originEventSignature: 'imf-eth-ecf-approval-2024-07-29',
      sourceUrl: 'https://www.imf.org/en/Countries/ETH',
      excerpt: 'IMF Executive Board approved a 4-year $3.4B Extended Credit Facility supporting FX market liberalization.',
      publishedDate: '2024-07-29',
      confidenceStatus: 'CORROBORATED',
      requiresHumanReview: true,
      humanReviewedBy: 'KAKU Editorial Desk',
      reviewNotes: 'High-impact macroeconomic policy verified across NBE and IMF primary releases.',
    },
    {
      slug: 'ethiopia-economic-reform-fx-liberalization-2024',
      claimKey: 'eth-fx-reform-2024-impact',
      claim: 'NBE directives ended central surrender distortion and expanded formal bank FX liquidity, though domestic price pass-through persists.',
      stance: 'disputes',
      sourcePublisher: 'Addis Fortune',
      sourceCategory: 'independent_ethiopian',
      originEventSignature: 'addis-fortune-fx-industry-impact-2025',
      sourceUrl: 'https://addisfortune.news/',
      excerpt: 'Independent Ethiopian business reporting highlights ongoing importer cost pressures alongside narrowed parallel-market spreads.',
      publishedDate: '2025-02-10',
      confidenceStatus: 'DISPUTED',
      requiresHumanReview: true,
    },
    {
      slug: 'ethiopia-major-exports-commodities-profile',
      claimKey: 'eth-coffee-export-leadership',
      claim: 'Arabica coffee remains Ethiopia’s largest merchandise export earner, supported by Oromia and Sidama smallholder production.',
      stance: 'supports',
      sourcePublisher: 'Ethiopian News Agency (ENA)',
      sourceCategory: 'official_ethiopian',
      originEventSignature: 'ecta-coffee-export-release-2025',
      sourceUrl: 'https://www.ena.et/web/eng',
      excerpt: 'Official export bulletins cite record seasonal coffee export earnings following traceability and FX reforms.',
      publishedDate: '2025-03-08',
      confidenceStatus: 'CORROBORATED',
      requiresHumanReview: false,
    },
    {
      slug: 'ethiopia-major-exports-commodities-profile',
      claimKey: 'eth-coffee-export-leadership',
      claim: 'International trade datasets confirm coffee leads Ethiopian goods exports alongside rebounding services and export share of GDP (13.3% in 2025).',
      stance: 'supports',
      sourcePublisher: 'World Bank Open Data API',
      sourceCategory: 'international_org',
      originEventSignature: 'wb-eth-ne-exp-gnfs-2025',
      sourceUrl: 'https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS?locations=ET',
      excerpt: 'World Bank NE.EXP.GNFS.ZS records goods & services exports rising to 13.3% of GDP in 2025.',
      publishedDate: '2026-11-11',
      confidenceStatus: 'VERIFIED',
      requiresHumanReview: false,
      humanReviewedBy: 'KAKU Economics Verification',
    },
    {
      slug: 'ethiopia-foreign-investment-establishment-guide',
      claimKey: 'eth-eic-proclamation-1180',
      claim: 'Foreign enterprise registration uses a negative-list market access framework under Investment Proclamation No. 1180/2020.',
      stance: 'supports',
      sourcePublisher: 'Ethiopian Investment Commission (EIC)',
      sourceCategory: 'official_ethiopian',
      originEventSignature: 'eic-proc-1180-2020',
      sourceUrl: 'https://www.investethiopia.gov.et/',
      excerpt: 'Standard minimum capital rules ($200k wholly foreign / $150k JV) and sector schedules are published under Proclamation 1180/2020.',
      publishedDate: '2025-02-01',
      confidenceStatus: 'PUBLISHED',
      requiresHumanReview: true,
      reviewNotes: 'Legal framework claim; confirm latest sectoral directives directly with EIC.',
    },
  ];

  for (const c of baselineClaims) {
    const recId = recordBySlug.get(c.slug);
    if (!recId) continue;
    const key = `${recId}:${c.claimKey}:${c.sourcePublisher}`;
    const alreadyExists = existing.some(
      (e) =>
        e.knowledgeRecordId === recId &&
        (e.claimKey === c.claimKey || e.claim === c.claim) &&
        e.sourcePublisher === c.sourcePublisher
    );
    if (alreadyExists || existingKeys.has(key)) continue;

    await db.insert(claimEvidence).values({
      knowledgeRecordId: recId,
      claimKey: c.claimKey,
      claim: c.claim,
      stance: c.stance,
      sourcePublisher: c.sourcePublisher,
      sourceCategory: c.sourceCategory,
      originEventSignature: c.originEventSignature,
      sourceUrl: c.sourceUrl,
      excerpt: c.excerpt,
      publishedDate: c.publishedDate,
      confidenceStatus: c.confidenceStatus,
      requiresHumanReview: c.requiresHumanReview,
      humanReviewedBy: c.humanReviewedBy || null,
      reviewNotes: c.reviewNotes || null,
      verificationHistory: [
        {
          status: c.confidenceStatus,
          reviewedBy: c.humanReviewedBy || 'Automated Ingestion',
          note: c.reviewNotes || 'Baseline corroboration link established.',
          date: c.publishedDate,
        },
      ],
    });
    existingKeys.add(key);
  }

  claimsSeededOnce = true;
}

export async function getCorroborationReport(): Promise<EvaluatedClaimCluster[]> {
  const rows = await db
    .select({
      claim: claimEvidence,
      recordTitle: knowledgeRecords.title,
      recordSlug: knowledgeRecords.slug,
      recordDomain: knowledgeRecords.domain,
    })
    .from(claimEvidence)
    .innerJoin(knowledgeRecords, eq(claimEvidence.knowledgeRecordId, knowledgeRecords.id));

  const clusters = new Map<string, ClaimEvaluationInput[]>();
  for (const row of rows) {
    const c = row.claim;
    const key = c.claimKey || `rec-${c.knowledgeRecordId}-${c.id}`;
    const list = clusters.get(key) || [];
    list.push({
      id: c.id,
      claimKey: key,
      claim: c.claim,
      stance: c.stance,
      sourcePublisher: c.sourcePublisher,
      sourceCategory: c.sourceCategory,
      originEventSignature: c.originEventSignature,
      sourceUrl: c.sourceUrl,
      excerpt: c.excerpt,
      publishedDate: c.publishedDate,
      requiresHumanReview: c.requiresHumanReview,
      humanReviewedBy: c.humanReviewedBy,
    });
    clusters.set(key, list);
  }

  return Array.from(clusters.entries())
    .map(([key, items]) => evaluateClaimCluster(key, items))
    .sort((a, b) => b.latestPublishedDate.localeCompare(a.latestPublishedDate));
}
