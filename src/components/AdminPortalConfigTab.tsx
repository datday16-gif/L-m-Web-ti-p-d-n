import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardList,
  Compass,
  Edit3,
  Home,
  Image as ImageIcon,
  Layout,
  MapPin,
  PanelBottom,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AdminUser,
  BannerHeroSlide,
  OverdueTierConfig,
  PageBannerCopy,
  PortalConfig,
  PortalPageBannersConfig,
  Procedure,
  WizardSituationCase,
} from '../types';
import {
  resetAdminPortalConfig,
  updateAdminPortalConfig,
  uploadAdminFiles,
} from '../services/api';
import {
  resetPortalConfigSectionInFirestore,
  savePortalConfigToFirestore,
} from '../services/firestorePortal';
import { useToast } from './ToastProvider';

export type ConfigSubTab =
  | 'header'
  | 'banner'
  | 'home'
  | 'proceduresSection'
  | 'wizardAndExtra'
  | 'contact'
  | 'footer';

interface AdminPortalConfigTabProps {
  config: PortalConfig;
  procedures: Procedure[];
  officer: AdminUser;
  authMode?: 'firebase' | 'passcode';
  canEdit: boolean;
  isAdmin: boolean;
  initialSubTab?: ConfigSubTab;
  visibleSubTabs?: ConfigSubTab[];
  sectionTitle?: string;
  sectionSubtitle?: string;
  onConfigSaved: (next: PortalConfig) => void;
  openConfirm: (opts: {
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'warning';
    action: () => Promise<void>;
  }) => void;
}

const PAGE_BANNER_LABELS: Array<{ key: keyof PortalPageBannersConfig; label: string }> = [
  { key: 'articles', label: 'Trang Bài viết & Thông báo' },
  { key: 'procedures', label: 'Trang Danh mục Thủ tục GPLX' },
  { key: 'wizard', label: 'Trang Tra cứu theo tình huống' },
  { key: 'legal', label: 'Trang Văn bản pháp luật' },
  { key: 'faqs', label: 'Trang Hỏi đáp thường gặp' },
  { key: 'contact', label: 'Trang Liên hệ & Trụ sở' },
];

