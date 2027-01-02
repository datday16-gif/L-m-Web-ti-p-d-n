import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { INITIAL_FAQS } from '../data/faqsData';
import { INITIAL_LEGAL_DOCS } from '../data/legalDocsData';
import { DEFAULT_PORTAL_CONFIG, mergePortalConfig } from '../data/portalConfigDefaults';
import { INITIAL_PROCEDURES } from '../data/proceduresData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AdminRole,
  AdminUser,
  Article,
  ArticleStatus,
  AuditLog,
  CitizenInquiry,
  FAQItem,
  LegalDocument,
  PasscodeAccountRecord,
  PortalConfig,
  Procedure,
  UploadedFileMeta,
} from '../types';

export const BOOTSTRAP_ADMIN_EMAIL = 'datday16@gmail.com';

const clampStr = (val: unknown, maxLen: number, fallback = ''): string => {
  if (typeof val !== 'string') return fallback;
  return val.length > maxLen ? val.slice(0, maxLen) : val;
};

export function sanitizeFirestoreId(raw: string, prefix = 'item'): string {
  const cleaned = (raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  if (cleaned.length >= 1) return cleaned;
  return `${prefix}-${Date.now()}`;
}

export function sanitizeProcedureSlug(raw: string): string {
  const cleaned = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 150);
  return cleaned.length >= 2 ? cleaned : `thu-tuc-${Date.now()}`;
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

export function formatNowVi(): string {
  return new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function getRoleLabel(role: AdminRole): string {
  if (role === 'admin') return 'Quản trị viên';
  if (role === 'editor') return 'Biên tập viên';
  return 'Người xem (Chỉ đọc)';
}

function getAvatarText(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'CB';
}

export function normalizePortalConfig(raw?: Partial<PortalConfig> | null): PortalConfig {
  const merged = mergePortalConfig(raw);
  const fixPhone = (val: string) => val.replace(/0236\.3822\.345/g, '0236.3821.306');

  merged.header.hotline = fixPhone(merged.header.hotline);
  merged.footer.hotline = fixPhone(merged.footer.hotline);
  merged.proceduresSection.detailSupportDesc = fixPhone(merged.proceduresSection.detailSupportDesc);
  if (merged.proceduresSection.detailTabAll.includes('9 mục')) {
    merged.proceduresSection.detailTabAll = 'Xem toàn bộ (8 mục)';
  }
  merged.banner.trustItems = merged.banner.trustItems.map((t) => ({
    ...t,
    subtitle: fixPhone(t.subtitle),
  }));
  merged.contact.branches = merged.contact.branches.map((b, idx) => ({
    ...b,
    phone:
      idx === 1 || b.phone === '0236.3822.345' || b.phone === '0236.3821.199'
        ? '0236.3821.306'
        : fixPhone(b.phone),
    time:
      b.time === 'Thứ Hai – Thứ Sáu (Sáng: 07h30 – 11h30 | Chiều: 13h00 – 17h00) & Sáng Thứ Bảy (07h30 – 11h30)'
        ? 'Thứ Hai – Thứ Sáu (Sáng: 07h30 – 11h30 | Chiều: 13h00 – 17h00) & Sáng Thứ Bảy (07h30 – 11h30) (trừ các ngày nghỉ lễ theo quy định của Nhà nước)'
        : b.time,
  }));
  if (Array.isArray(merged.home.gplxPoints)) {
    const isLegacyDefaultPoints =
      merged.home.gplxPoints.length <= 4 &&
      merged.home.gplxPoints.some(
        (pt) =>
          pt.name.includes('Các điểm tiếp nhận Công an xã, phường') ||
          pt.address.trim() === 'https://dichvucong.bocongan.gov.vn'
      );
    if (isLegacyDefaultPoints) {
      merged.home.gplxPoints = DEFAULT_PORTAL_CONFIG.home.gplxPoints;
      merged.home.gplxPointsSubtitle = DEFAULT_PORTAL_CONFIG.home.gplxPointsSubtitle;
    } else {
      merged.home.gplxPoints = merged.home.gplxPoints.map((pt) => ({
        ...pt,
        hours:
          pt.hours === 'T2–T6: 07h30–11h30, 13h00–17h00 | Sáng T7: 07h30–11h30'
            ? 'T2–T6: 07h30–11h30, 13h00–17h00 | Sáng T7: 07h30–11h30 (trừ các ngày nghỉ lễ theo quy định của Nhà nước)'
            : pt.hours,
      }));
    }
  }
  if (merged.footer.saturdayHours === 'Tiếp nhận hồ sơ: 07h30 – 11h30') {
    merged.footer.saturdayHours =
      'Tiếp nhận hồ sơ: 07h30 – 11h30 (trừ các ngày nghỉ lễ theo quy định của Nhà nước)';
  }
  if (
    merged.proceduresSection.detailHoursNote ===
    'Tiếp nhận giờ hành chính từ Thứ Hai đến sáng Thứ Bảy hàng tuần.'
  ) {
    merged.proceduresSection.detailHoursNote =
      'Tiếp nhận giờ hành chính từ Thứ Hai đến sáng Thứ Bảy hàng tuần (trừ các ngày nghỉ lễ theo quy định của Nhà nước).';
  }
  merged.footer.externalLinks = merged.footer.externalLinks.map((lnk) =>
    lnk.url === 'https://dichvucong.gov.vn' ||
    (lnk.label.toLowerCase().includes('cổng dịch vụ công quốc gia') &&
      lnk.url.includes('dichvucong.gov.vn'))
      ? { ...lnk, url: 'https://dvc-gplx.csgt.bocongan.gov.vn/p/home/dvc-trang-chu.html' }
      : lnk
  );
  // Keep complaintHotline as Thanh tra 0236.3821.199 unless explicitly changed to something else
  if (!merged.contact.complaintHotline) {
    merged.contact.complaintHotline = '0236.3821.199';
  }
  // Enrich legacy 1-slide default heroSlides with Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng photos
  if (
    !Array.isArray(merged.banner.heroSlides) ||
    merged.banner.heroSlides.length === 0 ||
    (merged.banner.heroSlides.length === 1 &&
      merged.banner.heroSlides[0]?.id === 'slide-default-1' &&
      merged.banner.heroSlides[0]?.url === '/src/assets/images/hero_danang_admin_desk_1794322106378.jpg')
  ) {
    merged.banner.heroSlides = DEFAULT_PORTAL_CONFIG.banner.heroSlides;
  }
  if (
    !merged.contact.civicImageUrl ||
    merged.contact.civicImageUrl === '/src/assets/images/danang_civic_traffic_1794322105604.jpg'
  ) {
    merged.contact.civicImageUrl = DEFAULT_PORTAL_CONFIG.contact.civicImageUrl;
  }
  merged.wizard.overdueTool.tiers = merged.wizard.overdueTool.tiers.map((tier) => ({
    ...tier,
    dossier: tier.dossier.map((item) =>
      item.toLowerCase().includes('đơn đề nghị')
        ? tier.key === 'valid' || tier.key === 'under_30_days'
          ? 'Khai báo đổi GPLX trực tuyến qua VNeID / Cổng DVC (bỏ đơn giấy)'
          : 'Đăng ký sát hạch phục hồi trực tuyến qua VNeID / Cổng DVC (bỏ đơn giấy theo TT 108)'
        : item
    ),
  }));

  return merged;
}

export const DEFAULT_SEED_ARTICLES: Article[] = [
  {
    id: 'art-01',
    title:
      'Phòng CSGT Công an TP Đà Nẵng đẩy mạnh tiếp nhận hồ sơ đổi GPLX mức độ 4 trên Cổng DVC Bộ Công an',
    category: 'Thông báo nghiệp vụ',
    excerpt:
      'Hướng dẫn công dân sử dụng tài khoản định danh VNeID mức 2 để thực hiện thủ tục cấp đổi GPLX trực tuyến tại nhà, tiết kiệm chi phí và thời gian đi lại.',
    content:
      'Thực hiện Đề án 06 của Chính phủ và chỉ đạo của Bộ Công an, Phòng Cảnh sát giao thông Công an thành phố Đà Nẵng đã phối hợp với các cơ sở y tế trên địa bàn triển khai đồng bộ việc liên thông dữ liệu Giấy khám sức khỏe điện tử.\n\nCông dân khi có nhu cầu đổi GPLX ô tô hoặc mô tô chỉ cần đăng nhập Cổng Dịch vụ công Bộ Công an bằng tài khoản VNeID mức độ 2, chọn thủ tục đổi GPLX, nhập số Căn cước và mã Giấy khám sức khỏe điện tử để được tiếp nhận hồ sơ hoàn toàn trực tuyến và nhận kết quả tại nhà qua bưu điện.\n\nLệ phí thực hiện trực tuyến được áp dụng mức ưu đãi 115.000 đồng/lần theo Thông tư số 63/2023/TT-BTC.',
    status: 'published',
    isPinned: true,
    images: [],
    attachments: [],
    authorName: 'Phòng CSGT Đà Nẵng',
    authorRank: 'Ban Quản trị Cổng TTHC',
    createdAt: '2026-11-10T08:00:00.000Z',
    updatedAt: '2026-11-10T08:00:00.000Z',
    publishedAt: '2026-11-10T08:00:00.000Z',
  },
  {
    id: 'art-02',
    title: 'Triển khai quy trình kiểm tra kiến thức pháp luật để phục hồi điểm GPLX theo Thông tư 108',
    category: 'Quy định mới',
    excerpt:
      'Thông báo về việc tổ chức các đợt kiểm tra lý thuyết trật tự, an toàn giao thông đường bộ định kỳ hàng tuần cho người có GPLX bị trừ hết 12 điểm đủ điều kiện.',
    content:
      'Căn cứ Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024 và Thông tư số 108/2026/TT-BCA, Phòng Cảnh sát giao thông Công an TP Đà Nẵng thông báo lịch tiếp nhận đăng ký và tổ chức kiểm tra kiến thức pháp luật trật tự ATGT đường bộ cho người lái xe đã qua thời hạn ít nhất 06 tháng kể từ ngày bị trừ hết 12 điểm.\n\nĐiều kiện tham dự:\n1. Đã chấp hành xong toàn bộ các quyết định xử phạt vi phạm hành chính liên quan.\n2. Đủ thời hạn tối thiểu 06 tháng tính từ ngày bị trừ hết 12 điểm.\n3. Đăng ký kiểm tra trực tuyến qua Cổng Dịch vụ công Bộ Công an hoặc tài khoản VNeID theo Thông tư 108/2026/TT-BCA (không còn yêu cầu nộp đơn đề nghị giấy).\n\nNgay sau khi đạt yêu cầu bài kiểm tra trên máy tính, hệ thống dữ liệu sẽ cập nhật phục hồi đủ 12 điểm trong ngày làm việc.',
    status: 'published',
    isPinned: true,
    images: [],
    attachments: [],
    authorName: 'Phòng CSGT Đà Nẵng',
    authorRank: 'Ban Quản trị Cổng TTHC',
    createdAt: '2026-11-10T07:30:00.000Z',
    updatedAt: '2026-11-10T07:30:00.000Z',
    publishedAt: '2026-11-10T07:30:00.000Z',
  },
  {
    id: 'art-03',
    title:
      'Cảnh báo thủ đoạn mạo danh cán bộ CSGT gọi điện thông báo phạt nguội và nhận làm bằng lái xe bao đỗ',
    category: 'Cảnh báo an ninh',
    excerpt:
      'Công an TP Đà Nẵng khuyến cáo người dân không cung cấp mã OTP, thông tin tài khoản ngân hàng và tuyệt đối không tin các quảng cáo cấp đổi bằng lái xe không cần thi cử.',
    content:
      'Phòng CSGT Công an TP Đà Nẵng khẳng định: Lực lượng CSGT không làm việc qua điện thoại để yêu cầu công dân chuyển tiền phạt nguội hoặc nộp phí làm GPLX vào tài khoản cá nhân.\n\nMọi thủ tục cấp mới, đổi, cấp lại và kiểm tra sát hạch phục hồi điểm GPLX đều được tiếp nhận công khai, minh bạch tại trụ sở Phòng CSGT (Cơ sở 1: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng; Cơ sở 2: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng) hoặc trực tuyến qua Cổng Dịch vụ công Bộ Công an.\n\nNếu phát hiện dấu hiệu lừa đảo, đề nghị công dân báo ngay về Đường dây nóng Trực ban Phòng CSGT Đà Nẵng: 0236.3821.306.',
    status: 'published',
    isPinned: false,
    images: [],
    attachments: [],
    authorName: 'Phòng CSGT Đà Nẵng',
    authorRank: 'Ban Quản trị Cổng TTHC',
    createdAt: '2026-11-09T09:00:00.000Z',
    updatedAt: '2026-11-09T09:00:00.000Z',
    publishedAt: '2026-11-09T09:00:00.000Z',
  },
];

function requireSignedInUid(): string {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại phân hệ Quản trị.');
  }
  return user.uid;
}

function buildProcedurePayload(proc: Procedure, uid: string, sortOrder: number) {
  const id = sanitizeFirestoreId(proc.id, 'gplx');
  const slug = sanitizeProcedureSlug(proc.slug || proc.title);
  return {
    id,
    slug,
    code: proc.code ? clampStr(proc.code, 80) : null,
    title: clampStr(proc.title.trim(), 250),
    shortDescription: clampStr(proc.shortDescription.trim(), 1500),
    category: proc.category,
    categoryLabel: clampStr(proc.categoryLabel.trim(), 80),
    targetAudience: (proc.targetAudience || []).slice(0, 30).map((s) => clampStr(s, 950)),
    conditions: (proc.conditions || []).slice(0, 40).map((s) => clampStr(s, 950)),
    dossier: (proc.dossier || []).slice(0, 40),
    dossierCount: clampStr(proc.dossierCount || '01 bộ hồ sơ', 120),
    executionMethod: {
      online: proc.executionMethod?.online || '',
      inPerson: proc.executionMethod?.inPerson || '',
      postal: proc.executionMethod?.postal || '',
    },
    receptionPlace: (proc.receptionPlace || []).slice(0, 20).map((s) => clampStr(s, 950)),
    steps: (proc.steps || []).slice(0, 30),
    processingTime: proc.processingTime ? clampStr(proc.processingTime, 200) : null,
    fee: {
      amount: proc.fee?.amount || '115.000 VNĐ / lần',
      unit: proc.fee?.unit || 'VNĐ / lần',
      note: proc.fee?.note || '',
      legalBasis: proc.fee?.legalBasis || '',
    },
    result: clampStr(proc.result || '', 500),
    legalBases: (proc.legalBases || []).slice(0, 30),
    forms: [],
    faqs: (proc.faqs || []).slice(0, 40),
    onlineServiceUrl: clampStr(proc.onlineServiceUrl || 'https://dichvucong.bocongan.gov.vn', 500),
    isOfficial: Boolean(proc.isOfficial),
    lastUpdated: clampStr(proc.lastUpdated || new Date().toLocaleDateString('vi-VN'), 40),
    isHidden: Boolean(proc.isHidden),
    statusBadge: proc.statusBadge ? clampStr(proc.statusBadge, 120) : null,
    importantNotes: (proc.importantNotes || []).slice(0, 30).map((s) => clampStr(s, 950)),
    extraSections: (proc.extraSections || []).slice(0, 20),
    sortOrder,
    updatedByUid: uid,
    updatedAt: serverTimestamp(),
  };
}

function normalizeLegacyProcedureBadge(id: string, rawBadge: unknown): string | undefined {
  const badge = typeof rawBadge === 'string' && rawBadge.trim() ? rawBadge.trim() : undefined;
  if (id === 'gplx-01' || id === 'gplx-02' || id === 'gplx-03') {
    const legacyBadges = new Set([
      'Áp dụng Luật mới 2024',
      'Áp dụng Thông tư 108/TT-BCA 2026',
      'Dịch vụ công toàn trình',
      'Có thời gian tra cứu xác minh',
    ]);
    if (!badge || legacyBadges.has(badge) || /^khoản\b/i.test(badge)) {
      return 'Áp dụng Thông tư 108/2026/TT-BCA';
    }
    return badge;
  }
  if (id === 'gplx-04') {
    if (!badge || badge === 'Quy định mới trọng tâm 2024' || badge === 'Áp dụng Thông tư 105/TT-BCA 2026') {
      return 'Áp dụng Thông tư 105/2026/TT-BCA';
    }
    return badge;
  }
  if (id === 'gplx-06') {
    if (
      !badge ||
      badge === 'Chuẩn Công ước Vienna 1968' ||
      badge === 'Chuẩn Công ước Vienna 1968 & Thông tư 108/TT-BCA 2026'
    ) {
      return 'Chuẩn Công ước Vienna 1968 & Thông tư 108/2026/TT-BCA';
    }
    return badge;
  }
  const targetIds = new Set(['gplx-05', 'gplx-07']);
  if (!targetIds.has(id)) return badge;
  const legacyBadges = new Set([
    'Áp dụng Luật mới 2024',
    'Dịch vụ công toàn trình',
    'Có thời gian tra cứu xác minh',
    'Bảng phân loại 4 mốc thời gian',
    'Áp dụng Thông tư 108/TT-BCA 2026',
  ]);
  if (!badge || legacyBadges.has(badge) || /^khoản\b/i.test(badge)) {
    return 'Áp dụng Thông tư 108/2026/TT-BCA';
  }
  return badge;
}

function isLegacyGplx01Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-01') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const shortDesc = String(raw.shortDescription || '');
  const feeAmount = String((raw.fee as { amount?: unknown } | undefined)?.amount || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    shortDesc.includes('mô tô (A1, A) và ô tô (B1,') ||
    feeAmount === '115.000 VNĐ / lần' ||
    statusBadge === 'Áp dụng Thông tư 108/TT-BCA 2026'
  );
}

