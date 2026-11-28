import { db } from '../db/index.ts';
import { opportunityRadarLeads } from '../db/schema.ts';
import { desc } from 'drizzle-orm';

export async function getOpportunityRadarLeads() {
  const leads = await db.select().from(opportunityRadarLeads).orderBy(desc(opportunityRadarLeads.createdAt));
  if (leads.length > 0) return leads;

  const defaultLeads = [
    {
      sector: 'Agribusiness & Food Processing',
      region: 'Amhara Region (Bahir Dar / Gondar Corridor)',
      title: 'Commercial Oilseed Processing and Export Hub',
      summary: 'High local sesame and niger seed production combined with expanding irrigation access creates strong feasibility for value-added mechanical extraction and refined oil export.',
      evidence: [
        'Regional Bureau of Agriculture crop yield reports (2025/2026)',
        'Proximity to Bahir Dar industrial park freight connectivity',
        'Available raw material surplus exceeding local milling capacity by 45%'
      ],
      assumptions: [
        'Stable foreign currency retention policies for agro-processors',
        'Reliable industrial power supply via Grand Ethiopian Renaissance Dam grid expansion'
      ],
      risks: [
        'Seasonal raw material price volatility',
        'Logistics coordination across secondary feeder roads during heavy rainy seasons'
      ],
      confidenceScore: 88,
      recommendedVerificationSteps: [
        'Conduct on-site capacity audit of existing cooperative unions',
        'Verify customs clearance procedures at dry ports with Ethiopian Customs Commission'
      ],
      lastUpdated: '2026-11-25'
    },
    {
      sector: 'Renewable Energy & Mini-Grids',
      region: 'SNNPR / Sidama Region',
      title: 'Solar-Powered Cold Chain Warehousing for Horticultural Export',
      summary: 'Perishable avocado and tropical fruit production in Hawassa and surrounding zones suffers post-harvest loss due to lack of refrigerated storage prior to air freight.',
      evidence: [
        'Horticulture Development Agency regional export volume statistics',
        'High solar irradiance data across Rift Valley corridor (5.5 kWh/m²/day)'
      ],
      assumptions: [
        'Willingness of farmer cooperatives to enter long-term off-take agreements',
        'Access to Ethiopian Development Bank concessional green energy credit lines'
      ],
      risks: [
        'Initial capital expenditure for battery storage systems',
        'Technical maintenance expertise availability outside Addis Ababa'
      ],
      confidenceScore: 85,
      recommendedVerificationSteps: [
        'Engage Sidama Investment Commission for land lease incentives',
        'Review pilot project metrics from existing Bishoftu cold storage facilities'
      ],
      lastUpdated: '2026-11-22'
    }
  ];

  const seeded = [];
  for (const l of defaultLeads) {
    const [inserted] = await db.insert(opportunityRadarLeads).values(l).returning();
    seeded.push(inserted);
  }
  return seeded;
}
