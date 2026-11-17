import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  ClipboardList,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Layers,
  MapPin,
  Paperclip,
  Plus,
  Save,
  Scale,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  DossierItem,
  LegalBase,
  Procedure,
  ProcedureCategory,
  ProcedureFAQ,
  ProcedureForm,
  ProcedureStep,
} from '../types';
import { uploadAdminFiles } from '../services/api';
import { useToast } from './ToastProvider';

interface AdminProcedureEditorModalProps {
  procedure: Procedure;
  allProcedures?: Procedure[];
  isAdding: boolean;
  isSaving: boolean;
  canEdit?: boolean;
  onChange: (next: Procedure) => void;
  onSwitchProcedure?: (proc: Procedure) => void;
  onToggleVisibility?: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

type EditorTab = 'general' | 'dossier' | 'steps' | 'extras' | 'notes';

const CATEGORY_OPTIONS: Array<{ value: ProcedureCategory; label: string }> = [
  { value: 'cap-moi', label: 'Cấp mới GPLX' },
  { value: 'doi-gplx', label: 'Đổi GPLX' },
  { value: 'cap-lai', label: 'Cấp lại GPLX (Bị mất)' },
  { value: 'phuc-hoi-diem', label: 'Phục hồi điểm GPLX' },
  { value: 'qua-han', label: 'GPLX Quá hạn' },
  { value: 'quoc-te', label: 'GPLX Quốc tế IDP' },
];

export const AdminProcedureEditorModal: React.FC<AdminProcedureEditorModalProps> = ({
  procedure,
  allProcedures = [],
  isAdding,
  isSaving,
  canEdit = true,
  onChange,
  onSwitchProcedure,
  onToggleVisibility,
  onClose,
  onSubmit,
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<EditorTab>('general');
  const [uploadingFormIdx, setUploadingFormIdx] = useState<number | null>(null);

  const handleUploadProcedureFormFile = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingFormIdx(idx);
    try {
      const uploaded = await uploadAdminFiles([files[0]]);
      if (uploaded[0]) {
        const lower = uploaded[0].originalName.toLowerCase();
        const type: 'PDF' | 'DOCX' =
          lower.endsWith('.docx') || lower.endsWith('.doc') ? 'DOCX' : 'PDF';
        const next = [...procedure.forms];
        next[idx] = {
          ...next[idx],
          attachmentFileId: uploaded[0].id,
          downloadName: uploaded[0].originalName,
          type,
        };
        onChange({ ...procedure, forms: next });
        showToast('success', 'Đã đính kèm tệp biểu mẫu', uploaded[0].originalName);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải tệp biểu mẫu lên máy chủ.';
      showToast('error', 'Tải tệp thất bại', msg);
    } finally {
      setUploadingFormIdx(null);
      e.target.value = '';
    }
  };

  const updateStringListItem = (
    field: 'targetAudience' | 'conditions' | 'receptionPlace' | 'importantNotes',
    idx: number,
    value: string
  ) => {
    const next = [...(procedure[field] || [])];
    next[idx] = value;
    onChange({ ...procedure, [field]: next });
  };

  const addStringListItem = (
    field: 'targetAudience' | 'conditions' | 'receptionPlace' | 'importantNotes',
    defaultVal = ''
  ) => {
    onChange({ ...procedure, [field]: [...(procedure[field] || []), defaultVal] });
  };

  const removeStringListItem = (
    field: 'targetAudience' | 'conditions' | 'receptionPlace' | 'importantNotes',
    idx: number
  ) => {
    onChange({
      ...procedure,
      [field]: (procedure[field] || []).filter((_, i) => i !== idx),
    });
  };

  const moveStep = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= procedure.steps.length) return;
    const next = [...procedure.steps];
    const temp = next[idx];
    next[idx] = next[targetIdx];
    next[targetIdx] = temp;
    const renumbered = next.map((s, i) => ({ ...s, step: i + 1 }));
    onChange({ ...procedure, steps: renumbered });
  };