function isLegacyGplx02Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-02') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const feeAmount = String((raw.fee as { amount?: unknown } | undefined)?.amount || '');
  const processingTime = String(raw.processingTime || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    feeAmount === '115.000 VNĐ / lần' ||
    processingTime.includes('05 ngày làm việc') ||
    statusBadge === 'Áp dụng Thông tư 108/TT-BCA 2026'
  );
}

function isLegacyGplx03Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-03') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const feeAmount = String((raw.fee as { amount?: unknown } | undefined)?.amount || '');
  const processingTime = String(raw.processingTime || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    feeAmount === '115.000 VNĐ / lần' ||
    processingTime.startsWith('02 tháng') ||
    statusBadge === 'Áp dụng Thông tư 108/TT-BCA 2026'
  );
}

function isLegacyGplx04Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-04') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const feeAmount = String((raw.fee as { amount?: unknown } | undefined)?.amount || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    feeAmount === '115.000 VNĐ / lần' ||
    statusBadge === 'Áp dụng Thông tư 105/TT-BCA 2026' ||
    statusBadge === 'Quy định mới trọng tâm 2024'
  );
}

function isLegacyGplx05Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-05') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const feeAmount = String((raw.fee as { amount?: unknown } | undefined)?.amount || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    feeAmount === '115.000 VNĐ / lần' ||
    statusBadge === 'Áp dụng Thông tư 108/TT-BCA 2026'
  );
}

