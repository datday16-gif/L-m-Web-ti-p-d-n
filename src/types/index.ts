export type ProcedureCategory = 
  | 'cap-moi' 
  | 'doi-gplx' 
  | 'cap-lai' 
  | 'phuc-hoi-diem' 
  | 'qua-han' 
  | 'quoc-te';

export interface DossierItem {
  id: string;
  name: string;
  isOriginal: boolean;
  isCopy: boolean;
  note?: string;
}

export interface ProcedureStep {
  step: number;
  title: string;
  description: string;
  department: string;
  duration?: string;
}

export interface LegalBase {
  documentName: string;
  documentNumber: string;
  article: string;
  effectiveDate: string;
  url?: string;
}

export interface ProcedureForm {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'PDF' | 'DOCX';
  samplePreviewText?: string;
  downloadUrl?: string;
  attachmentFileId?: string;
  downloadName?: string;
}

export interface ProcedureFAQ {
  question: string;
  answer: string;
}

export interface Procedure {
  id: string;
  slug: string;
  code?: string;
  title: string;
  shortDescription: string;
  category: ProcedureCategory;
  categoryLabel: string;
  targetAudience: string[];
  conditions: string[];
  dossier: DossierItem[];
  dossierCount: string;
  executionMethod: {
    online: string;
    inPerson: string;
    postal?: string;
  };
  receptionPlace: string[];
  steps: ProcedureStep[];
  processingTime?: string;
  fee: {
    amount: string;
    unit: string;
    note: string;
    legalBasis: string;
  };
  result: string;
  legalBases: LegalBase[];
  forms?: ProcedureForm[];
  faqs: ProcedureFAQ[];
  onlineServiceUrl: string;
  isOfficial: boolean;
  lastUpdated: string;
  isHidden?: boolean;
  statusBadge?: string;
  importantNotes?: string[];
  extraSections?: Array<{ id: string; title: string; content: string }>;
}

export interface LegalDocument {
  id: string;
  number: string;
  title: string;
  type: 'Luật' | 'Nghị định' | 'Thông tư' | 'Quyết định' | 'Biểu mẫu' | 'Tài liệu hướng dẫn';
  issuer: string;
  issueDate: string;
  effectiveDate: string;
  status: 'Còn hiệu lực' | 'Đang cập nhật/xác minh' | 'Hết hiệu lực';
  summary: string;
  contentHighlights: string[];
  pdfUrl?: string;
  downloadName?: string;
  attachmentFileId?: string;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  relatedProcedureSlug?: string;
}

export interface UploadedFileMeta {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'document';
  url: string;
  downloadUrl: string;
  createdAt: string;
}

export type ArticleStatus = 'draft' | 'published';

