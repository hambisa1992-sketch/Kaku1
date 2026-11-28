import { db } from '../db/index.ts';
import { businessDirectory, ethiopiaRegions } from '../db/schema.ts';
import { count, eq } from 'drizzle-orm';

export interface CoverageAnalytics {
  totalBusinesses: number;
  byRegion: Array<{ region: string; count: number; coverageTier: 'well_covered' | 'partial' | 'limited'; capital: string }>;
  byCategory: Array<{ category: string; count: number }>;
  missingGaps: string[];
}

export async function getRegionalCoverageAnalytics(): Promise<CoverageAnalytics> {
  const businesses = await db.select().from(businessDirectory);
  const regions = await db.select().from(ethiopiaRegions);

  const regionCounts: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};

  for (const b of businesses) {
    regionCounts[b.region] = (regionCounts[b.region] || 0) + 1;
    categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1;
  }

  const byRegion = regions.map((r) => {
    const c = regionCounts[r.name] || 0;
    let tier: 'well_covered' | 'partial' | 'limited' = 'limited';
    if (c >= 5) tier = 'well_covered';
    else if (c >= 2) tier = 'partial';

    return {
      region: r.name,
      count: c,
      coverageTier: tier,
      capital: r.capital
    };
  });

  const byCategory = Object.entries(categoryCounts).map(([cat, cnt]) => ({
    category: cat,
    count: cnt
  })).sort((a, b) => b.count - a.count);

  const missingGaps = [
    'Pastoral logistics providers in Afar & Somali Regional States',
    'Certified cold-chain agro-processors in Benishangul-Gumuz',
    'Specialized medical diagnostics centers in Gambella and South Ethiopia',
    'Direct farm machinery leasing operators in Western Oromia'
  ];

  return {
    totalBusinesses: businesses.length,
    byRegion,
    byCategory,
    missingGaps
  };
}

export function getOfflineOnboardingSchema() {
  return {
    protocol: 'KAKU-SYNC-JSON-V1',
    description: 'Lightweight offline-first registration payload designed for regional field agents operating in low-bandwidth or offline rural Woredas.',
    storageStrategy: 'IndexedDB / Local encrypted store synced via batch POST /api/businesses/sync-batch when mobile connection is re-established.',
    fields: [
      'offline_client_uuid',
      'agent_id',
      'timestamp_captured',
      'business_name',
      'category_id',
      'region',
      'zone',
      'woreda',
      'city_town',
      'kebele_or_subcity',
      'gps_coordinates',
      'contact_phone',
      'tin_number_or_trade_license_number',
      'photo_hash_checksum'
    ]
  };
}

export function getEthiopianPaymentProvidersAnalysis() {
  return [
    {
      providerName: 'Telebirr (Ethio Telecom)',
      type: 'National Mobile Money & FinTech',
      userBase: '47M+ active accounts across all 14 regions',
      integrationMethods: ['H5 Web Checkout', 'In-App SDK', 'Direct B2B Open API (C2B / B2C)'],
      merchantRequirements: ['Valid Ethiopian Trade License', 'TIN Certificate', 'Commercial Bank Settlement Account'],
      transactionFees: '0.8% - 1.5% per commercial transaction',
      settlementTime: 'Real-time to T+1 banking business day',
      kakuStatus: 'Architecture ready for API credentials injection. Sandbox testing planned.',
      notes: 'Most ubiquitous consumer and small-merchant payment channel in Ethiopia.'
    },
    {
      providerName: 'CBE Birr (Commercial Bank of Ethiopia)',
      type: 'State Bank Mobile Banking & QR Network',
      userBase: 'Largest physical branch network (1,900+ branches) and 10M+ mobile accounts',
      integrationMethods: ['Direct Core Banking Integration', 'Corporate Settlement Gateway'],
      merchantRequirements: ['CBE Corporate Account', 'Formal Merchant Agreement signed at regional branch'],
      transactionFees: '1.0% - 1.8%',
      settlementTime: 'Instant CBE-to-CBE internal clearance',
      kakuStatus: 'Direct institutional partnership channel identified.',
      notes: 'Essential for institutional procurement, agricultural cooperative payouts, and regional merchants.'
    },
    {
      providerName: 'Chapa Financial Technologies',
      type: 'Modern National Payment Gateway Aggregator',
      userBase: 'Aggregates Telebirr, CBE Birr, Awash Birr, Visa, Mastercard, and Bank Transfer',
      integrationMethods: ['Modern REST API', 'Hosted Payment Page', 'Webhooks with HMAC SHA256 Signature Verification'],
      merchantRequirements: ['Registered Business TIN', 'Identity Verification of Business Representative', 'Business Bank Account'],
      transactionFees: '2.5% - 3.5% + fixed fee per transaction',
      settlementTime: 'T+2 business days',
      kakuStatus: 'Recommended primary aggregator for KAKU digital subscriptions and quotation fees.',
      notes: 'Developer-friendly documentation, standardized webhooks, and automatic multi-channel fallback.'
    },
    {
      providerName: 'Awash Birr / Awash Bank',
      type: 'Private Commercial Bank Gateway',
      userBase: 'Leading private commercial bank in Ethiopia with extensive urban merchant network',
      integrationMethods: ['Awash Pay API', 'QR Terminal Gateway'],
      merchantRequirements: ['Awash Bank Business Account', 'Merchant Service Agreement'],
      transactionFees: '1.2% - 2.0%',
      settlementTime: 'Next-day business settlement',
      kakuStatus: 'Commercial tier integration target for high-value B2B transactions.',
      notes: 'High adoption among mid-to-large private importers, distributors, and hotel chains.'
    }
  ];
}