function isLegacyGplx06Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-06') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const processingTime = String(raw.processingTime || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    processingTime.startsWith('05 ngày làm việc') ||
    statusBadge === 'Chuẩn Công ước Vienna 1968' ||
    statusBadge === 'Chuẩn Công ước Vienna 1968 & Thông tư 108/TT-BCA 2026'
  );
}

function isLegacyGplx07Doc(raw: Record<string, unknown>): boolean {
  if (String(raw.id || '') !== 'gplx-07') return false;
  const lastUpdated = String(raw.lastUpdated || '').trim();
  const processingTime = String(raw.processingTime || '');
  const statusBadge = String(raw.statusBadge || '').trim();
  if (lastUpdated === '24/12/2026') return false;
  return (
    !lastUpdated ||
    lastUpdated === '10/11/2026' ||
    processingTime.startsWith('05 ngày làm việc') ||
    statusBadge === 'Áp dụng Thông tư 108/TT-BCA 2026'
  );
}

function mapDocToProcedure(raw: Record<string, unknown>, fallbackIndex: number): { proc: Procedure; sortOrder: number } {
  const sortOrder = typeof raw.sortOrder === 'number' ? raw.sortOrder : fallbackIndex;
  const procId = String(raw.id || '');
  if (
    isLegacyGplx01Doc(raw) ||
    isLegacyGplx02Doc(raw) ||
    isLegacyGplx03Doc(raw) ||
    isLegacyGplx04Doc(raw) ||
    isLegacyGplx05Doc(raw) ||
    isLegacyGplx06Doc(raw) ||
    isLegacyGplx07Doc(raw)
  ) {
    const freshProc = INITIAL_PROCEDURES.find((p) => p.id === procId);
    if (freshProc) {
      return {
        proc: {
          ...freshProc,
          isHidden: Boolean(raw.isHidden),
        },
        sortOrder,
      };
    }
  }
  const proc: Procedure = {
    id: procId,
    slug: String(raw.slug || ''),
    code: typeof raw.code === 'string' && raw.code ? raw.code : undefined,
    title: String(raw.title || ''),
    shortDescription: String(raw.shortDescription || ''),
    category: (raw.category as Procedure['category']) || 'doi-gplx',
    categoryLabel: String(raw.categoryLabel || ''),
    targetAudience: Array.isArray(raw.targetAudience) ? (raw.targetAudience as string[]) : [],
    conditions: Array.isArray(raw.conditions) ? (raw.conditions as string[]) : [],
    dossier: Array.isArray(raw.dossier) ? (raw.dossier as Procedure['dossier']) : [],
    dossierCount: String(raw.dossierCount || '01 bộ hồ sơ'),
    executionMethod: (raw.executionMethod as Procedure['executionMethod']) || { online: '', inPerson: '', postal: '' },
    receptionPlace: Array.isArray(raw.receptionPlace) ? (raw.receptionPlace as string[]) : [],
    steps: Array.isArray(raw.steps) ? (raw.steps as Procedure['steps']) : [],
    processingTime: typeof raw.processingTime === 'string' && raw.processingTime ? raw.processingTime : undefined,
    fee: (raw.fee as Procedure['fee']) || { amount: '115.000 VNĐ / lần', unit: 'VNĐ / lần', note: '', legalBasis: '' },
    result: String(raw.result || ''),
    legalBases: Array.isArray(raw.legalBases) ? (raw.legalBases as Procedure['legalBases']) : [],
    forms: [],
    faqs: Array.isArray(raw.faqs) ? (raw.faqs as Procedure['faqs']) : [],
    onlineServiceUrl: String(raw.onlineServiceUrl || 'https://dichvucong.bocongan.gov.vn'),
    isOfficial: Boolean(raw.isOfficial),
    lastUpdated: String(raw.lastUpdated || ''),
    isHidden: Boolean(raw.isHidden),
    statusBadge: normalizeLegacyProcedureBadge(procId, raw.statusBadge),
    importantNotes: Array.isArray(raw.importantNotes) ? (raw.importantNotes as string[]) : undefined,
    extraSections: Array.isArray(raw.extraSections) ? (raw.extraSections as Procedure['extraSections']) : undefined,
  };
  return { proc, sortOrder };
}

function mapDocToArticle(raw: Record<string, unknown>): Article {
  return {
    id: String(raw.id || ''),
    title: String(raw.title || ''),
    category: String(raw.category || 'Thông báo nghiệp vụ'),
    excerpt: String(raw.excerpt || ''),
    content: String(raw.content || ''),
    status: (raw.status as ArticleStatus) === 'draft' ? 'draft' : 'published',
    isPinned: Boolean(raw.isPinned),
    images: Array.isArray(raw.images) ? (raw.images as UploadedFileMeta[]) : [],
    attachments: Array.isArray(raw.attachments) ? (raw.attachments as UploadedFileMeta[]) : [],
    authorName: String(raw.authorName || 'Cán bộ Phòng CSGT'),
    authorRank: String(raw.authorRank || ''),
    createdAt: toIsoString(raw.createdAt),
    updatedAt: toIsoString(raw.updatedAt),
    publishedAt: typeof raw.publishedAt === 'string' ? raw.publishedAt : null,
  };
}

