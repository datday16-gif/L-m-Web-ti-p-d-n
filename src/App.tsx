/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Compass,
  Scale,
  Clock,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  RefreshCcw,
  Newspaper,
  Image as ImageIcon,
  Paperclip,
  ExternalLink,
  Share2,
  Hospital,
  MapPin,
  Search,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BannerHero } from './components/BannerHero';
import { ProcedureCard } from './components/ProcedureCard';
import { ProcedureDetail } from './components/ProcedureDetail';
import { SituationWizard } from './components/SituationWizard';
import { LegalDocuments } from './components/LegalDocuments';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { ArticlesSection } from './components/ArticlesSection';
import { DaNangDirectoryPage } from './components/DaNangDirectoryPage';
import { AdminPortal } from './components/AdminPortal';
import { SearchModal } from './components/SearchModal';
import { useToast } from './components/ToastProvider';

import { DEFAULT_PORTAL_CONFIG, mergePortalConfig } from './data/portalConfigDefaults';
import type {
  Article,
  FAQItem,
  LegalDocument,
  PortalConfig,
  Procedure,
} from './types';
import {
  subscribePublicArticles,
  subscribePublicFaqs,
  subscribePublicLegalDocs,
  subscribePublicPortalConfig,
  subscribePublicProcedures,
} from './services/firestorePortal';
import { fetchPasscodeOverrides, type PasscodeOverridesResponse } from './services/api';
import { copyShareLink } from './utils/shareLink';
import { CSGT_IMAGES, getArticleCoverImage, sortArticlesNewestFirst } from './utils/csgtImages';
import { openSafeExternalUrl, sanitizeSafeHref } from './utils/safeUrl';

interface ParsedAppRoute {
  isAdminRoute: boolean;
  tab: string;
  articleId: string | null;
  procedureSlug: string | null;
  legalDocNumber: string | null;
  openOverdueCalculator: boolean;
}

function safeDecodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function parseAppPathname(pathname: string, search = ''): ParsedAppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    return {
      isAdminRoute: true,
      tab: 'home',
      articleId: null,
      procedureSlug: null,
      legalDocNumber: null,
      openOverdueCalculator: false,
    };
  }
  if (clean === '/bai-viet') {
    return { isAdminRoute: false, tab: 'articles', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean.startsWith('/bai-viet/')) {
    const id = safeDecodeSegment(clean.slice('/bai-viet/'.length));
    return { isAdminRoute: false, tab: 'articles', articleId: id || null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean === '/thu-tuc') {
    return { isAdminRoute: false, tab: 'procedures', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean.startsWith('/thu-tuc/')) {
    const slug = safeDecodeSegment(clean.slice('/thu-tuc/'.length));
    return { isAdminRoute: false, tab: 'procedures', articleId: null, procedureSlug: slug || null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean === '/tra-cuu') {
    const params = new URLSearchParams(search);
    return {
      isAdminRoute: false,
      tab: 'wizard',
      articleId: null,
      procedureSlug: null,
      legalDocNumber: null,
      openOverdueCalculator: params.get('tool') === 'overdue',
    };
  }
  if (clean === '/van-ban') {
    return { isAdminRoute: false, tab: 'legal', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean.startsWith('/van-ban/')) {
    const docNum = safeDecodeSegment(clean.slice('/van-ban/'.length));
    return { isAdminRoute: false, tab: 'legal', articleId: null, procedureSlug: null, legalDocNumber: docNum || null, openOverdueCalculator: false };
  }
  if (clean === '/hoi-dap') {
    return { isAdminRoute: false, tab: 'faqs', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean === '/lien-he') {
    return { isAdminRoute: false, tab: 'contact', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean === '/co-so-kham-chua-benh') {
    return { isAdminRoute: false, tab: 'medical', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  if (clean === '/diem-cap-doi-gplx') {
    return { isAdminRoute: false, tab: 'exchangePoints', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
  }
  return { isAdminRoute: false, tab: 'home', articleId: null, procedureSlug: null, legalDocNumber: null, openOverdueCalculator: false };
}

function getTabPath(tab: string): string {
  switch (tab) {
    case 'articles':
      return '/bai-viet';
    case 'procedures':
      return '/thu-tuc';
    case 'wizard':
      return '/tra-cuu';
    case 'legal':
      return '/van-ban';
    case 'faqs':
      return '/hoi-dap';
    case 'contact':
      return '/lien-he';
    case 'medical':
      return '/co-so-kham-chua-benh';
    case 'exchangePoints':
      return '/diem-cap-doi-gplx';
    default:
      return '/';
  }
}

function pushAppUrl(path: string): void {
  if (typeof window === 'undefined') return;
  if (`${window.location.pathname}${window.location.search}` !== path) {
    window.history.pushState({}, '', path);
  }
}

function formatViDate(isoOrStr: string | null): string {
  if (!isoOrStr) return '';
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return d.toLocaleDateString('vi-VN');
}

export default function App() {
  const { showToast } = useToast();

  const initialRoute =
    typeof window !== 'undefined'
      ? parseAppPathname(window.location.pathname, window.location.search)
      : parseAppPathname('/');

  // Route separation: /admin vs Citizen Portal (/)
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(initialRoute.isAdminRoute);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);

  // Citizen Navigation & View State
  const [currentTab, setCurrentTab] = useState<string>(initialRoute.tab);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(initialRoute.articleId);
  const [selectedProcedureSlug, setSelectedProcedureSlug] = useState<string | null>(
    initialRoute.procedureSlug
  );
  const [selectedLegalDocNumber, setSelectedLegalDocNumber] = useState<string | null>(
    initialRoute.legalDocNumber
  );
  const [openOverdueOnWizard, setOpenOverdueOnWizard] = useState<boolean>(
    initialRoute.openOverdueCalculator
  );
  const [overdueTriggerNonce, setOverdueTriggerNonce] = useState<number>(
    initialRoute.openOverdueCalculator ? 1 : 0
  );

  // Modals State
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Cloud Firestore Real-time Public Data State
  const [articles, setArticles] = useState<Article[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [legalDocs, setLegalDocs] = useState<LegalDocument[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [portalConfig, setPortalConfig] = useState<PortalConfig>(DEFAULT_PORTAL_CONFIG);
  const [passcodeOverrides, setPasscodeOverrides] = useState<PasscodeOverridesResponse | null>(null);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  // Category filter state on Procedures & Home pages
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [homeCategoryFilter, setHomeCategoryFilter] = useState<string>('all');

  // Track Firebase Auth status for quick admin badge
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      setIsAdminLoggedIn(Boolean(fbUser));
    });
    return () => unsubAuth();
  }, []);

  // Sync browser back/forward navigation across all citizen & admin routes
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseAppPathname(window.location.pathname, window.location.search);
      setIsAdminRoute(parsed.isAdminRoute);
      if (!parsed.isAdminRoute) {
        setCurrentTab(parsed.tab);
        setSelectedArticleId(parsed.articleId);
        setSelectedProcedureSlug(parsed.procedureSlug);
        setSelectedLegalDocNumber(parsed.legalDocNumber);
        setOpenOverdueOnWizard(parsed.openOverdueCalculator);
        if (parsed.openOverdueCalculator) {
          setOverdueTriggerNonce((n) => n + 1);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToAdmin = useCallback(() => {
    pushAppUrl('/admin');
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToCitizen = useCallback(() => {
    pushAppUrl('/');
    setIsAdminRoute(false);
    setCurrentTab('home');
    setSelectedArticleId(null);
    setSelectedProcedureSlug(null);
    setSelectedLegalDocNumber(null);
    setOpenOverdueOnWizard(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Real-time Cloud Firestore Subscriptions for Public Citizen Data
  useEffect(() => {
    if (isAdminRoute) return;

    setIsLoadingData(true);
    setDbError(null);
    const loadedStreams = new Set<string>();
    const markLoaded = (stream: string) => {
      loadedStreams.add(stream);
      if (loadedStreams.size >= 2) {
        setIsLoadingData(false);
      }
    };

    const unsubConfig = subscribePublicPortalConfig((cfg) => {
      setPortalConfig(mergePortalConfig(cfg));
      markLoaded('config');
    });
    const unsubProcedures = subscribePublicProcedures((procs) => {
      setProcedures(procs);
      markLoaded('procedures');
    });
    const unsubArticles = subscribePublicArticles((arts) => {
      setArticles(arts);
      markLoaded('articles');
    });
    const unsubLegalDocs = subscribePublicLegalDocs((docs) => {
      setLegalDocs(docs);
      markLoaded('legalDocs');
    });
    const unsubFaqs = subscribePublicFaqs((faqList) => {
      setFaqs(faqList);
      markLoaded('faqs');
    });

    return () => {
      unsubConfig();
      unsubProcedures();
      unsubArticles();
      unsubLegalDocs();
      unsubFaqs();
    };
  }, [isAdminRoute, reloadNonce]);

  // Fetch Express passcode overrides & listen to SSE real-time updates
  useEffect(() => {
    if (isAdminRoute) return;

    let cancelled = false;
    const loadOverrides = () => {
      fetchPasscodeOverrides()
        .then((res) => {
          if (!cancelled) {
            setPasscodeOverrides(res);
          }
        })
        .catch(() => {
          // Non-fatal: Firestore stream stays active
        });
    };

    loadOverrides();

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/events');
      es.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data) as { type?: string };
          if (msg.type === 'sync') {
            loadOverrides();
          }
        } catch {
          // ignore malformed SSE frames
        }
      };
    } catch {
      es = null;
    }

    return () => {
      cancelled = true;
      if (es) {
        es.close();
      }
    };
  }, [isAdminRoute, reloadNonce]);

  const effectivePortalConfig = useMemo(
    () =>
      passcodeOverrides?.flags?.portalConfig && passcodeOverrides.config
        ? mergePortalConfig(passcodeOverrides.config)
        : portalConfig,
    [passcodeOverrides, portalConfig]
  );

  const effectiveProcedures = useMemo(
    () =>
      passcodeOverrides?.flags?.procedures && passcodeOverrides.procedures
        ? passcodeOverrides.procedures
        : procedures,
    [passcodeOverrides, procedures]
  );

  const effectiveArticles = useMemo(
    () =>
      sortArticlesNewestFirst(
        passcodeOverrides?.flags?.articles && passcodeOverrides.articles
          ? passcodeOverrides.articles
          : articles
      ),
    [passcodeOverrides, articles]
  );

  const effectiveLegalDocs = useMemo(
    () =>
      passcodeOverrides?.flags?.legalDocs && passcodeOverrides.legalDocs
        ? passcodeOverrides.legalDocs
        : legalDocs,
    [passcodeOverrides, legalDocs]
  );

  const effectiveFaqs = useMemo(
    () =>
      passcodeOverrides?.flags?.faqs && passcodeOverrides.faqs
        ? passcodeOverrides.faqs
        : faqs,
    [passcodeOverrides, faqs]
  );

  // Clear invalid selected article only after articles finish loading
  useEffect(() => {
    if (
      !isLoadingData &&
      selectedArticleId &&
      effectiveArticles.length > 0 &&
      !effectiveArticles.some((a) => a.id === selectedArticleId)
    ) {
      setSelectedArticleId(null);
      pushAppUrl('/bai-viet');
    }
  }, [effectiveArticles, isLoadingData, selectedArticleId]);

  // Keep browser document.title synced with current page/item for link sharing
  useEffect(() => {
    const baseTitle = 'Cổng Hướng Dẫn TTHC GPLX – Phòng CSGT Đà Nẵng';
    if (isAdminRoute) {
      document.title = `Quản trị Hệ thống | ${baseTitle}`;
      return;
    }
    if (currentTab === 'procedures' && selectedProcedureSlug) {
      const proc = effectiveProcedures.find((p) => p.slug === selectedProcedureSlug);
      document.title = proc ? `${proc.title} | ${baseTitle}` : `Thủ tục GPLX | ${baseTitle}`;
      return;
    }
    if (currentTab === 'articles' && selectedArticleId) {
      const art = effectiveArticles.find((a) => a.id === selectedArticleId);
      document.title = art ? `${art.title} | ${baseTitle}` : `Bài viết & Thông báo | ${baseTitle}`;
      return;
    }
    if (currentTab === 'legal' && selectedLegalDocNumber) {
      document.title = `${selectedLegalDocNumber} | ${baseTitle}`;
      return;
    }
    if (currentTab === 'wizard' && openOverdueOnWizard) {
      document.title = `Tính thời gian GPLX quá hạn | ${baseTitle}`;
      return;
    }
    const tabTitleMap: Record<string, string> = {
      articles: 'Bài viết & Thông báo',
      procedures: 'Danh mục Thủ tục GPLX',
      wizard: 'Tra cứu tình huống & Quá hạn GPLX',
      legal: 'Văn bản pháp luật',
      faqs: 'Hỏi đáp thường gặp',
      contact: 'Liên hệ & Địa điểm tiếp nhận',
      medical: 'Các cơ sở khám chữa bệnh trên địa bàn TP Đà Nẵng',
      exchangePoints: 'Các điểm cấp đổi, cấp lại GPLX trên địa bàn TP Đà Nẵng',
    };
    document.title = tabTitleMap[currentTab] ? `${tabTitleMap[currentTab]} | ${baseTitle}` : baseTitle;
  }, [
    isAdminRoute,
    currentTab,
    selectedProcedureSlug,
    selectedArticleId,
    selectedLegalDocNumber,
    openOverdueOnWizard,
    effectiveProcedures,
    effectiveArticles,
  ]);

  // Standalone /admin Route (Strictly separated from Citizen Header & Footer)
  if (isAdminRoute) {
    return <AdminPortal onNavigateCitizen={navigateToCitizen} />;
  }

  // Citizen Navigation Handlers (Bidirectional URL PushState)
  const handleSelectTab = (tab: string) => {
    setCurrentTab(tab);
    setSelectedArticleId(null);
    setSelectedProcedureSlug(null);
    setSelectedLegalDocNumber(null);
    setOpenOverdueOnWizard(false);
    pushAppUrl(getTabPath(tab));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenOverdueCalculator = () => {
    setCurrentTab('wizard');
    setSelectedArticleId(null);
    setSelectedProcedureSlug(null);
    setSelectedLegalDocNumber(null);
    setOpenOverdueOnWizard(true);
    setOverdueTriggerNonce((n) => n + 1);
    pushAppUrl('/tra-cuu?tool=overdue');
  };

  const handleOpenArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    setSelectedProcedureSlug(null);
    setSelectedLegalDocNumber(null);
    setOpenOverdueOnWizard(false);
    setCurrentTab('articles');
    pushAppUrl(`/bai-viet/${encodeURIComponent(articleId)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProcedure = (slug: string) => {
    setSelectedProcedureSlug(slug);
    setSelectedArticleId(null);
    setSelectedLegalDocNumber(null);
    setOpenOverdueOnWizard(false);
    setCurrentTab('procedures');
    pushAppUrl(`/thu-tuc/${encodeURIComponent(slug)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToProcedures = () => {
    setSelectedProcedureSlug(null);
    pushAppUrl('/thu-tuc');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLegalDoc = (docNumber: string) => {
    setSelectedLegalDocNumber(docNumber);
    setSelectedArticleId(null);
    setSelectedProcedureSlug(null);
    setOpenOverdueOnWizard(false);
    setCurrentTab('legal');
    pushAppUrl(`/van-ban/${encodeURIComponent(docNumber)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleProcedures = effectiveProcedures.filter((p) => !p.isHidden);
  const currentProcedure = visibleProcedures.find((p) => p.slug === selectedProcedureSlug);
  const filteredProcedures = visibleProcedures.filter((p) => {
    if (selectedCategoryFilter === 'all') return true;
    return p.category === selectedCategoryFilter;
  });
  const homeFilteredProcedures = visibleProcedures.filter((p) => {
    if (homeCategoryFilter === 'all') return true;
    return p.category === homeCategoryFilter;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#eff6ff] text-slate-800 overflow-x-hidden">
      {/* Official Citizen Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdmin={navigateToAdmin}
        config={effectivePortalConfig}
      />

      {/* Global Database Connection Error Banner */}
      {dbError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-red-900">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{dbError}</span>
            </div>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="px-3 py-1.5 bg-[#991b1b] hover:bg-red-800 text-white rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              <span>Thử kết nối lại</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Citizen Content Area */}
      <main className="flex-1">
        {/* TAB: HOME */}
        {currentTab === 'home' && (
          <div className="space-y-12">
            {/* Banner trang chủ */}
            <BannerHero
              onSearch={() => setIsSearchOpen(true)}
              onOpenWizard={() => handleSelectTab('wizard')}
              onSelectProcedure={handleSelectProcedure}
              config={effectivePortalConfig}
            />

            {/* 01. Danh mục thủ tục chính (Moved first for fastest citizen access) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-blue-200/80 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#991b1b] tracking-wide">
                    01. {effectivePortalConfig.home.proceduresKicker}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1e3d] tracking-tight">
                    {effectivePortalConfig.home.proceduresHeading}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-normal">
                    {effectivePortalConfig.home.proceduresSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectTab('procedures')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-blue-900 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <span>Xem danh sách đầy đủ ({visibleProcedures.length} thủ tục)</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

              {/* Quick 1-click category filter bar on Home */}
              <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium px-2 whitespace-nowrap">
                  {effectivePortalConfig.proceduresSection.filterLabel}
                </span>
                {effectivePortalConfig.proceduresSection.categoryFilters.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setHomeCategoryFilter(cat.id)}
                    className={`px-3 py-2 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      homeCategoryFilter === cat.id
                        ? 'bg-[#0f2b5c] text-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                {homeFilteredProcedures.map((proc) => (
                  <ProcedureCard
                    key={proc.id}
                    procedure={proc}
                    onSelect={handleSelectProcedure}
                    onOpenOnline={(url) => openSafeExternalUrl(url)}
                    actionLabel={effectivePortalConfig.proceduresSection.cardActionText}
                  />
                ))}
              </div>
            </div>

            {/* 02. Công cụ hỗ trợ & Tra cứu địa điểm tại Đà Nẵng */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
              <div className="relative overflow-hidden bg-[#0b1e3d] rounded-3xl p-6 sm:p-10 lg:p-12 text-white border-2 border-amber-400/50 shadow-xl">
                <img
                  src={CSGT_IMAGES.drivingYard}
                  alt="Đội sát hạch cấp GPLX – Phòng CSGT Công an TP Đà Nẵng"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-20 pointer-events-none select-none"
                  referrerPolicy="no-referrer"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-br from-[#0b1e3d]/95 via-[#0f2b5c]/90 to-[#7f1d1d]/85 pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative space-y-6 sm:space-y-8">
                  <div className="max-w-3xl space-y-3">
                    <div className="text-xs font-bold text-amber-300 tracking-wide flex items-center gap-2">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>02. {effectivePortalConfig.home.smartCtaBadge}</span>
                    </div>
                    <h3 className="text-xl sm:text-3xl font-bold tracking-tight text-white">
                      {effectivePortalConfig.home.smartCtaHeading}{' '}
                      <span className="text-amber-300">{effectivePortalConfig.home.smartCtaHighlight}</span>
                    </h3>
                    <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                      {effectivePortalConfig.home.smartCtaDesc}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => handleSelectTab('wizard')}
                      className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{effectivePortalConfig.home.smartCtaBtnWizard}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenOverdueCalculator}
                      className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-xl border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>{effectivePortalConfig.home.smartCtaBtnCalc}</span>
                    </button>

                    <a
                      href={sanitizeSafeHref(effectivePortalConfig.home.smartCtaVneTrafficUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3.5 bg-white/10 hover:bg-white/20 text-amber-300 font-semibold text-xs sm:text-sm rounded-xl border border-amber-400/40 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>{effectivePortalConfig.home.smartCtaBtnVneTraffic}</span>
                    </a>
                  </div>

                  {/* Da Nang Medical Facilities & GPLX Exchange/Reissue Points Navigation Cards */}
                  <div className="pt-6 border-t border-white/15 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    {/* Card 1: Cơ sở khám chữa bệnh trên địa bàn TP Đà Nẵng */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectTab('medical')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectTab('medical');
                        }
                      }}
                      className="bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/20 hover:border-amber-300/60 rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-between transition-all cursor-pointer group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
                            <Hospital className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm sm:text-base font-bold text-amber-300 group-hover:text-amber-200 leading-snug">
                              {effectivePortalConfig.home.medicalFacilitiesTitle ||
                                'Các cơ sở khám chữa bệnh trên địa bàn thành phố Đà Nẵng'}
                            </h4>
                            <p className="text-xs text-blue-100/90 leading-relaxed mt-1">
                              {effectivePortalConfig.home.medicalFacilitiesSubtitle}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-medium text-blue-100 tabular-nums">
                          {(effectivePortalConfig.home.medicalFacilities || []).length} cơ sở y tế đủ điều kiện
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectTab('medical');
                          }}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                        >
                          <Search className="w-3.5 h-3.5 shrink-0" />
                          <span>Tra cứu cơ sở khám chữa bệnh</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>

                    {/* Card 2: Các điểm cấp đổi, cấp lại GPLX trên địa bàn TP Đà Nẵng */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectTab('exchangePoints')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectTab('exchangePoints');
                        }
                      }}
                      className="bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/20 hover:border-amber-300/60 rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-between transition-all cursor-pointer group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm sm:text-base font-bold text-amber-300 group-hover:text-amber-200 leading-snug">
                              {effectivePortalConfig.home.gplxPointsTitle ||
                                'Các điểm cấp đổi, cấp lại GPLX trên địa bàn thành phố Đà Nẵng'}
                            </h4>
                            <p className="text-xs text-blue-100/90 leading-relaxed mt-1">
                              {effectivePortalConfig.home.gplxPointsSubtitle}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-medium text-blue-100 tabular-nums">
                          {(effectivePortalConfig.home.gplxPoints || []).length} điểm tiếp nhận (PC08 & Công an cấp xã)
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectTab('exchangePoints');
                          }}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>Tra cứu điểm cấp đổi, cấp lại GPLX</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 03. Bài viết & Thông báo mới nhất (Newest posts running at top + CSGT photos) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-blue-200/80 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#991b1b] tracking-wide">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>03. {effectivePortalConfig.home.articlesKicker}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1e3d] tracking-tight">
                    Bài viết & Thông báo mới nhất
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectTab('articles')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-[#991b1b] cursor-pointer whitespace-nowrap"
                >
                  <span>Xem tất cả bài viết ({effectiveArticles.length})</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>

              {isLoadingData ? (
                <div className="bg-white rounded-2xl border border-blue-200/80 py-10 text-center text-xs text-slate-500">
                  Đang tải thông báo nghiệp vụ mới nhất...
                </div>
              ) : effectiveArticles.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-blue-200 py-10 text-center space-y-1.5">
                  <Newspaper className="w-6 h-6 text-[#0f2b5c] mx-auto" />
                  <div className="text-sm font-extrabold text-[#0b1e3d] uppercase tracking-wide">
                    {effectivePortalConfig.home.articlesEmptyTitle}
                  </div>
                  <p className="text-xs text-slate-500">
                    {effectivePortalConfig.home.articlesEmptyDesc}
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Running Top Bar for Newest Posts */}
                  <div className="bg-white border border-blue-200/80 rounded-xl overflow-hidden flex items-stretch shadow-xs csgt-marquee-wrap">
                    <div className="px-3.5 py-2.5 bg-[#991b1b] text-amber-200 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5">
                      <Newspaper className="w-3.5 h-3.5 shrink-0" />
                      <span>Tin mới nhất</span>
                    </div>
                    <div className="overflow-hidden flex-1 flex items-center py-2 px-3">
                      <div className="csgt-marquee-track gap-8">
                        {[...effectiveArticles.slice(0, 6), ...effectiveArticles.slice(0, 6)].map((item, idx) => (
                          <button
                            key={`${item.id}-home-tick-${idx}`}
                            type="button"
                            onClick={() => handleOpenArticle(item.id)}
                            className="text-xs text-slate-800 hover:text-[#991b1b] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <span className="text-slate-400 font-mono tabular-nums">
                              {formatViDate(item.publishedAt || item.createdAt)}
                            </span>
                            <span aria-hidden="true" className="text-amber-500">·</span>
                            <span>{item.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Articles Cards Grid with Đội sát hạch cấp GPLX Cover Photos */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {effectiveArticles.slice(0, 3).map((item, idx) => {
                      const cover = getArticleCoverImage(item, idx);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleOpenArticle(item.id)}
                          className="text-left bg-white hover:bg-blue-50/40 rounded-2xl border border-slate-200/90 hover:border-[#0f2b5c] shadow-xs hover:shadow-md transition-all overflow-hidden cursor-pointer flex flex-col justify-between group"
                        >
                          <div className="w-full">
                            <div className="aspect-16/9 w-full bg-[#0b1e3d] overflow-hidden relative">
                              <img
                                src={cover.url}
                                alt={cover.alt}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="p-4 sm:p-5 space-y-2">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-semibold text-[#991b1b]">{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{formatViDate(item.publishedAt || item.createdAt)}</span>
                              </div>
                              <h4 className="font-bold text-slate-900 group-hover:text-[#0f2b5c] line-clamp-2 leading-snug text-sm sm:text-base transition-colors">
                                {item.title}
                              </h4>
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.excerpt}</p>
                            </div>
                          </div>

                          <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <div className="flex items-center gap-2.5">
                              {item.images.length > 0 && (
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <ImageIcon className="w-3.5 h-3.5 text-blue-700" />
                                  {item.images.length}
                                </span>
                              )}
                              {item.attachments.length > 0 && (
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Paperclip className="w-3.5 h-3.5 text-[#991b1b]" />
                                  {item.attachments.length}
                                </span>
                              )}
                            </div>
                            <span className="font-semibold text-[#0f2b5c] group-hover:text-[#991b1b]">
                              Đọc bài viết →
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 04. Quick Access to Legal Acts (No Forms per Circular 108/2026/TT-BCA) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
              <div className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-[#991b1b] tracking-wide">
                      04. Căn cứ pháp lý áp dụng
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Scale className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>{effectivePortalConfig.home.legalCardTitle}</span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('legal')}
                    className="text-xs text-blue-900 font-semibold hover:underline cursor-pointer"
                  >
                    {effectivePortalConfig.home.legalCardLinkText}
                  </button>
                </div>
                <p className="text-xs text-slate-600">
                  {effectivePortalConfig.home.legalCardDesc}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs">
                  {effectiveLegalDocs.slice(0, 3).map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleOpenLegalDoc(doc.number)}
                      className="w-full text-left p-3.5 rounded-xl bg-slate-50 hover:bg-amber-50/50 border border-slate-100 flex items-center justify-between gap-2 group cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <strong className="text-amber-900 font-mono block text-[11px]">{doc.number}</strong>
                        <span className="text-slate-800 font-medium line-clamp-2 block mt-0.5">{doc.title}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-800 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ARTICLES & NOTICES */}
        {currentTab === 'articles' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <ArticlesSection
              articles={effectiveArticles}
              isLoading={isLoadingData}
              loadError={dbError}
              onRetry={() => setReloadNonce((n) => n + 1)}
              selectedArticleId={selectedArticleId}
              onSelectArticle={(id) => {
                setSelectedArticleId(id);
                pushAppUrl(id ? `/bai-viet/${encodeURIComponent(id)}` : '/bai-viet');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              bannerConfig={effectivePortalConfig.pageBanners.articles}
              emptyTitle={effectivePortalConfig.home.articlesEmptyTitle}
              emptyDesc={effectivePortalConfig.home.articlesEmptyDesc}
            />
          </div>
        )}

        {/* TAB: PROCEDURES */}
        {currentTab === 'procedures' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            {selectedProcedureSlug && currentProcedure ? (
              <ProcedureDetail
                procedure={currentProcedure}
                onBack={handleBackToProcedures}
                onOpenLegalDoc={handleOpenLegalDoc}
                config={effectivePortalConfig}
              />
            ) : (
              <div className="space-y-8">
                <div className="relative overflow-hidden bg-[#0b1e3d] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
                  <img
                    src={CSGT_IMAGES.drivingYard}
                    alt="Đội sát hạch cấp GPLX – Phòng CSGT Công an TP Đà Nẵng"
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-30 pointer-events-none select-none"
                    referrerPolicy="no-referrer"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-r from-[#0b1e3d]/92 via-[#0f2b5c]/85 to-[#8b151b]/80 pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="max-w-3xl space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{effectivePortalConfig.pageBanners.procedures.badge}</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                        {effectivePortalConfig.pageBanners.procedures.title}{' '}
                        <span className="text-amber-300">{effectivePortalConfig.pageBanners.procedures.titleHighlight}</span>
                      </h1>
                      <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-normal">
                        {effectivePortalConfig.pageBanners.procedures.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyShareLink('/thu-tuc', 'mục Thủ tục GPLX', showToast)}
                      className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start md:self-auto"
                    >
                      <Share2 className="w-3.5 h-3.5 text-amber-300" />
                      <span>Sao chép link mục này</span>
                    </button>
                  </div>
                </div>

                {(effectivePortalConfig.proceduresSection.noticeTitle || effectivePortalConfig.proceduresSection.noticeContent) && (
                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 sm:p-5 space-y-1 text-xs">
                    {effectivePortalConfig.proceduresSection.noticeTitle && (
                      <div className="font-bold text-amber-950 text-sm">
                        {effectivePortalConfig.proceduresSection.noticeTitle}
                      </div>
                    )}
                    {effectivePortalConfig.proceduresSection.noticeContent && (
                      <p className="text-amber-900 leading-relaxed">
                        {effectivePortalConfig.proceduresSection.noticeContent}
                      </p>
                    )}
                  </div>
                )}

                <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 font-medium px-2">
                    {effectivePortalConfig.proceduresSection.filterLabel}
                  </span>
                  {effectivePortalConfig.proceduresSection.categoryFilters.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryFilter(cat.id)}
                      className={`px-3 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
                        selectedCategoryFilter === cat.id
                          ? 'bg-[#0f2b5c] text-white font-semibold shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                  {filteredProcedures.map((proc) => (
                    <ProcedureCard
                      key={proc.id}
                      procedure={proc}
                      onSelect={handleSelectProcedure}
                      onOpenOnline={(url) => openSafeExternalUrl(url)}
                      actionLabel={effectivePortalConfig.proceduresSection.cardActionText}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SMART WIZARD & OVERDUE CALCULATOR */}
        {currentTab === 'wizard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12">
            <SituationWizard
              onSelectProcedure={handleSelectProcedure}
              bannerConfig={effectivePortalConfig.pageBanners.wizard}
              wizardConfig={effectivePortalConfig.wizard}
              initialOpenOverdue={openOverdueOnWizard}
              overdueTriggerNonce={overdueTriggerNonce}
              onSelectOverdueMode={(active) => {
                setOpenOverdueOnWizard(active);
                pushAppUrl(active ? '/tra-cuu?tool=overdue' : '/tra-cuu');
              }}
            />
          </div>
        )}

        {/* TAB: LEGAL DOCUMENTS */}
        {currentTab === 'legal' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <LegalDocuments
              documents={effectiveLegalDocs}
              initialDocNumber={selectedLegalDocNumber}
              onSelectDocNumber={(docNumber) => {
                setSelectedLegalDocNumber(docNumber);
                pushAppUrl(docNumber ? `/van-ban/${encodeURIComponent(docNumber)}` : '/van-ban');
              }}
              bannerConfig={effectivePortalConfig.pageBanners.legal}
            />
          </div>
        )}

        {/* TAB: FAQS */}
        {currentTab === 'faqs' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <FaqSection
              faqs={effectiveFaqs}
              onSelectProcedure={handleSelectProcedure}
              bannerConfig={effectivePortalConfig.pageBanners.faqs}
              extraConfig={effectivePortalConfig.extraPages}
            />
          </div>
        )}

        {/* TAB: CONTACT */}
        {currentTab === 'contact' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <ContactSection config={effectivePortalConfig} />
          </div>
        )}

        {/* TAB: DA NANG MEDICAL FACILITIES & GPLX EXCHANGE POINTS DEDICATED PAGES */}
        {(currentTab === 'medical' || currentTab === 'exchangePoints') && (
          <DaNangDirectoryPage
            mode={currentTab === 'medical' ? 'medical' : 'exchangePoints'}
            config={effectivePortalConfig}
            onBackHome={() => handleSelectTab('home')}
            onSwitchMode={(nextMode) =>
              handleSelectTab(nextMode === 'medical' ? 'medical' : 'exchangePoints')
            }
            onSelectTab={handleSelectTab}
            onSelectProcedure={handleSelectProcedure}
          />
        )}
      </main>

      {/* Global Interactive Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        procedures={effectiveProcedures}
        legalDocs={effectiveLegalDocs}
        onSelectProcedure={handleSelectProcedure}
        config={effectivePortalConfig}
      />

      {/* Institutional Footer */}
      <Footer
        onSelectTab={handleSelectTab}
        onOpenOverdueCalculator={handleOpenOverdueCalculator}
        onOpenAdmin={navigateToAdmin}
        config={effectivePortalConfig}
      />
    </div>
  );
}
