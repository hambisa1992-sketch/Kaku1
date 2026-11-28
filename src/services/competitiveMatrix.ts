export interface CompetitorComparison {
  platformName: string;
  type: 'ethiopian_local' | 'global_standard';
  coreFocus: string;
  businessCategories: boolean;
  aiNaturalLanguageSearch: boolean;
  trustVerificationNetwork: boolean;
  requestForQuotationEngine: boolean;
  liveMarketIntelligence: boolean;
  opportunityRadar: boolean;
  openKnowledgeContribution: boolean;
  kakuAdvantage: string;
}

export function getCompetitiveCapabilityMatrix(): CompetitorComparison[] {
  return [
    {
      platformName: 'SEBA Ethiopia',
      type: 'ethiopian_local',
      coreFocus: 'General business directory & classifieds',
      businessCategories: true,
      aiNaturalLanguageSearch: false,
      trustVerificationNetwork: false,
      requestForQuotationEngine: false,
      liveMarketIntelligence: false,
      opportunityRadar: false,
      openKnowledgeContribution: false,
      kakuAdvantage: 'Integrated AI knowledge graph + rigorous multi-tier verification + RFQ matching.'
    },
    {
      platformName: 'ETB Link / Ethiopia YP',
      type: 'ethiopian_local',
      coreFocus: 'Yellow pages & commercial listings',
      businessCategories: true,
      aiNaturalLanguageSearch: false,
      trustVerificationNetwork: false,
      requestForQuotationEngine: false,
      liveMarketIntelligence: false,
      opportunityRadar: false,
      openKnowledgeContribution: false,
      kakuAdvantage: 'Connected national intelligence and live commodity/market pricing.'
    },
    {
      platformName: 'eTamrit (Ministry of Industry)',
      type: 'ethiopian_local',
      coreFocus: 'Manufacturing directory & linkage',
      businessCategories: true,
      aiNaturalLanguageSearch: false,
      trustVerificationNetwork: true,
      requestForQuotationEngine: false,
      liveMarketIntelligence: false,
      opportunityRadar: false,
      openKnowledgeContribution: false,
      kakuAdvantage: 'Multi-sector scope beyond manufacturing with automated opportunity discovery.'
    },
    {
      platformName: 'Zemen Service / AddisBaba',
      type: 'ethiopian_local',
      coreFocus: 'Urban services & hospitality booking',
      businessCategories: true,
      aiNaturalLanguageSearch: false,
      trustVerificationNetwork: false,
      requestForQuotationEngine: false,
      liveMarketIntelligence: false,
      opportunityRadar: false,
      openKnowledgeContribution: false,
      kakuAdvantage: 'Nationwide coverage (Region-Zone-Woreda) combined with research-grade RAG.'
    },
    {
      platformName: 'Google Maps & Tripadvisor',
      type: 'global_standard',
      coreFocus: 'Global mapping & travel reviews',
      businessCategories: true,
      aiNaturalLanguageSearch: true,
      trustVerificationNetwork: false,
      requestForQuotationEngine: false,
      liveMarketIntelligence: false,
      opportunityRadar: false,
      openKnowledgeContribution: false,
      kakuAdvantage: 'Deep localization for Ethiopia, local regulatory cross-checks, and B2B RFQ engine.'
    },
    {
      platformName: 'Alibaba & Amazon Business',
      type: 'global_standard',
      coreFocus: 'Global B2B wholesale & procurement',
      businessCategories: true,
      aiNaturalLanguageSearch: true,
      trustVerificationNetwork: true,
      requestForQuotationEngine: true,
      liveMarketIntelligence: true,
      opportunityRadar: false,
      openKnowledgeContribution: false,
      kakuAdvantage: 'Tailored specifically for Ethiopian trade corridors, local currency pricing, and regional compliance.'
    },
    {
      platformName: 'KAKU Ethiopia Intelligence Platform',
      type: 'ethiopian_local',
      coreFocus: 'Integrated National Intelligence, Marketplace & Opportunity Network',
      businessCategories: true,
      aiNaturalLanguageSearch: true,
      trustVerificationNetwork: true,
      requestForQuotationEngine: true,
      liveMarketIntelligence: true,
      opportunityRadar: true,
      openKnowledgeContribution: true,
      kakuAdvantage: 'Unprecedented unification of factual research, verified commerce, market intelligence, and investment leads.'
    }
  ];
}