function mapDocToLegalDoc(raw: Record<string, unknown>, fallbackIndex: number): { docItem: LegalDocument; sortOrder: number } {
  const sortOrder = typeof raw.sortOrder === 'number' ? raw.sortOrder : fallbackIndex;
  return {
    docItem: {
      id: String(raw.id || ''),
      number: String(raw.number || ''),
      title: String(raw.title || ''),
      type: (raw.type as LegalDocument['type']) || 'Thông tư',
      issuer: String(raw.issuer || ''),
      issueDate: String(raw.issueDate || ''),
      effectiveDate: String(raw.effectiveDate || ''),
      status: (raw.status as LegalDocument['status']) || 'Còn hiệu lực',
      summary: String(raw.summary || ''),
      contentHighlights: Array.isArray(raw.contentHighlights) ? (raw.contentHighlights as string[]) : [],
      pdfUrl: typeof raw.pdfUrl === 'string' && raw.pdfUrl ? raw.pdfUrl : undefined,
      downloadName: typeof raw.downloadName === 'string' && raw.downloadName ? raw.downloadName : undefined,
      attachmentFileId: typeof raw.attachmentFileId === 'string' && raw.attachmentFileId ? raw.attachmentFileId : undefined,
    },
    sortOrder,
  };
}

function mapDocToFaq(raw: Record<string, unknown>, fallbackIndex: number): { faq: FAQItem; sortOrder: number } {
  const sortOrder = typeof raw.sortOrder === 'number' ? raw.sortOrder : fallbackIndex;
  return {
    faq: {
      id: String(raw.id || ''),
      category: String(raw.category || ''),
      question: String(raw.question || ''),
      answer: String(raw.answer || ''),
      relatedProcedureSlug:
        typeof raw.relatedProcedureSlug === 'string' && raw.relatedProcedureSlug
          ? raw.relatedProcedureSlug
          : undefined,
    },
    sortOrder,
  };
}

// =========================================================================
// PUBLIC REAL-TIME SUBSCRIPTIONS (Zero PII, Strictly Filtered)
// =========================================================================

