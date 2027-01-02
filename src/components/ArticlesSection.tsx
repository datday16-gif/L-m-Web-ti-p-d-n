import React, { useEffect, useMemo, useState } from 'react';
import { sanitizeSafeHref } from '../utils/safeUrl';
import {
  Newspaper,
  Search,
  Calendar,
  UserCheck,
  Pin,
  Image as ImageIcon,
  Paperclip,
  Download,
  ExternalLink,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
  RefreshCcw,
  AlertTriangle,
  Share2,
} from 'lucide-react';
import type { Article, PageBannerCopy, UploadedFileMeta } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { copyShareLink } from '../utils/shareLink';
import { useToast } from './ToastProvider';
import { CSGT_IMAGES, getArticleCoverImage, sortArticlesNewestFirst } from '../utils/csgtImages';

interface ArticlesSectionProps {
  articles: Article[];
  isLoading: boolean;
  loadError: string | null;
  onRetry: () => void;
  selectedArticleId: string | null;
  onSelectArticle: (id: string | null) => void;
  bannerConfig?: PageBannerCopy;
  emptyTitle?: string;
  emptyDesc?: string;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatViDate(isoOrStr: string | null): string {
  if (!isoOrStr) return '';
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const ArticlesSection: React.FC<ArticlesSectionProps> = ({
  articles,
  isLoading,
  loadError,
  onRetry,
  selectedArticleId,
  onSelectArticle,
  bannerConfig = DEFAULT_PORTAL_CONFIG.pageBanners.articles,
  emptyTitle = DEFAULT_PORTAL_CONFIG.home.articlesEmptyTitle,
  emptyDesc = DEFAULT_PORTAL_CONFIG.home.articlesEmptyDesc,
}) => {
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) || null,
    [articles, selectedArticleId]
  );

  // Reset lightbox when changing article
  useEffect(() => {
    setLightboxIndex(null);
  }, [selectedArticleId]);

