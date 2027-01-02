import React, { useState, useMemo } from 'react';
import { 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Send, 
  CheckCircle2, 
  ArrowRight,
  AlertTriangle,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { FAQItem, PageBannerCopy, PortalExtraPagesConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { submitCitizenInquiryToFirestore } from '../services/firestorePortal';
import { copyShareLink } from '../utils/shareLink';
import { useToast } from './ToastProvider';
import { CSGT_IMAGES } from '../utils/csgtImages';

interface FaqSectionProps {
  faqs: FAQItem[];
  onSelectProcedure?: (slug: string) => void;
  bannerConfig?: PageBannerCopy;
  extraConfig?: PortalExtraPagesConfig;
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  faqs,
  onSelectProcedure,
  bannerConfig = DEFAULT_PORTAL_CONFIG.pageBanners.faqs,
  extraConfig = DEFAULT_PORTAL_CONFIG.extraPages,
}) => {
  const { showToast } = useToast();
  const [selectedCat, setSelectedCat] = useState('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(faqs[0]?.id || null);

  // Question submission form state
  const [citizenName, setCitizenName] = useState('');
  const [citizenPhone, setCitizenPhone] = useState('');
  const [citizenEmail, setCitizenEmail] = useState('');
  const [questionContent, setQuestionContent] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'Tất cả câu hỏi' },
    { id: 'Điểm GPLX & Phục hồi điểm', label: 'Điểm & Phục hồi điểm' },
    { id: 'GPLX Quá hạn', label: 'GPLX Quá hạn' },
    { id: 'Mất GPLX', label: 'Mất bằng lái xe' },
    { id: 'Đổi GPLX', label: 'Đổi GPLX' },
    { id: 'GPLX Quốc tế', label: 'Bằng quốc tế (IDP)' },
    { id: 'Giải đáp công dân', label: 'Giải đáp công dân' },
  ];

  const filteredFaqs = useMemo(() => {
    return faqs.filter((f) => {
      const matchCat = selectedCat === 'all' || f.category === selectedCat;
      const matchQuery =
        query === '' ||
        f.question.toLowerCase().includes(query.toLowerCase()) ||
        f.answer.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [faqs, selectedCat, query]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenName.trim() || !questionContent.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitCitizenInquiryToFirestore({
        citizenName: citizenName.trim(),
        citizenPhone: citizenPhone.trim(),
        citizenEmail: citizenEmail.trim(),
        question: questionContent.trim(),
      });
      setSubmittedTicket(res.ticketCode);
      setCitizenName('');
      setCitizenPhone('');
      setCitizenEmail('');
      setQuestionContent('');
      showToast('success', 'Đã gửi câu hỏi thành công', `Mã tiếp nhận: ${res.ticketCode}`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Không thể gửi câu hỏi tới hệ thống. Vui lòng thử lại.';
      setSubmitError(msg);
      showToast('error', 'Gửi câu hỏi thất bại', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 animate-fadeIn max-w-5xl mx-auto">
      {/* Banner */}
      <div className="relative overflow-hidden bg-[#0b1e3d] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
        <img
          src={CSGT_IMAGES.adminDesk}
          alt="Bộ phận Một cửa – Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng"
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
              <HelpCircle className="w-3.5 h-3.5" />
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
            onClick={() => copyShareLink('/hoi-dap', 'mục Hỏi đáp thường gặp', showToast)}
            className="self-start md:self-auto px-3.5 py-2 bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-300/40 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Sao chép link hỏi đáp</span>
          </button>
        </div>
      </div>

      {/* Search and Category Filter */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedCat === cat.id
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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm nội dung câu hỏi..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
            />
          </div>
        </div>
      </div>

      {/* Accordion FAQ list */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-xs text-slate-500">
            Không tìm thấy câu hỏi phù hợp. Bạn có thể gửi câu hỏi mới bên dưới.
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs transition-colors"
              >
                <button
                  onClick={() => toggleExpand(faq.id)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-900 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                      Q
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 block uppercase">
                        {faq.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 leading-snug">
                        {faq.question}
                      </h3>
                    </div>
                  </div>

                  <div className="text-slate-400 shrink-0">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-5 pt-0 border-t border-slate-100 bg-slate-50/50 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed animate-fadeIn">
                    <div className="pl-9 pr-2 whitespace-pre-wrap">
                      {faq.answer}
                    </div>

                    {faq.relatedProcedureSlug && onSelectProcedure && (
                      <div className="pl-9 pt-2">
                        <button
                          onClick={() => onSelectProcedure(faq.relatedProcedureSlug!)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-blue-900 underline"
                        >
                          <span>Xem toàn bộ hướng dẫn thủ tục liên quan</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Citizen Question Submission Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-1 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0f2b5c] uppercase tracking-wide">
            <MessageSquare className="w-4 h-4 text-amber-600" />
            <span>{extraConfig.faqFormKicker}</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            {extraConfig.faqFormHeading}
          </h2>
          <p className="text-xs text-slate-500">
            {extraConfig.faqFormDesc}
          </p>
        </div>

        {submittedTicket ? (
          <div className="p-6 bg-emerald-50 rounded-xl border border-emerald-200 text-center space-y-3 animate-fadeIn">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-base font-bold text-emerald-900">
              GỬI CÂU HỎI THÀNH CÔNG!
            </h3>
            <p className="text-xs text-emerald-800 max-w-md mx-auto">
              Cổng hướng dẫn đã tiếp nhận câu hỏi của bạn với Mã phiếu tiếp nhận:{' '}
              <strong className="font-mono font-bold text-emerald-950">{submittedTicket}</strong>.
              Cán bộ CSGT sẽ rà soát quy định pháp luật và liên hệ hỗ trợ bạn sớm nhất.
            </p>
            <button
              onClick={() => setSubmittedTicket(null)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Gửi câu hỏi khác
            </button>
          </div>
        ) : (
          <form onSubmit={handleQuestionSubmit} className="space-y-4 text-xs">
            {submitError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">
                  Họ và tên công dân <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">
                  Số điện thoại liên hệ
                </label>
                <input
                  type="tel"
                  disabled={isSubmitting}
                  value={citizenPhone}
                  onChange={(e) => setCitizenPhone(e.target.value)}
                  placeholder="Ví dụ: 0905123456"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">
                  Email nhận phản hồi
                </label>
                <input
                  type="email"
                  disabled={isSubmitting}
                  value={citizenEmail}
                  onChange={(e) => setCitizenEmail(e.target.value)}
                  placeholder="Ví dụ: an.nguyen@email.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden disabled:opacity-60"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700">
                Nội dung câu hỏi / Tình huống cụ thể <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                disabled={isSubmitting}
                value={questionContent}
                onChange={(e) => setQuestionContent(e.target.value)}
                placeholder="Mô tả chi tiết tình huống GPLX của bạn (loại xe, ngày hết hạn, hoàn cảnh mất hoặc điểm trừ...)"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden disabled:opacity-60"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-slate-400">
                {extraConfig.faqFormPrivacy}
              </span>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-60 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Đang gửi...' : 'Gửi câu hỏi tới CSGT'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
