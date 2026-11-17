/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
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
} from 'lucide-react';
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
import { AdminPortal } from './components/AdminPortal';
import { SearchModal } from './components/SearchModal';
import { FormPreviewModal } from './components/FormPreviewModal';
import { useToast } from './components/ToastProvider';

import { OFFICIAL_ADMIN_FORMS } from './data/formsData';
import { DEFAULT_PORTAL_CONFIG, mergePortalConfig } from './data/portalConfigDefaults';
import type {
  Article,
  FAQItem,
  LegalDocument,
  PortalConfig,
  Procedure,
  ProcedureForm,
} from './types';
import {
  fetchPublicArticles,
  fetchPublicFaqs,
  fetchPublicForms,
  fetchPublicLegalDocs,
  fetchPublicPortalConfig,
  fetchPublicProcedures,
  getStoredAdminToken,
} from './services/api';

function isPathAdmin(): boolean {
  return typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
}

function formatViDate(isoOrStr: string | null): string {
  if (!isoOrStr) return '';
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return d.toLocaleDateString('vi-VN');
}

export default function App() {
  const { showToast } = useToast();

  // Route separation: /admin vs Citizen Portal (/)
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(isPathAdmin);

  // Citizen Navigation & View State
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [selectedProcedureSlug, setSelectedProcedureSlug] = useState<string | null>(null);
  const [selectedLegalDocNumber, setSelectedLegalDocNumber] = useState<string | null>(null);

  // Modals State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [previewingForm, setPreviewingForm] = useState<ProcedureForm | null>(null);

  // Server-Synced Public Data State
  const [articles, setArticles] = useState<Article[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [legalDocs, setLegalDocs] = useState<LegalDocument[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [adminForms, setAdminForms] = useState<ProcedureForm[]>(OFFICIAL_ADMIN_FORMS);
  const [portalConfig, setPortalConfig] = useState<PortalConfig>(DEFAULT_PORTAL_CONFIG);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Category filter state on Procedures page
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Sync browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(isPathAdmin());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToAdmin = useCallback(() => {
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToCitizen = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Load Public Data from Express + SQLite
  const loadPublicData = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoadingData(true);
      setDbError(null);
      try {
        const [arts, procs, docs, faqList, cfg, formsList] = await Promise.all([
          fetchPublicArticles(),
          fetchPublicProcedures(),
          fetchPublicLegalDocs(),
          fetchPublicFaqs(),
          fetchPublicPortalConfig(),
          fetchPublicForms(),
        ]);
        setArticles(arts);
        setProcedures(procs);
        setLegalDocs(docs);
        setFaqs(faqList);
        setPortalConfig(mergePortalConfig(cfg));
        setAdminForms(formsList);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể kết nối tới cơ sở dữ liệu máy chủ. Vui lòng thử lại.';
        setDbError(msg);
        if (!silent) {
          showToast('error', 'Lỗi kết nối cơ sở dữ liệu', msg);
        }
      } finally {
        if (!silent) setIsLoadingData(false);
      }
    },
    [showToast]
  );

  // Fetch on mount & when returning to Citizen route
  useEffect(() => {
    if (!isAdminRoute) {
      loadPublicData(false);
    }
  }, [isAdminRoute, loadPublicData]);

  // Real-time Cross-Tab / Cross-Device Synchronization via SSE
  useEffect(() => {
    if (isAdminRoute) return;
    const es = new EventSource('/api/events');
    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.type === 'sync') {
          loadPublicData(true);
        }
      } catch {
        // ignore invalid messages
      }
    };
    return () => {
      es.close();
    };
  }, [isAdminRoute, loadPublicData]);

  // Ensure selected article still exists if admin deleted/unpublished it via SSE
  useEffect(() => {
    if (selectedArticleId && !articles.some((a) => a.id === selectedArticleId)) {
      setSelectedArticleId(null);
    }
  }, [articles, selectedArticleId]);

  // Standalone /admin Route (Strictly separated from Citizen Header & Footer)
  if (isAdminRoute) {
    return <AdminPortal onNavigateCitizen={navigateToCitizen} />;
  }

  // Citizen Navigation Handlers
  const handleSelectTab = (tab: string) => {
    setCurrentTab(tab);
    setSelectedArticleId(null);
    setSelectedProcedureSlug(null);
    setSelectedLegalDocNumber(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    setCurrentTab('articles');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProcedure = (slug: string) => {
    setSelectedProcedureSlug(slug);
    setCurrentTab('procedures');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToProcedures = () => {
    setSelectedProcedureSlug(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLegalDoc = (docNumber: string) => {
    setSelectedLegalDocNumber(docNumber);
    setCurrentTab('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleProcedures = procedures.filter((p) => !p.isHidden);
  const currentProcedure = visibleProcedures.find((p) => p.slug === selectedProcedureSlug);
  const filteredProcedures = visibleProcedures.filter((p) => {
    if (selectedCategoryFilter === 'all') return true;
    return p.category === selectedCategoryFilter;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#eff6ff] text-slate-800">
      {/* Official Citizen Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        isAdminLoggedIn={Boolean(getStoredAdminToken())}
        onOpenAdmin={navigateToAdmin}
        config={portalConfig}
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
              onClick={() => loadPublicData(false)}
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
              config={portalConfig}
            />

            {/* Synced Articles & Official Directives */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-white rounded-2xl border border-blue-200/80 border-t-4 border-t-[#991b1b] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#991b1b] uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>{portalConfig.home.articlesKicker}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('articles')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f2b5c] hover:text-[#991b1b] cursor-pointer"
                  >
                    <span>Xem tất cả bài viết ({articles.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isLoadingData ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    Đang tải thông báo nghiệp vụ mới nhất...
                  </div>
                ) : articles.length === 0 ? (
                  <div className="py-8 text-center bg-blue-50/50 rounded-xl border border-dashed border-blue-200 space-y-1.5">
                    <Newspaper className="w-6 h-6 text-[#0f2b5c] mx-auto" />
                    <div className="text-sm font-extrabold text-[#0b1e3d] uppercase tracking-wide">
                      {portalConfig.home.articlesEmptyTitle}
                    </div>
                    <p className="text-xs text-slate-500">
                      {portalConfig.home.articlesEmptyDesc}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {articles.slice(0, 3).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleOpenArticle(item.id)}
                        className="text-left p-4 bg-slate-50/70 hover:bg-blue-50/70 rounded-xl border border-slate-200/80 hover:border-[#0f2b5c] transition-all space-y-2 cursor-pointer flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-slate-400 text-[11px]">
                            <span className="font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              {item.category}
                            </span>
                            <span>{formatViDate(item.publishedAt || item.createdAt)}</span>
                          </div>
                          <h4 className="font-bold text-slate-900 line-clamp-2 leading-snug text-xs sm:text-sm">
                            {item.title}
                          </h4>
                          <p className="text-slate-600 line-clamp-2">{item.excerpt}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px] text-slate-500">
                          <div className="flex items-center gap-2.5">
                            {item.images.length > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <ImageIcon className="w-3 h-3 text-blue-700" />
                                {item.images.length}
                              </span>
                            )}
                            {item.attachments.length > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <Paperclip className="w-3 h-3 text-[#991b1b]" />
                                {item.attachments.length}
                              </span>
                            )}
                          </div>
                          <span className="font-semibold text-[#0f2b5c]">Đọc bài viết →</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Danh mục thủ tục chính (Cards) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-blue-200/80 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#991b1b] uppercase tracking-wider">
                    {portalConfig.home.proceduresKicker}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0b1e3d] tracking-tight">
                    {portalConfig.home.proceduresHeading}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-normal">
                    {portalConfig.home.proceduresSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectTab('procedures')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-blue-900 transition-colors shrink-0 cursor-pointer"
                >
                  <span>Xem danh sách đầy đủ ({visibleProcedures.length} thủ tục)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {visibleProcedures.map((proc) => (
                  <ProcedureCard
                    key={proc.id}
                    procedure={proc}
                    onSelect={handleSelectProcedure}
                    onOpenOnline={(url) => window.open(url, '_blank')}
                    actionLabel={portalConfig.proceduresSection.cardActionText}
                  />
                ))}
              </div>
            </div>

            {/* Smart Feature Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="bg-gradient-to-br from-[#0b1e3d] via-[#0f2b5c] to-[#7f1d1d] rounded-3xl p-8 sm:p-12 text-white border-2 border-amber-400/50 shadow-xl space-y-8">
                <div className="max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#991b1b]/90 border border-amber-400/60 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
                    <Compass className="w-3.5 h-3.5" />
                    <span>{portalConfig.home.smartCtaBadge}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {portalConfig.home.smartCtaHeading}{' '}
                    <span className="text-amber-300">{portalConfig.home.smartCtaHighlight}</span>
                  </h3>
                  <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                    {portalConfig.home.smartCtaDesc}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleSelectTab('wizard')}
                    className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>{portalConfig.home.smartCtaBtnWizard}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleSelectTab('wizard');
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-xl border border-white/20 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Clock className="w-4 h-4 text-amber-300" />
                    <span>{portalConfig.home.smartCtaBtnCalc}</span>
                  </button>

                  <a
                    href={portalConfig.home.smartCtaVneTrafficUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-amber-300 font-semibold text-xs sm:text-sm rounded-xl border border-amber-400/40 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>{portalConfig.home.smartCtaBtnVneTraffic}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Access to Administrative Forms & Legal Acts */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-blue-800" />
                      <span>{portalConfig.home.formsCardTitle}</span>
                    </h3>
                    <span className="text-xs text-slate-400">{portalConfig.home.formsCardBadge}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {portalConfig.home.formsCardDesc}
                  </p>
                  <div className="space-y-2 pt-1 text-xs">
                    {adminForms.map((form) => (
                      <button
                        key={form.id}
                        type="button"
                        onClick={() => setPreviewingForm(form)}
                        className="w-full text-left p-3 rounded-lg bg-slate-50 hover:bg-blue-50/60 border border-slate-100 flex items-center justify-between group cursor-pointer transition-colors"
                      >
                        <span className="font-medium text-slate-800 group-hover:text-blue-900">
                          {form.name}
                        </span>
                        <span className="text-slate-400 font-mono text-[11px] group-hover:text-blue-900 shrink-0 ml-2">
                          {form.code} →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Scale className="w-5 h-5 text-amber-600" />
                      <span>{portalConfig.home.legalCardTitle}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('legal')}
                      className="text-xs text-blue-900 font-semibold hover:underline cursor-pointer"
                    >
                      {portalConfig.home.legalCardLinkText}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">
                    {portalConfig.home.legalCardDesc}
                  </p>
                  <div className="space-y-2 pt-1 text-xs">
                    {legalDocs.slice(0, 3).map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => handleOpenLegalDoc(doc.number)}
                        className="w-full text-left p-3 rounded-lg bg-slate-50 hover:bg-amber-50/50 border border-slate-100 flex items-center justify-between group cursor-pointer transition-colors"
                      >
                        <div className="truncate pr-2">
                          <strong className="text-amber-900 font-mono block text-[11px]">{doc.number}</strong>
                          <span className="text-slate-800 font-medium truncate block">{doc.title}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-800 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ARTICLES & NOTICES */}
        {currentTab === 'articles' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <ArticlesSection
              articles={articles}
              isLoading={isLoadingData}
              loadError={dbError}
              onRetry={() => loadPublicData(false)}
              selectedArticleId={selectedArticleId}
              onSelectArticle={(id) => {
                setSelectedArticleId(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              bannerConfig={portalConfig.pageBanners.articles}
              emptyTitle={portalConfig.home.articlesEmptyTitle}
              emptyDesc={portalConfig.home.articlesEmptyDesc}
            />
          </div>
        )}

        {/* TAB: PROCEDURES */}
        {currentTab === 'procedures' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            {selectedProcedureSlug && currentProcedure ? (
              <ProcedureDetail
                procedure={currentProcedure}
                onBack={handleBackToProcedures}
                onOpenLegalDoc={handleOpenLegalDoc}
                onPreviewForm={(form) => setPreviewingForm(form)}
                config={portalConfig}
              />
            ) : (
              <div className="space-y-8">
                <div className="bg-gradient-to-r from-[#0b1e3d] via-[#0f2b5c] to-[#8b151b] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
                  <div className="max-w-3xl space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{portalConfig.pageBanners.procedures.badge}</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      {portalConfig.pageBanners.procedures.title}{' '}
                      <span className="text-amber-300">{portalConfig.pageBanners.procedures.titleHighlight}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-normal">
                      {portalConfig.pageBanners.procedures.description}
                    </p>
                  </div>
                </div>

                {(portalConfig.proceduresSection.noticeTitle || portalConfig.proceduresSection.noticeContent) && (
                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 sm:p-5 space-y-1 text-xs">
                    {portalConfig.proceduresSection.noticeTitle && (
                      <div className="font-bold text-amber-950 text-sm">
                        {portalConfig.proceduresSection.noticeTitle}
                      </div>
                    )}
                    {portalConfig.proceduresSection.noticeContent && (
                      <p className="text-amber-900 leading-relaxed">
                        {portalConfig.proceduresSection.noticeContent}
                      </p>
                    )}
                  </div>
                )}

                <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 font-medium px-2">
                    {portalConfig.proceduresSection.filterLabel}
                  </span>
                  {portalConfig.proceduresSection.categoryFilters.map((cat) => (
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredProcedures.map((proc) => (
                    <ProcedureCard
                      key={proc.id}
                      procedure={proc}
                      onSelect={handleSelectProcedure}
                      onOpenOnline={(url) => window.open(url, '_blank')}
                      actionLabel={portalConfig.proceduresSection.cardActionText}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SMART WIZARD & OVERDUE CALCULATOR */}
        {currentTab === 'wizard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
            <SituationWizard
              onSelectProcedure={handleSelectProcedure}
              bannerConfig={portalConfig.pageBanners.wizard}
              wizardConfig={portalConfig.wizard}
            />
          </div>
        )}

        {/* TAB: LEGAL DOCUMENTS */}
        {currentTab === 'legal' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <LegalDocuments
              documents={legalDocs}
              initialDocNumber={selectedLegalDocNumber}
              bannerConfig={portalConfig.pageBanners.legal}
            />
          </div>
        )}

        {/* TAB: FAQS */}
        {currentTab === 'faqs' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <FaqSection
              faqs={faqs}
              onSelectProcedure={handleSelectProcedure}
              bannerConfig={portalConfig.pageBanners.faqs}
              extraConfig={portalConfig.extraPages}
            />
          </div>
        )}

        {/* TAB: CONTACT */}
        {currentTab === 'contact' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <ContactSection config={portalConfig} />
          </div>
        )}
      </main>

      {/* Global Interactive Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        procedures={procedures}
        legalDocs={legalDocs}
        onSelectProcedure={handleSelectProcedure}
        config={portalConfig}
      />

      <FormPreviewModal form={previewingForm} onClose={() => setPreviewingForm(null)} />

      {/* Institutional Footer */}
      <Footer onSelectTab={handleSelectTab} onOpenAdmin={navigateToAdmin} config={portalConfig} />
    </div>
  );
}