export const AdminPortalConfigTab: React.FC<AdminPortalConfigTabProps> = ({
  config,
  procedures,
  officer,
  authMode = 'firebase',
  canEdit,
  isAdmin,
  initialSubTab,
  visibleSubTabs,
  sectionTitle,
  sectionSubtitle,
  onConfigSaved,
  openConfirm,
}) => {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<ConfigSubTab>(
    initialSubTab || visibleSubTabs?.[0] || 'header'
  );
  const [draft, setDraft] = useState<PortalConfig>(() => JSON.parse(JSON.stringify(config)));
  const [isSavingSection, setIsSavingSection] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(config)));
  }, [config]);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    } else if (visibleSubTabs && visibleSubTabs.length > 0 && !visibleSubTabs.includes(subTab)) {
      setSubTab(visibleSubTabs[0]);
    }
  }, [initialSubTab, visibleSubTabs, subTab]);

  const handleSaveSection = async (
    payload: Partial<PortalConfig>,
    sectionLabel: string
  ) => {
    if (!canEdit || isSavingSection) return;
    setIsSavingSection(true);
    try {
      const normalizedPayload = { ...payload };
      if (normalizedPayload.banner) {
        const slides = (normalizedPayload.banner.heroSlides || []).filter((s) => s.url.trim());
        const firstSlide = slides[0];
        normalizedPayload.banner = {
          ...normalizedPayload.banner,
          heroSlides: slides,
          heroPhotoUrl: firstSlide ? firstSlide.url : normalizedPayload.banner.heroPhotoUrl,
          heroPhotoBadge: firstSlide?.badge ?? normalizedPayload.banner.heroPhotoBadge,
          heroPhotoCaption: firstSlide?.caption ?? normalizedPayload.banner.heroPhotoCaption,
        };
      }
      const updated =
        authMode === 'passcode'
          ? await updateAdminPortalConfig(normalizedPayload, sectionLabel)
          : await savePortalConfigToFirestore(normalizedPayload, draft, officer, sectionLabel);
      onConfigSaved(updated);
      showToast(
        'success',
        `Đã lưu cấu hình ${sectionLabel}`,
        authMode === 'passcode'
          ? 'Mọi thay đổi đã được lưu và áp dụng ngay lên Cổng Người dân.'
          : 'Mọi thay đổi đã được đồng bộ ngay lên Cloud Firestore & Cổng Người dân.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu cấu hình cổng.';
      showToast('error', 'Lưu cấu hình thất bại', msg);
    } finally {
      setIsSavingSection(false);
    }
  };

  const handleResetSection = (section: keyof PortalConfig, label: string) => {
    if (!isAdmin) return;
    openConfirm({
      title: `Khôi phục mặc định: ${label}`,
      message: `Đồng chí có chắc chắn muốn khôi phục phân khu "${label}" về nội dung chuẩn mặc định ban đầu không?`,
      confirmLabel: 'Khôi phục mặc định',
      variant: 'warning',
      action: async () => {
        try {
          const updated =
            authMode === 'passcode'
              ? await resetAdminPortalConfig(section)
              : await resetPortalConfigSectionInFirestore(draft, officer, section);
          onConfigSaved(updated);
          showToast('success', `Đã khôi phục mặc định ${label}`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể khôi phục cấu hình mặc định.';
          showToast('error', 'Khôi phục thất bại', msg);
        }
      },
    });
  };

  const handleResetAllConfig = () => {
    if (!isAdmin) return;
    openConfirm({
      title: 'Khôi phục toàn bộ cấu hình Cổng Người dân',
      message:
        'Thao tác này sẽ đặt lại toàn bộ Đầu trang, Banner, Trang chủ, Tiêu đề các trang, Liên hệ & Trụ sở và Chân trang về nguyên trạng chuẩn của CSGT Đà Nẵng.',
      confirmLabel: 'Khôi phục toàn bộ',
      variant: 'warning',
      action: async () => {
        try {
          const updated =
            authMode === 'passcode'
              ? await resetAdminPortalConfig()
              : await resetPortalConfigSectionInFirestore(draft, officer);
          onConfigSaved(updated);
          showToast('success', 'Đã khôi phục toàn bộ cấu hình Cổng về mặc định');
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể khôi phục toàn bộ cấu hình.';
          showToast('error', 'Khôi phục thất bại', msg);
        }
      },
    });
  };

  const handleImageUpload = async (
    fieldKey: string,
    fileList: FileList | null,
    onDone: (url: string) => void
  ) => {
    if (!canEdit || !fileList || fileList.length === 0) return;
    setUploadingField(fieldKey);
    try {
      const uploaded = await uploadAdminFiles([fileList[0]]);
      const file = uploaded[0];
      if (!file || file.kind !== 'image') {
        showToast('warning', 'Định dạng không hợp lệ', 'Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP).');
        return;
      }
      onDone(file.url);
      showToast('success', 'Đã tải hình ảnh mới', 'Nhớ nhấn "Lưu phân khu này" để áp dụng ra Cổng Người dân.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải hình ảnh lên máy chủ.';
      showToast('error', 'Tải ảnh thất bại', msg);
    } finally {
      setUploadingField(null);
    }
  };

  const handleMultipleHeroSlidesUpload = async (fileList: FileList | null) => {
    if (!canEdit || !fileList || fileList.length === 0) return;
    setUploadingField('heroSlides');
    try {
      const uploaded = await uploadAdminFiles(fileList);
      const imageFiles = uploaded.filter((f) => f.kind === 'image');
      if (imageFiles.length === 0) {
        showToast('warning', 'Định dạng không hợp lệ', 'Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP).');
        return;
      }
      setDraft((prev) => {
        const existingSlides: BannerHeroSlide[] =
          prev.banner.heroSlides && prev.banner.heroSlides.length > 0
            ? prev.banner.heroSlides
            : prev.banner.heroPhotoUrl
              ? [
                  {
                    id: 'slide-default-1',
                    url: prev.banner.heroPhotoUrl,
                    badge: prev.banner.heroPhotoBadge,
                    caption: prev.banner.heroPhotoCaption,
                  },
                ]
              : [];
        const appended: BannerHeroSlide[] = imageFiles.map((f, idx) => ({
          id: `slide-${Date.now()}-${idx}`,
          url: f.url,
          badge: prev.banner.heroPhotoBadge || 'Phục vụ nhân dân tận tình, chu đáo',
          caption: f.originalName.replace(/\.[^/.]+$/, '') || prev.banner.heroPhotoCaption,
        }));
        const nextSlides = [...existingSlides, ...appended];
        return {
          ...prev,
          banner: {
            ...prev.banner,
            heroSlides: nextSlides,
            heroPhotoUrl: nextSlides[0]?.url || prev.banner.heroPhotoUrl,
          },
        };
      });
      showToast(
        'success',
        `Đã tải lên ${imageFiles.length} ảnh vào trình chiếu Banner`,
        'Nhấn "Lưu Banner & Hình ảnh" ở cuối mục để cập nhật ra Cổng Người dân.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải danh sách hình ảnh lên máy chủ.';
      showToast('error', 'Tải ảnh thất bại', msg);
    } finally {
      setUploadingField(null);
    }
  };

  const updatePageBannerField = (
    pageKey: keyof PortalPageBannersConfig,
    field: keyof PageBannerCopy,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      pageBanners: {
        ...prev.pageBanners,
        [pageKey]: {
          ...prev.pageBanners[pageKey],
          [field]: value,
        },
      },
    }));
  };

  const allSubTabs: Array<{ id: ConfigSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'header', label: 'Đầu trang & Menu', icon: Layout },
    { id: 'banner', label: 'Banner & Hình ảnh', icon: ImageIcon },
    { id: 'home', label: 'Trang chủ & Tiêu đề trang', icon: Home },
    { id: 'proceduresSection', label: 'Mục Thủ tục GPLX', icon: ClipboardList },
    { id: 'wizardAndExtra', label: 'Tra cứu & Các trang khác', icon: Compass },
    { id: 'contact', label: 'Liên hệ & Trụ sở', icon: MapPin },
    { id: 'footer', label: 'Chân trang & Liên kết', icon: PanelBottom },
  ];

  const subTabs = visibleSubTabs
    ? allSubTabs.filter((t) => visibleSubTabs.includes(t.id))
    : allSubTabs;

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
            {sectionTitle || 'Quản trị toàn bộ nội dung & giao diện Cổng Người dân'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {sectionSubtitle ||
              'Chỉnh sửa trực tiếp văn bản hiển thị, hình ảnh minh họa, địa chỉ trụ sở và liên kết VNeTraffic.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleResetAllConfig}
            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục toàn bộ Cổng mặc định</span>
          </button>
        )}
      </div>

      {/* Sub-navigation */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-1.5 text-xs">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* SUBTAB 1: HEADER & NAVIGATION */}
      {/* ================================================================= */}
      {subTab === 'header' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tên cơ quan cấp trên (Dòng trên cùng)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.header.orgName}
                onChange={(e) =>
                  setDraft({ ...draft, header: { ...draft.header, orgName: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tên đơn vị trực thuộc (Thanh trên)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.header.unitName}
                onChange={(e) =>
                  setDraft({ ...draft, header: { ...draft.header, unitName: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tiêu đề thương hiệu chính (Header)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.header.brandTitle}
                onChange={(e) =>
                  setDraft({ ...draft, header: { ...draft.header, brandTitle: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Phụ đề thương hiệu (Header)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.header.brandSubtitle}
                onChange={(e) =>
                  setDraft({ ...draft, header: { ...draft.header, brandSubtitle: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Số Hotline trực ban (Header)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.header.hotline}
                onChange={(e) =>
                  setDraft({ ...draft, header: { ...draft.header, hotline: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono tabular-nums disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Biểu trưng / Logo đơn vị</label>
              <div className="flex items-center gap-3">
                <img
                  src={draft.header.logoUrl}
                  alt="Logo"
                  className="w-11 h-11 rounded-lg object-contain border border-slate-200 bg-slate-50 p-1 shrink-0"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.header.logoUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, header: { ...draft.header, logoUrl: e.target.value } })
                  }
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-[11px] disabled:opacity-60"
                />
                {canEdit && (
                  <label className="px-3 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white rounded-xl font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'logoUrl' ? 'Đang tải...' : 'Tải ảnh'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload('logoUrl', e.target.files, (url) =>
                          setDraft((prev) => ({
                            ...prev,
                            header: { ...prev.header, logoUrl: url },
                          }))
                        )
                      }
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="font-bold text-sm text-[#0b1e3d]">Nhãn hiển thị trên thanh điều hướng (Menu chính)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { key: 'home', label: 'Mục Trang chủ' },
                { key: 'articles', label: 'Mục Bài viết & Thông báo' },
                { key: 'procedures', label: 'Mục Thủ tục GPLX' },
                { key: 'wizard', label: 'Mục Tra cứu tình huống' },
                { key: 'legal', label: 'Mục Văn bản pháp luật' },
                { key: 'faqs', label: 'Mục Hỏi đáp' },
                { key: 'contact', label: 'Mục Liên hệ' },
              ].map((nav) => {
                const k = nav.key as keyof PortalConfig['header']['navLabels'];
                return (
                  <div key={k} className="space-y-1">
                    <label className="font-semibold text-slate-600 block">{nav.label}</label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={draft.header.navLabels[k]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          header: {
                            ...draft.header,
                            navLabels: { ...draft.header.navLabels, [k]: e.target.value },
                          },
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 disabled:opacity-60"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => handleResetSection('header', 'Đầu trang & Menu')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục mặc định phân khu này</span>
              </button>
            ) : (
              <div />
            )}

            {canEdit && (
              <button
                type="button"
                disabled={isSavingSection}
                onClick={() => handleSaveSection({ header: draft.header }, 'Đầu trang & Menu')}
                className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Đầu trang & Menu'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 2: BANNER HERO & IMAGES */}
      {/* ================================================================= */}
      {subTab === 'banner' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block">Dòng huy hiệu đầu Banner</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.banner.badgeText}
                onChange={(e) =>
                  setDraft({ ...draft, banner: { ...draft.banner, badgeText: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tiêu đề chính (Phần trắng)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.banner.titlePrefix}
                onChange={(e) =>
                  setDraft({ ...draft, banner: { ...draft.banner, titlePrefix: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tiêu đề nhấn mạnh (Màu vàng)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.banner.titleHighlight}
                onChange={(e) =>
                  setDraft({ ...draft, banner: { ...draft.banner, titleHighlight: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block">Đoạn giới thiệu Banner</label>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={draft.banner.description}
                onChange={(e) =>
                  setDraft({ ...draft, banner: { ...draft.banner, description: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Chữ gợi ý ô tìm kiếm</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.banner.searchPlaceholder}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    banner: { ...draft.banner, searchPlaceholder: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Nút kêu gọi tra cứu tình huống</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.banner.wizardCtaText}
                onChange={(e) =>
                  setDraft({ ...draft, banner: { ...draft.banner, wizardCtaText: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>
          </div>

          {/* Image Uploads for Hero */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="font-bold text-[#0b1e3d]">Ảnh nền Banner toàn trang</div>
              <div className="aspect-16/7 rounded-xl overflow-hidden border border-slate-300 bg-slate-900">
                <img
                  src={draft.banner.backgroundImageUrl}
                  alt="Ảnh nền banner"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.banner.backgroundImageUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      banner: { ...draft.banner, backgroundImageUrl: e.target.value },
                    })
                  }
                  className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-2 font-mono text-[11px]"
                />
                {canEdit && (
                  <label className="px-3 py-2 bg-[#0f2b5c] text-white rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'bannerBg' ? 'Đang tải...' : 'Tải ảnh nền'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload('bannerBg', e.target.files, (url) =>
                          setDraft((prev) => ({
                            ...prev,
                            banner: { ...prev.banner, backgroundImageUrl: url },
                          }))
                        )
                      }
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#0b1e3d]">
                    Trình chiếu nhiều ảnh minh họa Banner ({(draft.banner.heroSlides || []).length} ảnh)
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Có thể tải nhiều ảnh cùng lúc để chạy trình chiếu tự động trên Banner trang chủ.
                  </p>
                </div>

                {canEdit && (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3 py-1.5 bg-[#991b1b] hover:bg-red-800 text-white rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingField === 'heroSlides' ? 'Đang tải...' : 'Tải nhiều ảnh'}</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleMultipleHeroSlidesUpload(e.target.files)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const existing = draft.banner.heroSlides || [];
                        setDraft({
                          ...draft,
                          banner: {
                            ...draft.banner,
                            heroSlides: [
                              ...existing,
                              {
                                id: `slide-${Date.now()}`,
                                url: '',
                                badge: draft.banner.heroPhotoBadge || 'Phục vụ nhân dân tận tình, chu đáo',
                                caption: 'Hoạt động tiếp nhận hồ sơ GPLX Phòng CSGT Đà Nẵng',
                              },
                            ],
                          },
                        });
                      }}
                      className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-[#0f2b5c] border border-slate-300 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm URL</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {(draft.banner.heroSlides || []).map((slide, sIdx) => {
                  const slidesList = draft.banner.heroSlides || [];
                  return (
                    <div
                      key={slide.id || sIdx}
                      className="p-3 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-14 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                          {slide.url ? (
                            <img
                              src={slide.url}
                              alt={slide.caption || `Ảnh ${sIdx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                              Trống
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#0f2b5c]">
                              Ảnh #{sIdx + 1}
                            </span>
                            {canEdit && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={sIdx === 0}
                                  onClick={() => {
                                    const next = [...slidesList];
                                    const [moved] = next.splice(sIdx, 1);
                                    next.splice(sIdx - 1, 0, moved);
                                    setDraft({ ...draft, banner: { ...draft.banner, heroSlides: next } });
                                  }}
                                  className="p-1 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                                  title="Đưa lên trước"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={sIdx === slidesList.length - 1}
                                  onClick={() => {
                                    const next = [...slidesList];
                                    const [moved] = next.splice(sIdx, 1);
                                    next.splice(sIdx + 1, 0, moved);
                                    setDraft({ ...draft, banner: { ...draft.banner, heroSlides: next } });
                                  }}
                                  className="p-1 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                                  title="Đưa xuống sau"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={slidesList.length <= 1}
                                  onClick={() => {
                                    const next = slidesList.filter((_, i) => i !== sIdx);
                                    setDraft({ ...draft, banner: { ...draft.banner, heroSlides: next } });
                                  }}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded disabled:opacity-30 cursor-pointer"
                                  title="Xóa ảnh khỏi trình chiếu"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={slide.url}
                            onChange={(e) => {
                              const next = [...slidesList];
                              next[sIdx] = { ...next[sIdx], url: e.target.value };
                              setDraft({ ...draft, banner: { ...draft.banner, heroSlides: next } });
                            }}
                            placeholder="Đường dẫn ảnh (URL)..."
                            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={slide.badge || ''}
                          onChange={(e) => {
                            const next = [...slidesList];
                            next[sIdx] = { ...next[sIdx], badge: e.target.value };
                            setDraft({ ...draft, banner: { ...draft.banner, heroSlides: next } });
                          }}
                          placeholder="Nhãn nhỏ trên ảnh..."
                          className="bg-slate-50 border border-slate-300 rounded-lg p-2"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={slide.caption || ''}
                          onChange={(e) => {
                            const next = [...slidesList];
                            next[sIdx] = { ...next[sIdx], caption: e.target.value };
                            setDraft({ ...draft, banner: { ...draft.banner, heroSlides: next } });
                          }}
                          placeholder="Chú thích ảnh..."
                          className="bg-slate-50 border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Search Tags */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0b1e3d]">Từ khóa tìm kiếm nhanh dưới thanh Search</h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      banner: {
                        ...draft.banner,
                        quickSearchTags: [
                          ...draft.banner.quickSearchTags,
                          { label: 'Từ khóa mới', query: '' },
                        ],
                      },
                    })
                  }
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm từ khóa</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {draft.banner.quickSearchTags.map((tag, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={tag.label}
                    onChange={(e) => {
                      const next = [...draft.banner.quickSearchTags];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({ ...draft, banner: { ...draft.banner, quickSearchTags: next } });
                    }}
                    placeholder="Nhãn nút..."
                    className="flex-1 bg-white border border-slate-300 rounded-lg p-2"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={tag.query}
                    onChange={(e) => {
                      const next = [...draft.banner.quickSearchTags];
                      next[idx] = { ...next[idx], query: e.target.value };
                      setDraft({ ...draft, banner: { ...draft.banner, quickSearchTags: next } });
                    }}
                    placeholder="Từ khóa tìm..."
                    className="w-40 bg-white border border-slate-300 rounded-lg p-2"
                  />
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = draft.banner.quickSearchTags.filter((_, i) => i !== idx);
                        setDraft({ ...draft, banner: { ...draft.banner, quickSearchTags: next } });
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Highlight Cards & VNeTraffic Card */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            {draft.banner.highlightCards.map((card, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="font-bold text-[#0b1e3d]">Thẻ nổi bật #{idx + 1}</div>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={card.title}
                  onChange={(e) => {
                    const next = [...draft.banner.highlightCards];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setDraft({ ...draft, banner: { ...draft.banner, highlightCards: next } });
                  }}
                  placeholder="Tiêu đề thẻ"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 font-semibold"
                />
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={card.description}
                  onChange={(e) => {
                    const next = [...draft.banner.highlightCards];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setDraft({ ...draft, banner: { ...draft.banner, highlightCards: next } });
                  }}
                  placeholder="Mô tả ngắn"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2"
                />
                <select
                  disabled={!canEdit}
                  value={card.procedureSlug}
                  onChange={(e) => {
                    const next = [...draft.banner.highlightCards];
                    next[idx] = { ...next[idx], procedureSlug: e.target.value };
                    setDraft({ ...draft, banner: { ...draft.banner, highlightCards: next } });
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2"
                >
                  {procedures.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2.5">
              <div className="font-bold text-amber-950">Thẻ VNeTraffic (Kiểm tra vi phạm & điểm GPLX)</div>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.banner.vnetrafficCard.title}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    banner: {
                      ...draft.banner,
                      vnetrafficCard: { ...draft.banner.vnetrafficCard, title: e.target.value },
                    },
                  })
                }
                className="w-full bg-white border border-amber-300 rounded-lg p-2 font-semibold"
              />
              <textarea
                rows={2}
                disabled={!canEdit}
                value={draft.banner.vnetrafficCard.description}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    banner: {
                      ...draft.banner,
                      vnetrafficCard: { ...draft.banner.vnetrafficCard, description: e.target.value },
                    },
                  })
                }
                className="w-full bg-white border border-amber-300 rounded-lg p-2"
              />
              <input
                type="url"
                disabled={!canEdit}
                value={draft.banner.vnetrafficCard.url}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    banner: {
                      ...draft.banner,
                      vnetrafficCard: { ...draft.banner.vnetrafficCard, url: e.target.value },
                    },
                  })
                }
                className="w-full bg-white border border-amber-300 rounded-lg p-2 font-mono text-[11px]"
              />
            </div>
          </div>

          {/* 4 Trust Items */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="font-bold text-sm text-[#0b1e3d]">4 chỉ số cam kết chân Banner</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {draft.banner.trustItems.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={item.title}
                    onChange={(e) => {
                      const next = [...draft.banner.trustItems];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDraft({ ...draft, banner: { ...draft.banner, trustItems: next } });
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={item.subtitle}
                    onChange={(e) => {
                      const next = [...draft.banner.trustItems];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setDraft({ ...draft, banner: { ...draft.banner, trustItems: next } });
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => handleResetSection('banner', 'Banner & Hình ảnh')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục mặc định phân khu này</span>
              </button>
            ) : (
              <div />
            )}

            {canEdit && (
              <button
                type="button"
                disabled={isSavingSection}
                onClick={() => handleSaveSection({ banner: draft.banner }, 'Banner & Hình ảnh')}
                className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Banner & Hình ảnh'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 3: HOME SECTIONS & SUB-PAGE BANNERS */}
      {/* ================================================================= */}
      {subTab === 'home' && (
        <div className="space-y-6 text-xs">
          {/* Home Blocks */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#0b1e3d]">
                Nội dung các khối hiển thị trên Trang chủ
              </h3>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleResetSection('home', 'Khối Trang chủ')}
                  className="text-xs font-semibold text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục khối Trang chủ</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Tiêu đề khối Bài viết (Trang chủ)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.articlesKicker}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, articlesKicker: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Thông báo khi chưa có bài viết</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.articlesEmptyTitle}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, articlesEmptyTitle: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Mô tả khi chưa có bài viết</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.articlesEmptyDesc}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, articlesEmptyDesc: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Nhãn nhỏ khối Thủ tục</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.proceduresKicker}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, proceduresKicker: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Tiêu đề khối Thủ tục</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.proceduresHeading}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, proceduresHeading: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Mô tả phụ khối Thủ tục</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.proceduresSubtitle}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, proceduresSubtitle: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Huy hiệu khối Tra cứu thông minh</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.smartCtaBadge}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, smartCtaBadge: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Tiêu đề CTA (Trắng)</label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={draft.home.smartCtaHeading}
                    onChange={(e) =>
                      setDraft({ ...draft, home: { ...draft.home, smartCtaHeading: e.target.value } })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block">Tiêu đề CTA (Vàng)</label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={draft.home.smartCtaHighlight}
                    onChange={(e) =>
                      setDraft({ ...draft, home: { ...draft.home, smartCtaHighlight: e.target.value } })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="font-bold text-slate-700 block">Mô tả khối Tra cứu thông minh</label>
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.home.smartCtaDesc}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, smartCtaDesc: e.target.value } })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.smartCtaBtnWizard}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, smartCtaBtnWizard: e.target.value } })
                  }
                  placeholder="Nút Tra cứu tình huống"
                  className="bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.smartCtaBtnCalc}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, smartCtaBtnCalc: e.target.value } })
                  }
                  placeholder="Nút Tính quá hạn"
                  className="bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.smartCtaBtnVneTraffic}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, smartCtaBtnVneTraffic: e.target.value } })
                  }
                  placeholder="Nút VNeTraffic"
                  className="bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700 block">Liên kết VNeTraffic khối Tra cứu thông minh</label>
                <input
                  type="url"
                  disabled={!canEdit}
                  value={draft.home.smartCtaVneTrafficUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, smartCtaVneTrafficUrl: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Danh sách cơ sở khám chữa bệnh & điểm cấp đổi, cấp lại GPLX trên địa bàn TP Đà Nẵng */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#0b1e3d]">
                    Cơ sở khám chữa bệnh tại TP Đà Nẵng ({(draft.home.medicalFacilities || []).length})
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          home: {
                            ...draft.home,
                            medicalFacilities: [
                              ...(draft.home.medicalFacilities || []),
                              { name: '', address: '', phone: '', note: '' },
                            ],
                          },
                        })
                      }
                      className="px-2.5 py-1 bg-[#0f2b5c] text-white rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm cơ sở</span>
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.medicalFacilitiesTitle || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, medicalFacilitiesTitle: e.target.value },
                    })
                  }
                  placeholder="Tiêu đề mục cơ sở khám chữa bệnh"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                />
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.home.medicalFacilitiesSubtitle || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, medicalFacilitiesSubtitle: e.target.value },
                    })
                  }
                  placeholder="Mô tả ngắn"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2"
                />

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {(draft.home.medicalFacilities || []).map((fac, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[11px] text-[#0f2b5c]">Cơ sở #{idx + 1}</span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                home: {
                                  ...draft.home,
                                  medicalFacilities: (draft.home.medicalFacilities || []).filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              })
                            }
                            className="text-red-600 hover:bg-red-50 p-1 rounded cursor-pointer"
                            title="Xóa cơ sở này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={fac.name}
                        onChange={(e) => {
                          const next = [...(draft.home.medicalFacilities || [])];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setDraft({ ...draft, home: { ...draft.home, medicalFacilities: next } });
                        }}
                        placeholder="Tên bệnh viện / cơ sở y tế"
                        className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-semibold"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={fac.address}
                        onChange={(e) => {
                          const next = [...(draft.home.medicalFacilities || [])];
                          next[idx] = { ...next[idx], address: e.target.value };
                          setDraft({ ...draft, home: { ...draft.home, medicalFacilities: next } });
                        }}
                        placeholder="Địa chỉ"
                        className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={fac.phone || ''}
                          onChange={(e) => {
                            const next = [...(draft.home.medicalFacilities || [])];
                            next[idx] = { ...next[idx], phone: e.target.value };
                            setDraft({ ...draft, home: { ...draft.home, medicalFacilities: next } });
                          }}
                          placeholder="Số điện thoại"
                          className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={fac.note || ''}
                          onChange={(e) => {
                            const next = [...(draft.home.medicalFacilities || [])];
                            next[idx] = { ...next[idx], note: e.target.value };
                            setDraft({ ...draft, home: { ...draft.home, medicalFacilities: next } });
                          }}
                          placeholder="Ghi chú (VD: Liên thông GKSK điện tử)"
                          className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#0b1e3d]">
                    Điểm cấp đổi, cấp lại GPLX tại TP Đà Nẵng ({(draft.home.gplxPoints || []).length})
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          home: {
                            ...draft.home,
                            gplxPoints: [
                              ...(draft.home.gplxPoints || []),
                              { name: '', address: '', phone: '0236.3821.306', hours: '', scope: '' },
                            ],
                          },
                        })
                      }
                      className="px-2.5 py-1 bg-[#0f2b5c] text-white rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm điểm</span>
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.gplxPointsTitle || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, gplxPointsTitle: e.target.value },
                    })
                  }
                  placeholder="Tiêu đề mục điểm cấp đổi GPLX"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                />
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.home.gplxPointsSubtitle || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, gplxPointsSubtitle: e.target.value },
                    })
                  }
                  placeholder="Mô tả ngắn"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2"
                />

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {(draft.home.gplxPoints || []).map((pt, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[11px] text-[#0f2b5c]">Điểm tiếp nhận #{idx + 1}</span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                home: {
                                  ...draft.home,
                                  gplxPoints: (draft.home.gplxPoints || []).filter((_, i) => i !== idx),
                                },
                              })
                            }
                            className="text-red-600 hover:bg-red-50 p-1 rounded cursor-pointer"
                            title="Xóa điểm này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={pt.name}
                        onChange={(e) => {
                          const next = [...(draft.home.gplxPoints || [])];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setDraft({ ...draft, home: { ...draft.home, gplxPoints: next } });
                        }}
                        placeholder="Tên điểm tiếp nhận"
                        className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-semibold"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={pt.address}
                        onChange={(e) => {
                          const next = [...(draft.home.gplxPoints || [])];
                          next[idx] = { ...next[idx], address: e.target.value };
                          setDraft({ ...draft, home: { ...draft.home, gplxPoints: next } });
                        }}
                        placeholder="Địa chỉ hoặc URL trực tuyến"
                        className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={pt.phone || ''}
                          onChange={(e) => {
                            const next = [...(draft.home.gplxPoints || [])];
                            next[idx] = { ...next[idx], phone: e.target.value };
                            setDraft({ ...draft, home: { ...draft.home, gplxPoints: next } });
                          }}
                          placeholder="Điện thoại"
                          className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={pt.hours || ''}
                          onChange={(e) => {
                            const next = [...(draft.home.gplxPoints || [])];
                            next[idx] = { ...next[idx], hours: e.target.value };
                            setDraft({ ...draft, home: { ...draft.home, gplxPoints: next } });
                          }}
                          placeholder="Giờ tiếp nhận"
                          className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                        />
                      </div>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={pt.scope || ''}
                        onChange={(e) => {
                          const next = [...(draft.home.gplxPoints || [])];
                          next[idx] = { ...next[idx], scope: e.target.value };
                          setDraft({ ...draft, home: { ...draft.home, gplxPoints: next } });
                        }}
                        placeholder="Phạm vi tiếp nhận (VD: Cấp đổi, cấp lại GPLX...)"
                        className="w-full bg-slate-50 border border-slate-300 rounded p-1.5"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-3 border-t border-slate-100">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-[#0b1e3d]">Thẻ Căn cứ pháp lý</div>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.legalCardTitle}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, legalCardTitle: e.target.value } })
                  }
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.home.legalCardLinkText}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, legalCardLinkText: e.target.value } })
                  }
                  className="w-full bg-white border border-slate-300 rounded-lg p-2"
                />
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.home.legalCardDesc}
                  onChange={(e) =>
                    setDraft({ ...draft, home: { ...draft.home, legalCardDesc: e.target.value } })
                  }
                  className="w-full bg-white border border-slate-300 rounded-lg p-2"
                />
              </div>
            </div>
          </div>

          {/* Sub-page Banners */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#0b1e3d]">
                Tiêu đề & Mô tả đầu của 6 trang chức năng
              </h3>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleResetSection('pageBanners', 'Tiêu đề các trang')}
                  className="text-xs font-semibold text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục tiêu đề các trang</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PAGE_BANNER_LABELS.map(({ key, label }) => {
                const pb = draft.pageBanners[key];
                return (
                  <div key={key} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="font-bold text-[#0f2b5c]">{label}</div>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={pb.badge}
                      onChange={(e) => updatePageBannerField(key, 'badge', e.target.value)}
                      placeholder="Huy hiệu đầu trang"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={pb.title}
                        onChange={(e) => updatePageBannerField(key, 'title', e.target.value)}
                        placeholder="Tiêu đề (Trắng)"
                        className="bg-white border border-slate-300 rounded-lg p-2 font-bold"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={pb.titleHighlight}
                        onChange={(e) => updatePageBannerField(key, 'titleHighlight', e.target.value)}
                        placeholder="Nhấn mạnh (Vàng)"
                        className="bg-white border border-slate-300 rounded-lg p-2 font-bold"
                      />
                    </div>
                    <textarea
                      rows={2}
                      disabled={!canEdit}
                      value={pb.description}
                      onChange={(e) => updatePageBannerField(key, 'description', e.target.value)}
                      placeholder="Đoạn mô tả trang"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2"
                    />
                  </div>
                );
              })}
            </div>

            {canEdit && (
              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  disabled={isSavingSection}
                  onClick={() =>
                    handleSaveSection(
                      { home: draft.home, pageBanners: draft.pageBanners },
                      'Trang chủ & Tiêu đề các trang'
                    )
                  }
                  className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Trang chủ & Tiêu đề trang'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 5: CONTACT & RECEPTION BRANCHES */}
      {/* ================================================================= */}
      {subTab === 'contact' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 md:col-span-2">
              <div className="font-bold text-[#0b1e3d]">Ảnh Banner trang Liên hệ & Trụ sở</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="aspect-16/9 rounded-xl overflow-hidden border border-slate-300 bg-slate-900">
                  <img
                    src={draft.contact.civicImageUrl}
                    alt="Ảnh trang liên hệ"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-2 space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={draft.contact.civicImageUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, civicImageUrl: e.target.value },
                        })
                      }
                      className="flex-1 bg-white border border-slate-300 rounded-lg p-2 font-mono text-[11px]"
                    />
                    {canEdit && (
                      <label className="px-3 py-2 bg-[#0f2b5c] text-white rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingField === 'civicImage' ? 'Đang tải...' : 'Tải ảnh'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload('civicImage', e.target.files, (url) =>
                              setDraft((prev) => ({
                                ...prev,
                                contact: { ...prev.contact, civicImageUrl: url },
                              }))
                            )
                          }
                        />
                      </label>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={draft.contact.civicKicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, civicKicker: e.target.value },
                      })
                    }
                    placeholder="Khẩu hiệu trên ảnh..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={draft.contact.civicCaption}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, civicCaption: e.target.value },
                      })
                    }
                    placeholder="Cam kết phục vụ..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Reception Branches */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0b1e3d]">Danh sách Cơ sở tiếp nhận hồ sơ</h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      contact: {
                        ...draft.contact,
                        branches: [
                          ...draft.contact.branches,
                          {
                            title: 'Điểm Tiếp nhận hồ sơ mới',
                            address: '',
                            role: '',
                            phone: '0236.3821.306',
                            time: 'Thứ Hai – Thứ Sáu (Sáng: 07h30 – 11h30 | Chiều: 13h00 – 17h00)',
                            isMain: false,
                          },
                        ],
                      },
                    })
                  }
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm cơ sở tiếp nhận</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.contact.branches.map((br, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={!canEdit}
                        checked={br.isMain}
                        onChange={(e) => {
                          const next = [...draft.contact.branches];
                          next[idx] = { ...next[idx], isMain: e.target.checked };
                          setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                        }}
                        className="w-4 h-4 accent-[#0f2b5c]"
                      />
                      <span>Đánh dấu là Trụ sở chính</span>
                    </label>
                    {canEdit && draft.contact.branches.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = draft.contact.branches.filter((_, i) => i !== idx);
                          setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={br.title}
                    onChange={(e) => {
                      const next = [...draft.contact.branches];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                    }}
                    placeholder="Tên cơ sở..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={br.address}
                    onChange={(e) => {
                      const next = [...draft.contact.branches];
                      next[idx] = { ...next[idx], address: e.target.value };
                      setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                    }}
                    placeholder="Địa chỉ đầy đủ..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2"
                  />
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={br.role}
                    onChange={(e) => {
                      const next = [...draft.contact.branches];
                      next[idx] = { ...next[idx], role: e.target.value };
                      setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                    }}
                    placeholder="Chức năng tiếp nhận..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={br.phone}
                      onChange={(e) => {
                        const next = [...draft.contact.branches];
                        next[idx] = { ...next[idx], phone: e.target.value };
                        setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                      }}
                      placeholder="Số điện thoại..."
                      className="bg-white border border-slate-300 rounded-lg p-2 font-mono tabular-nums"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={br.time}
                      onChange={(e) => {
                        const next = [...draft.contact.branches];
                        next[idx] = { ...next[idx], time: e.target.value };
                        setDraft({ ...draft, contact: { ...draft.contact, branches: next } });
                      }}
                      placeholder="Giờ tiếp công dân..."
                      className="bg-white border border-slate-300 rounded-lg p-2"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Complaint Hotline & External Links */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tiêu đề đường dây nóng phản ánh</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.contact.complaintTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, complaintTitle: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Đơn vị tiếp nhận phản ánh</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.contact.complaintDesc}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, complaintDesc: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Số Hotline Thanh tra</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.contact.complaintHotline}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, complaintHotline: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Nhãn nút VNeTraffic</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.contact.vneTrafficLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, vneTrafficLabel: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block">Liên kết VNeTraffic</label>
              <input
                type="url"
                disabled={!canEdit}
                value={draft.contact.vneTrafficUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, vneTrafficUrl: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-[11px]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Nhãn nút DVC trực tuyến</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.contact.dvcLabel}
                onChange={(e) =>
                  setDraft({ ...draft, contact: { ...draft.contact, dvcLabel: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block">Liên kết Cổng Dịch vụ công</label>
              <input
                type="url"
                disabled={!canEdit}
                value={draft.contact.dvcUrl}
                onChange={(e) =>
                  setDraft({ ...draft, contact: { ...draft.contact, dvcUrl: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => handleResetSection('contact', 'Liên hệ & Trụ sở')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục mặc định phân khu này</span>
              </button>
            ) : (
              <div />
            )}

            {canEdit && (
              <button
                type="button"
                disabled={isSavingSection}
                onClick={() => handleSaveSection({ contact: draft.contact }, 'Liên hệ & Trụ sở')}
                className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Liên hệ & Trụ sở'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 6: FOOTER & EXTERNAL LINKS */}
      {/* ================================================================= */}
      {subTab === 'footer' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tên cơ quan (Chân trang)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.orgName}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, orgName: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tên đơn vị (Chân trang)</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.unitName}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, unitName: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-bold text-slate-700 block">Mô tả cổng thông tin (Chân trang)</label>
              <textarea
                rows={2}
                disabled={!canEdit}
                value={draft.footer.description}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, description: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Giấy phép thiết lập cổng</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.licenseNumber}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, licenseNumber: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Chịu trách nhiệm nội dung</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.contentOwner}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, contentOwner: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
              />
            </div>
          </div>

          {/* Footer Addresses */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0b1e3d]">Địa chỉ trụ sở hiển thị ở Chân trang</h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      footer: {
                        ...draft.footer,
                        addresses: [...draft.footer.addresses, { label: 'Cơ sở:', address: '' }],
                      },
                    })
                  }
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm địa chỉ</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {draft.footer.addresses.map((addr, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={addr.label}
                    onChange={(e) => {
                      const next = [...draft.footer.addresses];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({ ...draft, footer: { ...draft.footer, addresses: next } });
                    }}
                    placeholder="Cơ sở 1:"
                    className="sm:w-36 bg-white border border-slate-300 rounded-lg p-2 font-bold"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={addr.address}
                    onChange={(e) => {
                      const next = [...draft.footer.addresses];
                      next[idx] = { ...next[idx], address: e.target.value };
                      setDraft({ ...draft, footer: { ...draft.footer, addresses: next } });
                    }}
                    placeholder="Số nhà, đường, phường, thành phố..."
                    className="flex-1 bg-white border border-slate-300 rounded-lg p-2"
                  />
                  {canEdit && draft.footer.addresses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = draft.footer.addresses.filter((_, i) => i !== idx);
                        setDraft({ ...draft, footer: { ...draft.footer, addresses: next } });
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Working Hours & Hotline */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Nhãn ngày làm việc</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.weekdaysLabel}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, weekdaysLabel: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Giờ làm việc sáng</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.morningHours}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, morningHours: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Giờ làm việc chiều</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.afternoonHours}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    footer: { ...draft.footer, afternoonHours: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Làm việc Thứ Bảy</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.saturdayHours}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    footer: { ...draft.footer, saturdayHours: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Hotline trực ban</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.hotline}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, hotline: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Email tiếp nhận</label>
              <input
                type="email"
                disabled={!canEdit}
                value={draft.footer.email}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, email: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
              />
            </div>
          </div>

          {/* External Links */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0b1e3d]">Liên kết cổng thông tin & Tra cứu vi phạm</h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      footer: {
                        ...draft.footer,
                        externalLinks: [
                          ...draft.footer.externalLinks,
                          { label: 'Liên kết mới', url: 'https://', isHighlighted: false },
                        ],
                      },
                    })
                  }
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm liên kết</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {draft.footer.externalLinks.map((lnk, idx) => (
                <div key={idx} className="flex flex-col md:flex-row md:items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={lnk.label}
                    onChange={(e) => {
                      const next = [...draft.footer.externalLinks];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({ ...draft, footer: { ...draft.footer, externalLinks: next } });
                    }}
                    placeholder="Tên liên kết..."
                    className="flex-1 bg-white border border-slate-300 rounded-lg p-2 font-semibold"
                  />
                  <input
                    type="url"
                    disabled={!canEdit}
                    value={lnk.url}
                    onChange={(e) => {
                      const next = [...draft.footer.externalLinks];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setDraft({ ...draft, footer: { ...draft.footer, externalLinks: next } });
                    }}
                    placeholder="https://..."
                    className="flex-1 bg-white border border-slate-300 rounded-lg p-2 font-mono text-[11px]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-2 text-slate-700 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={!canEdit}
                      checked={Boolean(lnk.isHighlighted)}
                      onChange={(e) => {
                        const next = [...draft.footer.externalLinks];
                        next[idx] = { ...next[idx], isHighlighted: e.target.checked };
                        setDraft({ ...draft, footer: { ...draft.footer, externalLinks: next } });
                      }}
                      className="w-4 h-4 accent-amber-500"
                    />
                    <span>Nổi bật</span>
                  </label>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = draft.footer.externalLinks.filter((_, i) => i !== idx);
                        setDraft({ ...draft, footer: { ...draft.footer, externalLinks: next } });
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Bản quyền đơn vị</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.copyrightUnit}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, copyrightUnit: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Nhãn tiêu chuẩn 1</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.complianceLeft}
                onChange={(e) =>
                  setDraft({ ...draft, footer: { ...draft.footer, complianceLeft: e.target.value } })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 block">Nhãn tiêu chuẩn 2</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.footer.complianceRight}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    footer: { ...draft.footer, complianceRight: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => handleResetSection('footer', 'Chân trang & Liên kết')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục mặc định phân khu này</span>
              </button>
            ) : (
              <div />
            )}

            {canEdit && (
              <button
                type="button"
                disabled={isSavingSection}
                onClick={() => handleSaveSection({ footer: draft.footer }, 'Chân trang & Liên kết')}
                className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Chân trang & Liên kết'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 7: PROCEDURES SECTION UI COPY, FILTERS & DETAIL LABELS */}
      {/* ================================================================= */}
      {subTab === 'proceduresSection' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6 text-xs">
          <div>
            <h3 className="text-sm font-bold text-[#0b1e3d]">
              Cấu hình giao diện & nội dung mục Thủ tục về Giấy phép lái xe
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Điều chỉnh bộ lọc danh mục, khung thông báo nổi bật, nhãn nút thẻ thủ tục và các nhãn trong trang Chi tiết thủ tục GPLX.
            </p>
          </div>

          {/* Filter & Notice Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Nhãn thanh lọc thủ tục</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.proceduresSection.filterLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    proceduresSection: { ...draft.proceduresSection, filterLabel: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Nhãn nút hành động trên thẻ thủ tục</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.proceduresSection.cardActionText}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    proceduresSection: { ...draft.proceduresSection, cardActionText: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block">Tiêu đề khung thông báo trang Thủ tục GPLX</label>
              <input
                type="text"
                disabled={!canEdit}
                value={draft.proceduresSection.noticeTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    proceduresSection: { ...draft.proceduresSection, noticeTitle: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold text-slate-700 block">Nội dung khung thông báo trang Thủ tục GPLX</label>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={draft.proceduresSection.noticeContent}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    proceduresSection: { ...draft.proceduresSection, noticeContent: e.target.value },
                  })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 leading-relaxed disabled:opacity-60"
              />
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-[#0b1e3d]">Các nút lọc nhóm thủ tục</h4>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      proceduresSection: {
                        ...draft.proceduresSection,
                        categoryFilters: [
                          ...draft.proceduresSection.categoryFilters,
                          { id: 'nhom-moi', label: 'Nhóm thủ tục mới' },
                        ],
                      },
                    })
                  }
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm nút lọc</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {draft.proceduresSection.categoryFilters.map((cf, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={cf.id}
                    onChange={(e) => {
                      const next = [...draft.proceduresSection.categoryFilters];
                      next[idx] = { ...next[idx], id: e.target.value };
                      setDraft({
                        ...draft,
                        proceduresSection: { ...draft.proceduresSection, categoryFilters: next },
                      });
                    }}
                    placeholder="Mã nhóm (all, cap-moi, doi-gplx...)"
                    className="w-36 bg-white border border-slate-300 rounded-lg p-2 font-mono text-[11px]"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={cf.label}
                    onChange={(e) => {
                      const next = [...draft.proceduresSection.categoryFilters];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({
                        ...draft,
                        proceduresSection: { ...draft.proceduresSection, categoryFilters: next },
                      });
                    }}
                    placeholder="Tên hiển thị nút..."
                    className="flex-1 bg-white border border-slate-300 rounded-lg p-2 font-semibold"
                  />
                  {canEdit && draft.proceduresSection.categoryFilters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = draft.proceduresSection.categoryFilters.filter((_, i) => i !== idx);
                        setDraft({
                          ...draft,
                          proceduresSection: { ...draft.proceduresSection, categoryFilters: next },
                        });
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Detail View Labels & Support CTA */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <h4 className="font-bold text-sm text-[#0b1e3d]">
              Nhãn hiển thị trong trang Chi tiết từng thủ tục GPLX
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 block">Tab Xem tất cả</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailTabAll}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailTabAll: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 block">Tab Thành phần hồ sơ</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailTabDossier}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailTabDossier: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 block">Tab Trình tự thực hiện</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailTabSteps}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailTabSteps: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 block">Tab Pháp lý & Hỏi đáp</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailTabLegal}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailTabLegal: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Ghi chú giờ tiếp nhận hồ sơ (Trang chi tiết)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailHoursNote}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailHoursNote: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Ghi chú liên thông VNeID (Trang chi tiết)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailVneidNote}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailVneidNote: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Tiêu đề khung hỗ trợ cuối trang chi tiết</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailSupportTitle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailSupportTitle: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Mô tả khung hỗ trợ cuối trang chi tiết</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.proceduresSection.detailSupportDesc}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      proceduresSection: { ...draft.proceduresSection, detailSupportDesc: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => handleResetSection('proceduresSection', 'Mục Thủ tục GPLX')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục mặc định phân khu này</span>
              </button>
            ) : (
              <div />
            )}

            {canEdit && (
              <button
                type="button"
                disabled={isSavingSection}
                onClick={() =>
                  handleSaveSection(
                    { proceduresSection: draft.proceduresSection },
                    'Mục Thủ tục GPLX'
                  )
                }
                className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Mục Thủ tục GPLX'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 8: WIZARD, OVERDUE CALCULATOR, FAQ FORM & SEARCH MODAL */}
      {/* ================================================================= */}
      {subTab === 'wizardAndExtra' && (
        <div className="space-y-6 text-xs">
          {/* Block 1: Situation Wizard Cases */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0b1e3d]">
                  Danh sách các tình huống tra cứu nhanh ({draft.wizard.cases.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tùy chỉnh các thẻ tình huống giúp người dân chọn đúng thủ tục GPLX cần làm.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleResetSection('wizard', 'Tra cứu tình huống & Công cụ quá hạn')}
                    className="text-xs font-semibold text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi phục Tra cứu & Quá hạn</span>
                  </button>
                )}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextCase: WizardSituationCase = {
                        id: `case-${Date.now()}`,
                        badge: 'Tình huống mới',
                        title: '',
                        description: '',
                        targetSlug: procedures[0]?.slug || '',
                        isOverdueCalculator: false,
                      };
                      setDraft({
                        ...draft,
                        wizard: { ...draft.wizard, cases: [...draft.wizard.cases, nextCase] },
                      });
                    }}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm tình huống</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {draft.wizard.cases.map((sc, idx) => (
                <div key={sc.id || idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 bg-[#0f2b5c] text-white font-bold rounded tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...draft.wizard.cases];
                              const t = next[idx - 1];
                              next[idx - 1] = next[idx];
                              next[idx] = t;
                              setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                            }}
                            className="p-1 bg-white border border-slate-300 rounded disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === draft.wizard.cases.length - 1}
                            onClick={() => {
                              const next = [...draft.wizard.cases];
                              const t = next[idx + 1];
                              next[idx + 1] = next[idx];
                              next[idx] = t;
                              setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                            }}
                            className="p-1 bg-white border border-slate-300 rounded disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = draft.wizard.cases.filter((_, i) => i !== idx);
                              setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={sc.badge}
                      onChange={(e) => {
                        const next = [...draft.wizard.cases];
                        next[idx] = { ...next[idx], badge: e.target.value };
                        setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                      }}
                      placeholder="Nhãn phân loại..."
                      className="bg-white border border-slate-300 rounded-lg p-2"
                    />
                    <select
                      disabled={!canEdit || Boolean(sc.isOverdueCalculator)}
                      value={sc.targetSlug || ''}
                      onChange={(e) => {
                        const next = [...draft.wizard.cases];
                        next[idx] = { ...next[idx], targetSlug: e.target.value };
                        setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                      }}
                      className="bg-white border border-slate-300 rounded-lg p-2 disabled:opacity-50"
                    >
                      <option value="">-- Chọn thủ tục liên kết --</option>
                      {procedures.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    disabled={!canEdit}
                    value={sc.title}
                    onChange={(e) => {
                      const next = [...draft.wizard.cases];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                    }}
                    placeholder="Tiêu đề tình huống..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                  />

                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={sc.description}
                    onChange={(e) => {
                      const next = [...draft.wizard.cases];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                    }}
                    placeholder="Mô tả chi tiết tình huống..."
                    className="w-full bg-white border border-slate-300 rounded-lg p-2"
                  />

                  <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={!canEdit}
                      checked={Boolean(sc.isOverdueCalculator)}
                      onChange={(e) => {
                        const next = [...draft.wizard.cases];
                        next[idx] = { ...next[idx], isOverdueCalculator: e.target.checked };
                        setDraft({ ...draft, wizard: { ...draft.wizard, cases: next } });
                      }}
                      className="w-4 h-4 accent-[#0f2b5c]"
                    />
                    <span>Mở công cụ tính ngày quá hạn GPLX thay vì nhảy tới thủ tục</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Block 2: Overdue Calculator Copy & Tiers */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-[#0b1e3d] border-b border-slate-100 pb-3">
              Nội dung Công cụ Tính quá hạn GPLX & Bảng quy định sát hạch lại
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Huy hiệu công cụ</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.wizard.overdueTool.badge}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, badge: e.target.value },
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Tiêu đề chính (Trắng)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.wizard.overdueTool.title}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, title: e.target.value },
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Phần nhấn mạnh (Vàng)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.wizard.overdueTool.titleHighlight}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, titleHighlight: e.target.value },
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="font-bold text-slate-700 block">Mô tả công cụ</label>
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.wizard.overdueTool.description}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, description: e.target.value },
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
              <div className="md:col-span-1 space-y-1">
                <label className="font-bold text-slate-700 block">Tiêu đề bảng đối chiếu</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.wizard.overdueTool.tableTitle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, tableTitle: e.target.value },
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700 block">Ghi chú pháp lý dưới bảng</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.wizard.overdueTool.legalDisclaimer}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, legalDisclaimer: e.target.value },
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>
            </div>

            {/* 4 Tiers */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <h4 className="font-bold text-[#0b1e3d]">4 mốc thời hạn quá hạn & kết quả xử lý</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {draft.wizard.overdueTool.tiers.map((tier, idx) => {
                  const updateTier = (patch: Partial<OverdueTierConfig>) => {
                    const next = [...draft.wizard.overdueTool.tiers];
                    next[idx] = { ...next[idx], ...patch };
                    setDraft({
                      ...draft,
                      wizard: {
                        ...draft.wizard,
                        overdueTool: { ...draft.wizard.overdueTool, tiers: next },
                      },
                    });
                  };
                  return (
                    <div key={tier.key} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                      <div className="font-bold text-[#0f2b5c] flex items-center justify-between">
                        <span>Mốc #{idx + 1}: {tier.timeframe}</span>
                        <span className="font-mono text-[10px] text-slate-500">{tier.key}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={tier.timeframe}
                          onChange={(e) => updateTier({ timeframe: e.target.value })}
                          placeholder="Mốc thời hạn..."
                          className="bg-white border border-slate-300 rounded-lg p-2 font-bold"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={tier.status}
                          onChange={(e) => updateTier({ status: e.target.value })}
                          placeholder="Tình trạng..."
                          className="bg-white border border-slate-300 rounded-lg p-2"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={tier.exam}
                          onChange={(e) => updateTier({ exam: e.target.value })}
                          placeholder="Yêu cầu sát hạch (bảng)..."
                          className="bg-white border border-slate-300 rounded-lg p-2"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={tier.procedureName}
                          onChange={(e) => updateTier({ procedureName: e.target.value })}
                          placeholder="Thủ tục áp dụng..."
                          className="bg-white border border-slate-300 rounded-lg p-2"
                        />
                      </div>

                      <input
                        type="text"
                        disabled={!canEdit}
                        value={tier.title}
                        onChange={(e) => updateTier({ title: e.target.value })}
                        placeholder="Tiêu đề kết luận..."
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 font-bold"
                      />

                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={tier.description}
                        onChange={(e) => updateTier({ description: e.target.value })}
                        placeholder="Mô tả kết luận..."
                        className="w-full bg-white border border-slate-300 rounded-lg p-2"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={tier.requirement}
                          onChange={(e) => updateTier({ requirement: e.target.value })}
                          placeholder="Yêu cầu thi..."
                          className="bg-white border border-slate-300 rounded-lg p-2"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={tier.fee}
                          onChange={(e) => updateTier({ fee: e.target.value })}
                          placeholder="Lệ phí dự kiến..."
                          className="bg-white border border-slate-300 rounded-lg p-2 tabular-nums"
                        />
                        <select
                          disabled={!canEdit}
                          value={tier.targetSlug}
                          onChange={(e) => updateTier({ targetSlug: e.target.value })}
                          className="bg-white border border-slate-300 rounded-lg p-2"
                        >
                          {procedures.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 block">
                          Danh sách hồ sơ gợi ý (mỗi dòng một giấy tờ)
                        </label>
                        <textarea
                          rows={3}
                          disabled={!canEdit}
                          value={(tier.dossier || []).join('\n')}
                          onChange={(e) =>
                            updateTier({
                              dossier: e.target.value
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean),
                            })
                          }
                          className="w-full bg-white border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {canEdit && (
              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  disabled={isSavingSection}
                  onClick={() =>
                    handleSaveSection(
                      { wizard: draft.wizard },
                      'Tra cứu tình huống & Công cụ quá hạn'
                    )
                  }
                  className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Tra cứu & Công cụ quá hạn'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Block 3: FAQ Form & Global Search Modal Copy */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#0b1e3d] flex items-center gap-2">
                <Search className="w-4 h-4 text-[#0f2b5c]" />
                <span>Nội dung Khung Kiến nghị Hỏi đáp & Hộp tìm kiếm toàn trang</span>
              </h3>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleResetSection('extraPages', 'Trang Hỏi đáp & Tìm kiếm')}
                  className="text-xs font-semibold text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục mục này</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Nhãn nhỏ khung gửi câu hỏi (Trang Hỏi đáp)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.extraPages.faqFormKicker}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      extraPages: { ...draft.extraPages, faqFormKicker: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Tiêu đề khung gửi câu hỏi (Trang Hỏi đáp)</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.extraPages.faqFormHeading}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      extraPages: { ...draft.extraPages, faqFormHeading: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="font-bold text-slate-700 block">Mô tả hướng dẫn gửi câu hỏi</label>
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={draft.extraPages.faqFormDesc}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      extraPages: { ...draft.extraPages, faqFormDesc: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="font-bold text-slate-700 block">Thông báo bảo mật thông tin công dân</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.extraPages.faqFormPrivacy}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      extraPages: { ...draft.extraPages, faqFormPrivacy: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Chữ gợi ý Hộp tìm kiếm nhanh toàn trang</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.extraPages.searchPlaceholder}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      extraPages: { ...draft.extraPages, searchPlaceholder: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Chú thích chân Hộp tìm kiếm nhanh</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={draft.extraPages.searchFooterText}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      extraPages: { ...draft.extraPages, searchFooterText: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>
            </div>

            {canEdit && (
              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  disabled={isSavingSection}
                  onClick={() =>
                    handleSaveSection({ extraPages: draft.extraPages }, 'Trang Hỏi đáp & Tìm kiếm')
                  }
                  className="px-5 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingSection ? 'Đang lưu...' : 'Lưu Trang Hỏi đáp & Tìm kiếm'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