export interface Article {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  status: ArticleStatus;
  isPinned: boolean;
  images: UploadedFileMeta[];
  attachments: UploadedFileMeta[];
  authorName: string;
  authorRank: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface CitizenInquiry {
  id: string;
  ticketCode: string;
  citizenName: string;
  citizenPhone: string;
  citizenEmail: string;
  question: string;
  answer: string | null;
  status: 'pending' | 'answered';
  createdAt: string;
}

export type AdminRole = 'admin' | 'editor' | 'viewer';

export interface AdminUser {
  id: string;
  name: string;
  rank: string;
  email?: string;
  role: AdminRole;
  roleLabel: string;
  avatarText: string;
  status: 'active' | 'revoked';
}

export interface PasscodeAccountRecord {
  id: string;
  name: string;
  rank: string;
  email?: string;
  role: AdminRole;
  roleLabel: string;
  status: 'active' | 'revoked';
  passcodeHint: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  action: string;
  target: string;
  details: string;
}

export interface PageBannerCopy {
  badge: string;
  title: string;
  titleHighlight: string;
  description: string;
}

export interface ReceptionBranch {
  title: string;
  address: string;
  role: string;
  phone: string;
  time: string;
  isMain: boolean;
}

export interface PortalExternalLink {
  label: string;
  url: string;
  isHighlighted?: boolean;
}

export interface PortalHeaderConfig {
  orgName: string;
  unitName: string;
  brandTitle: string;
  brandSubtitle: string;
  hotline: string;
  logoUrl: string;
  navLabels: {
    home: string;
    articles: string;
    procedures: string;
    wizard: string;
    legal: string;
    faqs: string;
    contact: string;
  };
}

export interface BannerHeroSlide {
  id: string;
  url: string;
  badge?: string;
  caption?: string;
}

export interface PortalBannerConfig {
  badgeText: string;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  searchPlaceholder: string;
  wizardCtaText: string;
  backgroundImageUrl: string;
  heroPhotoUrl: string;
  heroPhotoBadge: string;
  heroPhotoCaption: string;
  heroSlides?: BannerHeroSlide[];
  quickSearchTags: Array<{ label: string; query: string }>;
  highlightCards: Array<{ title: string; description: string; procedureSlug: string }>;
  vnetrafficCard: {
    title: string;
    description: string;
    url: string;
  };
  trustItems: Array<{ title: string; subtitle: string }>;
}

export interface MedicalFacilityItem {
  name: string;
  address: string;
  phone?: string;
  note?: string;
}

export interface GplxServicePointItem {
  name: string;
  address: string;
  phone?: string;
  hours?: string;
  scope?: string;
}

export interface PortalHomeConfig {
  articlesKicker: string;
  articlesEmptyTitle: string;
  articlesEmptyDesc: string;
  proceduresKicker: string;
  proceduresHeading: string;
  proceduresSubtitle: string;
  smartCtaBadge: string;
  smartCtaHeading: string;
  smartCtaHighlight: string;
  smartCtaDesc: string;
  smartCtaBtnWizard: string;
  smartCtaBtnCalc: string;
  smartCtaBtnVneTraffic: string;
  smartCtaVneTrafficUrl: string;
  medicalFacilitiesTitle?: string;
  medicalFacilitiesSubtitle?: string;
  medicalFacilities?: MedicalFacilityItem[];
  gplxPointsTitle?: string;
  gplxPointsSubtitle?: string;
  gplxPoints?: GplxServicePointItem[];
  formsCardTitle: string;
  formsCardBadge: string;
  formsCardDesc: string;
  legalCardTitle: string;
  legalCardLinkText: string;
  legalCardDesc: string;
}

export interface PortalPageBannersConfig {
  articles: PageBannerCopy;
  procedures: PageBannerCopy;
  wizard: PageBannerCopy;
  legal: PageBannerCopy;
  faqs: PageBannerCopy;
  contact: PageBannerCopy;
}

export interface PortalContactConfig {
  civicImageUrl: string;
  civicKicker: string;
  civicCaption: string;
  branches: ReceptionBranch[];
  complaintTitle: string;
  complaintDesc: string;
  complaintHotline: string;
  vneTrafficLabel: string;
  vneTrafficUrl: string;
  dvcLabel: string;
  dvcUrl: string;
}

export interface PortalFooterConfig {
  orgName: string;
  unitName: string;
  description: string;
  licenseNumber: string;
  contentOwner: string;
  backgroundImageUrl: string;
  addressesTitle: string;
  addresses: Array<{ label: string; address: string }>;
  hoursTitle: string;
  weekdaysLabel: string;
  morningHours: string;
  afternoonHours: string;
  saturdayLabel: string;
  saturdayHours: string;
  hotline: string;
  email: string;
  linksTitle: string;
  externalLinks: PortalExternalLink[];
  copyrightUnit: string;
  complianceLeft: string;
  complianceRight: string;
}

export interface PortalProceduresSectionConfig {
  filterLabel: string;
  categoryFilters: Array<{ id: string; label: string }>;
  noticeTitle: string;
  noticeContent: string;
  cardActionText: string;
  detailTabAll: string;
  detailTabDossier: string;
  detailTabSteps: string;
  detailTabLegal: string;
  detailHoursNote: string;
  detailVneidNote: string;
  detailSupportTitle: string;
  detailSupportDesc: string;
}

export interface WizardSituationCase {
  id: string;
  badge: string;
  title: string;
  description: string;
  targetSlug?: string;
  isOverdueCalculator?: boolean;
}

export interface OverdueTierConfig {
  key: 'valid' | 'under_30_days' | '30_days_to_1_year' | 'over_1_year';
  timeframe: string;
  status: string;
  exam: string;
  procedureName: string;
  legalBase: string;
  title: string;
  description: string;
  requirement: string;
  examRequired: string;
  fee: string;
  dossier: string[];
  targetSlug: string;
}

export interface PortalWizardConfig {
  cases: WizardSituationCase[];
  overdueTool: {
    badge: string;
    title: string;
    titleHighlight: string;
    description: string;
    tableTitle: string;
    legalDisclaimer: string;
    tiers: OverdueTierConfig[];
  };
}

export interface PortalExtraPagesConfig {
  faqFormKicker: string;
  faqFormHeading: string;
  faqFormDesc: string;
  faqFormPrivacy: string;
  searchPlaceholder: string;
  searchFooterText: string;
}

export interface PortalConfig {
  header: PortalHeaderConfig;
  banner: PortalBannerConfig;
  home: PortalHomeConfig;
  pageBanners: PortalPageBannersConfig;
  proceduresSection: PortalProceduresSectionConfig;
  wizard: PortalWizardConfig;
  extraPages: PortalExtraPagesConfig;
  contact: PortalContactConfig;
  footer: PortalFooterConfig;
}

