import { db } from '../db/index.ts';
import { communitySubmissions } from '../db/schema.ts';
import { desc, eq } from 'drizzle-orm';

export interface KnowledgeContributionInput {
  submissionType: 'research_paper' | 'regional_public_data' | 'destination_update' | 'cultural_heritage' | 'business_profile_claim';
  domain: string;
  region: string;
  title: string;
  organizationName?: string;
  summary: string;
  sourceUrl?: string;
  submitterName: string;
  submitterEmail: string;
  contributorRole?: string;
  contentRightsNotice?: string;
}

export async function submitKnowledgeContribution(input: KnowledgeContributionInput) {
  const [created] = await db.insert(communitySubmissions).values({
    submissionType: input.submissionType,
    domain: input.domain,
    region: input.region,
    title: input.title,
    organizationName: input.organizationName || null,
    summary: input.summary,
    sourceUrl: input.sourceUrl || null,
    submitterName: input.submitterName,
    submitterEmail: input.submitterEmail,
    status: 'pending_review',
    reviewerNotes: `Content Rights Notice: ${input.contentRightsNotice || 'Standard Open Knowledge Attribution License'}`
  }).returning();

  return created;
}

export async function getKnowledgeContributions(statusFilter?: string) {
  if (statusFilter) {
    return await db.select().from(communitySubmissions)
      .where(eq(communitySubmissions.status, statusFilter))
      .orderBy(desc(communitySubmissions.createdAt));
  }
  return await db.select().from(communitySubmissions).orderBy(desc(communitySubmissions.createdAt));
}

export async function reviewKnowledgeContribution(
  id: number,
  decision: { status: 'approved' | 'rejected'; reviewerNotes: string; reviewedBy: string }
) {
  const [updated] = await db.update(communitySubmissions)
    .set({
      status: decision.status,
      reviewerNotes: decision.reviewerNotes,
      reviewedBy: decision.reviewedBy,
      reviewedAt: new Date()
    })
    .where(eq(communitySubmissions.id, id))
    .returning();

  return updated;
}