  const orderedArticles = useMemo(() => sortArticlesNewestFirst(articles), [articles]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(orderedArticles.map((a) => a.category).filter(Boolean)));
    return [
      { id: 'all', label: 'Tất cả bài viết' },
      ...unique.map((c) => ({ id: c, label: c })),
    ];
  }, [orderedArticles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedArticles.filter((a) => {
      const matchCat = selectedCategory === 'all' || a.category === selectedCategory;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [orderedArticles, selectedCategory, searchQuery]);

  // Lightbox keyboard navigation
  const activeImages: UploadedFileMeta[] = selectedArticle?.images || [];
  useEffect(() => {
    if (lightboxIndex === null || activeImages.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % activeImages.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + activeImages.length) % activeImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, activeImages.length]);

  // Article Detail View
  if (selectedArticle) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectArticle(null)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-blue-50 text-[#0f2b5c] text-xs font-semibold rounded-xl border border-blue-200/80 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách Bài viết & Thông báo</span>
          </button>

          <button
            type="button"
            onClick={() =>
              copyShareLink(`/bai-viet/${selectedArticle.id}`, selectedArticle.title, showToast)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2b5c] hover:bg-[#991b1b] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Sao chép link bài viết</span>
          </button>
        </div>

        <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 bg-gradient-to-r from-[#0b1e3d] via-[#0f2b5c] to-[#8b151b] text-white border-b-4 border-amber-400 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 bg-amber-400 text-slate-950 font-bold rounded-md">
                {selectedArticle.category}
              </span>
              {selectedArticle.isPinned && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/15 border border-white/25 text-amber-300 font-semibold rounded-md">
                  <Pin className="w-3 h-3" />
                  <span>Tin quan trọng</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug text-white">
              {selectedArticle.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-blue-100 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  Xuất bản: {formatViDate(selectedArticle.publishedAt || selectedArticle.createdAt)}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  Đăng tải: {selectedArticle.authorRank} {selectedArticle.authorName} – Phòng CSGT Đà Nẵng
                </span>
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Editorial Cover Image when article has no uploaded gallery */}
            {(!selectedArticle.images || selectedArticle.images.length === 0) && (() => {
              const fallbackCover = getArticleCoverImage(selectedArticle, 0);
              return (
                <figure className="space-y-2">
                  <div className="aspect-16/9 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={fallbackCover.url}
                      alt={fallbackCover.alt}
                      className="w-full h-full object-cover object-center"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <figcaption className="text-xs text-slate-500 italic text-center">
                    {fallbackCover.alt}
                  </figcaption>
                </figure>
              );
            })()}

            {/* Excerpt highlight */}
            {selectedArticle.excerpt && (
              <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-xl text-xs sm:text-sm font-semibold text-[#0b1e3d] leading-relaxed">
                {selectedArticle.excerpt}
              </div>
            )}

            {/* Full Content */}
            <div className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </div>

            {/* Multi-Image Gallery */}
            {selectedArticle.images && selectedArticle.images.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h2 className="text-sm font-bold text-[#0b1e3d] uppercase tracking-wide flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#991b1b]" />
                  <span>Hình ảnh minh họa đính kèm ({selectedArticle.images.length} ảnh)</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedArticle.images.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-4/3 cursor-pointer shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
                    >
                      <img
                        src={img.url}
                        alt={img.originalName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-2.5 text-left">
                        <span className="text-[11px] text-white font-medium line-clamp-1">
                          {img.originalName}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Downloadable PDF & Document Attachments */}
            {selectedArticle.attachments && selectedArticle.attachments.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h2 className="text-sm font-bold text-[#0b1e3d] uppercase tracking-wide flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-[#991b1b]" />
                  <span>Tài liệu PDF & Tệp đính kèm ({selectedArticle.attachments.length} tệp)</span>
                </h2>
                <div className="space-y-2.5">
                  {selectedArticle.attachments.map((file) => {
                    const isPdf =
                      file.mimeType === 'application/pdf' ||
                      file.originalName.toLowerCase().endsWith('.pdf');
                    return (
                      <div
                        key={file.id}
                        className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[#991b1b]/10 text-[#991b1b] flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {file.originalName}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {isPdf ? 'Tài liệu PDF' : 'Tệp đính kèm'} · {formatBytes(file.size)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isPdf && (
                            <a
                              href={sanitizeSafeHref(file.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 bg-white hover:bg-blue-50 text-[#0f2b5c] border border-blue-200 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Xem trực tiếp</span>
                            </a>
                          )}
                          <a
                            href={sanitizeSafeHref(file.downloadUrl)}
                            download={file.originalName}
                            className="px-3.5 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-xs"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Tải xuống</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Image Lightbox Modal */}
        {lightboxIndex !== null && activeImages[lightboxIndex] && (
          <div
            className="fixed inset-0 z-[95] bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              className="relative max-w-5xl w-full flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between text-white text-xs px-2">
                <span className="font-semibold truncate pr-4">
                  {activeImages[lightboxIndex].originalName} ({lightboxIndex + 1}/{activeImages.length})
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
                  aria-label="Đóng xem ảnh"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative w-full flex items-center justify-center">
                {activeImages.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + activeImages.length) % activeImages.length
                      )
                    }
                    className="absolute left-2 sm:left-4 p-2.5 bg-slate-900/80 hover:bg-slate-800 text-white rounded-full border border-white/20 cursor-pointer"
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                <img
                  src={activeImages[lightboxIndex].url}
                  alt={activeImages[lightboxIndex].originalName}
                  className="max-h-[78vh] w-auto max-w-full rounded-xl shadow-2xl object-contain bg-black"
                />

                {activeImages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % activeImages.length)}
                    className="absolute right-2 sm:right-4 p-2.5 bg-slate-900/80 hover:bg-slate-800 text-white rounded-full border border-white/20 cursor-pointer"
                    aria-label="Ảnh tiếp theo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Articles List View
  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">
      {/* Banner */}
      <div className="relative overflow-hidden bg-[#0b1e3d] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
        <img
          src={CSGT_IMAGES.theoryRoom}
          alt="Phòng sát hạch lý thuyết – Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng"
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
              <Newspaper className="w-3.5 h-3.5" />
              <span>{bannerConfig.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {bannerConfig.title} <span className="text-amber-300">{bannerConfig.titleHighlight}</span>
            </h1>
            <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-normal">
              {bannerConfig.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyShareLink('/bai-viet', 'mục Bài viết & Thông báo', showToast)}
            className="self-start md:self-auto px-3.5 py-2 bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-300/40 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Sao chép link mục này</span>
          </button>
        </div>
      </div>

      {/* Latest Articles Running Bar */}
      {orderedArticles.length > 0 && (
        <div className="bg-white border border-blue-200/80 rounded-xl overflow-hidden flex items-stretch shadow-xs csgt-marquee-wrap">
          <div className="px-3.5 py-2.5 bg-[#991b1b] text-amber-200 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5">
            <Newspaper className="w-3.5 h-3.5 shrink-0" />
            <span>Tin mới nhất</span>
          </div>
          <div className="overflow-hidden flex-1 flex items-center py-2 px-3">
            <div className="csgt-marquee-track gap-8">
              {[...orderedArticles.slice(0, 6), ...orderedArticles.slice(0, 6)].map((art, i) => (
                <button
                  key={`${art.id}-tick-${i}`}
                  type="button"
                  onClick={() => onSelectArticle(art.id)}
                  className="text-xs text-slate-800 hover:text-[#991b1b] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span className="text-slate-400 font-mono tabular-nums">
                    {formatViDate(art.publishedAt || art.createdAt)}
                  </span>
                  <span aria-hidden="true" className="text-amber-500">·</span>
                  <span>{art.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Database Error Banner */}
      {loadError && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
          <div className="flex items-center gap-2.5 font-semibold">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="px-3.5 py-2 bg-[#991b1b] hover:bg-red-800 text-white rounded-lg font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>Thử kết nối lại</span>
          </button>
        </div>
      )}

      {/* Filter & Search Bar (only show when there are articles) */}
      {articles.length > 0 && (
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tiêu đề, nội dung bài viết..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
            />
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#0f2b5c] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-500">
            Đang đồng bộ danh sách bài viết từ máy chủ...
          </p>
        </div>
      ) : articles.length === 0 ? (
        /* MANDATORY EMPTY STATE */
        <div className="bg-white p-14 rounded-2xl border-2 border-dashed border-blue-200 text-center space-y-3 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0f2b5c] flex items-center justify-center mx-auto border border-blue-100">
            <Newspaper className="w-7 h-7" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#0b1e3d] tracking-wide uppercase">
            {emptyTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {emptyDesc}
          </p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2 text-xs text-slate-500">
          <p>Không tìm thấy bài viết phù hợp với từ khóa hoặc chuyên mục đang chọn.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((art, idx) => {
            const cover = getArticleCoverImage(art, idx);
            return (
              <div
                key={art.id}
                onClick={() => onSelectArticle(art.id)}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#0f2b5c] shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer group"
              >
                <div className="aspect-16/9 w-full bg-[#0b1e3d] overflow-hidden relative">
                  <img
                    src={cover.url}
                    alt={cover.alt}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  {!cover.isFallback && art.images.length > 1 && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-slate-950/75 text-white text-[10px] font-semibold rounded">
                      +{art.images.length - 1} ảnh
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                        {art.category}
                      </span>
                      <span className="text-slate-400 font-mono">
                        {formatViDate(art.publishedAt || art.createdAt)}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#991b1b] transition-colors leading-snug line-clamp-2">
                      {art.isPinned && (
                        <Pin className="w-3.5 h-3.5 inline-block mr-1 text-[#991b1b] -mt-0.5" />
                      )}
                      {art.title}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {art.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <div className="flex items-center gap-3">
                      {art.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                          <ImageIcon className="w-3.5 h-3.5 text-blue-700" />
                          <span>{art.images.length}</span>
                        </span>
                      )}
                      {art.attachments.length > 0 && (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                          <Paperclip className="w-3.5 h-3.5 text-[#991b1b]" />
                          <span>{art.attachments.length} tệp</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyShareLink(`/bai-viet/${art.id}`, art.title, showToast);
                        }}
                        className="px-2 py-1 bg-slate-100 hover:bg-blue-50 text-[#0f2b5c] rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        title="Sao chép link bài viết tuyên truyền"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Link</span>
                      </button>
                      <span className="font-semibold text-[#0f2b5c] group-hover:text-[#991b1b]">
                        Xem chi tiết →
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
