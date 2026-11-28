import { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import { AdminConsole } from './components/AdminConsole';
import { BusinessMarketplaceView } from './components/BusinessMarketplaceView';
import { MarketplaceIntelligenceHub } from './components/MarketplaceIntelligenceHub';
import { DomainExperienceView } from './components/DomainExperienceView';
import { EthiopiaMap } from './components/EthiopiaMap';
import { KnowledgeExplorer } from './components/KnowledgeExplorer';
import { KnowledgeGraphView } from './components/KnowledgeGraphView';
import { EconomicSnapshot, NationalProjectsTracker } from './components/ProjectsAndEconomy';
import { ResearchAssistant } from './components/ResearchAssistant';
import { AboutAndCommercialView, SourceRegistryView } from './components/SourcesAndAbout';
import { NationalIntelligenceView } from './components/NationalIntelligenceView';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  CommercialTierItem,
  EconomicIndicatorItem,
  KnowledgeRecordItem,
  MapMarkerItem,
  NationalProjectItem,
  SourceHealthSummary,
  SourceRegistryItem,
} from './types/kaku';

type ActiveView = 'intelligence' | 'national' | 'graph' | 'domains' | 'marketplace' | 'intelligence-hub' | 'projects' | 'sources' | 'about' | 'admin';

function ImageWithFallback({
  src,
  alt,
  caption,
  className = '',
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#084868] to-[#2592B1] flex items-center justify-center p-6 text-white text-sm font-medium ${className}`}
      >
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <figure className="relative h-full w-full overflow-hidden">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
      {caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 py-3 text-xs text-white/90">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function KakuPlatform() {
  const { firebaseUser, profile, signInWithGoogle, logout, authError } = useAuth();
  const [view, setView] = useState<ActiveView>('intelligence');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [aiPromptTrigger, setAiPromptTrigger] = useState<{ text: string; key: number } | null>(
    null
  );

  const [records, setRecords] = useState<KnowledgeRecordItem[]>([]);
  const [indicators, setIndicators] = useState<EconomicIndicatorItem[]>([]);
  const [projects, setProjects] = useState<NationalProjectItem[]>([]);
  const [markers, setMarkers] = useState<MapMarkerItem[]>([]);
  const [sources, setSources] = useState<SourceRegistryItem[]>([]);
  const [healthSummary, setHealthSummary] = useState<SourceHealthSummary | undefined>(undefined);
  const [tiers, setTiers] = useState<CommercialTierItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPlatformData = async () => {
    try {
      setLoadError(null);
      const [overviewRes, mapRes, sourcesRes, tiersRes] = await Promise.all([
        fetch('/api/overview'),
        fetch('/api/map'),
        fetch('/api/sources'),
        fetch('/api/tiers'),
      ]);

      if (!overviewRes.ok) {
        throw new Error('Unable to load intelligence overview from PostgreSQL.');
      }

      const overview = await overviewRes.json();
      setRecords(overview.records || []);
      setIndicators(overview.indicators || []);
      setProjects(overview.projects || []);

      if (mapRes.ok) {
        const mapData = await mapRes.json();
        setMarkers(mapData.markers || []);
      }
      if (sourcesRes.ok) {
        const srcData = await sourcesRes.json();
        setSources(srcData.sources || []);
        setHealthSummary(srcData.healthSummary);
      }
      if (tiersRes.ok) {
        const tierData = await tiersRes.json();
        setTiers(tierData.tiers || []);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to KAKU backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlatformData();
  }, []);

  const openDomain = (domain: string) => {
    setSelectedDomain(domain);
    setView('domains');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const askAssistant = (promptText: string) => {
    setView('intelligence');
    setAiPromptTrigger({ text: promptText, key: Date.now() });
    setTimeout(() => {
      document.getElementById('ai-research-workspace')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const isEditorialUser = profile?.role === 'admin' || profile?.role === 'editor';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('intelligence')}
            className="text-lg font-bold tracking-tight text-[#084868] font-editorial whitespace-nowrap shrink-0 cursor-pointer"
          >
            KAKU Ethiopia
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {(
              [
                { id: 'intelligence', label: 'Intelligence' },
                { id: 'national', label: 'National Memory' },
                { id: 'graph', label: 'Knowledge Graph' },
                { id: 'domains', label: 'Domains' },
                { id: 'marketplace', label: 'Marketplace' },
                { id: 'intelligence-hub', label: 'Intelligence Hub' },
                { id: 'projects', label: 'Projects & Map' },
                { id: 'sources', label: 'Sources' },
              ] as const
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setView(nav.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === nav.id
                    ? 'border-[#084868] text-[#084868] font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            {firebaseUser ? (
              <div className="flex items-center gap-2">
                {isEditorialUser ? (
                  <button
                    type="button"
                    onClick={() => setView(view === 'admin' ? 'intelligence' : 'admin')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#084868] rounded-lg hover:bg-[#06364F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{view === 'admin' ? 'Exit Console' : 'Admin Console'}</span>
                  </button>
                ) : (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#084868] bg-slate-100 rounded-lg whitespace-nowrap">
                    <User className="w-3.5 h-3.5" />
                    <span className="max-w-[140px] truncate">{profile?.email || firebaseUser.email}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#084868] rounded-lg hover:bg-[#06364F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600">
          {(
            [
              { id: 'intelligence', label: 'Intelligence' },
              { id: 'national', label: 'National Memory' },
              { id: 'graph', label: 'Knowledge Graph' },
              { id: 'domains', label: 'Domains' },
              { id: 'marketplace', label: 'Marketplace' },
              { id: 'intelligence-hub', label: 'Intelligence Hub' },
              { id: 'projects', label: 'Projects & Map' },
              { id: 'sources', label: 'Sources' },
              { id: 'about', label: 'About' },
            ] as const
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setView(nav.id)}
              className={`whitespace-nowrap shrink-0 ${
                view === nav.id ? 'text-[#084868] font-semibold' : ''
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </header>

      {authError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4">
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-lg px-4 py-2.5">
            Sign-in notice: {authError}
          </div>
        </div>
      )}

      {loadError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4">
          <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg px-4 py-3">
            {loadError}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-14">
        {view === 'intelligence' && (
          <>
            {/* Editorial Hero Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6 py-2">
                <div className="space-y-4">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#BB9445]">
                    The Intelligence Platform for Ethiopia · Discover. Understand. Connect. Grow.
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-semibold text-slate-900 tracking-tight leading-[1.12] font-editorial">
                    Discover Ethiopia. Understand Its Opportunities.
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                    Explore Ethiopia through intelligent research, trusted information, national
                    developments and business intelligence.
                  </p>
                </div>

                {/* Quick Domain Jump Strip */}
                <div className="pt-2 space-y-2">
                  <span className="text-xs font-medium text-slate-500 block">
                    Explore Intelligence Modules
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'discovery', label: 'Discovery & Culture' },
                      { id: 'tourism', label: 'Tourism' },
                      { id: 'economy', label: 'Economy' },
                      { id: 'business', label: 'Business & Trade' },
                      { id: 'investment', label: 'Investment' },
                      { id: 'education', label: 'Education & Careers' },
                      { id: 'health', label: 'Health & Society' },
                      { id: 'living', label: 'Living & Working' },
                      { id: 'news', label: 'News & Developments' },
                      { id: 'infrastructure', label: 'Infrastructure & Projects' },
                      { id: 'government', label: 'Government & Policy' },
                      { id: 'agriculture', label: 'Agriculture & Resources' },
                    ].map((mod) => (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => openDomain(mod.id)}
                        className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 hover:border-[#084868] hover:text-[#084868] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {mod.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ImageWithFallback
                  src="/src/assets/images/ethiopia_addis_skyline_1795777007563.jpg"
                  alt="Addis Ababa skyline and surrounding highland hills at golden hour"
                  caption="Addis Ababa — Diplomatic capital and commercial crossroads of the Horn of Africa"
                />
              </div>
            </section>

            {/* Central KAKU AI Research Workspace */}
            <ResearchAssistant externalPrompt={aiPromptTrigger} />

            {/* Ethiopia Economic Snapshot */}
            {loading ? (
              <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
            ) : (
              <EconomicSnapshot indicators={indicators} />
            )}

            {/* Authentic Editorial Spotlights */}
            <section className="space-y-6">
              <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-medium tracking-widest uppercase text-[#2592B1] mb-1">
                    Curated Country Discovery
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                    Commodities, Heritage & Landscapes
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openDomain('all')}
                  className="text-xs font-semibold text-[#084868] hover:text-[#2592B1] cursor-pointer"
                >
                  Browse All Briefings →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-slate-100">
                    <ImageWithFallback
                      src="/src/assets/images/ethiopia_highland_coffee_1795777008651.jpg"
                      alt="Ethiopian highland arabica coffee harvest in terraced mountains"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs text-slate-500">Business & Trade · Sidama & Oromia</p>
                      <h3 className="text-lg font-semibold text-slate-900 font-editorial mt-1">
                        Arabica Coffee & Export Commodities
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        Examine Ethiopia’s primary foreign-exchange commodities, coffee origin
                        corridors, and export regulatory pathways.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => askAssistant("What are Ethiopia's major exports and coffee regions?")}
                      className="text-xs font-semibold text-[#084868] hover:text-[#2592B1] text-left cursor-pointer"
                    >
                      Research Export Profile →
                    </button>
                  </div>
                </article>

                <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-slate-100">
                    <ImageWithFallback
                      src="/src/assets/images/ethiopia_heritage_lalibela_1795777008419.jpg"
                      alt="Monolithic carved volcanic stone heritage architecture in northern Ethiopia"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs text-slate-500">Heritage & Discovery · UNESCO Register</p>
                      <h3 className="text-lg font-semibold text-slate-900 font-editorial mt-1">
                        Ancient Architecture & Living Culture
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        Explore Ethiopia’s UNESCO World Heritage sites from Lalibela and Axum to
                        Harar Jugol and the Gedeo Cultural Landscape.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDomain('discovery')}
                      className="text-xs font-semibold text-[#084868] hover:text-[#2592B1] text-left cursor-pointer"
                    >
                      Explore Discovery Archive →
                    </button>
                  </div>
                </article>

                <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-slate-100">
                    <ImageWithFallback
                      src="/src/assets/images/ethiopia_simien_landscape_1795777008881.jpg"
                      alt="Simien Mountains highland escarpment at dawn in northern Ethiopia"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs text-slate-500">Tourism & Ecology · Northern & Bale Highlands</p>
                      <h3 className="text-lg font-semibold text-slate-900 font-editorial mt-1">
                        National Parks & Highland Circuits
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        Discover Simien and Bale Mountains ecosystems, regional flight routes, and
                        practical travel intelligence.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setView('projects')}
                      className="text-xs font-semibold text-[#084868] hover:text-[#2592B1] text-left cursor-pointer"
                    >
                      Open Live Ethiopia Map →
                    </button>
                  </div>
                </article>
              </div>
            </section>

            {/* Latest Verified Developments & Briefings */}
            <KnowledgeExplorer initialRecords={records} initialDomain="all" />
          </>
        )}

        {view === 'national' && <NationalIntelligenceView onAskAssistant={askAssistant} />}

        {view === 'graph' && <KnowledgeGraphView onAskAssistant={askAssistant} />}

        {view === 'domains' && (
          <DomainExperienceView initialDomain={selectedDomain} onAskAssistant={askAssistant} />
        )}

        {view === 'marketplace' && <BusinessMarketplaceView />}

        {view === 'intelligence-hub' && <MarketplaceIntelligenceHub />}

        {view === 'projects' && (
          <div className="space-y-14">
            <EthiopiaMap markers={markers} projects={projects} />
            <NationalProjectsTracker projects={projects} />
          </div>
        )}

        {view === 'sources' && <SourceRegistryView sources={sources} healthSummary={healthSummary} />}

        {view === 'about' && <AboutAndCommercialView tiers={tiers} />}

        {view === 'admin' && isEditorialUser && (
          <AdminConsole onDataChanged={loadPlatformData} />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-slate-500">
          <div className="space-y-1 max-w-xl">
            <p className="text-sm font-semibold text-[#084868] font-editorial">
              KAKU Ethiopia — Independent Ethiopian Intelligence Platform
            </p>
            <p>
              Operated independently under KAKU. Not affiliated with any government agency or
              official state payment portal. Every factual claim links to its original publisher.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium text-slate-600">
            <button type="button" onClick={() => setView('intelligence')} className="hover:text-[#084868] cursor-pointer">
              AI Research
            </button>
            <button type="button" onClick={() => setView('national')} className="hover:text-[#084868] cursor-pointer">
              National Memory
            </button>
            <button type="button" onClick={() => setView('graph')} className="hover:text-[#084868] cursor-pointer">
              Knowledge Graph
            </button>
            <button type="button" onClick={() => setView('domains')} className="hover:text-[#084868] cursor-pointer">
              Domains
            </button>
            <button type="button" onClick={() => setView('marketplace')} className="hover:text-[#084868] cursor-pointer">
              Marketplace
            </button>
            <button type="button" onClick={() => setView('intelligence-hub')} className="hover:text-[#084868] cursor-pointer">
              Intelligence Hub
            </button>
            <button type="button" onClick={() => setView('projects')} className="hover:text-[#084868] cursor-pointer">
              Projects & Map
            </button>
            <button type="button" onClick={() => setView('sources')} className="hover:text-[#084868] cursor-pointer">
              Sources
            </button>
            <button type="button" onClick={() => setView('about')} className="hover:text-[#084868] cursor-pointer">
              About & Tiers
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <KakuPlatform />
    </AuthProvider>
  );
}
