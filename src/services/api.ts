import { auth as firebaseAuth } from '../lib/firebase';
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

const LEGACY_TOKEN_STORAGE_KEY = 'csgt_admin_token_v1';
let inMemoryAdminToken: string | null = null;

function purgeLegacyStoredToken(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

purgeLegacyStoredToken();

export function getStoredAdminToken(): string | null {
  purgeLegacyStoredToken();
  return inMemoryAdminToken;
}

export function setStoredAdminToken(token: string | null): void {
  purgeLegacyStoredToken();
  inMemoryAdminToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let onUnauthorizedCallback: (() => void) | null = null;
export function registerUnauthorizedHandler(cb: () => void): void {
  onUnauthorizedCallback = cb;
}

async function requestJson<T>(
  url: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers: extraHeaders, ...rest } = options;
  const headers = new Headers(extraHeaders || {});

  if (!(rest.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    let token: string | null = null;
    if (firebaseAuth.currentUser) {
      try {
        token = await firebaseAuth.currentUser.getIdToken();
      } catch {
        token = null;
      }
    }
    if (!token) {
      token = getStoredAdminToken();
    }
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(url, { ...rest, headers });
  } catch {
    throw new ApiError(
      0,
      'Không thể kết nối tới máy chủ cơ sở dữ liệu. Vui lòng kiểm tra kết nối mạng và thử lại.'
    );
  }

  let data: Record<string, unknown> = {};
  try {
    const text = await response.text();
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!response.ok) {
    const errMsg =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Lỗi máy chủ (HTTP ${response.status})`;

    if (response.status === 401 && auth) {
      setStoredAdminToken(null);
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }
    throw new ApiError(response.status, errMsg);
  }

  return data as T;
}

// =========================================================================
// PUBLIC CITIZEN APIs
// =========================================================================

export async function fetchPublicArticles(): Promise<Article[]> {
  const res = await requestJson<{ articles: Article[] }>('/api/articles');
  return res.articles;
}

export async function fetchPublicProcedures(): Promise<Procedure[]> {
  const res = await requestJson<{ procedures: Procedure[] }>('/api/procedures');
  return res.procedures;
}

export async function fetchPublicLegalDocs(): Promise<LegalDocument[]> {
  const res = await requestJson<{ legalDocs: LegalDocument[] }>('/api/legal-docs');
  return res.legalDocs;
}

export async function fetchPublicFaqs(): Promise<FAQItem[]> {
  const res = await requestJson<{ faqs: FAQItem[] }>('/api/faqs');
  return res.faqs;
}

export async function fetchPublicPortalConfig(): Promise<PortalConfig> {
  const res = await requestJson<{ config: PortalConfig }>('/api/portal-config');
  return res.config;
}

export interface PasscodeOverridesResponse {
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
}

export async function fetchPasscodeOverrides(): Promise<PasscodeOverridesResponse> {
  return requestJson<PasscodeOverridesResponse>('/api/passcode-overrides');
}

export async function clearPasscodeOverrides(
  keys?: Array<'portalConfig' | 'articles' | 'procedures' | 'legalDocs' | 'faqs'>
): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/admin/passcode-overrides/clear', {
    method: 'POST',
    body: JSON.stringify({ keys }),
    auth: true,
  });
}

export async function submitCitizenInquiry(payload: {
  citizenName: string;
  citizenPhone: string;
  citizenEmail: string;
  question: string;
}): Promise<{ ticketCode: string; inquiry: CitizenInquiry }> {
  return requestJson<{ ticketCode: string; inquiry: CitizenInquiry }>('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// =========================================================================
// PASSCODE AUTH APIs
// =========================================================================

export async function fetchSetupStatus(): Promise<boolean> {
  const res = await requestJson<{ needsSetup: boolean }>('/api/auth/setup-status');
  return Boolean(res.needsSetup);
}

export async function setupFirstAdmin(payload: {
  name: string;
  rank: string;
  passcode: string;
}): Promise<{ token: string; user: AdminUser }> {
  const res = await requestJson<{ token: string; user: AdminUser }>('/api/auth/setup-admin', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setStoredAdminToken(res.token);
  return res;
}

export async function loginWithPasscode(
  passcode: string
): Promise<{ token: string; user: AdminUser }> {
  const res = await requestJson<{ token: string; user: AdminUser }>('/api/auth/passcode-login', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  setStoredAdminToken(res.token);
  return res;
}

export async function fetchCurrentOfficer(): Promise<AdminUser> {
  const res = await requestJson<{ user: AdminUser }>('/api/admin/me', { auth: true });
  return res.user;
}

export async function logoutOfficer(): Promise<void> {
  try {
    if (getStoredAdminToken()) {
      await requestJson<{ ok: boolean }>('/api/admin/logout', { method: 'POST', auth: true });
    }
  } finally {
    setStoredAdminToken(null);
  }
}

// =========================================================================
// ADMIN UPLOAD & CONTENT APIs
// =========================================================================

export async function uploadAdminFiles(files: FileList | File[]): Promise<UploadedFileMeta[]> {
  const formData = new FormData();
  Array.from(files).forEach((file) => {
    formData.append('files', file);
  });

  const res = await requestJson<{ files: UploadedFileMeta[] }>('/api/admin/upload', {
    method: 'POST',
    body: formData,
    auth: true,
  });
  return res.files;
}

export async function fetchAdminFiles(): Promise<UploadedFileMeta[]> {
  const res = await requestJson<{ files: UploadedFileMeta[] }>('/api/admin/files', {
    auth: true,
  });
  return res.files;
}

export async function deleteAdminFile(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/files/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

export async function fetchAdminArticles(): Promise<Article[]> {
  const res = await requestJson<{ articles: Article[] }>('/api/admin/articles', { auth: true });
  return res.articles;
}

export async function createAdminArticle(payload: {
  title: string;
  category: string;
  excerpt: string;
  content: string;
  status: ArticleStatus;
  isPinned: boolean;
  images: UploadedFileMeta[];
  attachments: UploadedFileMeta[];
}): Promise<Article> {
  const res = await requestJson<{ article: Article }>('/api/admin/articles', {
    method: 'POST',
    body: JSON.stringify(payload),
    auth: true,
  });
  return res.article;
}

export async function updateAdminArticle(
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
  }
): Promise<Article> {
  const res = await requestJson<{ article: Article }>(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
    auth: true,
  });
  return res.article;
}

export async function deleteAdminArticle(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

// Procedures
export async function fetchAdminProcedures(): Promise<Procedure[]> {
  const res = await requestJson<{ procedures: Procedure[] }>('/api/admin/procedures', { auth: true });
  return res.procedures;
}

export async function createAdminProcedure(proc: Procedure): Promise<Procedure> {
  const res = await requestJson<{ procedure: Procedure }>('/api/admin/procedures', {
    method: 'POST',
    body: JSON.stringify(proc),
    auth: true,
  });
  return res.procedure;
}

export async function updateAdminProcedure(id: string, proc: Procedure): Promise<Procedure> {
  const res = await requestJson<{ procedure: Procedure }>(
    `/api/admin/procedures/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(proc),
      auth: true,
    }
  );
  return res.procedure;
}

export async function toggleAdminProcedureVisibility(id: string): Promise<Procedure> {
  const res = await requestJson<{ procedure: Procedure }>(
    `/api/admin/procedures/${encodeURIComponent(id)}/visibility`,
    {
      method: 'PATCH',
      auth: true,
    }
  );
  return res.procedure;
}

export async function deleteAdminProcedure(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/procedures/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

// Legal Docs
export async function fetchAdminLegalDocs(): Promise<LegalDocument[]> {
  const res = await requestJson<{ legalDocs: LegalDocument[] }>('/api/admin/legal-docs', {
    auth: true,
  });
  return res.legalDocs;
}

export async function createAdminLegalDoc(doc: LegalDocument): Promise<LegalDocument> {
  const res = await requestJson<{ legalDoc: LegalDocument }>('/api/admin/legal-docs', {
    method: 'POST',
    body: JSON.stringify(doc),
    auth: true,
  });
  return res.legalDoc;
}

export async function updateAdminLegalDoc(id: string, doc: LegalDocument): Promise<LegalDocument> {
  const res = await requestJson<{ legalDoc: LegalDocument }>(
    `/api/admin/legal-docs/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(doc),
      auth: true,
    }
  );
  return res.legalDoc;
}

export async function toggleAdminLegalDocStatus(id: string): Promise<LegalDocument> {
  const res = await requestJson<{ legalDoc: LegalDocument }>(
    `/api/admin/legal-docs/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      auth: true,
    }
  );
  return res.legalDoc;
}

export async function deleteAdminLegalDoc(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/legal-docs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

// FAQs & Inquiries
export async function fetchAdminFaqs(): Promise<FAQItem[]> {
  const res = await requestJson<{ faqs: FAQItem[] }>('/api/admin/faqs', { auth: true });
  return res.faqs;
}

export async function createAdminFaq(faq: Omit<FAQItem, 'id'>): Promise<FAQItem> {
  const res = await requestJson<{ faq: FAQItem }>('/api/admin/faqs', {
    method: 'POST',
    body: JSON.stringify(faq),
    auth: true,
  });
  return res.faq;
}

export async function updateAdminFaq(id: string, faq: FAQItem): Promise<FAQItem> {
  const res = await requestJson<{ faq: FAQItem }>(`/api/admin/faqs/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(faq),
    auth: true,
  });
  return res.faq;
}

export async function deleteAdminFaq(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/faqs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

export async function fetchAdminInquiries(): Promise<CitizenInquiry[]> {
  const res = await requestJson<{ inquiries: CitizenInquiry[] }>('/api/admin/inquiries', {
    auth: true,
  });
  return res.inquiries;
}

export async function answerAdminInquiry(
  id: string,
  answer: string,
  publishToFaq: boolean
): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ answer, publishToFaq }),
    auth: true,
  });
}

// Passcode Accounts (Admin only)
export async function fetchPasscodeAccounts(): Promise<PasscodeAccountRecord[]> {
  const res = await requestJson<{ accounts: PasscodeAccountRecord[] }>('/api/admin/passcodes', {
    auth: true,
  });
  return res.accounts;
}

export async function createPasscodeAccount(payload: {
  name: string;
  rank: string;
  role: AdminRole;
  passcode: string;
}): Promise<PasscodeAccountRecord> {
  const res = await requestJson<{ account: PasscodeAccountRecord }>('/api/admin/passcodes', {
    method: 'POST',
    body: JSON.stringify(payload),
    auth: true,
  });
  return res.account;
}

export async function updatePasscodeAccount(
  id: string,
  payload: { role?: AdminRole; status?: 'active' | 'revoked'; newPasscode?: string }
): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/passcodes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    auth: true,
  });
}

export async function deletePasscodeAccount(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/admin/passcodes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

// Audit Logs & Defaults Reset
export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const res = await requestJson<{ logs: AuditLog[] }>('/api/admin/audit-logs', { auth: true });
  return res.logs;
}

export async function resetDefaultData(): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/admin/reset-defaults', {
    method: 'POST',
    auth: true,
  });
}

// Portal Config & Administrative Forms CMS
export async function fetchAdminPortalConfig(): Promise<PortalConfig> {
  const res = await requestJson<{ config: PortalConfig }>('/api/admin/portal-config', {
    auth: true,
  });
  return res.config;
}

export async function updateAdminPortalConfig(
  config: Partial<PortalConfig>,
  sectionLabel?: string
): Promise<PortalConfig> {
  const res = await requestJson<{ config: PortalConfig }>('/api/admin/portal-config', {
    method: 'PUT',
    body: JSON.stringify({ config, sectionLabel }),
    auth: true,
  });
  return res.config;
}

export async function resetAdminPortalConfig(
  section?: keyof PortalConfig
): Promise<PortalConfig> {
  const res = await requestJson<{ config: PortalConfig }>('/api/admin/portal-config/reset', {
    method: 'POST',
    body: JSON.stringify({ section }),
    auth: true,
  });
  return res.config;
}
