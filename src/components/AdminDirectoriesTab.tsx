import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Edit3,
  ExternalLink,
  Hospital,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminUser,
  GplxServicePointItem,
  MedicalFacilityItem,
  PortalConfig,
} from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { updateAdminPortalConfig } from '../services/api';
import { savePortalConfigToFirestore } from '../services/firestorePortal';
import { copyShareLink } from '../utils/shareLink';
import { useToast } from './ToastProvider';

interface AdminDirectoriesTabProps {
  config: PortalConfig;
  officer: AdminUser;
  authMode: 'firebase' | 'passcode';
  canEdit: boolean;
  isAdmin: boolean;
  onConfigSaved: (next: PortalConfig) => void;
  openConfirm: (opts: {
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'warning';
    action: () => Promise<void>;
  }) => void;
}

export const AdminDirectoriesTab: React.FC<AdminDirectoriesTabProps> = ({
  config,
  officer,
  authMode,
  canEdit,
  isAdmin,
  onConfigSaved,
  openConfirm,
}) => {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<'medical' | 'exchangePoints'>('medical');
  const [draftHome, setDraftHome] = useState(() => JSON.parse(JSON.stringify(config.home)));
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Add / Edit Modal State for Medical Facility
  const [editingFacilityIdx, setEditingFacilityIdx] = useState<number | 'new' | null>(null);
  const [facilityForm, setFacilityForm] = useState<MedicalFacilityItem>({
    name: '',
    address: '',
    phone: '',
    note: '',
  });

  // Add / Edit Modal State for GPLX Point
  const [editingPointIdx, setEditingPointIdx] = useState<number | 'new' | null>(null);
  const [pointForm, setPointForm] = useState<GplxServicePointItem>({
    name: '',
    address: '',
    phone: '0236.3821.306',
    hours: '',
    scope: '',
  });

  useEffect(() => {
    setDraftHome(JSON.parse(JSON.stringify(config.home)));
  }, [config.home]);

  const persistHomeUpdate = async (
    nextHome: PortalConfig['home'],
    successTitle: string,
    auditLabel: string
  ) => {
    setIsSaving(true);
    try {
      const updated =
        authMode === 'passcode'
          ? await updateAdminPortalConfig({ home: nextHome }, auditLabel)
          : await savePortalConfigToFirestore(
              { home: nextHome },
              { ...config, home: nextHome },
              officer,
              auditLabel
            );
      onConfigSaved(updated);
      showToast(
        'success',
        successTitle,
        authMode === 'passcode'
          ? 'Dữ liệu đã lưu và đồng bộ ngay lên Cổng Người dân.'
          : 'Dữ liệu đã lưu lên Cloud Firestore và cập nhật trên Cổng Người dân.'
      );
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu thay đổi.';
      showToast('error', 'Lưu dữ liệu thất bại', msg);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const facilities: MedicalFacilityItem[] = draftHome.medicalFacilities || [];
  const gplxPoints: GplxServicePointItem[] = draftHome.gplxPoints || [];

  const filteredFacilities = facilities
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.note || '').toLowerCase().includes(q)
      );
    });

  const filteredPoints = gplxPoints
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.scope || '').toLowerCase().includes(q)
      );
    });

  // Medical Facility Handlers
  const openAddFacility = () => {
    setFacilityForm({ name: '', address: '', phone: '', note: '' });
    setEditingFacilityIdx('new');
  };

  const openEditFacility = (idx: number) => {
    const target = facilities[idx];
    if (!target) return;
    setFacilityForm({
      name: target.name || '',
      address: target.address || '',
      phone: target.phone || '',
      note: target.note || '',
    });
    setEditingFacilityIdx(idx);
  };

  const handleSaveFacilityModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || isSaving) return;
    if (!facilityForm.name.trim() || !facilityForm.address.trim()) {
      showToast('error', 'Thiếu thông tin bắt buộc', 'Vui lòng nhập Tên cơ sở y tế và Địa chỉ.');
      return;
    }
    const cleanItem: MedicalFacilityItem = {
      name: facilityForm.name.trim(),
      address: facilityForm.address.trim(),
      phone: (facilityForm.phone || '').trim(),
      note: (facilityForm.note || '').trim(),
    };
    const nextList = [...facilities];
    if (editingFacilityIdx === 'new') {
      nextList.push(cleanItem);
    } else if (typeof editingFacilityIdx === 'number') {
      nextList[editingFacilityIdx] = cleanItem;
    }
    const nextHome = { ...draftHome, medicalFacilities: nextList };
    const ok = await persistHomeUpdate(
      nextHome,
      editingFacilityIdx === 'new' ? 'Đã thêm cơ sở khám chữa bệnh mới' : 'Đã cập nhật cơ sở khám chữa bệnh',
      'Cơ sở khám chữa bệnh TP Đà Nẵng'
    );
    if (ok) {
      setDraftHome(nextHome);
      setEditingFacilityIdx(null);
    }
  };

  const handleDeleteFacility = (idx: number) => {
    const target = facilities[idx];
    if (!target || !canEdit) return;
    openConfirm({
      title: 'Xóa cơ sở khám chữa bệnh?',
      message: `Bạn có chắc chắn muốn xóa "${target.name}" khỏi danh sách công khai trên cổng thông tin?`,
      confirmLabel: 'Xóa cơ sở',
      variant: 'danger',
      action: async () => {
        const nextList = facilities.filter((_, i) => i !== idx);
        const nextHome = { ...draftHome, medicalFacilities: nextList };
        const ok = await persistHomeUpdate(
          nextHome,
          'Đã xóa cơ sở khám chữa bệnh',
          'Xóa cơ sở khám chữa bệnh TP Đà Nẵng'
        );
        if (ok) setDraftHome(nextHome);
      },
    });
  };

  const handleMoveFacility = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (!canEdit || isSaving || targetIdx < 0 || targetIdx >= facilities.length) return;
    const nextList = [...facilities];
    const tmp = nextList[idx];
    nextList[idx] = nextList[targetIdx];
    nextList[targetIdx] = tmp;
    const nextHome = { ...draftHome, medicalFacilities: nextList };
    setDraftHome(nextHome);
    await persistHomeUpdate(
      nextHome,
      'Đã cập nhật thứ tự cơ sở y tế',
      'Sắp xếp cơ sở khám chữa bệnh TP Đà Nẵng'
    );
  };

  // GPLX Service Point Handlers
  const openAddPoint = () => {
    setPointForm({
      name: '',
      address: '',
      phone: '0236.3821.306',
      hours: 'T2–T6: 07h30–11h30, 13h00–17h00 | Sáng T7: 07h30–11h30',
      scope: '',
    });
    setEditingPointIdx('new');
  };

  const openEditPoint = (idx: number) => {
    const target = gplxPoints[idx];
    if (!target) return;
    setPointForm({
      name: target.name || '',
      address: target.address || '',
      phone: target.phone || '',
      hours: target.hours || '',
      scope: target.scope || '',
    });
    setEditingPointIdx(idx);
  };

  const handleSavePointModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || isSaving) return;
    if (!pointForm.name.trim() || !pointForm.address.trim()) {
      showToast(
        'error',
        'Thiếu thông tin bắt buộc',
        'Vui lòng nhập Tên điểm tiếp nhận và Địa chỉ / Liên kết.'
      );
      return;
    }
    const cleanItem: GplxServicePointItem = {
      name: pointForm.name.trim(),
      address: pointForm.address.trim(),
      phone: (pointForm.phone || '').trim(),
      hours: (pointForm.hours || '').trim(),
      scope: (pointForm.scope || '').trim(),
    };
    const nextList = [...gplxPoints];
    if (editingPointIdx === 'new') {
      nextList.push(cleanItem);
    } else if (typeof editingPointIdx === 'number') {
      nextList[editingPointIdx] = cleanItem;
    }
    const nextHome = { ...draftHome, gplxPoints: nextList };
    const ok = await persistHomeUpdate(
      nextHome,
      editingPointIdx === 'new'
        ? 'Đã thêm điểm cấp đổi, cấp lại GPLX mới'
        : 'Đã cập nhật điểm cấp đổi, cấp lại GPLX',
      'Điểm cấp đổi, cấp lại GPLX TP Đà Nẵng'
    );
    if (ok) {
      setDraftHome(nextHome);
      setEditingPointIdx(null);
    }
  };

  const handleDeletePoint = (idx: number) => {
    const target = gplxPoints[idx];
    if (!target || !canEdit) return;
    openConfirm({
      title: 'Xóa điểm cấp đổi, cấp lại GPLX?',
      message: `Bạn có chắc chắn muốn xóa "${target.name}" khỏi danh sách điểm tiếp nhận trên cổng thông tin?`,
      confirmLabel: 'Xóa điểm tiếp nhận',
      variant: 'danger',
      action: async () => {
        const nextList = gplxPoints.filter((_, i) => i !== idx);
        const nextHome = { ...draftHome, gplxPoints: nextList };
        const ok = await persistHomeUpdate(
          nextHome,
          'Đã xóa điểm cấp đổi GPLX',
          'Xóa điểm cấp đổi, cấp lại GPLX TP Đà Nẵng'
        );
        if (ok) setDraftHome(nextHome);
      },
    });
  };

  const handleMovePoint = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (!canEdit || isSaving || targetIdx < 0 || targetIdx >= gplxPoints.length) return;
    const nextList = [...gplxPoints];
    const tmp = nextList[idx];
    nextList[idx] = nextList[targetIdx];
    nextList[targetIdx] = tmp;
    const nextHome = { ...draftHome, gplxPoints: nextList };
    setDraftHome(nextHome);
    await persistHomeUpdate(
      nextHome,
      'Đã cập nhật thứ tự điểm cấp đổi GPLX',
      'Sắp xếp điểm cấp đổi GPLX TP Đà Nẵng'
    );
  };

  const handleResetCurrentDirectory = () => {
    if (!isAdmin) return;
    const isMed = subTab === 'medical';
    openConfirm({
      title: isMed
        ? 'Khôi phục danh sách Cơ sở khám chữa bệnh mặc định?'
        : 'Khôi phục danh sách Điểm cấp đổi GPLX mặc định?',
      message:
        'Toàn bộ tiêu đề, mô tả và danh sách của mục đang chọn sẽ quay về dữ liệu chuẩn mặc định của TP Đà Nẵng.',
      confirmLabel: 'Khôi phục mặc định',
      variant: 'warning',
      action: async () => {
        const nextHome = isMed
          ? {
              ...draftHome,
              medicalFacilitiesTitle: DEFAULT_PORTAL_CONFIG.home.medicalFacilitiesTitle,
              medicalFacilitiesSubtitle: DEFAULT_PORTAL_CONFIG.home.medicalFacilitiesSubtitle,
              medicalFacilities: DEFAULT_PORTAL_CONFIG.home.medicalFacilities,
            }
          : {
              ...draftHome,
              gplxPointsTitle: DEFAULT_PORTAL_CONFIG.home.gplxPointsTitle,
              gplxPointsSubtitle: DEFAULT_PORTAL_CONFIG.home.gplxPointsSubtitle,
              gplxPoints: DEFAULT_PORTAL_CONFIG.home.gplxPoints,
            };
        const ok = await persistHomeUpdate(
          nextHome,
          'Đã khôi phục dữ liệu chuẩn mặc định',
          isMed ? 'Khôi phục cơ sở khám chữa bệnh' : 'Khôi phục điểm cấp đổi GPLX'
        );
        if (ok) setDraftHome(nextHome);
      },
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Sub-tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-[#0b1e3d]">
              Quản lý Cơ sở Khám chữa bệnh & Điểm cấp đổi GPLX (TP Đà Nẵng)
            </h2>
            <p className="text-xs text-slate-500">
              Thêm, chỉnh sửa, sắp xếp hoặc xóa thông tin hiển thị tại 2 trang tra cứu công khai
              (/co-so-kham-chua-benh và /diem-cap-doi-gplx).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                copyShareLink(
                  subTab === 'medical' ? '/co-so-kham-chua-benh' : '/diem-cap-doi-gplx',
                  subTab === 'medical'
                    ? 'Danh sách Cơ sở khám chữa bệnh TP Đà Nẵng'
                    : 'Các điểm cấp đổi, cấp lại GPLX TP Đà Nẵng',
                  showToast
                )
              }
              className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] border border-blue-200 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Sao chép link công khai</span>
            </button>

            <a
              href={subTab === 'medical' ? '/co-so-kham-chua-benh' : '/diem-cap-doi-gplx'}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Xem trang công khai</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSubTab('medical');
            }}
            className={`px-4 py-2.5 rounded-xl font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              subTab === 'medical'
                ? 'bg-[#0f2b5c] text-white shadow-xs'
                : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-blue-50'
            }`}
          >
            <Hospital className="w-4 h-4" />
            <span>1. Cơ sở khám chữa bệnh ({facilities.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSubTab('exchangePoints');
            }}
            className={`px-4 py-2.5 rounded-xl font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              subTab === 'exchangePoints'
                ? 'bg-[#991b1b] text-white shadow-xs'
                : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-red-50'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>2. Điểm cấp đổi, cấp lại GPLX ({gplxPoints.length})</span>
          </button>
        </div>
      </div>

      {/* Heading & Description Editor for Current Tab */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0b1e3d]">
            Tiêu đề & Mô tả trang{' '}
            {subTab === 'medical'
              ? 'Các cơ sở khám chữa bệnh'
              : 'Các điểm cấp đổi, cấp lại GPLX'}
          </h3>
          {isAdmin && (
            <button
              type="button"
              disabled={isSaving}
              onClick={handleResetCurrentDirectory}
              className="text-xs font-semibold text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Khôi phục danh sách mặc định</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Tiêu đề hiển thị</label>
            <input
              type="text"
              disabled={!canEdit}
              value={
                subTab === 'medical'
                  ? draftHome.medicalFacilitiesTitle || ''
                  : draftHome.gplxPointsTitle || ''
              }
              onChange={(e) =>
                setDraftHome(
                  subTab === 'medical'
                    ? { ...draftHome, medicalFacilitiesTitle: e.target.value }
                    : { ...draftHome, gplxPointsTitle: e.target.value }
                )
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900 disabled:opacity-60"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Mô tả giới thiệu mục</label>
            <textarea
              rows={2}
              disabled={!canEdit}
              value={
                subTab === 'medical'
                  ? draftHome.medicalFacilitiesSubtitle || ''
                  : draftHome.gplxPointsSubtitle || ''
              }
              onChange={(e) =>
                setDraftHome(
                  subTab === 'medical'
                    ? { ...draftHome, medicalFacilitiesSubtitle: e.target.value }
                    : { ...draftHome, gplxPointsSubtitle: e.target.value }
                )
              }
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-800 disabled:opacity-60"
            />
          </div>
        </div>

        {canEdit && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={() =>
                persistHomeUpdate(
                  draftHome,
                  'Đã lưu tiêu đề & mô tả mục tra cứu',
                  subTab === 'medical'
                    ? 'Cập nhật tiêu đề Cơ sở khám chữa bệnh'
                    : 'Cập nhật tiêu đề Điểm cấp đổi GPLX'
                )
              }
              className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu tiêu đề & mô tả'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Items Management Card (Search, Add, Edit, Reorder, Delete) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                subTab === 'medical'
                  ? 'Tìm kiếm cơ sở khám chữa bệnh...'
                  : 'Tìm kiếm điểm cấp đổi, cấp lại GPLX...'
              }
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900"
            />
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={subTab === 'medical' ? openAddFacility : openAddPoint}
              className="px-4 py-2.5 bg-[#991b1b] hover:bg-[#7f1d1d] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>
                {subTab === 'medical'
                  ? 'Thêm cơ sở khám chữa bệnh'
                  : 'Thêm điểm cấp đổi GPLX'}
              </span>
            </button>
          )}
        </div>

        {/* List View */}
        {subTab === 'medical' ? (
          filteredFacilities.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              Chưa có cơ sở khám chữa bệnh nào phù hợp.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredFacilities.map(({ item, idx }) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#0f2b5c]/40 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#0f2b5c] text-amber-300 font-bold text-[11px] tabular-nums">
                        #{idx + 1}
                      </span>
                      <strong className="text-sm text-[#0b1e3d]">{item.name}</strong>
                      {item.note && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium text-[11px]">
                          {item.note}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-700 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#991b1b] shrink-0 mt-0.5" />
                      <span>{item.address}</span>
                    </div>
                    {item.phone && (
                      <div className="text-slate-600 flex items-center gap-1.5 font-mono">
                        <Phone className="w-3.5 h-3.5 text-[#0f2b5c] shrink-0" />
                        <span>{item.phone}</span>
                      </div>
                    )}
                  </div>

                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                      <button
                        type="button"
                        disabled={idx === 0 || isSaving}
                        onClick={() => handleMoveFacility(idx, -1)}
                        className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg disabled:opacity-35 cursor-pointer"
                        title="Đưa lên"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === facilities.length - 1 || isSaving}
                        onClick={() => handleMoveFacility(idx, 1)}
                        className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg disabled:opacity-35 cursor-pointer"
                        title="Đưa xuống"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditFacility(idx)}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFacility(idx)}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#991b1b] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : filteredPoints.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            Chưa có điểm cấp đổi, cấp lại GPLX nào phù hợp.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredPoints.map(({ item, idx }) => (
              <div
                key={`${item.name}-${idx}`}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#0f2b5c]/40 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#991b1b] text-amber-300 font-bold text-[11px] tabular-nums">
                      #{idx + 1}
                    </span>
                    <strong className="text-sm text-[#0b1e3d]">{item.name}</strong>
                  </div>
                  <div className="text-slate-700 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#991b1b] shrink-0 mt-0.5" />
                    <span className="break-words">{item.address}</span>
                  </div>
                  {item.scope && <div className="text-slate-600">• {item.scope}</div>}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                    {item.phone && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-[#0f2b5c]" />
                        {item.phone}
                      </span>
                    )}
                    {item.hours && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {item.hours}
                      </span>
                    )}
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      disabled={idx === 0 || isSaving}
                      onClick={() => handleMovePoint(idx, -1)}
                      className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg disabled:opacity-35 cursor-pointer"
                      title="Đưa lên"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === gplxPoints.length - 1 || isSaving}
                      onClick={() => handleMovePoint(idx, 1)}
                      className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg disabled:opacity-35 cursor-pointer"
                      title="Đưa xuống"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditPoint(idx)}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePoint(idx)}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#991b1b] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Add / Edit Medical Facility */}
      {editingFacilityIdx !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-fadeIn">
            <div className="px-5 py-4 bg-[#0b1e3d] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingFacilityIdx === 'new'
                  ? 'Thêm cơ sở khám chữa bệnh mới (TP Đà Nẵng)'
                  : 'Chỉnh sửa cơ sở khám chữa bệnh'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingFacilityIdx(null)}
                className="p-1 text-blue-200 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFacilityModal} className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">
                  Tên bệnh viện / cơ sở khám chữa bệnh *
                </label>
                <input
                  type="text"
                  required
                  value={facilityForm.name}
                  onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                  placeholder="VD: Bệnh viện Đà Nẵng"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Địa chỉ trên địa bàn TP Đà Nẵng *</label>
                <input
                  type="text"
                  required
                  value={facilityForm.address}
                  onChange={(e) => setFacilityForm({ ...facilityForm, address: e.target.value })}
                  placeholder="VD: Số 124 Hải Phòng, phường Hải Châu, TP Đà Nẵng"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Số điện thoại</label>
                  <input
                    type="text"
                    value={facilityForm.phone || ''}
                    onChange={(e) => setFacilityForm({ ...facilityForm, phone: e.target.value })}
                    placeholder="VD: 0236.3821.118"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Ghi chú liên thông</label>
                  <input
                    type="text"
                    value={facilityForm.note || ''}
                    onChange={(e) => setFacilityForm({ ...facilityForm, note: e.target.value })}
                    placeholder="VD: Liên thông GKSK điện tử"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingFacilityIdx(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#991b1b] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Đang lưu...' : 'Lưu thông tin'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit GPLX Exchange Point */}
      {editingPointIdx !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-fadeIn">
            <div className="px-5 py-4 bg-[#991b1b] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingPointIdx === 'new'
                  ? 'Thêm điểm cấp đổi, cấp lại GPLX mới'
                  : 'Chỉnh sửa điểm cấp đổi, cấp lại GPLX'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPointIdx(null)}
                className="p-1 text-red-100 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePointModal} className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">
                  Tên điểm tiếp nhận cấp đổi / cấp lại GPLX *
                </label>
                <input
                  type="text"
                  required
                  value={pointForm.name}
                  onChange={(e) => setPointForm({ ...pointForm, name: e.target.value })}
                  placeholder="VD: Trụ sở Phòng CSGT – Cơ sở 1"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Địa chỉ hoặc Liên kết trực tuyến *</label>
                <input
                  type="text"
                  required
                  value={pointForm.address}
                  onChange={(e) => setPointForm({ ...pointForm, address: e.target.value })}
                  placeholder="VD: Số 18 Võ An Ninh, phường Hòa Xuân, TP Đà Nẵng"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Số điện thoại hỗ trợ</label>
                  <input
                    type="text"
                    value={pointForm.phone || ''}
                    onChange={(e) => setPointForm({ ...pointForm, phone: e.target.value })}
                    placeholder="VD: 0236.3821.306"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Thời gian tiếp nhận</label>
                  <input
                    type="text"
                    value={pointForm.hours || ''}
                    onChange={(e) => setPointForm({ ...pointForm, hours: e.target.value })}
                    placeholder="VD: T2–T6 & sáng T7"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Phạm vi giải quyết thủ tục</label>
                <textarea
                  rows={2}
                  value={pointForm.scope || ''}
                  onChange={(e) => setPointForm({ ...pointForm, scope: e.target.value })}
                  placeholder="VD: Tiếp nhận hồ sơ cấp đổi, cấp lại GPLX, chụp ảnh trực tiếp & đối soát dữ liệu"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPointIdx(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Đang lưu...' : 'Lưu thông tin'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