export function subscribePublicPortalConfig(
  onData: (config: PortalConfig) => void
): Unsubscribe {
  const path = 'portal_config/main';
  return onSnapshot(
    doc(db, 'portal_config', 'main'),
    (snap) => {
      if (snap.exists()) {
        onData(normalizePortalConfig(snap.data() as Partial<PortalConfig>));
      } else {
        onData(DEFAULT_PORTAL_CONFIG);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePublicProcedures(
  onData: (procedures: Procedure[]) => void
): Unsubscribe {
  const path = 'procedures';
  const q = query(collection(db, 'procedures'), where('isHidden', '==', false));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(INITIAL_PROCEDURES.filter((p) => !p.isHidden));
        return;
      }
      const mapped = snap.docs
        .map((d, idx) => mapDocToProcedure(d.data() as Record<string, unknown>, idx))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.proc);
      onData(mapped);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicArticles(
  onData: (articles: Article[]) => void
): Unsubscribe {
  const path = 'articles';
  const q = query(collection(db, 'articles'), where('status', '==', 'published'));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(DEFAULT_SEED_ARTICLES);
        return;
      }
      const list = snap.docs
        .map((d) => mapDocToArticle(d.data() as Record<string, unknown>))
        .sort((a, b) => {
          const ta = Date.parse(a.publishedAt || a.createdAt || a.updatedAt || '') || 0;
          const tb = Date.parse(b.publishedAt || b.createdAt || b.updatedAt || '') || 0;
          if (tb !== ta) return tb - ta;
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return (b.updatedAt || '').localeCompare(a.updatedAt || '');
        });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicLegalDocs(
  onData: (docs: LegalDocument[]) => void
): Unsubscribe {
  const path = 'legal_docs';
  const q = query(collection(db, 'legal_docs'), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(INITIAL_LEGAL_DOCS);
        return;
      }
      const mapped = snap.docs
        .map((d, idx) => mapDocToLegalDoc(d.data() as Record<string, unknown>, idx))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.docItem);
      onData(mapped);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicFaqs(onData: (faqs: FAQItem[]) => void): Unsubscribe {
  const path = 'faqs';
  const q = query(collection(db, 'faqs'), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(INITIAL_FAQS);
        return;
      }
      const mapped = snap.docs
        .map((d, idx) => mapDocToFaq(d.data() as Record<string, unknown>, idx))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.faq);
      onData(mapped);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// Public Citizen Inquiry Submit (Create-only)
export async function submitCitizenInquiryToFirestore(payload: {
  citizenName: string;
  citizenPhone: string;
  citizenEmail: string;
  question: string;
}): Promise<{ ticketCode: string; inquiry: CitizenInquiry }> {
  const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const ticketCode = `KN-${String(Math.floor(100000 + Math.random() * 900000))}`;
  const path = `citizen_inquiries/${id}`;

  const docData = {
    id,
    ticketCode,
    citizenName: clampStr(payload.citizenName.trim(), 120),
    citizenPhone: clampStr(payload.citizenPhone.trim(), 30),
    citizenEmail: clampStr((payload.citizenEmail || '').trim(), 254),
    question: clampStr(payload.question.trim(), 2500),
    answer: null,
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'citizen_inquiries', id), docData);
    return {
      ticketCode,
      inquiry: {
        id,
        ticketCode,
        citizenName: docData.citizenName,
        citizenPhone: docData.citizenPhone,
        citizenEmail: docData.citizenEmail,
        question: docData.question,
        answer: null,
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// =========================================================================
// ADMIN AUTHENTICATION, RBAC & INITIAL CLOUD SEEDING
// =========================================================================

const inFlightAdminResolutions = new Map<string, Promise<AdminUser | null>>();
const inFlightSeedRuns = new Map<string, Promise<void>>();

export async function resolveAdminOfficerFromFirebaseUser(user: User): Promise<AdminUser | null> {
  const existingPromise = inFlightAdminResolutions.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const run = (async (): Promise<AdminUser | null> => {
    const email = (user.email || '').toLowerCase();
    if (!user.emailVerified) {
      return null;
    }

    // Ensure the Firebase Auth ID token is fresh before issuing rule-checked Firestore requests
    await user.getIdToken(false);

    if (email === BOOTSTRAP_ADMIN_EMAIL) {
      const displayName =
        clampStr((user.displayName || '').trim(), 120) || 'Quản trị viên CSGT Đà Nẵng';
      const adminRef = doc(db, 'admins', user.uid);
      try {
        const snap = await getDoc(adminRef);
        if (!snap.exists()) {
          await setDoc(adminRef, {
            uid: user.uid,
            email: clampStr((user.email || BOOTSTRAP_ADMIN_EMAIL).trim(), 254),
            name: displayName,
            role: 'admin',
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `admins/${user.uid}`);
      }

      return {
        id: user.uid,
        name: displayName,
        rank: 'Quản trị viên hệ thống',
        email: user.email || BOOTSTRAP_ADMIN_EMAIL,
        role: 'admin',
        roleLabel: getRoleLabel('admin'),
        avatarText: getAvatarText(displayName),
        status: 'active',
      };
    }

    // Secondary admins registered in /admins/{uid}
    try {
      const snap = await getDoc(doc(db, 'admins', user.uid));
      if (!snap.exists()) return null;
      const data = snap.data() as { name?: string; role?: AdminRole; email?: string };
      const role: AdminRole = data.role || 'editor';
      const name = data.name || user.displayName || 'Cán bộ CSGT';
      return {
        id: user.uid,
        name,
        rank: role === 'admin' ? 'Quản trị viên' : 'Cán bộ quản trị',
        email: data.email || user.email || '',
        role,
        roleLabel: getRoleLabel(role),
        avatarText: getAvatarText(name),
        status: 'active',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
    }
  })().finally(() => {
    inFlightAdminResolutions.delete(user.uid);
  });

  inFlightAdminResolutions.set(user.uid, run);
  return run;
}

export async function writeAuditLogToFirestore(
  userName: string,
  action: string,
  target: string,
  details: string
): Promise<void> {
  const uid = requireSignedInUid();
  const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `audit_logs/${id}`;
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      id,
      timestamp: formatNowVi(),
      userName: clampStr(userName, 120),
      userUid: uid,
      action: clampStr(action, 120),
      target: clampStr(target, 260),
      details: clampStr(details, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function seedFirestoreDefaultsIfNeeded(user: User): Promise<void> {
  const existingSeed = inFlightSeedRuns.get(user.uid);
  if (existingSeed) {
    return existingSeed;
  }

  const run = runSeedFirestoreDefaultsIfNeeded(user).finally(() => {
    inFlightSeedRuns.delete(user.uid);
  });
  inFlightSeedRuns.set(user.uid, run);
  return run;
}

async function runSeedFirestoreDefaultsIfNeeded(user: User): Promise<void> {
  const uid = user.uid;

  // 1. Portal Config
  try {
    const configRef = doc(db, 'portal_config', 'main');
    const configSnap = await getDoc(configRef);
    if (!configSnap.exists()) {
      await setDoc(configRef, {
        ...DEFAULT_PORTAL_CONFIG,
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = configSnap.data() as Partial<PortalConfig>;
      const serialized = JSON.stringify(existingData);
      if (
        serialized.includes('0236.3822.345') ||
        serialized.includes('9 mục') ||
        serialized.includes('https://dichvucong.gov.vn') ||
        serialized.toLowerCase().includes('đơn đề nghị')
      ) {
        const cleaned = normalizePortalConfig(existingData);
        await setDoc(configRef, {
          ...cleaned,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'portal_config/main');
  }

  // 2. Procedures
  try {
    const procsSnap = await getDocs(collection(db, 'procedures'));
    if (procsSnap.empty) {
      await Promise.all(
        INITIAL_PROCEDURES.map((p, idx) =>
          setDoc(doc(db, 'procedures', p.id), buildProcedurePayload(p, uid, idx + 1))
        )
      );
    } else {
      const legacyTargets: Array<{ id: string; defaultSort: number; check: (r: Record<string, unknown>) => boolean }> = [
        { id: 'gplx-01', defaultSort: 1, check: isLegacyGplx01Doc },
        { id: 'gplx-02', defaultSort: 2, check: isLegacyGplx02Doc },
        { id: 'gplx-03', defaultSort: 3, check: isLegacyGplx03Doc },
        { id: 'gplx-04', defaultSort: 4, check: isLegacyGplx04Doc },
        { id: 'gplx-05', defaultSort: 5, check: isLegacyGplx05Doc },
        { id: 'gplx-06', defaultSort: 6, check: isLegacyGplx06Doc },
        { id: 'gplx-07', defaultSort: 7, check: isLegacyGplx07Doc },
      ];
      for (const target of legacyTargets) {
        const snap = procsSnap.docs.find((d) => d.id === target.id);
        if (!snap) continue;
        const raw = snap.data() as Record<string, unknown>;
        if (target.check(raw)) {
          const freshProc = INITIAL_PROCEDURES.find((p) => p.id === target.id);
          if (freshProc) {
            const sortOrder = typeof raw.sortOrder === 'number' ? raw.sortOrder : target.defaultSort;
            await setDoc(
              doc(db, 'procedures', target.id),
              buildProcedurePayload({ ...freshProc, isHidden: Boolean(raw.isHidden) }, uid, sortOrder)
            );
          }
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'procedures');
  }

  // 3. Legal Docs
  try {
    const docsSnap = await getDocs(collection(db, 'legal_docs'));
    if (docsSnap.empty) {
      await Promise.all(
        INITIAL_LEGAL_DOCS.map((d, idx) =>
          setDoc(doc(db, 'legal_docs', d.id), {
            id: d.id,
            number: clampStr(d.number, 120),
            title: clampStr(d.title, 300),
            type: d.type,
            issuer: clampStr(d.issuer, 200),
            issueDate: clampStr(d.issueDate, 40),
            effectiveDate: clampStr(d.effectiveDate, 40),
            status: d.status,
            summary: clampStr(d.summary, 3000),
            contentHighlights: (d.contentHighlights || []).slice(0, 30).map((s) => clampStr(s, 950)),
            pdfUrl: d.pdfUrl || null,
            downloadName: d.downloadName || null,
            attachmentFileId: d.attachmentFileId || null,
            isPublic: true,
            sortOrder: idx + 1,
            updatedByUid: uid,
            updatedAt: serverTimestamp(),
          })
        )
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'legal_docs');
  }

  // 4. FAQs
  try {
    const faqsSnap = await getDocs(collection(db, 'faqs'));
    if (faqsSnap.empty) {
      await Promise.all(
        INITIAL_FAQS.map((f, idx) =>
          setDoc(doc(db, 'faqs', f.id), {
            id: f.id,
            category: clampStr(f.category, 120),
            question: clampStr(f.question, 600),
            answer: clampStr(f.answer, 5000),
            relatedProcedureSlug: f.relatedProcedureSlug || null,
            isPublic: true,
            sortOrder: idx + 1,
            updatedByUid: uid,
            updatedAt: serverTimestamp(),
          })
        )
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'faqs');
  }

  // 5. Articles
  try {
    const artSnap = await getDocs(collection(db, 'articles'));
    if (artSnap.empty) {
      await Promise.all(
        DEFAULT_SEED_ARTICLES.map((a) =>
          setDoc(doc(db, 'articles', a.id), {
            id: a.id,
            title: clampStr(a.title, 260),
            category: clampStr(a.category, 100),
            excerpt: clampStr(a.excerpt, 1000),
            content: clampStr(a.content, 40000),
            status: a.status,
            isPinned: a.isPinned,
            images: a.images,
            attachments: a.attachments,
            authorName: clampStr(a.authorName, 120),
            authorRank: clampStr(a.authorRank, 100),
            authorUid: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            publishedAt: a.publishedAt,
          })
        )
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'articles');
  }

  // 6. Officers roster
  try {
    const officersSnap = await getDocs(collection(db, 'officers'));
    if (officersSnap.empty) {
      const officerId = 'officer-primary';
      await setDoc(doc(db, 'officers', officerId), {
        id: officerId,
        name: clampStr(user.displayName || 'Quản trị viên CSGT Đà Nẵng', 120),
        rank: 'Quản trị viên chính',
        email: clampStr(user.email || BOOTSTRAP_ADMIN_EMAIL, 254),
        role: 'admin',
        roleLabel: 'Quản trị viên',
        status: 'active',
        passcodeHint: 'Google Auth',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'officers');
  }
}

// =========================================================================
// ADMIN SUBSCRIPTIONS
// =========================================================================

export function subscribeAdminProcedures(onData: (procs: Procedure[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'procedures'),
    (snap) => {
      const mapped = snap.docs
        .map((d, idx) => mapDocToProcedure(d.data() as Record<string, unknown>, idx))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.proc);
      onData(mapped);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'procedures');
    }
  );
}

export function subscribeAdminArticles(onData: (articles: Article[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'articles'),
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToArticle(d.data() as Record<string, unknown>))
        .sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt);
        });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'articles');
    }
  );
}

export function subscribeAdminLegalDocs(onData: (docs: LegalDocument[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'legal_docs'),
    (snap) => {
      const mapped = snap.docs
        .map((d, idx) => mapDocToLegalDoc(d.data() as Record<string, unknown>, idx))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.docItem);
      onData(mapped);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'legal_docs');
    }
  );
}

export function subscribeAdminFaqs(onData: (faqs: FAQItem[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'faqs'),
    (snap) => {
      const mapped = snap.docs
        .map((d, idx) => mapDocToFaq(d.data() as Record<string, unknown>, idx))
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.faq);
      onData(mapped);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'faqs');
    }
  );
}

export function subscribeAdminInquiries(onData: (inquiries: CitizenInquiry[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'citizen_inquiries'),
    (snap) => {
      const list: CitizenInquiry[] = snap.docs
        .map((d): CitizenInquiry => {
          const raw = d.data() as Record<string, unknown>;
          return {
            id: String(raw.id || d.id),
            ticketCode: String(raw.ticketCode || ''),
            citizenName: String(raw.citizenName || ''),
            citizenPhone: String(raw.citizenPhone || ''),
            citizenEmail: String(raw.citizenEmail || ''),
            question: String(raw.question || ''),
            answer: typeof raw.answer === 'string' ? raw.answer : null,
            status: raw.status === 'answered' ? 'answered' : 'pending',
            createdAt: toIsoString(raw.createdAt),
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'citizen_inquiries');
    }
  );
}

export function subscribeAdminOfficers(onData: (officers: PasscodeAccountRecord[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'officers'),
    (snap) => {
      const list: PasscodeAccountRecord[] = snap.docs
        .map((d): PasscodeAccountRecord => {
          const raw = d.data() as Record<string, unknown>;
          return {
            id: String(raw.id || d.id),
            name: String(raw.name || ''),
            rank: String(raw.rank || ''),
            email: typeof raw.email === 'string' ? raw.email : '',
            role: (raw.role as AdminRole) || 'editor',
            roleLabel: String(raw.roleLabel || 'Biên tập viên'),
            status: raw.status === 'revoked' ? 'revoked' : 'active',
            passcodeHint: String(raw.passcodeHint || 'Google Auth'),
            createdAt: String(raw.createdAt || ''),
            lastLoginAt: typeof raw.lastLoginAt === 'string' && raw.lastLoginAt ? raw.lastLoginAt : null,
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'officers');
    }
  );
}

export function subscribeAdminAuditLogs(onData: (logs: AuditLog[]) => void): Unsubscribe {
  return onSnapshot(
    collection(db, 'audit_logs'),
    (snap) => {
      const list: AuditLog[] = snap.docs
        .map((d) => {
          const raw = d.data() as Record<string, unknown>;
          return {
            id: String(raw.id || d.id),
            timestamp: String(raw.timestamp || ''),
            userName: String(raw.userName || ''),
            action: String(raw.action || ''),
            target: String(raw.target || ''),
            details: String(raw.details || ''),
            _createdIso: toIsoString(raw.createdAt),
          };
        })
        .sort((a, b) => b._createdIso.localeCompare(a._createdIso))
        .map(({ _createdIso: _ignore, ...log }) => log);
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'audit_logs');
    }
  );
}

// =========================================================================
// ADMIN WRITE OPERATIONS (Firestore Persistent Storage)
// =========================================================================

export async function createArticleInFirestore(
  payload: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
    status: ArticleStatus;
    isPinned: boolean;
    images: UploadedFileMeta[];
    attachments: UploadedFileMeta[];
  },
  officer: AdminUser
): Promise<Article> {
  const uid = requireSignedInUid();
  const id = `art-${Date.now()}`;
  const publishedAt = payload.status === 'published' ? new Date().toISOString() : null;
  const path = `articles/${id}`;

  const docData = {
    id,
    title: clampStr(payload.title.trim(), 260),
    category: clampStr(payload.category.trim(), 100),
    excerpt: clampStr(payload.excerpt.trim(), 1000),
    content: clampStr(payload.content.trim(), 40000),
    status: payload.status,
    isPinned: Boolean(payload.isPinned),
    images: (payload.images || []).slice(0, 20),
    attachments: (payload.attachments || []).slice(0, 20),
    authorName: clampStr(officer.name, 120),
    authorRank: clampStr(officer.rank, 100),
    authorUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    publishedAt,
  };

  try {
    await setDoc(doc(db, 'articles', id), docData);
    await writeAuditLogToFirestore(
      officer.name,
      payload.status === 'published' ? 'Đăng bài viết công khai' : 'Lưu bài viết nháp',
      docData.title,
      `Chuyên mục: ${docData.category}`
    );
    const nowIso = new Date().toISOString();
    return {
      id,
      title: docData.title,
      category: docData.category,
      excerpt: docData.excerpt,
      content: docData.content,
      status: docData.status,
      isPinned: docData.isPinned,
      images: docData.images,
      attachments: docData.attachments,
      authorName: docData.authorName,
      authorRank: docData.authorRank,
      createdAt: nowIso,
      updatedAt: nowIso,
      publishedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateArticleInFirestore(
  id: string,
  payload: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
    status: ArticleStatus;
    isPinned: boolean;
    images: UploadedFileMeta[];
    attachments: UploadedFileMeta[];
    existingPublishedAt?: string | null;
  },
  officer: AdminUser
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(id, 'art');
  const path = `articles/${safeId}`;
  const publishedAt =
    payload.status === 'published'
      ? payload.existingPublishedAt || new Date().toISOString()
      : null;

  try {
    await updateDoc(doc(db, 'articles', safeId), {
      title: clampStr(payload.title.trim(), 260),
      category: clampStr(payload.category.trim(), 100),
      excerpt: clampStr(payload.excerpt.trim(), 1000),
      content: clampStr(payload.content.trim(), 40000),
      status: payload.status,
      isPinned: Boolean(payload.isPinned),
      images: (payload.images || []).slice(0, 20),
      attachments: (payload.attachments || []).slice(0, 20),
      authorName: clampStr(officer.name, 120),
      authorRank: clampStr(officer.rank, 100),
      updatedAt: serverTimestamp(),
      publishedAt,
    });
    await writeAuditLogToFirestore(
      officer.name,
      'Cập nhật bài viết',
      payload.title,
      `Trạng thái: ${payload.status === 'published' ? 'Đã đăng' : 'Bản nháp'}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteArticleInFirestore(
  article: Article,
  officer: AdminUser
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(article.id, 'art');
  const path = `articles/${safeId}`;
  try {
    await deleteDoc(doc(db, 'articles', safeId));
    await writeAuditLogToFirestore(officer.name, 'Xóa bài viết', article.title, `Mã bài: ${safeId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createProcedureInFirestore(
  proc: Procedure,
  sortOrder: number,
  officer: AdminUser
): Promise<Procedure> {
  const uid = requireSignedInUid();
  const safeId = sanitizeFirestoreId(proc.id || `gplx-${Date.now()}`, 'gplx');
  const normalizedProc: Procedure = {
    ...proc,
    id: safeId,
    slug: sanitizeProcedureSlug(proc.slug || proc.title),
    forms: [],
  };
  const path = `procedures/${safeId}`;
  try {
    await setDoc(doc(db, 'procedures', safeId), buildProcedurePayload(normalizedProc, uid, sortOrder));
    await writeAuditLogToFirestore(
      officer.name,
      'Thêm thủ tục GPLX mới',
      normalizedProc.title,
      `Đường dẫn: /thu-tuc/${normalizedProc.slug}`
    );
    return normalizedProc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProcedureInFirestore(
  id: string,
  proc: Procedure,
  sortOrder: number,
  officer: AdminUser
): Promise<Procedure> {
  const uid = requireSignedInUid();
  const safeId = sanitizeFirestoreId(id, 'gplx');
  const normalizedProc: Procedure = {
    ...proc,
    id: safeId,
    slug: sanitizeProcedureSlug(proc.slug || proc.title),
    forms: [],
  };
  const path = `procedures/${safeId}`;
  const fullPayload = buildProcedurePayload(normalizedProc, uid, sortOrder);
  const { id: _ignoreId, ...updateFields } = fullPayload;

  try {
    await updateDoc(doc(db, 'procedures', safeId), updateFields);
    await writeAuditLogToFirestore(
      officer.name,
      'Cập nhật nội dung thủ tục GPLX',
      normalizedProc.title,
      `Cập nhật chi tiết thủ tục /thu-tuc/${normalizedProc.slug}`
    );
    return normalizedProc;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProcedureVisibilityInFirestore(
  proc: Procedure,
  sortOrder: number,
  officer: AdminUser
): Promise<void> {
  const updated: Procedure = { ...proc, isHidden: !proc.isHidden };
  await updateProcedureInFirestore(proc.id, updated, sortOrder, officer);
}

export async function deleteProcedureInFirestore(
  proc: Procedure,
  officer: AdminUser
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(proc.id, 'gplx');
  const path = `procedures/${safeId}`;
  try {
    await deleteDoc(doc(db, 'procedures', safeId));
    await writeAuditLogToFirestore(officer.name, 'Xóa thủ tục GPLX', proc.title, `Mã: ${safeId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createLegalDocInFirestore(
  legalDoc: LegalDocument,
  sortOrder: number,
  officer: AdminUser
): Promise<void> {
  const uid = requireSignedInUid();
  const safeId = sanitizeFirestoreId(legalDoc.id || `doc-${Date.now()}`, 'doc');
  const path = `legal_docs/${safeId}`;
  try {
    await setDoc(doc(db, 'legal_docs', safeId), {
      id: safeId,
      number: clampStr(legalDoc.number, 120),
      title: clampStr(legalDoc.title, 300),
      type: legalDoc.type,
      issuer: clampStr(legalDoc.issuer, 200),
      issueDate: clampStr(legalDoc.issueDate, 40),
      effectiveDate: clampStr(legalDoc.effectiveDate, 40),
      status: legalDoc.status,
      summary: clampStr(legalDoc.summary, 3000),
      contentHighlights: (legalDoc.contentHighlights || []).slice(0, 30),
      pdfUrl: legalDoc.pdfUrl || null,
      downloadName: legalDoc.downloadName || null,
      attachmentFileId: legalDoc.attachmentFileId || null,
      isPublic: true,
      sortOrder,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLogToFirestore(
      officer.name,
      'Thêm văn bản pháp luật',
      legalDoc.number,
      legalDoc.title
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLegalDocInFirestore(
  id: string,
  legalDoc: LegalDocument,
  sortOrder: number,
  officer: AdminUser
): Promise<void> {
  const uid = requireSignedInUid();
  const safeId = sanitizeFirestoreId(id, 'doc');
  const path = `legal_docs/${safeId}`;
  try {
    await updateDoc(doc(db, 'legal_docs', safeId), {
      number: clampStr(legalDoc.number, 120),
      title: clampStr(legalDoc.title, 300),
      type: legalDoc.type,
      issuer: clampStr(legalDoc.issuer, 200),
      issueDate: clampStr(legalDoc.issueDate, 40),
      effectiveDate: clampStr(legalDoc.effectiveDate, 40),
      status: legalDoc.status,
      summary: clampStr(legalDoc.summary, 3000),
      contentHighlights: (legalDoc.contentHighlights || []).slice(0, 30),
      pdfUrl: legalDoc.pdfUrl || null,
      downloadName: legalDoc.downloadName || null,
      attachmentFileId: legalDoc.attachmentFileId || null,
      isPublic: true,
      sortOrder,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLogToFirestore(
      officer.name,
      'Cập nhật văn bản pháp luật',
      legalDoc.number,
      `Trạng thái: ${legalDoc.status}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLegalDocInFirestore(
  legalDoc: LegalDocument,
  officer: AdminUser
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(legalDoc.id, 'doc');
  try {
    await deleteDoc(doc(db, 'legal_docs', safeId));
    await writeAuditLogToFirestore(
      officer.name,
      'Xóa văn bản pháp luật',
      legalDoc.number,
      legalDoc.title
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `legal_docs/${safeId}`);
  }
}

export async function createFaqInFirestore(
  faq: Omit<FAQItem, 'id'>,
  sortOrder: number,
  officer: AdminUser
): Promise<void> {
  const uid = requireSignedInUid();
  const id = `faq-${Date.now()}`;
  const path = `faqs/${id}`;
  try {
    await setDoc(doc(db, 'faqs', id), {
      id,
      category: clampStr(faq.category, 120),
      question: clampStr(faq.question, 600),
      answer: clampStr(faq.answer, 5000),
      relatedProcedureSlug: faq.relatedProcedureSlug || null,
      isPublic: true,
      sortOrder,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLogToFirestore(officer.name, 'Thêm câu hỏi FAQ', faq.category, faq.question);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFaqInFirestore(
  id: string,
  faq: FAQItem,
  sortOrder: number,
  officer: AdminUser
): Promise<void> {
  const uid = requireSignedInUid();
  const safeId = sanitizeFirestoreId(id, 'faq');
  const path = `faqs/${safeId}`;
  try {
    await updateDoc(doc(db, 'faqs', safeId), {
      category: clampStr(faq.category, 120),
      question: clampStr(faq.question, 600),
      answer: clampStr(faq.answer, 5000),
      relatedProcedureSlug: faq.relatedProcedureSlug || null,
      isPublic: true,
      sortOrder,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLogToFirestore(officer.name, 'Cập nhật FAQ', faq.category, faq.question);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFaqInFirestore(faq: FAQItem, officer: AdminUser): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(faq.id, 'faq');
  try {
    await deleteDoc(doc(db, 'faqs', safeId));
    await writeAuditLogToFirestore(officer.name, 'Xóa câu hỏi FAQ', faq.category, faq.question);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `faqs/${safeId}`);
  }
}

export async function answerInquiryInFirestore(
  inquiry: CitizenInquiry,
  answer: string,
  publishToFaq: boolean,
  officer: AdminUser,
  nextFaqSortOrder: number
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(inquiry.id, 'inq');
  const path = `citizen_inquiries/${safeId}`;
  try {
    await updateDoc(doc(db, 'citizen_inquiries', safeId), {
      answer: clampStr(answer.trim(), 5000),
      status: 'answered',
      updatedAt: serverTimestamp(),
    });
    if (publishToFaq) {
      await createFaqInFirestore(
        {
          category: 'Giải đáp kiến nghị công dân',
          question: inquiry.question,
          answer: answer.trim(),
        },
        nextFaqSortOrder,
        officer
      );
    }
    await writeAuditLogToFirestore(
      officer.name,
      'Phản hồi kiến nghị công dân',
      inquiry.ticketCode,
      publishToFaq ? 'Đã trả lời và đăng công khai lên mục Hỏi đáp' : 'Đã lưu phản hồi kiến nghị'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function savePortalConfigToFirestore(
  partial: Partial<PortalConfig>,
  currentConfig: PortalConfig,
  officer: AdminUser,
  sectionLabel?: string
): Promise<PortalConfig> {
  const uid = requireSignedInUid();
  const merged = normalizePortalConfig({
    ...currentConfig,
    ...partial,
  });
  const path = 'portal_config/main';
  try {
    await setDoc(doc(db, 'portal_config', 'main'), {
      ...merged,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLogToFirestore(
      officer.name,
      'Cập nhật cấu hình cổng thông tin',
      sectionLabel || 'Toàn bộ cấu hình cổng',
      'Lưu cấu hình giao diện, danh mục hoặc thông tin liên hệ vào Firestore'
    );
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetPortalConfigSectionInFirestore(
  currentConfig: PortalConfig,
  officer: AdminUser,
  section?: keyof PortalConfig
): Promise<PortalConfig> {
  const nextConfig = section
    ? {
        ...currentConfig,
        [section]: DEFAULT_PORTAL_CONFIG[section],
      }
    : DEFAULT_PORTAL_CONFIG;
  return savePortalConfigToFirestore(
    nextConfig,
    currentConfig,
    officer,
    section ? `Khôi phục mặc định mục ${section}` : 'Khôi phục mặc định cấu hình cổng'
  );
}

export async function resetAllDefaultDataInFirestore(officer: AdminUser): Promise<void> {
  const uid = requireSignedInUid();
  try {
    await setDoc(doc(db, 'portal_config', 'main'), {
      ...DEFAULT_PORTAL_CONFIG,
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    await Promise.all([
      ...INITIAL_PROCEDURES.map((p, idx) =>
        setDoc(doc(db, 'procedures', p.id), buildProcedurePayload(p, uid, idx + 1))
      ),
      ...INITIAL_LEGAL_DOCS.map((d, idx) =>
        setDoc(doc(db, 'legal_docs', d.id), {
          id: d.id,
          number: d.number,
          title: d.title,
          type: d.type,
          issuer: d.issuer,
          issueDate: d.issueDate,
          effectiveDate: d.effectiveDate,
          status: d.status,
          summary: d.summary,
          contentHighlights: d.contentHighlights,
          pdfUrl: d.pdfUrl || null,
          downloadName: d.downloadName || null,
          attachmentFileId: d.attachmentFileId || null,
          isPublic: true,
          sortOrder: idx + 1,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        })
      ),
      ...INITIAL_FAQS.map((f, idx) =>
        setDoc(doc(db, 'faqs', f.id), {
          id: f.id,
          category: f.category,
          question: f.question,
          answer: f.answer,
          relatedProcedureSlug: f.relatedProcedureSlug || null,
          isPublic: true,
          sortOrder: idx + 1,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        })
      ),
    ]);
    await writeAuditLogToFirestore(
      officer.name,
      'Khôi phục dữ liệu chuẩn Thông tư 108',
      'Toàn bộ 8 thủ tục, văn bản pháp luật, FAQ & cấu hình cổng',
      'Đã đồng bộ lại dữ liệu chuẩn trên Cloud Firestore (hotline 0236.3821.306, bỏ đơn đề nghị)'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'reset_defaults');
  }
}

// Officers / RBAC Records (Passcode-only without Gmail, or Google Auth)
export async function createOfficerInFirestore(
  payload: {
    id?: string;
    name: string;
    rank: string;
    email?: string;
    role: AdminRole;
    passcodeHint?: string;
    googleUid?: string;
  },
  actor: AdminUser
): Promise<void> {
  requireSignedInUid();
  const id = sanitizeFirestoreId(payload.id || `officer-${Date.now()}`, 'officer');
  const path = `officers/${id}`;
  const cleanEmail = (payload.email || '').trim();
  const cleanHint = (payload.passcodeHint || '').trim() || cleanEmail || 'Passcode';
  try {
    await setDoc(doc(db, 'officers', id), {
      id,
      name: clampStr(payload.name.trim(), 120),
      rank: clampStr(payload.rank.trim(), 100),
      email: cleanEmail ? clampStr(cleanEmail, 254) : null,
      role: payload.role,
      roleLabel: getRoleLabel(payload.role),
      status: 'active',
      passcodeHint: clampStr(cleanHint, 32),
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      updatedAt: serverTimestamp(),
    });
    if (cleanEmail && payload.googleUid && /^[a-zA-Z0-9_\-]+$/.test(payload.googleUid.trim())) {
      const uid = payload.googleUid.trim();
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: clampStr(cleanEmail, 254),
        name: clampStr(payload.name.trim(), 120),
        role: payload.role,
        createdAt: serverTimestamp(),
      });
    }
    await writeAuditLogToFirestore(
      actor.name,
      'Cấp quyền cán bộ mới',
      `${payload.rank} ${payload.name}`,
      `Vai trò: ${getRoleLabel(payload.role)} (${cleanHint})`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOfficerInFirestore(
  id: string,
  payload: { role?: AdminRole; status?: 'active' | 'revoked'; passcodeHint?: string },
  actor: AdminUser
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(id, 'officer');
  const path = `officers/${safeId}`;
  const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (payload.role) {
    updates.role = payload.role;
    updates.roleLabel = getRoleLabel(payload.role);
  }
  if (payload.status) {
    updates.status = payload.status;
  }
  if (payload.passcodeHint) {
    updates.passcodeHint = clampStr(payload.passcodeHint, 32);
  }
  try {
    const snap = await getDoc(doc(db, 'officers', safeId));
    if (snap.exists()) {
      await updateDoc(doc(db, 'officers', safeId), updates);
    }
    await writeAuditLogToFirestore(
      actor.name,
      'Cập nhật phân quyền cán bộ',
      safeId,
      JSON.stringify(payload)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOfficerInFirestore(
  record: PasscodeAccountRecord,
  actor: AdminUser
): Promise<void> {
  requireSignedInUid();
  const safeId = sanitizeFirestoreId(record.id, 'officer');
  try {
    const snap = await getDoc(doc(db, 'officers', safeId));
    if (snap.exists()) {
      await deleteDoc(doc(db, 'officers', safeId));
    }
    await writeAuditLogToFirestore(
      actor.name,
      'Xóa tài khoản cán bộ',
      record.name,
      `Mã: ${safeId}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `officers/${safeId}`);
  }
}

export async function syncPasscodeOverridesToFirestore(
  overrides: {
    flags: {
      portalConfig: boolean;
      articles: boolean;
      procedures: boolean;
      legalDocs: boolean;
      faqs: boolean;
    };
    config?: PortalConfig;
    articles?: Article[];
    procedures?: Procedure[];
    legalDocs?: LegalDocument[];
    faqs?: FAQItem[];
  },
  actor: AdminUser
): Promise<void> {
  const uid = requireSignedInUid();
  const tasks: Promise<unknown>[] = [];

  if (overrides.flags.portalConfig && overrides.config) {
    const normalized = normalizePortalConfig(overrides.config);
    tasks.push(
      setDoc(doc(db, 'portal_config', 'main'), {
        ...normalized,
        updatedByUid: uid,
        updatedAt: serverTimestamp(),
      })
    );
  }

  if (overrides.flags.procedures && Array.isArray(overrides.procedures)) {
    overrides.procedures.forEach((p, idx) => {
      const safeId = sanitizeFirestoreId(p.id, 'gplx');
      tasks.push(setDoc(doc(db, 'procedures', safeId), buildProcedurePayload(p, uid, idx + 1)));
    });
  }

  if (overrides.flags.articles && Array.isArray(overrides.articles)) {
    overrides.articles.forEach((a) => {
      const safeId = sanitizeFirestoreId(a.id, 'art');
      tasks.push(
        setDoc(doc(db, 'articles', safeId), {
          id: safeId,
          title: clampStr(a.title, 260),
          category: clampStr(a.category || 'Thông báo nghiệp vụ', 100),
          excerpt: clampStr(a.excerpt || '', 1000),
          content: clampStr(a.content || '', 40000),
          status: a.status === 'draft' ? 'draft' : 'published',
          isPinned: Boolean(a.isPinned),
          images: (a.images || []).slice(0, 20),
          attachments: (a.attachments || []).slice(0, 20),
          authorName: clampStr(a.authorName || actor.name, 120),
          authorRank: clampStr(a.authorRank || actor.rank, 100),
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          publishedAt: a.publishedAt || null,
        })
      );
    });
  }

  if (overrides.flags.legalDocs && Array.isArray(overrides.legalDocs)) {
    overrides.legalDocs.forEach((d, idx) => {
      const safeId = sanitizeFirestoreId(d.id, 'doc');
      tasks.push(
        setDoc(doc(db, 'legal_docs', safeId), {
          id: safeId,
          number: clampStr(d.number, 120),
          title: clampStr(d.title, 300),
          type: d.type,
          issuer: clampStr(d.issuer, 200),
          issueDate: clampStr(d.issueDate, 40),
          effectiveDate: clampStr(d.effectiveDate, 40),
          status: d.status,
          summary: clampStr(d.summary, 3000),
          contentHighlights: (d.contentHighlights || []).slice(0, 30).map((s) => clampStr(s, 950)),
          pdfUrl: d.pdfUrl || null,
          downloadName: d.downloadName || null,
          attachmentFileId: d.attachmentFileId || null,
          isPublic: true,
          sortOrder: idx + 1,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        })
      );
    });
  }

  if (overrides.flags.faqs && Array.isArray(overrides.faqs)) {
    overrides.faqs.forEach((f, idx) => {
      const safeId = sanitizeFirestoreId(f.id, 'faq');
      tasks.push(
        setDoc(doc(db, 'faqs', safeId), {
          id: safeId,
          category: clampStr(f.category, 120),
          question: clampStr(f.question, 600),
          answer: clampStr(f.answer, 5000),
          relatedProcedureSlug: f.relatedProcedureSlug || null,
          isPublic: true,
          sortOrder: idx + 1,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        })
      );
    });
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}
