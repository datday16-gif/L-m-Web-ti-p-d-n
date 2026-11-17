import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import Database from 'better-sqlite3';
import multer from 'multer';
import { fileURLToPath } from 'node:url';
import { INITIAL_PROCEDURES } from './src/data/proceduresData.ts';
import { INITIAL_LEGAL_DOCS } from './src/data/legalDocsData.ts';
import { INITIAL_FAQS } from './src/data/faqsData.ts';
import { OFFICIAL_ADMIN_FORMS } from './src/data/formsData.ts';
import { DEFAULT_PORTAL_CONFIG, mergePortalConfig } from './src/data/portalConfigDefaults.ts';
import type {
  AdminRole,
  Article,
  ArticleStatus,
  FAQItem,
  LegalDocument,
  PortalConfig,
  Procedure,
  ProcedureForm,
  UploadedFileMeta,
} from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'csgt_portal.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Initialize SQLite Database
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS app_secrets (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS passcode_accounts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    rank TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'editor', 'viewer')),
    passcode_hash TEXT NOT NULL,
    passcode_salt TEXT NOT NULL,
    passcode_hint TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'revoked')),
    created_at TEXT NOT NULL,
    last_login_at TEXT
  );

  CREATE TABLE IF NOT EXISTS uploaded_files (
    id TEXT PRIMARY KEY,
    original_name TEXT NOT NULL,
    stored_filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('image', 'document')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('draft', 'published')),
    is_pinned INTEGER NOT NULL DEFAULT 0,
    images_json TEXT NOT NULL DEFAULT '[]',
    attachments_json TEXT NOT NULL DEFAULT '[]',
    author_name TEXT NOT NULL,
    author_rank TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    published_at TEXT
  );

  CREATE TABLE IF NOT EXISTS procedures (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    data_json TEXT NOT NULL,
    is_hidden INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS legal_docs (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL DEFAULT 0,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS faqs (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL DEFAULT 0,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS citizen_inquiries (
    id TEXT PRIMARY KEY,
    ticket_code TEXT NOT NULL,
    citizen_name TEXT NOT NULL,
    citizen_phone TEXT NOT NULL DEFAULT '',
    citizen_email TEXT NOT NULL DEFAULT '',
    question TEXT NOT NULL,
    answer TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'answered')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    user_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    details TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS portal_config (
    id TEXT PRIMARY KEY,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_forms (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL DEFAULT 0,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

// Persistent HMAC secret for signed session tokens
function getSigningSecret(): string {
  const row = db
    .prepare('SELECT value FROM app_secrets WHERE key = ?')
    .get('session_secret') as { value: string } | undefined;
  if (row?.value) return row.value;
  const generated = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO app_secrets (key, value) VALUES (?, ?)').run(
    'session_secret',
    generated
  );
  return generated;
}

const SIGNING_SECRET = getSigningSecret();

function hashPasscode(passcode: string, salt?: string): { hash: string; salt: string } {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, s, 64).toString('hex');
  return { hash: derived, salt: s };
}

function verifyPasscodeHash(passcode: string, expectedHash: string, salt: string): boolean {
  const { hash } = hashPasscode(passcode, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function maskPasscodeHint(passcode: string): string {
  if (passcode.length <= 4) return '••••';
  return `${passcode.slice(0, 2)}${'•'.repeat(Math.max(4, passcode.length - 4))}${passcode.slice(-2)}`;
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

function signToken(userId: string): string {
  const payload = {
    uid: userId,
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): { uid: string; exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SIGNING_SECRET)
      .update(data)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed?.uid || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function formatNowVi(): string {
  return new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function writeAuditLog(userName: string, action: string, target: string, details: string): void {
  db.prepare(
    'INSERT INTO audit_logs (id, timestamp, user_name, action, target, details) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(`log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`, formatNowVi(), userName, action, target, details);
}

// Seed Initial Data on First Run
function seedInitialData(): void {
  const accountCount = (db.prepare('SELECT COUNT(*) as c FROM passcode_accounts').get() as { c: number }).c;
  if (accountCount === 0) {
    const now = new Date().toISOString();
    const defaults: Array<{ id: string; name: string; rank: string; role: AdminRole; passcode: string }> = [
      { id: 'acc-admin-1', name: 'Nguyễn Văn An', rank: 'Đại úy', role: 'admin', passcode: 'CSGT-ADMIN-2026' },
      { id: 'acc-editor-1', name: 'Trần Thị Bình', rank: 'Thượng úy', role: 'editor', passcode: 'CSGT-BTV-2026' },
      { id: 'acc-viewer-1', name: 'Lê Hoàng Nam', rank: 'Trung úy', role: 'viewer', passcode: 'CSGT-XEM-2026' },
    ];
    const insertAcc = db.prepare(`
      INSERT INTO passcode_accounts (id, name, rank, role, passcode_hash, passcode_salt, passcode_hint, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `);
    for (const acc of defaults) {
      const { hash, salt } = hashPasscode(acc.passcode);
      insertAcc.run(acc.id, acc.name, acc.rank, acc.role, hash, salt, maskPasscodeHint(acc.passcode), now);
    }
    writeAuditLog(
      'Hệ thống khởi tạo',
      'Tạo tài khoản Passcode mặc định',
      'Bộ phân quyền ban đầu',
      'Khởi tạo 3 tài khoản Passcode (Quản trị viên, Biên tập viên, Người xem)'
    );
  }

  const procCount = (db.prepare('SELECT COUNT(*) as c FROM procedures').get() as { c: number }).c;
  if (procCount === 0) {
    const insertProc = db.prepare(
      'INSERT INTO procedures (id, slug, sort_order, data_json, is_hidden, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    INITIAL_PROCEDURES.forEach((p, idx) => {
      insertProc.run(p.id, p.slug, idx, JSON.stringify(p), p.isHidden ? 1 : 0, new Date().toISOString());
    });
  }

  const docCount = (db.prepare('SELECT COUNT(*) as c FROM legal_docs').get() as { c: number }).c;
  if (docCount === 0) {
    const insertDoc = db.prepare(
      'INSERT INTO legal_docs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)'
    );
    INITIAL_LEGAL_DOCS.forEach((d, idx) => {
      insertDoc.run(d.id, idx, JSON.stringify(d), new Date().toISOString());
    });
  }

  const faqCount = (db.prepare('SELECT COUNT(*) as c FROM faqs').get() as { c: number }).c;
  if (faqCount === 0) {
    const insertFaq = db.prepare(
      'INSERT INTO faqs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)'
    );
    INITIAL_FAQS.forEach((f, idx) => {
      insertFaq.run(f.id, idx, JSON.stringify(f), new Date().toISOString());
    });
  }

  const configRow = db
    .prepare('SELECT id FROM portal_config WHERE id = ?')
    .get('default') as { id: string } | undefined;
  if (!configRow) {
    db.prepare('INSERT INTO portal_config (id, data_json, updated_at) VALUES (?, ?, ?)').run(
      'default',
      JSON.stringify(DEFAULT_PORTAL_CONFIG),
      new Date().toISOString()
    );
  }

  const formsCount = (db.prepare('SELECT COUNT(*) as c FROM admin_forms').get() as { c: number }).c;
  if (formsCount === 0) {
    const insertForm = db.prepare(
      'INSERT INTO admin_forms (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)'
    );
    OFFICIAL_ADMIN_FORMS.forEach((f, idx) => {
      insertForm.run(f.id, idx, JSON.stringify(f), new Date().toISOString());
    });
  }

  const articlesSeeded = db
    .prepare('SELECT value FROM app_secrets WHERE key = ?')
    .get('articles_seeded') as { value: string } | undefined;

  if (!articlesSeeded) {
    const nowIso = new Date().toISOString();
    const initialArticles: Array<Omit<Article, 'images' | 'attachments'> & { images: UploadedFileMeta[]; attachments: UploadedFileMeta[] }> = [
      {
        id: 'art-01',
        title: 'Phòng CSGT Công an TP Đà Nẵng đẩy mạnh tiếp nhận hồ sơ đổi GPLX mức độ 4 trên Cổng DVC Bộ Công an',
        category: 'Thông báo nghiệp vụ',
        excerpt: 'Hướng dẫn công dân sử dụng tài khoản định danh VNeID mức 2 để thực hiện thủ tục cấp đổi GPLX trực tuyến tại nhà, tiết kiệm chi phí và thời gian đi lại.',
        content:
          'Thực hiện Đề án 06 của Chính phủ và chỉ đạo của Bộ Công an, Phòng Cảnh sát giao thông Công an thành phố Đà Nẵng đã phối hợp với các cơ sở y tế trên địa bàn triển khai đồng bộ việc liên thông dữ liệu Giấy khám sức khỏe điện tử.\n\nCông dân khi có nhu cầu đổi GPLX ô tô hoặc mô tô chỉ cần đăng nhập Cổng Dịch vụ công Bộ Công an bằng tài khoản VNeID mức độ 2, chọn thủ tục đổi GPLX, nhập số Căn cước và mã Giấy khám sức khỏe điện tử để được tiếp nhận hồ sơ hoàn toàn trực tuyến và nhận kết quả tại nhà qua bưu điện.\n\nLệ phí thực hiện trực tuyến được áp dụng mức ưu đãi 115.000 đồng/lần theo Thông tư số 63/2023/TT-BTC.',
        status: 'published',
        isPinned: true,
        images: [],
        attachments: [],
        authorName: 'Nguyễn Văn An',
        authorRank: 'Đại úy',
        createdAt: nowIso,
        updatedAt: nowIso,
        publishedAt: nowIso,
      },
      {
        id: 'art-02',
        title: 'Triển khai quy trình kiểm tra kiến thức pháp luật để phục hồi điểm GPLX theo Luật mới',
        category: 'Quy định mới',
        excerpt: 'Thông báo về việc tổ chức các đợt kiểm tra lý thuyết trật tự, an toàn giao thông đường bộ định kỳ hàng tuần cho người có GPLX bị trừ hết 12 điểm đủ điều kiện.',
        content:
          'Căn cứ Điều 58 Luật Trật tự, an toàn giao thông đường bộ 2024 và Thông tư số 108/2026/TT-BCA, Phòng Cảnh sát giao thông Công an TP Đà Nẵng thông báo lịch tiếp nhận đăng ký và tổ chức kiểm tra kiến thức pháp luật trật tự ATGT đường bộ cho người lái xe đã qua thời hạn ít nhất 06 tháng kể từ ngày bị trừ hết 12 điểm.\n\nĐiều kiện tham dự:\n1. Đã chấp hành xong toàn bộ các quyết định xử phạt vi phạm hành chính liên quan.\n2. Đủ thời hạn tối thiểu 06 tháng tính từ ngày bị trừ hết 12 điểm.\n3. Có đơn đề nghị kiểm tra phục hồi điểm theo mẫu quy định.\n\nNgay sau khi đạt yêu cầu bài kiểm tra trên máy tính, hệ thống dữ liệu sẽ cập nhật phục hồi đủ 12 điểm trong ngày làm việc.',
        status: 'published',
        isPinned: true,
        images: [],
        attachments: [],
        authorName: 'Nguyễn Văn An',
        authorRank: 'Đại úy',
        createdAt: nowIso,
        updatedAt: nowIso,
        publishedAt: nowIso,
      },
      {
        id: 'art-03',
        title: 'Cảnh báo thủ đoạn mạo danh cán bộ CSGT gọi điện thông báo phạt nguội và nhận làm bằng lái xe bao đỗ',
        category: 'Cảnh báo an ninh',
        excerpt: 'Công an TP Đà Nẵng khuyến cáo người dân không cung cấp mã OTP, thông tin tài khoản ngân hàng và tuyệt đối không tin các quảng cáo cấp đổi bằng lái xe không cần thi cử.',
        content:
          'Phòng CSGT Công an TP Đà Nẵng khẳng định: Lực lượng CSGT không làm việc qua điện thoại để yêu cầu công dân chuyển tiền phạt nguội hoặc nộp phí làm GPLX vào tài khoản cá nhân.\n\nMọi thủ tục cấp mới, đổi, cấp lại và kiểm tra sát hạch phục hồi điểm GPLX đều được tiếp nhận công khai, minh bạch tại trụ sở Phòng CSGT (Cơ sở 1: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng; Cơ sở 2: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng) hoặc trực tuyến qua Cổng Dịch vụ công Bộ Công an.\n\nNếu phát hiện dấu hiệu lừa đảo, đề nghị công dân báo ngay về Đường dây nóng Trực ban Phòng CSGT Đà Nẵng: 0236.3822.345.',
        status: 'published',
        isPinned: false,
        images: [],
        attachments: [],
        authorName: 'Trần Thị Bình',
        authorRank: 'Thượng úy',
        createdAt: nowIso,
        updatedAt: nowIso,
        publishedAt: nowIso,
      },
    ];

    const insertArt = db.prepare(`
      INSERT INTO articles (id, title, category, excerpt, content, status, is_pinned, images_json, attachments_json, author_name, author_rank, created_at, updated_at, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of initialArticles) {
      insertArt.run(
        a.id,
        a.title,
        a.category,
        a.excerpt,
        a.content,
        a.status,
        a.isPinned ? 1 : 0,
        JSON.stringify(a.images),
        JSON.stringify(a.attachments),
        a.authorName,
        a.authorRank,
        a.createdAt,
        a.updatedAt,
        a.publishedAt
      );
    }
    db.prepare('INSERT INTO app_secrets (key, value) VALUES (?, ?)').run('articles_seeded', '1');
  }

  // One-time migration: unify statutory fee to 115.000 VNĐ across existing DB procedures & FAQ-05
  const migrated115 = db
    .prepare('SELECT value FROM app_secrets WHERE key = ?')
    .get('procedures_fee_115_v1') as { value: string } | undefined;

  if (!migrated115) {
    const existingProcs = db
      .prepare('SELECT id, data_json FROM procedures')
      .all() as Array<{ id: string; data_json: string }>;
    const updateProcStmt = db.prepare(
      'UPDATE procedures SET data_json = ?, updated_at = ? WHERE id = ?'
    );
    const nowIso = new Date().toISOString();
    const initialMap = new Map(INITIAL_PROCEDURES.map((p) => [p.id, p]));

    for (const row of existingProcs) {
      try {
        const parsed = JSON.parse(row.data_json) as Procedure;
        const template = initialMap.get(row.id);
        let changed = false;

        if (template && row.id !== 'gplx-08') {
          parsed.fee = { ...template.fee };
          changed = true;
        } else if (parsed?.fee?.amount && parsed.fee.amount.includes('135.000')) {
          parsed.fee.amount = '115.000 VNĐ / lần';
          changed = true;
        }

        if (changed) {
          updateProcStmt.run(JSON.stringify(parsed), nowIso, row.id);
        }
      } catch {
        // ignore malformed row
      }
    }

    const faq5 = INITIAL_FAQS.find((f) => f.id === 'faq-05');
    if (faq5) {
      const existingFaq5 = db
        .prepare('SELECT id FROM faqs WHERE id = ?')
        .get('faq-05') as { id: string } | undefined;
      if (existingFaq5) {
        db.prepare('UPDATE faqs SET data_json = ?, updated_at = ? WHERE id = ?').run(
          JSON.stringify(faq5),
          nowIso,
          'faq-05'
        );
      }
    }

    for (const docId of ['doc-04', 'doc-05', 'doc-06']) {
      const updatedDoc = INITIAL_LEGAL_DOCS.find((d) => d.id === docId);
      if (updatedDoc) {
        const exists = db
          .prepare('SELECT id FROM legal_docs WHERE id = ?')
          .get(docId) as { id: string } | undefined;
        if (exists) {
          db.prepare('UPDATE legal_docs SET data_json = ?, updated_at = ? WHERE id = ?').run(
            JSON.stringify(updatedDoc),
            nowIso,
            docId
          );
        }
      }
    }

    db.prepare('INSERT OR REPLACE INTO app_secrets (key, value) VALUES (?, ?)').run(
      'procedures_fee_115_v1',
      '1'
    );
  }

  // One-time migration: sync updated Cơ sở 1 & Cơ sở 2 addresses in DB procedures and art-03
  const migratedAddresses = db
    .prepare('SELECT value FROM app_secrets WHERE key = ?')
    .get('procedures_addresses_v2') as { value: string } | undefined;

  if (!migratedAddresses) {
    const existingProcs = db
      .prepare('SELECT id, data_json FROM procedures')
      .all() as Array<{ id: string; data_json: string }>;
    const updateProcStmt = db.prepare(
      'UPDATE procedures SET data_json = ?, updated_at = ? WHERE id = ?'
    );
    const nowIso = new Date().toISOString();
    const initialMap = new Map(INITIAL_PROCEDURES.map((p) => [p.id, p]));

    for (const row of existingProcs) {
      try {
        const parsed = JSON.parse(row.data_json) as Procedure;
        const template = initialMap.get(row.id);
        if (template) {
          parsed.receptionPlace = [...template.receptionPlace];
          updateProcStmt.run(JSON.stringify(parsed), nowIso, row.id);
        }
      } catch {
        // ignore
      }
    }

    const art3 = db.prepare('SELECT id, content FROM articles WHERE id = ?').get('art-03') as
      | { id: string; content: string }
      | undefined;
    if (art3 && art3.content.includes('Lý Tự Trọng')) {
      db.prepare('UPDATE articles SET content = ?, updated_at = ? WHERE id = ?').run(
        'Phòng CSGT Công an TP Đà Nẵng khẳng định: Lực lượng CSGT không làm việc qua điện thoại để yêu cầu công dân chuyển tiền phạt nguội hoặc nộp phí làm GPLX vào tài khoản cá nhân.\n\nMọi thủ tục cấp mới, đổi, cấp lại và kiểm tra sát hạch phục hồi điểm GPLX đều được tiếp nhận công khai, minh bạch tại trụ sở Phòng CSGT (Cơ sở 1: Số 18 Võ An Ninh, phường Hòa Xuân, thành phố Đà Nẵng; Cơ sở 2: Số 41 Trần Quý Cáp, phường Bàn Thạch, thành phố Đà Nẵng) hoặc trực tuyến qua Cổng Dịch vụ công Bộ Công an.\n\nNếu phát hiện dấu hiệu lừa đảo, đề nghị công dân báo ngay về Đường dây nóng Trực ban Phòng CSGT Đà Nẵng: 0236.3822.345.',
        nowIso,
        'art-03'
      );
    }

    db.prepare('INSERT OR REPLACE INTO app_secrets (key, value) VALUES (?, ?)').run(
      'procedures_addresses_v2',
      '1'
    );
  }
}

seedInitialData();

// SSE Clients for real-time synchronization
const sseClients = new Set<Response>();
function broadcastSync(resource: string): void {
  const payload = `data: ${JSON.stringify({ type: 'sync', resource, timestamp: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Helper to map DB row to Article
interface ArticleRow {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  status: ArticleStatus;
  is_pinned: number;
  images_json: string;
  attachments_json: string;
  author_name: string;
  author_rank: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

function mapArticleRow(row: ArticleRow): Article {
  let images: UploadedFileMeta[] = [];
  let attachments: UploadedFileMeta[] = [];
  try {
    images = JSON.parse(row.images_json || '[]');
  } catch {
    images = [];
  }
  try {
    attachments = JSON.parse(row.attachments_json || '[]');
  } catch {
    attachments = [];
  }
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    excerpt: row.excerpt,
    content: row.content,
    status: row.status,
    isPinned: Boolean(row.is_pinned),
    images,
    attachments,
    authorName: row.author_name,
    authorRank: row.author_rank,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

// Multer configuration for real file uploads (images & PDF/DOCX/Office attachments)
const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/jpg',
]);

const ALLOWED_DOC_MIME = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'application/zip',
  'application/x-zip-compressed',
]);

const ALLOWED_DOC_EXT = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.txt',
  '.zip',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB max per file
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isImage = ALLOWED_IMAGE_MIME.has(file.mimetype);
    const isDoc = ALLOWED_DOC_MIME.has(file.mimetype) || ALLOWED_DOC_EXT.has(ext);
    if (isImage || isDoc) {
      cb(null, true);
    } else {
      cb(new Error(`Định dạng tệp "${file.originalname}" không được hỗ trợ. Chỉ chấp nhận ảnh (JPG, PNG, WEBP, GIF) hoặc tài liệu (PDF, DOCX, XLSX, ZIP).`));
    }
  },
});

// Express Request augmentation
interface AuthenticatedOfficer {
  id: string;
  name: string;
  rank: string;
  role: AdminRole;
  roleLabel: string;
  avatarText: string;
  status: 'active' | 'revoked';
}

interface AuthRequest extends Request {
  officer?: AuthenticatedOfficer;
}

// Auth Middleware (Live DB Check on EVERY request)
function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Vui lòng đăng nhập bằng mã Passcode cán bộ.' });
    return;
  }

  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.' });
    return;
  }

  const account = db
    .prepare('SELECT id, name, rank, role, status FROM passcode_accounts WHERE id = ?')
    .get(verified.uid) as
    | { id: string; name: string; rank: string; role: AdminRole; status: 'active' | 'revoked' }
    | undefined;

  if (!account) {
    res.status(401).json({ error: 'Tài khoản Passcode không còn tồn tại trên hệ thống.' });
    return;
  }

  if (account.status !== 'active') {
    res.status(401).json({ error: 'Quyền truy cập của tài khoản Passcode này đã bị thu hồi.' });
    return;
  }

  req.officer = {
    id: account.id,
    name: account.name,
    rank: account.rank,
    role: account.role,
    roleLabel: getRoleLabel(account.role),
    avatarText: getAvatarText(account.name),
    status: account.status,
  };
  next();
}

function requireRole(allowed: AdminRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.officer) {
      res.status(401).json({ error: 'Chưa xác thực tài khoản.' });
      return;
    }
    if (!allowed.includes(req.officer.role)) {
      res.status(403).json({
        error: `Tài khoản quyền "${req.officer.roleLabel}" không được phép thực hiện thao tác này.`,
      });
      return;
    }
    next();
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Health Check (Verifies SQLite connection)
  app.get('/api/health', (_req, res) => {
    try {
      db.prepare('SELECT 1').get();
      res.json({ ok: true, timestamp: Date.now() });
    } catch (err) {
      console.error('Database health error:', err);
      res.status(500).json({ ok: false, error: 'Không thể kết nối tới cơ sở dữ liệu máy chủ.' });
    }
  });

  // SSE Real-time Sync Endpoint
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  // =========================================================================
  // PUBLIC CITIZEN API ROUTES (Strictly published / non-hidden data only)
  // =========================================================================

  app.get('/api/articles', (_req, res) => {
    try {
      const rows = db
        .prepare(
          `SELECT * FROM articles
           WHERE status = 'published'
           ORDER BY is_pinned DESC, COALESCE(published_at, created_at) DESC`
        )
        .all() as ArticleRow[];
      res.json({ articles: rows.map(mapArticleRow) });
    } catch (err) {
      console.error('Error loading public articles:', err);
      res.status(500).json({ error: 'Lỗi tải danh sách bài viết từ cơ sở dữ liệu.' });
    }
  });

  app.get('/api/articles/:id', (req, res) => {
    try {
      const row = db
        .prepare(`SELECT * FROM articles WHERE id = ? AND status = 'published'`)
        .get(req.params.id) as ArticleRow | undefined;
      if (!row) {
        res.status(404).json({ error: 'Bài viết không tồn tại hoặc chưa được xuất bản.' });
        return;
      }
      res.json({ article: mapArticleRow(row) });
    } catch (err) {
      console.error('Error loading article detail:', err);
      res.status(500).json({ error: 'Lỗi tải chi tiết bài viết.' });
    }
  });

  app.get('/api/procedures', (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json, is_hidden FROM procedures WHERE is_hidden = 0 ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string; is_hidden: number }>;
      const procedures = rows.map((r) => ({ ...JSON.parse(r.data_json), isHidden: false }));
      res.json({ procedures });
    } catch (err) {
      console.error('Error loading procedures:', err);
      res.status(500).json({ error: 'Lỗi tải danh mục thủ tục từ cơ sở dữ liệu.' });
    }
  });

  app.get('/api/legal-docs', (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json FROM legal_docs ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string }>;
      res.json({ legalDocs: rows.map((r) => JSON.parse(r.data_json)) });
    } catch (err) {
      console.error('Error loading legal docs:', err);
      res.status(500).json({ error: 'Lỗi tải văn bản pháp luật từ cơ sở dữ liệu.' });
    }
  });

  app.get('/api/faqs', (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json FROM faqs ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string }>;
      res.json({ faqs: rows.map((r) => JSON.parse(r.data_json)) });
    } catch (err) {
      console.error('Error loading FAQs:', err);
      res.status(500).json({ error: 'Lỗi tải câu hỏi thường gặp từ cơ sở dữ liệu.' });
    }
  });

  app.get('/api/portal-config', (_req, res) => {
    try {
      const row = db
        .prepare('SELECT data_json FROM portal_config WHERE id = ?')
        .get('default') as { data_json: string } | undefined;
      const parsed = row ? (JSON.parse(row.data_json) as Partial<PortalConfig>) : null;
      res.json({ config: mergePortalConfig(parsed) });
    } catch (err) {
      console.error('Error loading portal config:', err);
      res.status(500).json({ error: 'Lỗi tải cấu hình cổng thông tin.' });
    }
  });

  app.get('/api/forms', (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json FROM admin_forms ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string }>;
      res.json({ forms: rows.map((r) => JSON.parse(r.data_json)) });
    } catch (err) {
      console.error('Error loading forms:', err);
      res.status(500).json({ error: 'Lỗi tải danh sách biểu mẫu hành chính.' });
    }
  });

  app.post('/api/inquiries', (req, res) => {
    try {
      const { citizenName, citizenPhone, citizenEmail, question } = req.body || {};
      if (!citizenName || !String(citizenName).trim() || !question || !String(question).trim()) {
        res.status(400).json({ error: 'Vui lòng nhập đầy đủ họ tên và nội dung câu hỏi.' });
        return;
      }
      const id = `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const ticketCode = `CSGT-DN-${Math.floor(100000 + Math.random() * 900000)}`;
      const createdAt = new Date().toISOString();

      db.prepare(
        `INSERT INTO citizen_inquiries (id, ticket_code, citizen_name, citizen_phone, citizen_email, question, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`
      ).run(
        id,
        ticketCode,
        String(citizenName).trim(),
        String(citizenPhone || '').trim(),
        String(citizenEmail || '').trim(),
        String(question).trim(),
        createdAt
      );

      broadcastSync('inquiries');
      res.status(201).json({
        ticketCode,
        inquiry: {
          id,
          ticketCode,
          citizenName: String(citizenName).trim(),
          citizenPhone: String(citizenPhone || '').trim(),
          citizenEmail: String(citizenEmail || '').trim(),
          question: String(question).trim(),
          answer: null,
          status: 'pending',
          createdAt,
        },
      });
    } catch (err) {
      console.error('Error saving citizen inquiry:', err);
      res.status(500).json({ error: 'Không thể gửi câu hỏi tới máy chủ. Vui lòng thử lại.' });
    }
  });

  // Public Uploaded File Streaming & Download
  app.get('/api/files/:id', (req, res) => {
    try {
      const fileRecord = db
        .prepare('SELECT * FROM uploaded_files WHERE id = ?')
        .get(req.params.id) as
        | {
            id: string;
            original_name: string;
            stored_filename: string;
            mime_type: string;
            size: number;
            kind: string;
          }
        | undefined;

      if (!fileRecord) {
        res.status(404).json({ error: 'Không tìm thấy tệp đính kèm.' });
        return;
      }

      const fullPath = path.join(UPLOAD_DIR, fileRecord.stored_filename);
      if (!fs.existsSync(fullPath)) {
        res.status(404).json({ error: 'Tệp tin vật lý không tồn tại trên máy chủ.' });
        return;
      }

      res.setHeader('Content-Type', fileRecord.mime_type || 'application/octet-stream');
      const encodedName = encodeURIComponent(fileRecord.original_name);
      if (req.query.download === '1') {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename*=UTF-8''${encodedName}`
        );
      } else {
        res.setHeader(
          'Content-Disposition',
          `inline; filename*=UTF-8''${encodedName}`
        );
      }
      res.sendFile(fullPath);
    } catch (err) {
      console.error('Error serving uploaded file:', err);
      res.status(500).json({ error: 'Lỗi tải tệp đính kèm từ máy chủ.' });
    }
  });

  // =========================================================================
  // PASSCODE AUTHENTICATION ROUTES
  // =========================================================================

  app.post('/api/auth/passcode-login', (req, res) => {
    try {
      const passcode = String(req.body?.passcode || '').trim();
      if (!passcode) {
        res.status(400).json({ error: 'Vui lòng nhập mã Passcode cán bộ.' });
        return;
      }

      const accounts = db
        .prepare('SELECT * FROM passcode_accounts')
        .all() as Array<{
        id: string;
        name: string;
        rank: string;
        role: AdminRole;
        passcode_hash: string;
        passcode_salt: string;
        status: 'active' | 'revoked';
      }>;

      const matched = accounts.find((acc) =>
        verifyPasscodeHash(passcode, acc.passcode_hash, acc.passcode_salt)
      );

      if (!matched) {
        res.status(401).json({ error: 'Mã Passcode không chính xác. Vui lòng kiểm tra lại.' });
        return;
      }

      if (matched.status !== 'active') {
        res.status(403).json({
          error: 'Tài khoản Passcode này đã bị thu hồi quyền truy cập bởi Quản trị viên.',
        });
        return;
      }

      db.prepare('UPDATE passcode_accounts SET last_login_at = ? WHERE id = ?').run(
        new Date().toISOString(),
        matched.id
      );

      const token = signToken(matched.id);
      const user: AuthenticatedOfficer = {
        id: matched.id,
        name: matched.name,
        rank: matched.rank,
        role: matched.role,
        roleLabel: getRoleLabel(matched.role),
        avatarText: getAvatarText(matched.name),
        status: matched.status,
      };

      writeAuditLog(
        `${matched.rank} ${matched.name}`,
        'Đăng nhập bằng Passcode',
        `Quyền: ${user.roleLabel}`,
        'Xác thực thành công qua cổng /admin'
      );

      res.json({ token, user });
    } catch (err) {
      console.error('Passcode login error:', err);
      res.status(500).json({ error: 'Lỗi máy chủ khi xác thực Passcode.' });
    }
  });

  app.get('/api/admin/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.officer });
  });

  app.post('/api/admin/logout', requireAuth, (req: AuthRequest, res) => {
    if (req.officer) {
      writeAuditLog(
        `${req.officer.rank} ${req.officer.name}`,
        'Đăng xuất hệ thống',
        '/admin',
        'Kết thúc phiên làm việc'
      );
    }
    res.json({ ok: true });
  });

  // =========================================================================
  // ADMIN PROTECTED ROUTES (Multi-image/PDF upload, Articles, Procedures, RBAC)
  // =========================================================================

  // Multi-file Upload (Images & PDF/Documents)
  app.post(
    '/api/admin/upload',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res: Response) => {
      uploadMiddleware.array('files', 20)(req, res, (err: unknown) => {
        if (err) {
          if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
              res.status(413).json({ error: 'Tệp tin vượt quá dung lượng tối đa 25MB/tệp.' });
              return;
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
              res.status(400).json({ error: 'Chỉ được tải lên tối đa 20 tệp tin cùng lúc.' });
              return;
            }
            res.status(400).json({ error: `Lỗi tải tệp: ${err.message}` });
            return;
          }
          res.status(400).json({
            error: err instanceof Error ? err.message : 'Tải lên tệp tin thất bại.',
          });
          return;
        }

        const files = (req.files as Express.Multer.File[]) || [];
        if (files.length === 0) {
          res.status(400).json({ error: 'Không có tệp tin nào được chọn để tải lên.' });
          return;
        }

        try {
          const createdAt = new Date().toISOString();
          const insertFile = db.prepare(`
            INSERT INTO uploaded_files (id, original_name, stored_filename, mime_type, size, kind, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `);

          const uploaded: UploadedFileMeta[] = [];
          for (const f of files) {
            // Decode UTF-8 original filename cleanly from Latin1 Multer header
            const decodedName = Buffer.from(f.originalname, 'latin1').toString('utf8');
            const isImage = ALLOWED_IMAGE_MIME.has(f.mimetype);
            const id = `file-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
            const kind = isImage ? 'image' : 'document';

            insertFile.run(id, decodedName, f.filename, f.mimetype, f.size, kind, createdAt);
            uploaded.push({
              id,
              originalName: decodedName,
              mimeType: f.mimetype,
              size: f.size,
              kind,
              url: `/api/files/${id}`,
              downloadUrl: `/api/files/${id}?download=1`,
              createdAt,
            });
          }

          if (req.officer) {
            writeAuditLog(
              `${req.officer.rank} ${req.officer.name}`,
              'Tải lên tệp đính kèm',
              `${uploaded.length} tệp tin`,
              uploaded.map((u) => u.originalName).join(', ')
            );
          }

          res.status(201).json({ files: uploaded });
        } catch (dbErr) {
          console.error('Error saving uploaded file metadata:', dbErr);
          res.status(500).json({ error: 'Lỗi lưu thông tin tệp vào cơ sở dữ liệu.' });
        }
      });
    }
  );

  // List & Delete uploaded media / PDF files
  app.get('/api/admin/files', requireAuth, (_req, res) => {
    try {
      const rows = db
        .prepare(
          'SELECT id, original_name, mime_type, size, kind, created_at FROM uploaded_files ORDER BY created_at DESC LIMIT 300'
        )
        .all() as Array<{
        id: string;
        original_name: string;
        mime_type: string;
        size: number;
        kind: 'image' | 'document';
        created_at: string;
      }>;

      const files: UploadedFileMeta[] = rows.map((r) => ({
        id: r.id,
        originalName: r.original_name,
        mimeType: r.mime_type,
        size: r.size,
        kind: r.kind,
        url: `/api/files/${r.id}`,
        downloadUrl: `/api/files/${r.id}?download=1`,
        createdAt: r.created_at,
      }));
      res.json({ files });
    } catch (err) {
      console.error('Error listing uploaded files:', err);
      res.status(500).json({ error: 'Không thể tải danh sách hình ảnh và tài liệu.' });
    }
  });

  app.delete(
    '/api/admin/files/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT id, original_name, stored_filename FROM uploaded_files WHERE id = ?')
          .get(req.params.id) as
          | { id: string; original_name: string; stored_filename: string }
          | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy tệp tin cần xóa.' });
          return;
        }
        const filePath = path.join(UPLOAD_DIR, row.stored_filename);
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch {
            // ignore unlink failure if file already missing
          }
        }
        db.prepare('DELETE FROM uploaded_files WHERE id = ?').run(row.id);
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa tệp đính kèm',
          row.original_name,
          `ID tệp: ${row.id}`
        );
        res.json({ ok: true });
      } catch (err) {
        console.error('Error deleting uploaded file:', err);
        res.status(500).json({ error: 'Không thể xóa tệp tin khỏi hệ thống.' });
      }
    }
  );

  // Admin Articles CRUD (returns both Draft and Published)
  app.get('/api/admin/articles', requireAuth, (_req: AuthRequest, res) => {
    try {
      const rows = db
        .prepare('SELECT * FROM articles ORDER BY updated_at DESC, created_at DESC')
        .all() as ArticleRow[];
      res.json({ articles: rows.map(mapArticleRow) });
    } catch (err) {
      console.error('Error fetching admin articles:', err);
      res.status(500).json({ error: 'Không thể tải danh sách bài viết từ cơ sở dữ liệu.' });
    }
  });

  app.post(
    '/api/admin/articles',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const { title, category, excerpt, content, status, isPinned, images, attachments } =
          req.body || {};

        if (!title || !String(title).trim() || !content || !String(content).trim()) {
          res.status(400).json({ error: 'Tiêu đề và nội dung bài viết không được để trống.' });
          return;
        }

        const safeStatus: ArticleStatus = status === 'published' ? 'published' : 'draft';
        const nowIso = new Date().toISOString();
        const id = `art-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
        const cleanContent = String(content).trim();
        const cleanExcerpt =
          String(excerpt || '').trim() ||
          (cleanContent.length > 160 ? cleanContent.slice(0, 160) + '...' : cleanContent);

        const safeImages: UploadedFileMeta[] = Array.isArray(images) ? images : [];
        const safeAttachments: UploadedFileMeta[] = Array.isArray(attachments) ? attachments : [];
        const publishedAt = safeStatus === 'published' ? nowIso : null;

        db.prepare(`
          INSERT INTO articles (id, title, category, excerpt, content, status, is_pinned, images_json, attachments_json, author_name, author_rank, created_at, updated_at, published_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          String(title).trim(),
          String(category || 'Thông báo nghiệp vụ').trim(),
          cleanExcerpt,
          cleanContent,
          safeStatus,
          isPinned ? 1 : 0,
          JSON.stringify(safeImages),
          JSON.stringify(safeAttachments),
          req.officer!.name,
          req.officer!.rank,
          nowIso,
          nowIso,
          publishedAt
        );

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          safeStatus === 'published' ? 'Xuất bản bài viết mới' : 'Lưu bản nháp bài viết',
          String(title).trim(),
          `Ảnh: ${safeImages.length}, Tệp đính kèm: ${safeAttachments.length}`
        );

        broadcastSync('articles');
        const created = db.prepare('SELECT * FROM articles WHERE id = ?').get(id) as ArticleRow;
        res.status(201).json({ article: mapArticleRow(created) });
      } catch (err) {
        console.error('Error creating article:', err);
        res.status(500).json({ error: 'Đăng bài viết thất bại do lỗi cơ sở dữ liệu.' });
      }
    }
  );

  app.put(
    '/api/admin/articles/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const existing = db
          .prepare('SELECT * FROM articles WHERE id = ?')
          .get(req.params.id) as ArticleRow | undefined;

        if (!existing) {
          res.status(404).json({ error: 'Không tìm thấy bài viết cần chỉnh sửa.' });
          return;
        }

        const { title, category, excerpt, content, status, isPinned, images, attachments } =
          req.body || {};

        if (!title || !String(title).trim() || !content || !String(content).trim()) {
          res.status(400).json({ error: 'Tiêu đề và nội dung bài viết không được để trống.' });
          return;
        }

        const safeStatus: ArticleStatus = status === 'published' ? 'published' : 'draft';
        const nowIso = new Date().toISOString();
        const cleanContent = String(content).trim();
        const cleanExcerpt =
          String(excerpt || '').trim() ||
          (cleanContent.length > 160 ? cleanContent.slice(0, 160) + '...' : cleanContent);

        const safeImages: UploadedFileMeta[] = Array.isArray(images) ? images : [];
        const safeAttachments: UploadedFileMeta[] = Array.isArray(attachments) ? attachments : [];
        const publishedAt =
          safeStatus === 'published' ? existing.published_at || nowIso : null;

        db.prepare(`
          UPDATE articles
          SET title = ?, category = ?, excerpt = ?, content = ?, status = ?, is_pinned = ?,
              images_json = ?, attachments_json = ?, updated_at = ?, published_at = ?
          WHERE id = ?
        `).run(
          String(title).trim(),
          String(category || existing.category).trim(),
          cleanExcerpt,
          cleanContent,
          safeStatus,
          isPinned ? 1 : 0,
          JSON.stringify(safeImages),
          JSON.stringify(safeAttachments),
          nowIso,
          publishedAt,
          req.params.id
        );

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          safeStatus === 'published' ? 'Cập nhật & Xuất bản bài viết' : 'Chuyển về bản nháp',
          String(title).trim(),
          `Trạng thái: ${safeStatus === 'published' ? 'Công khai' : 'Bản nháp'}`
        );

        broadcastSync('articles');
        const updated = db
          .prepare('SELECT * FROM articles WHERE id = ?')
          .get(req.params.id) as ArticleRow;
        res.json({ article: mapArticleRow(updated) });
      } catch (err) {
        console.error('Error updating article:', err);
        res.status(500).json({ error: 'Cập nhật bài viết thất bại do lỗi cơ sở dữ liệu.' });
      }
    }
  );

  app.delete(
    '/api/admin/articles/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const existing = db
          .prepare('SELECT * FROM articles WHERE id = ?')
          .get(req.params.id) as ArticleRow | undefined;

        if (!existing) {
          res.status(404).json({ error: 'Bài viết không tồn tại hoặc đã bị xóa trước đó.' });
          return;
        }

        db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa bài viết',
          existing.title,
          'Đã xóa khỏi cơ sở dữ liệu công khai và quản trị'
        );

        broadcastSync('articles');
        res.json({ ok: true, id: req.params.id });
      } catch (err) {
        console.error('Error deleting article:', err);
        res.status(500).json({ error: 'Không thể xóa bài viết do lỗi cơ sở dữ liệu.' });
      }
    }
  );

  // Admin Procedures Management
  app.get('/api/admin/procedures', requireAuth, (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json, is_hidden FROM procedures ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string; is_hidden: number }>;
      const procedures = rows.map((r) => ({ ...JSON.parse(r.data_json), isHidden: Boolean(r.is_hidden) }));
      res.json({ procedures });
    } catch (err) {
      console.error('Error loading admin procedures:', err);
      res.status(500).json({ error: 'Lỗi tải thủ tục hành chính.' });
    }
  });

  app.post(
    '/api/admin/procedures',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const proc = req.body as Procedure;
        if (!proc?.title?.trim()) {
          res.status(400).json({ error: 'Tên thủ tục hành chính là bắt buộc.' });
          return;
        }
        const now = new Date().toISOString();
        const id = proc.id || `gplx-${Date.now()}`;
        const slug = proc.slug || `thu-tuc-${Date.now()}`;
        const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM procedures').get() as { m: number }).m;
        const cleanProc: Procedure = {
          ...proc,
          id,
          slug,
          code: proc.code?.trim() || '',
          processingTime: proc.processingTime?.trim() || '',
          importantNotes: Array.isArray(proc.importantNotes) ? proc.importantNotes : [],
          extraSections: Array.isArray(proc.extraSections) ? proc.extraSections : [],
          lastUpdated: proc.lastUpdated?.trim() || new Date().toLocaleDateString('vi-VN'),
        };

        db.prepare(
          'INSERT INTO procedures (id, slug, sort_order, data_json, is_hidden, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(id, slug, maxOrder + 1, JSON.stringify(cleanProc), cleanProc.isHidden ? 1 : 0, now);

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Thêm mới thủ tục',
          cleanProc.title,
          `Nhóm: ${cleanProc.categoryLabel}`
        );
        broadcastSync('procedures');
        res.status(201).json({ procedure: cleanProc });
      } catch (err) {
        console.error('Error adding procedure:', err);
        res.status(500).json({ error: 'Không thể thêm mới thủ tục.' });
      }
    }
  );

  app.put(
    '/api/admin/procedures/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const existing = db
          .prepare('SELECT * FROM procedures WHERE id = ?')
          .get(req.params.id) as { id: string; data_json: string; is_hidden: number } | undefined;
        if (!existing) {
          res.status(404).json({ error: 'Không tìm thấy thủ tục cần cập nhật.' });
          return;
        }
        const existingProc = JSON.parse(existing.data_json) as Procedure;
        const incoming = req.body as Procedure;
        if (!incoming?.title?.trim()) {
          res.status(400).json({ error: 'Tên thủ tục hành chính không được để trống.' });
          return;
        }
        const cleanProc: Procedure = {
          ...incoming,
          id: req.params.id,
          code: incoming.code?.trim() || existingProc.code || '',
          processingTime: incoming.processingTime ?? existingProc.processingTime ?? '',
          importantNotes: Array.isArray(incoming.importantNotes)
            ? incoming.importantNotes
            : existingProc.importantNotes || [],
          extraSections: Array.isArray(incoming.extraSections)
            ? incoming.extraSections
            : existingProc.extraSections || [],
          lastUpdated: incoming.lastUpdated?.trim() || new Date().toLocaleDateString('vi-VN'),
        };
        db.prepare('UPDATE procedures SET data_json = ?, is_hidden = ?, updated_at = ? WHERE id = ?').run(
          JSON.stringify(cleanProc),
          cleanProc.isHidden ? 1 : 0,
          new Date().toISOString(),
          req.params.id
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Cập nhật thủ tục',
          cleanProc.title,
          `Lệ phí: ${cleanProc.fee?.amount || '115.000 VNĐ'}`
        );
        broadcastSync('procedures');
        res.json({ procedure: cleanProc });
      } catch (err) {
        console.error('Error updating procedure:', err);
        res.status(500).json({ error: 'Không thể cập nhật thủ tục.' });
      }
    }
  );

  app.patch(
    '/api/admin/procedures/:id/visibility',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json, is_hidden FROM procedures WHERE id = ?')
          .get(req.params.id) as { data_json: string; is_hidden: number } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy thủ tục.' });
          return;
        }
        const proc = JSON.parse(row.data_json) as Procedure;
        const nextHidden = row.is_hidden ? 0 : 1;
        proc.isHidden = Boolean(nextHidden);
        db.prepare('UPDATE procedures SET is_hidden = ?, data_json = ?, updated_at = ? WHERE id = ?').run(
          nextHidden,
          JSON.stringify(proc),
          new Date().toISOString(),
          req.params.id
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          nextHidden ? 'Ẩn thủ tục' : 'Hiển thị thủ tục',
          proc.title,
          nextHidden ? 'Chuyển sang trạng thái ẩn' : 'Công khai cho người dân'
        );
        broadcastSync('procedures');
        res.json({ procedure: proc });
      } catch (err) {
        console.error('Error toggling procedure visibility:', err);
        res.status(500).json({ error: 'Lỗi thay đổi trạng thái thủ tục.' });
      }
    }
  );

  app.delete(
    '/api/admin/procedures/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM procedures WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy thủ tục.' });
          return;
        }
        const proc = JSON.parse(row.data_json) as Procedure;
        db.prepare('DELETE FROM procedures WHERE id = ?').run(req.params.id);
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa thủ tục',
          proc.title,
          `Đã xóa thủ tục mã ${proc.code}`
        );
        broadcastSync('procedures');
        res.json({ ok: true });
      } catch (err) {
        console.error('Error deleting procedure:', err);
        res.status(500).json({ error: 'Không thể xóa thủ tục.' });
      }
    }
  );

  // Admin Legal Documents Management
  app.get('/api/admin/legal-docs', requireAuth, (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json FROM legal_docs ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string }>;
      res.json({ legalDocs: rows.map((r) => JSON.parse(r.data_json)) });
    } catch (err) {
      console.error('Error loading admin legal docs:', err);
      res.status(500).json({ error: 'Lỗi tải văn bản pháp luật.' });
    }
  });

  app.post(
    '/api/admin/legal-docs',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const doc = req.body as LegalDocument;
        if (!doc?.number?.trim() || !doc?.title?.trim()) {
          res.status(400).json({ error: 'Số hiệu và tên văn bản là bắt buộc.' });
          return;
        }
        const id = doc.id || `doc-${Date.now()}`;
        const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM legal_docs').get() as { m: number }).m;
        const cleanDoc: LegalDocument = {
          ...doc,
          id,
          contentHighlights: Array.isArray(doc.contentHighlights) ? doc.contentHighlights : [],
        };
        db.prepare('INSERT INTO legal_docs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)').run(
          id,
          maxOrder + 1,
          JSON.stringify(cleanDoc),
          new Date().toISOString()
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Thêm văn bản pháp luật',
          cleanDoc.number,
          cleanDoc.title
        );
        broadcastSync('legal_docs');
        res.status(201).json({ legalDoc: cleanDoc });
      } catch (err) {
        console.error('Error adding legal doc:', err);
        res.status(500).json({ error: 'Không thể thêm văn bản pháp luật.' });
      }
    }
  );

  app.put(
    '/api/admin/legal-docs/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM legal_docs WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy văn bản pháp luật.' });
          return;
        }
        const existing = JSON.parse(row.data_json) as LegalDocument;
        const incoming = req.body as Partial<LegalDocument>;
        if (!incoming?.number?.trim() || !incoming?.title?.trim()) {
          res.status(400).json({ error: 'Số hiệu và tên văn bản là bắt buộc.' });
          return;
        }
        const updatedDoc: LegalDocument = {
          ...existing,
          ...incoming,
          id: req.params.id,
          number: incoming.number.trim(),
          title: incoming.title.trim(),
          issuer: incoming.issuer?.trim() || existing.issuer || 'Bộ Công an',
          summary: incoming.summary?.trim() || existing.summary,
          contentHighlights: Array.isArray(incoming.contentHighlights)
            ? incoming.contentHighlights
            : existing.contentHighlights,
        };
        db.prepare('UPDATE legal_docs SET data_json = ?, updated_at = ? WHERE id = ?').run(
          JSON.stringify(updatedDoc),
          new Date().toISOString(),
          req.params.id
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Cập nhật văn bản pháp luật',
          updatedDoc.number,
          updatedDoc.title
        );
        broadcastSync('legal_docs');
        res.json({ legalDoc: updatedDoc });
      } catch (err) {
        console.error('Error updating legal doc:', err);
        res.status(500).json({ error: 'Không thể cập nhật văn bản pháp luật.' });
      }
    }
  );

  app.patch(
    '/api/admin/legal-docs/:id/status',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM legal_docs WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy văn bản.' });
          return;
        }
        const doc = JSON.parse(row.data_json) as LegalDocument;
        doc.status = doc.status === 'Còn hiệu lực' ? 'Đang cập nhật/xác minh' : 'Còn hiệu lực';
        db.prepare('UPDATE legal_docs SET data_json = ?, updated_at = ? WHERE id = ?').run(
          JSON.stringify(doc),
          new Date().toISOString(),
          req.params.id
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Đổi trạng thái văn bản',
          doc.number,
          `Trạng thái mới: ${doc.status}`
        );
        broadcastSync('legal_docs');
        res.json({ legalDoc: doc });
      } catch (err) {
        console.error('Error updating doc status:', err);
        res.status(500).json({ error: 'Không thể cập nhật trạng thái văn bản.' });
      }
    }
  );

  app.delete(
    '/api/admin/legal-docs/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM legal_docs WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy văn bản.' });
          return;
        }
        const doc = JSON.parse(row.data_json) as LegalDocument;
        db.prepare('DELETE FROM legal_docs WHERE id = ?').run(req.params.id);
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa văn bản pháp luật',
          doc.number,
          doc.title
        );
        broadcastSync('legal_docs');
        res.json({ ok: true });
      } catch (err) {
        console.error('Error deleting legal doc:', err);
        res.status(500).json({ error: 'Không thể xóa văn bản.' });
      }
    }
  );

  // Admin FAQs Management
  app.get('/api/admin/faqs', requireAuth, (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json FROM faqs ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string }>;
      res.json({ faqs: rows.map((r) => JSON.parse(r.data_json)) });
    } catch (err) {
      console.error('Error loading admin FAQs:', err);
      res.status(500).json({ error: 'Lỗi tải câu hỏi thường gặp.' });
    }
  });

  app.post(
    '/api/admin/faqs',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const faq = req.body as FAQItem;
        if (!faq?.question?.trim() || !faq?.answer?.trim()) {
          res.status(400).json({ error: 'Nội dung câu hỏi và câu trả lời không được để trống.' });
          return;
        }
        const id = faq.id || `faq-${Date.now()}`;
        const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM faqs').get() as { m: number }).m;
        const cleanFaq: FAQItem = {
          id,
          category: faq.category || 'Quy định chung',
          question: faq.question.trim(),
          answer: faq.answer.trim(),
          relatedProcedureSlug: faq.relatedProcedureSlug || undefined,
        };
        db.prepare('INSERT INTO faqs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)').run(
          id,
          maxOrder + 1,
          JSON.stringify(cleanFaq),
          new Date().toISOString()
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Thêm câu hỏi thường gặp',
          cleanFaq.question,
          `Chuyên mục: ${cleanFaq.category}`
        );
        broadcastSync('faqs');
        res.status(201).json({ faq: cleanFaq });
      } catch (err) {
        console.error('Error creating FAQ:', err);
        res.status(500).json({ error: 'Không thể lưu câu hỏi mới.' });
      }
    }
  );

  app.put(
    '/api/admin/faqs/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM faqs WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy câu hỏi cần chỉnh sửa.' });
          return;
        }
        const incoming = req.body as Partial<FAQItem>;
        if (!incoming?.question?.trim() || !incoming?.answer?.trim()) {
          res.status(400).json({ error: 'Câu hỏi và nội dung giải đáp không được để trống.' });
          return;
        }
        const updatedFaq: FAQItem = {
          id: req.params.id,
          category: incoming.category?.trim() || 'Điểm GPLX & Phục hồi điểm',
          question: incoming.question.trim(),
          answer: incoming.answer.trim(),
          relatedProcedureSlug: incoming.relatedProcedureSlug?.trim() || undefined,
        };
        db.prepare('UPDATE faqs SET data_json = ?, updated_at = ? WHERE id = ?').run(
          JSON.stringify(updatedFaq),
          new Date().toISOString(),
          req.params.id
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Cập nhật câu hỏi FAQ',
          updatedFaq.question,
          `Chuyên mục: ${updatedFaq.category}`
        );
        broadcastSync('faqs');
        res.json({ faq: updatedFaq });
      } catch (err) {
        console.error('Error updating FAQ:', err);
        res.status(500).json({ error: 'Không thể cập nhật câu hỏi thường gặp.' });
      }
    }
  );

  app.delete(
    '/api/admin/faqs/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM faqs WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });
          return;
        }
        const faq = JSON.parse(row.data_json) as FAQItem;
        db.prepare('DELETE FROM faqs WHERE id = ?').run(req.params.id);
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa câu hỏi thường gặp',
          faq.question,
          'Đã xóa khỏi danh mục Hỏi đáp'
        );
        broadcastSync('faqs');
        res.json({ ok: true });
      } catch (err) {
        console.error('Error deleting FAQ:', err);
        res.status(500).json({ error: 'Không thể xóa câu hỏi.' });
      }
    }
  );

  // =========================================================================
  // ADMIN PORTAL CONFIG & ADMINISTRATIVE FORMS CMS
  // =========================================================================

  app.get('/api/admin/portal-config', requireAuth, (_req, res) => {
    try {
      const row = db
        .prepare('SELECT data_json FROM portal_config WHERE id = ?')
        .get('default') as { data_json: string } | undefined;
      const parsed = row ? (JSON.parse(row.data_json) as Partial<PortalConfig>) : null;
      res.json({ config: mergePortalConfig(parsed) });
    } catch (err) {
      console.error('Error loading admin portal config:', err);
      res.status(500).json({ error: 'Lỗi tải cấu hình cổng người dân.' });
    }
  });

  app.put(
    '/api/admin/portal-config',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const { config: incomingConfig, sectionLabel } = (req.body || {}) as {
          config?: Partial<PortalConfig>;
          sectionLabel?: string;
        };
        if (!incomingConfig || typeof incomingConfig !== 'object') {
          res.status(400).json({ error: 'Dữ liệu cấu hình không hợp lệ.' });
          return;
        }
        const existingRow = db
          .prepare('SELECT data_json FROM portal_config WHERE id = ?')
          .get('default') as { data_json: string } | undefined;
        const currentConfig = mergePortalConfig(
          existingRow ? (JSON.parse(existingRow.data_json) as Partial<PortalConfig>) : null
        );
        const merged = mergePortalConfig({
          header: incomingConfig.header ? { ...currentConfig.header, ...incomingConfig.header } : currentConfig.header,
          banner: incomingConfig.banner ? { ...currentConfig.banner, ...incomingConfig.banner } : currentConfig.banner,
          home: incomingConfig.home ? { ...currentConfig.home, ...incomingConfig.home } : currentConfig.home,
          pageBanners: incomingConfig.pageBanners
            ? { ...currentConfig.pageBanners, ...incomingConfig.pageBanners }
            : currentConfig.pageBanners,
          proceduresSection: incomingConfig.proceduresSection
            ? { ...currentConfig.proceduresSection, ...incomingConfig.proceduresSection }
            : currentConfig.proceduresSection,
          wizard: incomingConfig.wizard
            ? { ...currentConfig.wizard, ...incomingConfig.wizard }
            : currentConfig.wizard,
          extraPages: incomingConfig.extraPages
            ? { ...currentConfig.extraPages, ...incomingConfig.extraPages }
            : currentConfig.extraPages,
          contact: incomingConfig.contact ? { ...currentConfig.contact, ...incomingConfig.contact } : currentConfig.contact,
          footer: incomingConfig.footer ? { ...currentConfig.footer, ...incomingConfig.footer } : currentConfig.footer,
        });

        db.prepare('INSERT OR REPLACE INTO portal_config (id, data_json, updated_at) VALUES (?, ?, ?)').run(
          'default',
          JSON.stringify(merged),
          new Date().toISOString()
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Cập nhật giao diện Cổng người dân',
          sectionLabel || 'Toàn bộ cấu hình cổng',
          'Đã lưu và đồng bộ trực tiếp lên trang công khai'
        );
        broadcastSync('portal_config');
        res.json({ config: merged });
      } catch (err) {
        console.error('Error saving portal config:', err);
        res.status(500).json({ error: 'Không thể lưu cấu hình cổng thông tin.' });
      }
    }
  );

  app.post(
    '/api/admin/portal-config/reset',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const { section } = (req.body || {}) as { section?: keyof PortalConfig };
        const existingRow = db
          .prepare('SELECT data_json FROM portal_config WHERE id = ?')
          .get('default') as { data_json: string } | undefined;
        const currentConfig = mergePortalConfig(
          existingRow ? (JSON.parse(existingRow.data_json) as Partial<PortalConfig>) : null
        );

        let nextConfig: PortalConfig;
        const sectionNames: Record<keyof PortalConfig, string> = {
          header: 'Đầu trang (Header)',
          banner: 'Banner Trang chủ',
          home: 'Nội dung Trang chủ',
          pageBanners: 'Tiêu đề các trang con',
          proceduresSection: 'Mục Thủ tục Giấy phép lái xe',
          wizard: 'Tra cứu tình huống & Công cụ quá hạn',
          extraPages: 'Hỏi đáp & Tìm kiếm',
          contact: 'Liên hệ & Cơ sở tiếp nhận',
          footer: 'Chân trang (Footer)',
        };

        if (section && section in DEFAULT_PORTAL_CONFIG) {
          nextConfig = {
            ...currentConfig,
            [section]: DEFAULT_PORTAL_CONFIG[section],
          };
        } else {
          nextConfig = mergePortalConfig(DEFAULT_PORTAL_CONFIG);
        }

        db.prepare('INSERT OR REPLACE INTO portal_config (id, data_json, updated_at) VALUES (?, ?, ?)').run(
          'default',
          JSON.stringify(nextConfig),
          new Date().toISOString()
        );

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Khôi phục cấu hình mặc định',
          section ? sectionNames[section] : 'Toàn bộ Cổng người dân',
          'Đã khôi phục về thiết lập chuẩn ban đầu'
        );
        broadcastSync('portal_config');
        res.json({ config: nextConfig });
      } catch (err) {
        console.error('Error resetting portal config:', err);
        res.status(500).json({ error: 'Không thể khôi phục cấu hình mặc định.' });
      }
    }
  );

  app.get('/api/admin/forms', requireAuth, (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT data_json FROM admin_forms ORDER BY sort_order ASC')
        .all() as Array<{ data_json: string }>;
      res.json({ forms: rows.map((r) => JSON.parse(r.data_json)) });
    } catch (err) {
      console.error('Error loading admin forms:', err);
      res.status(500).json({ error: 'Lỗi tải danh sách biểu mẫu.' });
    }
  });

  app.post(
    '/api/admin/forms',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const incoming = req.body as Partial<ProcedureForm>;
        if (!incoming?.name?.trim() || !incoming?.code?.trim()) {
          res.status(400).json({ error: 'Mã biểu mẫu và tên biểu mẫu là bắt buộc.' });
          return;
        }
        const id = incoming.id || `form-${Date.now()}`;
        const maxOrder = (
          db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM admin_forms').get() as { m: number }
        ).m;
        const cleanForm: ProcedureForm = {
          id,
          code: incoming.code.trim(),
          name: incoming.name.trim(),
          description: incoming.description?.trim() || '',
          type: incoming.type === 'PDF' ? 'PDF' : 'DOCX',
          samplePreviewText: incoming.samplePreviewText || '',
          attachmentFileId: incoming.attachmentFileId || undefined,
          downloadName: incoming.downloadName || undefined,
        };
        db.prepare('INSERT INTO admin_forms (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)').run(
          id,
          maxOrder + 1,
          JSON.stringify(cleanForm),
          new Date().toISOString()
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Thêm biểu mẫu hành chính',
          cleanForm.code,
          cleanForm.name
        );
        broadcastSync('forms');
        res.status(201).json({ form: cleanForm });
      } catch (err) {
        console.error('Error creating form:', err);
        res.status(500).json({ error: 'Không thể thêm biểu mẫu mới.' });
      }
    }
  );

  app.put(
    '/api/admin/forms/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM admin_forms WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy biểu mẫu.' });
          return;
        }
        const existing = JSON.parse(row.data_json) as ProcedureForm;
        const incoming = req.body as Partial<ProcedureForm>;
        if (!incoming?.name?.trim() || !incoming?.code?.trim()) {
          res.status(400).json({ error: 'Mã biểu mẫu và tên biểu mẫu không được để trống.' });
          return;
        }
        const updatedForm: ProcedureForm = {
          ...existing,
          ...incoming,
          id: req.params.id,
          code: incoming.code.trim(),
          name: incoming.name.trim(),
          description: incoming.description?.trim() || '',
          type: incoming.type === 'PDF' ? 'PDF' : 'DOCX',
          samplePreviewText: incoming.samplePreviewText ?? existing.samplePreviewText ?? '',
        };
        db.prepare('UPDATE admin_forms SET data_json = ?, updated_at = ? WHERE id = ?').run(
          JSON.stringify(updatedForm),
          new Date().toISOString(),
          req.params.id
        );
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Cập nhật biểu mẫu hành chính',
          updatedForm.code,
          updatedForm.name
        );
        broadcastSync('forms');
        res.json({ form: updatedForm });
      } catch (err) {
        console.error('Error updating form:', err);
        res.status(500).json({ error: 'Không thể cập nhật biểu mẫu.' });
      }
    }
  );

  app.delete(
    '/api/admin/forms/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const row = db
          .prepare('SELECT data_json FROM admin_forms WHERE id = ?')
          .get(req.params.id) as { data_json: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy biểu mẫu.' });
          return;
        }
        const form = JSON.parse(row.data_json) as ProcedureForm;
        db.prepare('DELETE FROM admin_forms WHERE id = ?').run(req.params.id);
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa biểu mẫu hành chính',
          form.code,
          form.name
        );
        broadcastSync('forms');
        res.json({ ok: true });
      } catch (err) {
        console.error('Error deleting form:', err);
        res.status(500).json({ error: 'Không thể xóa biểu mẫu.' });
      }
    }
  );

  // Admin Citizen Inquiries
  app.get('/api/admin/inquiries', requireAuth, (_req, res) => {
    try {
      const rows = db
        .prepare('SELECT * FROM citizen_inquiries ORDER BY created_at DESC')
        .all() as Array<{
        id: string;
        ticket_code: string;
        citizen_name: string;
        citizen_phone: string;
        citizen_email: string;
        question: string;
        answer: string | null;
        status: 'pending' | 'answered';
        created_at: string;
      }>;
      res.json({
        inquiries: rows.map((r) => ({
          id: r.id,
          ticketCode: r.ticket_code,
          citizenName: r.citizen_name,
          citizenPhone: r.citizen_phone,
          citizenEmail: r.citizen_email,
          question: r.question,
          answer: r.answer,
          status: r.status,
          createdAt: r.created_at,
        })),
      });
    } catch (err) {
      console.error('Error loading inquiries:', err);
      res.status(500).json({ error: 'Lỗi tải câu hỏi công dân.' });
    }
  });

  app.put(
    '/api/admin/inquiries/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    (req: AuthRequest, res) => {
      try {
        const { answer, publishToFaq } = req.body || {};
        if (!answer || !String(answer).trim()) {
          res.status(400).json({ error: 'Vui lòng nhập nội dung giải đáp cho công dân.' });
          return;
        }
        const row = db
          .prepare('SELECT * FROM citizen_inquiries WHERE id = ?')
          .get(req.params.id) as { id: string; ticket_code: string; question: string } | undefined;
        if (!row) {
          res.status(404).json({ error: 'Không tìm thấy phiếu hỏi đáp.' });
          return;
        }
        db.prepare(`UPDATE citizen_inquiries SET answer = ?, status = 'answered' WHERE id = ?`).run(
          String(answer).trim(),
          req.params.id
        );

        if (publishToFaq) {
          const faqId = `faq-${Date.now()}`;
          const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM faqs').get() as { m: number }).m;
          const newFaq: FAQItem = {
            id: faqId,
            category: 'Giải đáp công dân',
            question: row.question,
            answer: String(answer).trim(),
          };
          db.prepare('INSERT INTO faqs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)').run(
            faqId,
            maxOrder + 1,
            JSON.stringify(newFaq),
            new Date().toISOString()
          );
          broadcastSync('faqs');
        }

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Trả lời kiến nghị công dân',
          row.ticket_code,
          publishToFaq ? 'Đã trả lời và đăng công khai lên mục Hỏi đáp' : 'Đã cập nhật nội dung trả lời'
        );
        broadcastSync('inquiries');
        res.json({ ok: true });
      } catch (err) {
        console.error('Error answering inquiry:', err);
        res.status(500).json({ error: 'Không thể lưu phản hồi.' });
      }
    }
  );

  // =========================================================================
  // PASSCODE ACCOUNT MANAGEMENT (Strictly Admin Role Only)
  // =========================================================================

  app.get('/api/admin/passcodes', requireAuth, requireRole(['admin']), (_req, res) => {
    try {
      const rows = db
        .prepare(
          'SELECT id, name, rank, role, status, passcode_hint, created_at, last_login_at FROM passcode_accounts ORDER BY created_at DESC'
        )
        .all() as Array<{
        id: string;
        name: string;
        rank: string;
        role: AdminRole;
        status: 'active' | 'revoked';
        passcode_hint: string;
        created_at: string;
        last_login_at: string | null;
      }>;

      res.json({
        accounts: rows.map((r) => ({
          id: r.id,
          name: r.name,
          rank: r.rank,
          role: r.role,
          roleLabel: getRoleLabel(r.role),
          status: r.status,
          passcodeHint: r.passcode_hint,
          createdAt: r.created_at,
          lastLoginAt: r.last_login_at,
        })),
      });
    } catch (err) {
      console.error('Error loading passcode accounts:', err);
      res.status(500).json({ error: 'Lỗi tải danh sách tài khoản Passcode.' });
    }
  });

  app.post('/api/admin/passcodes', requireAuth, requireRole(['admin']), (req: AuthRequest, res) => {
    try {
      const { name, rank, role, passcode } = req.body || {};
      const cleanName = String(name || '').trim();
      const cleanRank = String(rank || '').trim();
      const cleanPasscode = String(passcode || '').trim();
      const cleanRole: AdminRole =
        role === 'admin' || role === 'editor' || role === 'viewer' ? role : 'editor';

      if (!cleanName || !cleanRank || cleanPasscode.length < 6) {
        res.status(400).json({
          error: 'Vui lòng nhập đầy đủ Họ tên, Cấp bậc và Passcode tối thiểu 6 ký tự.',
        });
        return;
      }

      // Ensure passcode is unique across all existing accounts
      const existingAll = db
        .prepare('SELECT id, passcode_hash, passcode_salt FROM passcode_accounts')
        .all() as Array<{ id: string; passcode_hash: string; passcode_salt: string }>;

      const duplicate = existingAll.find((acc) =>
        verifyPasscodeHash(cleanPasscode, acc.passcode_hash, acc.passcode_salt)
      );
      if (duplicate) {
        res.status(409).json({
          error: 'Mã Passcode này đã được gán cho một tài khoản khác. Vui lòng chọn mã khác.',
        });
        return;
      }

      const id = `acc-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const { hash, salt } = hashPasscode(cleanPasscode);
      const createdAt = new Date().toISOString();
      const hint = maskPasscodeHint(cleanPasscode);

      db.prepare(`
        INSERT INTO passcode_accounts (id, name, rank, role, passcode_hash, passcode_salt, passcode_hint, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)
      `).run(id, cleanName, cleanRank, cleanRole, hash, salt, hint, createdAt);

      writeAuditLog(
        `${req.officer!.rank} ${req.officer!.name}`,
        'Tạo tài khoản Passcode mới',
        `${cleanRank} ${cleanName}`,
        `Phân quyền: ${getRoleLabel(cleanRole)}`
      );

      res.status(201).json({
        account: {
          id,
          name: cleanName,
          rank: cleanRank,
          role: cleanRole,
          roleLabel: getRoleLabel(cleanRole),
          status: 'active',
          passcodeHint: hint,
          createdAt,
          lastLoginAt: null,
        },
      });
    } catch (err) {
      console.error('Error creating passcode account:', err);
      res.status(500).json({ error: 'Không thể tạo tài khoản Passcode mới.' });
    }
  });

  app.patch(
    '/api/admin/passcodes/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const target = db
          .prepare('SELECT * FROM passcode_accounts WHERE id = ?')
          .get(req.params.id) as
          | {
              id: string;
              name: string;
              rank: string;
              role: AdminRole;
              status: 'active' | 'revoked';
              passcode_hash: string;
              passcode_salt: string;
              passcode_hint: string;
            }
          | undefined;

        if (!target) {
          res.status(404).json({ error: 'Không tìm thấy tài khoản Passcode.' });
          return;
        }

        const { role, status, newPasscode } = req.body || {};

        if (req.params.id === req.officer!.id && status === 'revoked') {
          res.status(400).json({ error: 'Không thể tự thu hồi quyền tài khoản đang đăng nhập.' });
          return;
        }

        if (req.params.id === req.officer!.id && role && role !== 'admin') {
          res.status(400).json({ error: 'Không thể tự hạ quyền Quản trị viên của chính mình.' });
          return;
        }

        const nextRole: AdminRole =
          role === 'admin' || role === 'editor' || role === 'viewer' ? role : target.role;
        const nextStatus: 'active' | 'revoked' =
          status === 'active' || status === 'revoked' ? status : target.status;

        // Prevent leaving system with 0 active admins
        if (target.role === 'admin' && target.status === 'active' && (nextRole !== 'admin' || nextStatus !== 'active')) {
          const activeAdminCount = (
            db
              .prepare(`SELECT COUNT(*) as c FROM passcode_accounts WHERE role = 'admin' AND status = 'active'`)
              .get() as { c: number }
          ).c;
          if (activeAdminCount <= 1) {
            res.status(400).json({
              error: 'Phải giữ lại ít nhất 01 tài khoản Quản trị viên đang hoạt động.',
            });
            return;
          }
        }

        let nextHash = target.passcode_hash;
        let nextSalt = target.passcode_salt;
        let nextHint = target.passcode_hint;

        if (newPasscode && String(newPasscode).trim()) {
          const cleanCode = String(newPasscode).trim();
          if (cleanCode.length < 6) {
            res.status(400).json({ error: 'Passcode mới phải có tối thiểu 6 ký tự.' });
            return;
          }
          const others = db
            .prepare('SELECT id, passcode_hash, passcode_salt FROM passcode_accounts WHERE id != ?')
            .all(req.params.id) as Array<{ id: string; passcode_hash: string; passcode_salt: string }>;
          if (others.some((o) => verifyPasscodeHash(cleanCode, o.passcode_hash, o.passcode_salt))) {
            res.status(409).json({ error: 'Passcode mới trùng với tài khoản khác trên hệ thống.' });
            return;
          }
          const hashed = hashPasscode(cleanCode);
          nextHash = hashed.hash;
          nextSalt = hashed.salt;
          nextHint = maskPasscodeHint(cleanCode);
        }

        db.prepare(
          `UPDATE passcode_accounts
           SET role = ?, status = ?, passcode_hash = ?, passcode_salt = ?, passcode_hint = ?
           WHERE id = ?`
        ).run(nextRole, nextStatus, nextHash, nextSalt, nextHint, req.params.id);

        const changes: string[] = [];
        if (nextRole !== target.role) changes.push(`Quyền: ${getRoleLabel(nextRole)}`);
        if (nextStatus !== target.status) {
          changes.push(nextStatus === 'revoked' ? 'Đã thu hồi truy cập' : 'Đã khôi phục truy cập');
        }
        if (newPasscode) changes.push('Đã cấp lại mã Passcode mới');

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Cập nhật tài khoản Passcode',
          `${target.rank} ${target.name}`,
          changes.join(' · ') || 'Cập nhật thông tin tài khoản'
        );

        res.json({ ok: true });
      } catch (err) {
        console.error('Error updating passcode account:', err);
        res.status(500).json({ error: 'Không thể cập nhật tài khoản Passcode.' });
      }
    }
  );

  app.delete(
    '/api/admin/passcodes/:id',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        if (req.params.id === req.officer!.id) {
          res.status(400).json({ error: 'Không thể xóa tài khoản đang đăng nhập.' });
          return;
        }
        const target = db
          .prepare('SELECT id, name, rank, role, status FROM passcode_accounts WHERE id = ?')
          .get(req.params.id) as
          | { id: string; name: string; rank: string; role: AdminRole; status: string }
          | undefined;
        if (!target) {
          res.status(404).json({ error: 'Tài khoản Passcode không tồn tại.' });
          return;
        }
        if (target.role === 'admin' && target.status === 'active') {
          const activeAdminCount = (
            db
              .prepare(`SELECT COUNT(*) as c FROM passcode_accounts WHERE role = 'admin' AND status = 'active'`)
              .get() as { c: number }
          ).c;
          if (activeAdminCount <= 1) {
            res.status(400).json({ error: 'Không thể xóa Quản trị viên hoạt động cuối cùng.' });
            return;
          }
        }
        db.prepare('DELETE FROM passcode_accounts WHERE id = ?').run(req.params.id);
        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Xóa tài khoản Passcode',
          `${target.rank} ${target.name}`,
          'Đã xóa vĩnh viễn khỏi hệ thống'
        );
        res.json({ ok: true });
      } catch (err) {
        console.error('Error deleting passcode account:', err);
        res.status(500).json({ error: 'Không thể xóa tài khoản Passcode.' });
      }
    }
  );

  // Admin Audit Logs & Reset Defaults
  app.get('/api/admin/audit-logs', requireAuth, (_req, res) => {
    try {
      const logs = db
        .prepare('SELECT id, timestamp, user_name as userName, action, target, details FROM audit_logs ORDER BY rowid DESC LIMIT 200')
        .all();
      res.json({ logs });
    } catch (err) {
      console.error('Error loading audit logs:', err);
      res.status(500).json({ error: 'Lỗi tải nhật ký hệ thống.' });
    }
  });

  app.post(
    '/api/admin/reset-defaults',
    requireAuth,
    requireRole(['admin']),
    (req: AuthRequest, res) => {
      try {
        const now = new Date().toISOString();
        const resetTx = db.transaction(() => {
          db.prepare('DELETE FROM procedures').run();
          const insertProc = db.prepare(
            'INSERT INTO procedures (id, slug, sort_order, data_json, is_hidden, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
          );
          INITIAL_PROCEDURES.forEach((p, idx) => {
            insertProc.run(p.id, p.slug, idx, JSON.stringify(p), p.isHidden ? 1 : 0, now);
          });

          db.prepare('DELETE FROM legal_docs').run();
          const insertDoc = db.prepare(
            'INSERT INTO legal_docs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)'
          );
          INITIAL_LEGAL_DOCS.forEach((d, idx) => {
            insertDoc.run(d.id, idx, JSON.stringify(d), now);
          });

          db.prepare('DELETE FROM faqs').run();
          const insertFaq = db.prepare(
            'INSERT INTO faqs (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)'
          );
          INITIAL_FAQS.forEach((f, idx) => {
            insertFaq.run(f.id, idx, JSON.stringify(f), now);
          });

          db.prepare('DELETE FROM admin_forms').run();
          const insertForm = db.prepare(
            'INSERT INTO admin_forms (id, sort_order, data_json, updated_at) VALUES (?, ?, ?, ?)'
          );
          OFFICIAL_ADMIN_FORMS.forEach((f, idx) => {
            insertForm.run(f.id, idx, JSON.stringify(f), now);
          });
        });
        resetTx();

        writeAuditLog(
          `${req.officer!.rank} ${req.officer!.name}`,
          'Khôi phục dữ liệu chuẩn',
          'Thủ tục, Văn bản pháp luật, Biểu mẫu & Hỏi đáp',
          'Đã đồng bộ lại bộ dữ liệu chuẩn của Bộ Công an'
        );
        broadcastSync('all');
        res.json({ ok: true });
      } catch (err) {
        console.error('Error resetting defaults:', err);
        res.status(500).json({ error: 'Khôi phục dữ liệu thất bại.' });
      }
    }
  );

  // =========================================================================
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC SERVING + SPA ROUTER FALLBACK
  // =========================================================================
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Serve a clean WebSocket-free /@vite/client module in dev middleware mode
    // so the browser does not attempt a failing ws://...:24678 HMR connection
    // while still supporting CSS injection and Vite dev helpers.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
if (typeof customElements !== 'undefined' && !customElements.get('vite-error-overlay')) {
  customElements.define('vite-error-overlay', ErrorOverlay);
}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global Express Error Handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled Express error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Lỗi máy chủ không xác định.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CSGT Da Nang Portal Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