  const moveExtraSection = (idx: number, direction: -1 | 1) => {
    const sections = [...(procedure.extraSections || [])];
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const temp = sections[idx];
    sections[idx] = sections[targetIdx];
    sections[targetIdx] = temp;
    onChange({ ...procedure, extraSections: sections });
  };

  const tabs: Array<{ id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'general', label: '1. Thông tin chung & Lệ phí', icon: FileText },
    { id: 'dossier', label: '2. Đối tượng, Điều kiện & Hồ sơ', icon: ClipboardList },
    { id: 'steps', label: '3. Cách nộp, Địa điểm & Quy trình', icon: MapPin },
    { id: 'extras', label: '4. Biểu mẫu, Pháp lý & Hỏi đáp', icon: Scale },
    { id: 'notes', label: '5. Lưu ý & Mục bổ sung', icon: Layers },
  ];

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Top Breadcrumb & Procedure Page Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#991b1b] bg-red-50 border border-red-200 px-2 py-0.5 rounded-md">
                {isAdding ? 'Thêm mới thủ tục' : 'Trang biên tập thủ tục riêng'}
              </span>
              <span className="text-[11px] font-semibold bg-blue-50 text-[#0f2b5c] border border-blue-200 px-2 py-0.5 rounded-md">
                {procedure.categoryLabel || 'Thủ tục GPLX'}
              </span>
              {!isAdding && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                    procedure.isHidden
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {procedure.isHidden ? 'Đang ẩn công khai' : 'Đang công khai'}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0b1e3d] mt-1 truncate">
              {procedure.title || 'Thủ tục hành chính GPLX mới'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isAdding && allProcedures.length > 1 && onSwitchProcedure && (
            <select
              value={procedure.id}
              onChange={(e) => {
                const target = allProcedures.find((p) => p.id === e.target.value);
                if (target) onSwitchProcedure(target);
              }}
              aria-label="Chuyển nhanh sang trang thủ tục khác"
              className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 max-w-[260px]"
            >
              {allProcedures.map((p, idx) => (
                <option key={p.id} value={p.id}>
                  {idx + 1}. {p.title}
                </option>
              ))}
            </select>
          )}

          {!isAdding && onToggleVisibility && canEdit && (
            <button
              type="button"
              onClick={onToggleVisibility}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {procedure.isHidden ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Hiển thị công khai</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-amber-700" />
                  <span>Ẩn tạm thời</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Dedicated Page Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
        {/* Scientific 5-Tab Bar */}
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex flex-wrap gap-2 text-xs">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-xl font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0f2b5c] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-blue-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="flex flex-col">
          <div className="p-6 space-y-5 text-xs">
            {/* ============================================================= */}
            {/* TAB 1: GENERAL & FEE */}
            {/* ============================================================= */}
            {activeTab === 'general' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="font-bold text-slate-700 block">
                      Tên thủ tục hành chính *
                    </label>
                    <input
                      type="text"
                      required
                      value={procedure.title}
                      onChange={(e) => onChange({ ...procedure, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-sm font-semibold text-slate-900"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Phân loại nghiệp vụ</label>
                    <select
                      value={procedure.category}
                      onChange={(e) =>
                        onChange({
                          ...procedure,
                          category: e.target.value as ProcedureCategory,
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Nhóm hiển thị trên thẻ *</label>
                    <input
                      type="text"
                      required
                      value={procedure.categoryLabel}
                      onChange={(e) => onChange({ ...procedure, categoryLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Nhãn trạng thái nổi bật (tùy chọn)</label>
                    <input
                      type="text"
                      value={procedure.statusBadge || ''}
                      onChange={(e) => onChange({ ...procedure, statusBadge: e.target.value })}
                      placeholder="Ví dụ: Quy định mới 2026 / Phổ biến"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Số lượng bộ hồ sơ</label>
                    <input
                      type="text"
                      value={procedure.dossierCount}
                      onChange={(e) => onChange({ ...procedure, dossierCount: e.target.value })}
                      placeholder="01 bộ"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Mô tả tóm tắt thủ tục *</label>
                  <textarea
                    rows={3}
                    required
                    value={procedure.shortDescription}
                    onChange={(e) => onChange({ ...procedure, shortDescription: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 leading-relaxed"
                  />
                </div>

                <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-3">
                  <div className="font-bold text-[#0b1e3d] text-sm">Lệ phí & Kết quả thực hiện</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Mức lệ phí quy định</label>
                      <input
                        type="text"
                        value={procedure.fee.amount}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            fee: { ...procedure.fee, amount: e.target.value },
                          })
                        }
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-bold text-[#0f2b5c] tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Đơn vị tính</label>
                      <input
                        type="text"
                        value={procedure.fee.unit}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            fee: { ...procedure.fee, unit: e.target.value },
                          })
                        }
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-slate-700 block">Ghi chú lệ phí</label>
                      <input
                        type="text"
                        value={procedure.fee.note}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            fee: { ...procedure.fee, note: e.target.value },
                          })
                        }
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="font-semibold text-slate-700 block">Căn cứ quy định lệ phí</label>
                      <input
                        type="text"
                        value={procedure.fee.legalBasis}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            fee: { ...procedure.fee, legalBasis: e.target.value },
                          })
                        }
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Kết quả giải quyết thủ tục</label>
                    <input
                      type="text"
                      value={procedure.result}
                      onChange={(e) => onChange({ ...procedure, result: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Liên kết Cổng Dịch vụ công</label>
                    <input
                      type="url"
                      value={procedure.onlineServiceUrl}
                      onChange={(e) => onChange({ ...procedure, onlineServiceUrl: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-[11px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 block">Ngày cập nhật hiển thị</label>
                    <input
                      type="text"
                      value={procedure.lastUpdated}
                      onChange={(e) => onChange({ ...procedure, lastUpdated: e.target.value })}
                      placeholder="DD/MM/YYYY"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono tabular-nums"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* TAB 2: TARGET AUDIENCE, CONDITIONS & DOSSIER */}
            {/* ============================================================= */}
            {activeTab === 'dossier' && (
              <div className="space-y-6">
                {/* Target Audience */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d]">Đối tượng thực hiện</h4>
                    <button
                      type="button"
                      onClick={() => addStringListItem('targetAudience', '')}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm đối tượng</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {procedure.targetAudience.map((item, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateStringListItem('targetAudience', idx, e.target.value)}
                          placeholder="Nhập đối tượng áp dụng..."
                          className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                        />
                        <button
                          type="button"
                          onClick={() => removeStringListItem('targetAudience', idx)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Conditions */}
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d]">Yêu cầu, điều kiện thực hiện</h4>
                    <button
                      type="button"
                      onClick={() => addStringListItem('conditions', '')}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm điều kiện</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {procedure.conditions.map((item, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateStringListItem('conditions', idx, e.target.value)}
                          placeholder="Nhập điều kiện cần đáp ứng..."
                          className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                        />
                        <button
                          type="button"
                          onClick={() => removeStringListItem('conditions', idx)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dossier Components */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d]">Thành phần hồ sơ chi tiết</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const newItem: DossierItem = {
                          id: `d-${Date.now()}-${procedure.dossier.length}`,
                          name: '',
                          isOriginal: true,
                          isCopy: false,
                          note: '',
                        };
                        onChange({ ...procedure, dossier: [...procedure.dossier, newItem] });
                      }}
                      className="px-3 py-1.5 bg-[#0f2b5c] text-white font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm giấy tờ hồ sơ</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {procedure.dossier.map((d, idx) => (
                      <div key={d.id || idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-start gap-2">
                          <input
                            type="text"
                            value={d.name}
                            onChange={(e) => {
                              const next = [...procedure.dossier];
                              next[idx] = { ...next[idx], name: e.target.value };
                              onChange({ ...procedure, dossier: next });
                            }}
                            placeholder="Tên thành phần giấy tờ..."
                            className="flex-1 bg-white border border-slate-300 rounded-lg p-2 font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...procedure,
                                dossier: procedure.dossier.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={d.isOriginal}
                              onChange={(e) => {
                                const next = [...procedure.dossier];
                                next[idx] = { ...next[idx], isOriginal: e.target.checked };
                                onChange({ ...procedure, dossier: next });
                              }}
                              className="w-4 h-4 accent-[#0f2b5c]"
                            />
                            <span>Bản chính</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={d.isCopy}
                              onChange={(e) => {
                                const next = [...procedure.dossier];
                                next[idx] = { ...next[idx], isCopy: e.target.checked };
                                onChange({ ...procedure, dossier: next });
                              }}
                              className="w-4 h-4 accent-[#0f2b5c]"
                            />
                            <span>Bản sao</span>
                          </label>
                          <input
                            type="text"
                            value={d.note || ''}
                            onChange={(e) => {
                              const next = [...procedure.dossier];
                              next[idx] = { ...next[idx], note: e.target.value };
                              onChange({ ...procedure, dossier: next });
                            }}
                            placeholder="Ghi chú hướng dẫn thêm (tùy chọn)..."
                            className="flex-1 min-w-[200px] bg-white border border-slate-300 rounded-lg p-2"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* TAB 3: EXECUTION METHODS, RECEPTION PLACES & STEPS */}
            {/* ============================================================= */}
            {activeTab === 'steps' && (
              <div className="space-y-6">
                {/* Execution Methods */}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-[#0b1e3d]">Cách thức thực hiện (Nộp hồ sơ)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Nộp trực tuyến (DVC)</label>
                      <textarea
                        rows={3}
                        value={procedure.executionMethod.online}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            executionMethod: {
                              ...procedure.executionMethod,
                              online: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Nộp trực tiếp</label>
                      <textarea
                        rows={3}
                        value={procedure.executionMethod.inPerson}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            executionMethod: {
                              ...procedure.executionMethod,
                              inPerson: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Qua dịch vụ bưu chính (nếu có)</label>
                      <textarea
                        rows={3}
                        value={procedure.executionMethod.postal || ''}
                        onChange={(e) =>
                          onChange({
                            ...procedure,
                            executionMethod: {
                              ...procedure.executionMethod,
                              postal: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                      />
                    </div>
                  </div>
                </div>

                {/* Reception Places */}
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d]">Địa điểm tiếp nhận hồ sơ</h4>
                    <button
                      type="button"
                      onClick={() => addStringListItem('receptionPlace', '')}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm địa điểm</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {procedure.receptionPlace.map((place, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={place}
                          onChange={(e) => updateStringListItem('receptionPlace', idx, e.target.value)}
                          placeholder="Địa điểm cơ quan tiếp nhận..."
                          className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                        />
                        <button
                          type="button"
                          onClick={() => removeStringListItem('receptionPlace', idx)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ordered Procedure Steps */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d]">Trình tự các bước thực hiện</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const newStep: ProcedureStep = {
                          step: procedure.steps.length + 1,
                          title: '',
                          description: '',
                          department: 'Phòng CSGT Công an TP Đà Nẵng',
                        };
                        onChange({ ...procedure, steps: [...procedure.steps, newStep] });
                      }}
                      className="px-3 py-1.5 bg-[#0f2b5c] text-white font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm bước mới</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {procedure.steps.map((st, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 bg-[#0f2b5c] text-white font-bold rounded-lg tabular-nums">
                            Bước {idx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveStep(idx, -1)}
                              className="p-1.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                              title="Di chuyển lên"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === procedure.steps.length - 1}
                              onClick={() => moveStep(idx, 1)}
                              className="p-1.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                              title="Di chuyển xuống"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const remaining = procedure.steps
                                  .filter((_, i) => i !== idx)
                                  .map((item, i) => ({ ...item, step: i + 1 }));
                                onChange({ ...procedure, steps: remaining });
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="Xóa bước"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={st.title}
                            onChange={(e) => {
                              const next = [...procedure.steps];
                              next[idx] = { ...next[idx], title: e.target.value };
                              onChange({ ...procedure, steps: next });
                            }}
                            placeholder="Tiêu đề bước..."
                            className="bg-white border border-slate-300 rounded-lg p-2 font-bold"
                          />
                          <input
                            type="text"
                            value={st.department}
                            onChange={(e) => {
                              const next = [...procedure.steps];
                              next[idx] = { ...next[idx], department: e.target.value };
                              onChange({ ...procedure, steps: next });
                            }}
                            placeholder="Đơn vị thực hiện..."
                            className="bg-white border border-slate-300 rounded-lg p-2"
                          />
                        </div>

                        <textarea
                          rows={2}
                          value={st.description}
                          onChange={(e) => {
                            const next = [...procedure.steps];
                            next[idx] = { ...next[idx], description: e.target.value };
                            onChange({ ...procedure, steps: next });
                          }}
                          placeholder="Mô tả chi tiết công việc thực hiện trong bước..."
                          className="w-full bg-white border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* TAB 4: FORMS, LEGAL BASES & FAQS */}
            {/* ============================================================= */}
            {activeTab === 'extras' && (
              <div className="space-y-6">
                {/* Procedure Forms */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d] flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#0f2b5c]" />
                      <span>Biểu mẫu đi kèm thủ tục ({procedure.forms.length})</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const newF: ProcedureForm = {
                          id: `pf-${Date.now()}`,
                          code: 'Mẫu số 01',
                          name: '',
                          description: '',
                          type: 'PDF',
                          samplePreviewText: '',
                        };
                        onChange({ ...procedure, forms: [...procedure.forms, newF] });
                      }}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm biểu mẫu</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {procedure.forms.map((f, idx) => (
                      <div key={f.id || idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            type="text"
                            value={f.code}
                            onChange={(e) => {
                              const next = [...procedure.forms];
                              next[idx] = { ...next[idx], code: e.target.value };
                              onChange({ ...procedure, forms: next });
                            }}
                            placeholder="Mã mẫu..."
                            className="bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold"
                          />
                          <input
                            type="text"
                            value={f.name}
                            onChange={(e) => {
                              const next = [...procedure.forms];
                              next[idx] = { ...next[idx], name: e.target.value };
                              onChange({ ...procedure, forms: next });
                            }}
                            placeholder="Tên biểu mẫu..."
                            className="sm:col-span-2 bg-white border border-slate-300 rounded-lg p-2 font-semibold"
                          />
                          <div className="flex gap-2">
                            <select
                              value={f.type}
                              onChange={(e) => {
                                const next = [...procedure.forms];
                                next[idx] = {
                                  ...next[idx],
                                  type: e.target.value as 'PDF' | 'DOCX',
                                };
                                onChange({ ...procedure, forms: next });
                              }}
                              className="flex-1 bg-white border border-slate-300 rounded-lg p-2"
                            >
                              <option value="PDF">PDF</option>
                              <option value="DOCX">DOCX</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...procedure,
                                  forms: procedure.forms.filter((_, i) => i !== idx),
                                })
                              }
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={f.description}
                          onChange={(e) => {
                            const next = [...procedure.forms];
                            next[idx] = { ...next[idx], description: e.target.value };
                            onChange({ ...procedure, forms: next });
                          }}
                          placeholder="Mô tả biểu mẫu..."
                          className="w-full bg-white border border-slate-300 rounded-lg p-2"
                        />
                        <textarea
                          rows={2}
                          value={f.samplePreviewText || ''}
                          onChange={(e) => {
                            const next = [...procedure.forms];
                            next[idx] = { ...next[idx], samplePreviewText: e.target.value };
                            onChange({ ...procedure, forms: next });
                          }}
                          placeholder="Nội dung mẫu xem trước (tùy chọn)..."
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 font-serif"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-blue-50/70 border border-blue-200 rounded-lg">
                          <div className="flex items-center gap-2 text-[11px] text-slate-700 min-w-0">
                            <Paperclip className="w-3.5 h-3.5 text-[#0f2b5c] shrink-0" />
                            <span className="truncate font-medium">
                              {f.downloadName || 'Chưa đính kèm tệp PDF/DOCX gốc (hiện dùng văn bản xem trước)'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {f.attachmentFileId && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...procedure.forms];
                                  next[idx] = {
                                    ...next[idx],
                                    attachmentFileId: undefined,
                                    downloadName: undefined,
                                  };
                                  onChange({ ...procedure, forms: next });
                                }}
                                className="px-2 py-1 bg-red-50 text-red-700 border border-red-200 rounded text-[11px] font-semibold cursor-pointer"
                              >
                                Gỡ tệp
                              </button>
                            )}
                            <label className="px-2.5 py-1 bg-[#0f2b5c] hover:bg-[#163b7d] text-white rounded text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer">
                              <Upload className="w-3 h-3" />
                              <span>
                                {uploadingFormIdx === idx ? 'Đang tải...' : 'Đính kèm PDF/DOCX'}
                              </span>
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                disabled={uploadingFormIdx === idx}
                                onChange={(e) => handleUploadProcedureFormFile(idx, e)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Legal Bases */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d] flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-[#991b1b]" />
                      <span>Căn cứ pháp lý áp dụng ({procedure.legalBases.length})</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const newLb: LegalBase = {
                          documentName: '',
                          documentNumber: '',
                          article: '',
                          effectiveDate: '',
                        };
                        onChange({ ...procedure, legalBases: [...procedure.legalBases, newLb] });
                      }}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm căn cứ pháp lý</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {procedure.legalBases.map((lb, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-5 gap-2">
                        <input
                          type="text"
                          value={lb.documentNumber}
                          onChange={(e) => {
                            const next = [...procedure.legalBases];
                            next[idx] = { ...next[idx], documentNumber: e.target.value };
                            onChange({ ...procedure, legalBases: next });
                          }}
                          placeholder="Số hiệu (108/2026/TT-BCA)"
                          className="bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold"
                        />
                        <input
                          type="text"
                          value={lb.documentName}
                          onChange={(e) => {
                            const next = [...procedure.legalBases];
                            next[idx] = { ...next[idx], documentName: e.target.value };
                            onChange({ ...procedure, legalBases: next });
                          }}
                          placeholder="Tên văn bản..."
                          className="sm:col-span-2 bg-white border border-slate-300 rounded-lg p-2"
                        />
                        <input
                          type="text"
                          value={lb.article}
                          onChange={(e) => {
                            const next = [...procedure.legalBases];
                            next[idx] = { ...next[idx], article: e.target.value };
                            onChange({ ...procedure, legalBases: next });
                          }}
                          placeholder="Điều khoản..."
                          className="bg-white border border-slate-300 rounded-lg p-2"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={lb.effectiveDate}
                            onChange={(e) => {
                              const next = [...procedure.legalBases];
                              next[idx] = { ...next[idx], effectiveDate: e.target.value };
                              onChange({ ...procedure, legalBases: next });
                            }}
                            placeholder="Hiệu lực..."
                            className="flex-1 min-w-0 bg-white border border-slate-300 rounded-lg p-2"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...procedure,
                                legalBases: procedure.legalBases.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Procedure FAQs */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#0b1e3d] flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-[#0f2b5c]" />
                      <span>Hỏi đáp riêng của thủ tục ({procedure.faqs.length})</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const newFaq: ProcedureFAQ = { question: '', answer: '' };
                        onChange({ ...procedure, faqs: [...procedure.faqs, newFaq] });
                      }}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm câu hỏi</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {procedure.faqs.map((fq, idx) => (
                      <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={fq.question}
                            onChange={(e) => {
                              const next = [...procedure.faqs];
                              next[idx] = { ...next[idx], question: e.target.value };
                              onChange({ ...procedure, faqs: next });
                            }}
                            placeholder="Câu hỏi thường gặp..."
                            className="flex-1 bg-white border border-slate-300 rounded-lg p-2 font-bold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...procedure,
                                faqs: procedure.faqs.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={fq.answer}
                          onChange={(e) => {
                            const next = [...procedure.faqs];
                            next[idx] = { ...next[idx], answer: e.target.value };
                            onChange({ ...procedure, faqs: next });
                          }}
                          placeholder="Nội dung giải đáp chi tiết..."
                          className="w-full bg-white border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* TAB 5: IMPORTANT NOTES & EXTRA CUSTOM SECTIONS */}
            {/* ============================================================= */}
            {activeTab === 'notes' && (
              <div className="space-y-6">
                {/* Important Notes */}
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-700" />
                        <span>Lưu ý quan trọng khi thực hiện thủ tục ({(procedure.importantNotes || []).length})</span>
                      </h4>
                      <p className="text-[11px] text-amber-900/80 mt-0.5">
                        Hiển thị thành khung cảnh báo nổi bật giúp người dân tránh thiếu sót giấy tờ hoặc vi phạm quy định.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addStringListItem('importantNotes', '')}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm lưu ý</span>
                    </button>
                  </div>

                  {(procedure.importantNotes || []).length === 0 ? (
                    <div className="p-4 bg-white/70 border border-dashed border-amber-300 rounded-xl text-center text-amber-900/70">
                      Chưa có lưu ý bổ sung nào cho thủ tục này. Nhấn &quot;Thêm lưu ý&quot; để bổ sung.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(procedure.importantNotes || []).map((note, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="px-2 py-2 bg-amber-100 text-amber-950 font-bold rounded-lg tabular-nums shrink-0">
                            #{idx + 1}
                          </span>
                          <textarea
                            rows={2}
                            value={note}
                            onChange={(e) => updateStringListItem('importantNotes', idx, e.target.value)}
                            placeholder="Nhập nội dung lưu ý quan trọng cho người dân..."
                            className="flex-1 bg-white border border-amber-300 rounded-lg p-2"
                          />
                          <button
                            type="button"
                            onClick={() => removeStringListItem('importantNotes', idx)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                            title="Xóa lưu ý"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Extra Custom Sections */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-[#0b1e3d] flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-[#0f2b5c]" />
                        <span>Các mục thông tin bổ sung tùy chỉnh ({(procedure.extraSections || []).length})</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Thêm các mục hướng dẫn mở rộng (ví dụ: Lưu ý đối với GPLX quân sự/nước ngoài, Quy định khám sức khỏe điện tử, Hướng dẫn thanh toán trực tuyến...).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextSec = {
                          id: `sec-${Date.now()}`,
                          title: '',
                          content: '',
                        };
                        onChange({
                          ...procedure,
                          extraSections: [...(procedure.extraSections || []), nextSec],
                        });
                      }}
                      className="px-3 py-1.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm mục nội dung mới</span>
                    </button>
                  </div>

                  {(procedure.extraSections || []).length === 0 ? (
                    <div className="p-6 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center text-slate-500">
                      Chưa có mục nội dung bổ sung nào. Đồng chí có thể thêm mới để hiển thị trực tiếp trên trang chi tiết thủ tục.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {(procedure.extraSections || []).map((sec, idx) => (
                        <div
                          key={sec.id || idx}
                          className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 bg-[#0f2b5c] text-white font-bold rounded-lg tabular-nums">
                              Mục bổ sung #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveExtraSection(idx, -1)}
                                className="p-1.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                                title="Di chuyển lên"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === (procedure.extraSections || []).length - 1}
                                onClick={() => moveExtraSection(idx, 1)}
                                className="p-1.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                                title="Di chuyển xuống"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChange({
                                    ...procedure,
                                    extraSections: (procedure.extraSections || []).filter((_, i) => i !== idx),
                                  })
                                }
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                title="Xóa mục bổ sung"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) => {
                              const next = [...(procedure.extraSections || [])];
                              next[idx] = { ...next[idx], title: e.target.value };
                              onChange({ ...procedure, extraSections: next });
                            }}
                            placeholder="Tiêu đề mục nội dung bổ sung..."
                            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-bold text-slate-900"
                          />
                          <textarea
                            rows={4}
                            value={sec.content}
                            onChange={(e) => {
                              const next = [...(procedure.extraSections || [])];
                              next[idx] = { ...next[idx], content: e.target.value };
                              onChange({ ...procedure, extraSections: next });
                            }}
                            placeholder="Nội dung chi tiết của mục (hỗ trợ xuống dòng nhiều đoạn)..."
                            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 leading-relaxed"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Action Bar */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500">
              Lần cập nhật cuối: <strong className="tabular-nums">{procedure.lastUpdated}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Quay lại danh sách
              </button>
              {canEdit && (
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Đang lưu...' : 'Lưu toàn bộ thủ tục'}</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
