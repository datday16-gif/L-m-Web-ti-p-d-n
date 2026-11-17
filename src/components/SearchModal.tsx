import React, { useState, useMemo } from 'react';
import { Search, X, ArrowRight, FileText, Scale } from 'lucide-react';
import { LegalDocument, PortalConfig, Procedure } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  procedures: Procedure[];
  legalDocs: LegalDocument[];
  onSelectProcedure: (slug: string) => void;
  config?: PortalConfig;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  procedures,
  legalDocs,
  onSelectProcedure,
  config = DEFAULT_PORTAL_CONFIG,
}) => {
  const [keyword, setKeyword] = useState('');

  // Memoized search filtering across title, description, dossier, conditions, and legal bases
  const filteredResults = useMemo(() => {
    if (!keyword.trim()) return { procedures: [], legal: [] };
    const query = keyword.toLowerCase().trim();

    const matchedProcedures = procedures.filter((p) => {
      if (p.isHidden) return false;
      const inTitle = p.title.toLowerCase().includes(query);
      const inDesc = p.shortDescription.toLowerCase().includes(query);
      const inCategory = p.categoryLabel.toLowerCase().includes(query);
      const inConditions = p.conditions.some((c) => c.toLowerCase().includes(query));
      const inDossier = p.dossier.some((d) => d.name.toLowerCase().includes(query));
      const inLegal = p.legalBases.some(
        (lb) =>
          lb.documentName.toLowerCase().includes(query) ||
          lb.documentNumber.toLowerCase().includes(query)
      );
      return inTitle || inDesc || inCategory || inConditions || inDossier || inLegal;
    });

    const matchedLegal = legalDocs.filter((d) => {
      const inNumber = d.number.toLowerCase().includes(query);
      const inTitle = d.title.toLowerCase().includes(query);
      const inSummary = d.summary.toLowerCase().includes(query);
      return inNumber || inTitle || inSummary;
    });

    return {
      procedures: matchedProcedures,
      legal: matchedLegal
    };
  }, [keyword, procedures, legalDocs]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={config.extraPages.searchPlaceholder}
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-500 focus:outline-hidden"
          />
          {keyword && (
            <button
              onClick={() => setKeyword('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-1 bg-slate-200/70 hover:bg-slate-200 rounded-md"
          >
            Đóng [ESC]
          </button>
        </div>

        {/* Search Results Area */}
        <div className="overflow-y-auto p-4 space-y-6 flex-1">
          {!keyword.trim() ? (
            <div className="py-8 text-center text-xs text-slate-500 space-y-2">
              <p>Nhập từ khóa để tìm kiếm toàn bộ thủ tục hành chính và văn bản pháp luật.</p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {config.banner.quickSearchTags.map((tag) => (
                  <button
                    key={tag.label}
                    onClick={() => setKeyword(tag.query || tag.label)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors cursor-pointer"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>
          ) : filteredResults.procedures.length === 0 && filteredResults.legal.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              Không tìm thấy kết quả nào phù hợp với từ khóa &quot;{keyword}&quot;.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Procedures Matching */}
              {filteredResults.procedures.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-700" />
                    <span>Thủ tục hành chính ({filteredResults.procedures.length})</span>
                  </div>

                  <div className="space-y-2">
                    {filteredResults.procedures.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProcedure(p.slug);
                          onClose();
                        }}
                        className="w-full text-left p-3.5 bg-slate-50 hover:bg-blue-50/60 rounded-xl border border-slate-200/80 hover:border-blue-300 transition-all flex items-start justify-between gap-3 group cursor-pointer"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-semibold text-[#0f2b5c]">{p.categoryLabel}</span>
                            <span>·</span>
                            <span className="tabular-nums">Lệ phí: {p.fee.amount}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-900">
                            {p.title}
                          </h4>
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {p.shortDescription}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-900 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Documents Matching */}
              {filteredResults.legal.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-amber-600" />
                    <span>Văn bản pháp luật ({filteredResults.legal.length})</span>
                  </div>

                  <div className="space-y-2">
                    {filteredResults.legal.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-amber-800 font-mono">
                            {doc.number}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            {doc.issuer} · {doc.issueDate}
                          </span>
                        </div>
                        <div className="font-bold text-slate-900">
                          {doc.title}
                        </div>
                        <p className="text-slate-600 line-clamp-2">
                          {doc.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>{config.extraPages.searchFooterText}</span>
          <span>Nhấn ESC để thoát</span>
        </div>
      </div>
    </div>
  );
};
