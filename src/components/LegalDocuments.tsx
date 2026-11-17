import React, { useState, useMemo } from 'react';
import { 
  Scale, 
  Search, 
  Filter, 
  Calendar, 
  Building2, 
  Download, 
  FileText, 
  Eye, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  X
} from 'lucide-react';
import { LegalDocument, PageBannerCopy } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface LegalDocumentsProps {
  documents: LegalDocument[];
  initialDocNumber?: string | null;
  bannerConfig?: PageBannerCopy;
}

export const LegalDocuments: React.FC<LegalDocumentsProps> = ({
  documents,
  initialDocNumber,
  bannerConfig = DEFAULT_PORTAL_CONFIG.pageBanners.legal,
}) => {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingDoc, setViewingDoc] = useState<LegalDocument | null>(() => {
    if (initialDocNumber) {
      return documents.find((d) => d.number.includes(initialDocNumber)) || null;
    }
    return null;
  });

  const categories = [
    { id: 'all', label: 'Tất cả văn bản' },
    { id: 'Luật', label: 'Luật' },
    { id: 'Thông tư', label: 'Thông tư' },
    { id: 'Quyết định', label: 'Quyết định công bố' },
  ];

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchType = selectedType === 'all' || doc.type === selectedType;
      const matchQuery =
        searchQuery === '' ||
        doc.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchQuery;
    });
  }, [documents, selectedType, searchQuery]);

  const handleDownload = (doc: LegalDocument) => {
    if (doc.attachmentFileId) {
      const a = document.createElement('a');
      a.href = `/api/files/${encodeURIComponent(doc.attachmentFileId)}?download=1`;
      a.download = doc.downloadName || `${doc.number.replace(/\//g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    // Fallback summary extract for seeded legal acts without uploaded PDF
    const textContent = `VĂN BẢN PHÁP LUẬT VỀ GIẤY PHÉP LÁI XE\nSố hiệu: ${doc.number}\nTên văn bản: ${doc.title}\nCơ quan ban hành: ${doc.issuer}\nNgày ban hành: ${doc.issueDate} - Ngày hiệu lực: ${doc.effectiveDate}\nTình trạng: ${doc.status}\n\nNỘI DUNG TÓM TẮT:\n${doc.summary}\n\nCÁC ĐIỀU KHOẢN TRỌNG TÂM:\n${doc.contentHighlights.join('\n')}\n\nPhòng Cảnh sát giao thông - Công an TP Đà Nẵng trân trọng cung cấp.`;
    
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.downloadName || `${doc.number.replace(/\//g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0b1e3d] via-[#0f2b5c] to-[#8b151b] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
            <Scale className="w-3.5 h-3.5" />
            <span>{bannerConfig.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {bannerConfig.title} <span className="text-amber-300">{bannerConfig.titleHighlight}</span>
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-normal">
            {bannerConfig.description}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Category Tabs (Single-line unboxed style) */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedType(cat.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedType === cat.id
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm số hiệu, tên văn bản..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
            />
          </div>
        </div>
      </div>

      {/* Documents List Table / Cards */}
      <div className="space-y-4">
        {filteredDocs.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-xs text-slate-500">
            Không tìm thấy văn bản phù hợp với tiêu chí lọc.
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200/90 hover:border-blue-400/70 p-5 sm:p-6 transition-all duration-200 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                      {doc.number}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {doc.type}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{doc.status}</span>
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {doc.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Cơ quan ban hành: <strong className="text-slate-700 font-medium">{doc.issuer}</strong></span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Ngày ban hành: {doc.issueDate}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Hiệu lực từ: <strong className="text-slate-800 font-medium">{doc.effectiveDate}</strong></span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                  <button
                    onClick={() => setViewingDoc(doc)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-600" />
                    <span>Xem tóm tắt & điều khoản</span>
                  </button>

                  <button
                    onClick={() => handleDownload(doc)}
                    className="px-3.5 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    title="Tải văn bản trích xuất"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải về</span>
                  </button>
                </div>
              </div>

              {/* Short summary snippet */}
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/80 p-3 rounded-lg border border-slate-100">
                {doc.summary}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Document Detail Full View Modal */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div 
            className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 bg-[#0b1e3d] text-white flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-amber-400">
                  {viewingDoc.number} · {viewingDoc.type}
                </span>
                <h2 className="text-lg font-bold leading-snug">
                  {viewingDoc.title}
                </h2>
                <div className="text-xs text-slate-300">
                  Ban hành bởi {viewingDoc.issuer} · Hiệu lực từ {viewingDoc.effectiveDate}
                </div>
              </div>

              <button
                onClick={() => setViewingDoc(null)}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700 flex-1">
              {/* Summary */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-800" />
                  <span>Tóm tắt nội dung văn bản</span>
                </h3>
                <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 leading-relaxed text-slate-800">
                  {viewingDoc.summary}
                </p>
              </div>

              {/* Key Articles */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-600" />
                  <span>Các điều khoản trọng tâm áp dụng thủ tục hành chính</span>
                </h3>
                <div className="space-y-2">
                  {viewingDoc.contentHighlights.map((hl, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-start gap-2.5 text-slate-800"
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-800 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed font-medium">{hl}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                Tình trạng: {viewingDoc.status}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewingDoc(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Đóng
                </button>
                <button
                  onClick={() => handleDownload(viewingDoc)}
                  className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải văn bản</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
