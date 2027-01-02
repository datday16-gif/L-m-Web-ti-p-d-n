import React, { useCallback, useEffect, useState } from 'react';
import {
  LogOut,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  FileText,
  Scale,
  HelpCircle,
  History,
  CheckCircle2,
  AlertTriangle,
  Upload,
  RefreshCcw,
  X,
  ShieldAlert,
  Newspaper,
  KeyRound,
  Image as ImageIcon,
  Paperclip,
  Pin,
  Send,
  MessageSquare,
  ShieldCheck,
  Ban,
  RotateCcw,
  SlidersHorizontal,
  LayoutGrid,
  CheckSquare,
  ListTree,
  Settings,
  ExternalLink,
  Menu,
  Copy,
  Download,
  FileCheck2,
  Search,
  Globe,
  Share2,
  Hospital,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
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
import {
  answerAdminInquiry,
  clearPasscodeOverrides,
  createAdminArticle,
  createAdminFaq,
  createAdminLegalDoc,
  createAdminProcedure,
  createPasscodeAccount,
  deleteAdminArticle,
  deleteAdminFaq,
  deleteAdminFile,
  deleteAdminLegalDoc,
  deleteAdminProcedure,
  deletePasscodeAccount,
  fetchAdminArticles,
  fetchAdminFaqs,
  fetchAdminFiles,
  fetchAdminInquiries,
  fetchAdminLegalDocs,
  fetchAdminPortalConfig,
  fetchAdminProcedures,
  fetchAuditLogs,
  fetchCurrentOfficer,
  fetchPasscodeAccounts,
  fetchPasscodeOverrides,
  fetchSetupStatus,
  getStoredAdminToken,
  loginWithPasscode,
  logoutOfficer,
  registerUnauthorizedHandler,
  resetDefaultData,
  setStoredAdminToken,
  setupFirstAdmin,
  toggleAdminLegalDocStatus,
  toggleAdminProcedureVisibility,
  updateAdminArticle,
  updateAdminFaq,
  updateAdminLegalDoc,
  updateAdminProcedure,
  updatePasscodeAccount,
  uploadAdminFiles,
} from '../services/api';
import {
  answerInquiryInFirestore,
  createArticleInFirestore,
  createFaqInFirestore,
  createLegalDocInFirestore,
  createOfficerInFirestore,
  createProcedureInFirestore,
  deleteArticleInFirestore,
  deleteFaqInFirestore,
  deleteLegalDocInFirestore,
  deleteOfficerInFirestore,
  deleteProcedureInFirestore,
  resolveAdminOfficerFromFirebaseUser,
  resetAllDefaultDataInFirestore,
  seedFirestoreDefaultsIfNeeded,
  subscribeAdminArticles,
  subscribeAdminAuditLogs,
  subscribeAdminFaqs,
  subscribeAdminInquiries,
  subscribeAdminLegalDocs,
  subscribeAdminProcedures,
  subscribePublicPortalConfig,
  syncPasscodeOverridesToFirestore,
  toggleProcedureVisibilityInFirestore,
  updateArticleInFirestore,
  updateFaqInFirestore,
  updateLegalDocInFirestore,
  updateOfficerInFirestore,
  updateProcedureInFirestore,
} from '../services/firestorePortal';
import { DEFAULT_PORTAL_CONFIG, mergePortalConfig } from '../data/portalConfigDefaults';
import { useToast } from './ToastProvider';
import { ConfirmDialog } from './ConfirmDialog';
import { AdminPortalConfigTab, type ConfigSubTab } from './AdminPortalConfigTab';
import { AdminDirectoriesTab } from './AdminDirectoriesTab';
import { AdminProcedureEditorModal } from './AdminProcedureEditorModal';
import { copyShareLink } from '../utils/shareLink';

interface AdminPortalProps {
  onNavigateCitizen: () => void;
}

type AdminTab =
  | 'overview'
  | 'procedures'
  | 'legal'
  | 'faqs'
  | 'articles'
  | 'categories'
  | 'directories'
  | 'media'
  | 'passcodes'
  | 'settings'
  | 'logs';

interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant: 'danger' | 'warning';
  action: () => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatViDateTime(iso: string | null): string {
  if (!iso) return 'Chưa đăng nhập';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN');
}

function generateRandomPasscode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const buf = new Uint32Array(12);
  crypto.getRandomValues(buf);
  let suffix = '';
  for (let i = 0; i < buf.length; i++) {
    suffix += chars.charAt(buf[i] % chars.length);
  }
  return `CSGT-${suffix}`;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onNavigateCitizen }) => {
  const { showToast } = useToast();

  // Dual Auth State (Passcode-only OR Firebase Google Admin)
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [authMode, setAuthMode] = useState<'firebase' | 'passcode' | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscodeInput, setShowPasscodeInput] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [setupName, setSetupName] = useState('');
  const [setupRank, setSetupRank] = useState('');
  const [setupPasscode, setSetupPasscode] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const justSignedInRef = React.useRef(false);

  // Workspace Data State
  const [adminTab, setAdminTab] = useState<AdminTab>(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin/procedures/')) {
      return 'procedures';
    }
    return 'overview';
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [articles, setArticles] = useState<Article[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [legalDocs, setLegalDocs] = useState<LegalDocument[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [inquiries, setInquiries] = useState<CitizenInquiry[]>([]);
  const [passcodes, setPasscodes] = useState<PasscodeAccountRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [portalConfig, setPortalConfig] = useState<PortalConfig>(DEFAULT_PORTAL_CONFIG);
  const [configInitialSubTab, setConfigInitialSubTab] = useState<ConfigSubTab | undefined>(undefined);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileMeta[]>([]);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'document'>('all');
  const [isUploadingLibraryFiles, setIsUploadingLibraryFiles] = useState(false);

  // Article Editor State
  const [articleFilter, setArticleFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editingArticle, setEditingArticle] = useState<{
    id?: string;
    title: string;
    category: string;
    excerpt: string;
    content: string;
    status: ArticleStatus;
    isPinned: boolean;
    images: UploadedFileMeta[];
    attachments: UploadedFileMeta[];
  } | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSavingArticle, setIsSavingArticle] = useState(false);

  // Procedure Dedicated Page Editor State
  const [editingProc, setEditingProc] = useState<Procedure | null>(null);
  const [isAddingProc, setIsAddingProc] = useState(false);
  const [isSavingProc, setIsSavingProc] = useState(false);
  const [procedureSearch, setProcedureSearch] = useState('');

  // Legal Doc Add/Edit Modal State
  const [isAddingDoc, setIsAddingDoc] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [newDoc, setNewDoc] = useState<{
    number: string;
    title: string;
    type: LegalDocument['type'];
    issuer: string;
    issueDate: string;
    effectiveDate: string;
    status: LegalDocument['status'];
    summary: string;
    highlightsText: string;
    attachmentFileId?: string;
    downloadName?: string;
  }>({
    number: '',
    title: '',
    type: 'Thông tư',
    issuer: 'Bộ Công an',
    issueDate: '',
    effectiveDate: '',
    status: 'Còn hiệu lực',
    summary: '',
    highlightsText: '',
  });
  const [isUploadingDocPdf, setIsUploadingDocPdf] = useState(false);
  const [isSavingDoc, setIsSavingDoc] = useState(false);

  // FAQ & Inquiry State
  const [isAddingFaq, setIsAddingFaq] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [newFaq, setNewFaq] = useState({
    category: 'Điểm GPLX & Phục hồi điểm',
    question: '',
    answer: '',
    relatedProcedureSlug: '',
  });
  const [answeringInquiry, setAnsweringInquiry] = useState<CitizenInquiry | null>(null);
  const [inquiryAnswerText, setInquiryAnswerText] = useState('');
  const [publishInquiryToFaq, setPublishInquiryToFaq] = useState(true);

  // Officer RBAC Account Creation & Passcode Reveal State (Passcode-only, zero Gmail required)
  const [newAccountForm, setNewAccountForm] = useState({
    name: '',
    rank: 'Thiếu tá',
    role: 'editor' as AdminRole,
    passcode: '',
  });
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [revealedPasscodeModal, setRevealedPasscodeModal] = useState<{
    title: string;
    officerLabel: string;
    roleLabel: string;
    passcode: string;
  } | null>(null);
  const [resetPasscodeTarget, setResetPasscodeTarget] = useState<PasscodeAccountRecord | null>(null);
  const [resetPasscodeValue, setResetPasscodeValue] = useState('');
  const [isResettingPasscode, setIsResettingPasscode] = useState(false);

  // Confirm Dialog State
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [isConfirmRunning, setIsConfirmRunning] = useState(false);

  const refreshMediaLibrary = useCallback(async () => {
    try {
      const filesList = await fetchAdminFiles();
      setUploadedFiles(filesList);
    } catch {
      // Binary file store is auxiliary; content still loads cleanly
    }
  }, []);

  const refreshPasscodeAccounts = useCallback(async () => {
    try {
      const accounts = await fetchPasscodeAccounts();
      setPasscodes(accounts);
    } catch {
      // Non-admin roles or transient network error
    }
  }, []);

  const loadPasscodeModeData = useCallback(async (officer: AdminUser) => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [arts, procs, docs, faqList, inqs, cfg, logs, filesList] = await Promise.all([
        fetchAdminArticles(),
        fetchAdminProcedures(),
        fetchAdminLegalDocs(),
        fetchAdminFaqs(),
        officer.role === 'admin' || officer.role === 'editor'
          ? fetchAdminInquiries()
          : Promise.resolve([] as CitizenInquiry[]),
        fetchAdminPortalConfig(),
        officer.role === 'admin'
          ? fetchAuditLogs()
          : Promise.resolve([] as AuditLog[]),
        fetchAdminFiles().catch(() => [] as UploadedFileMeta[]),
      ]);
      setArticles(arts);
      setProcedures(procs);
      setLegalDocs(docs);
      setFaqs(faqList);
      setInquiries(inqs);
      setPortalConfig(mergePortalConfig(cfg));
      setAuditLogs(logs);
      setUploadedFiles(filesList);

      if (officer.role === 'admin') {
        const accounts = await fetchPasscodeAccounts();
        setPasscodes(accounts);
      } else {
        setPasscodes([]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải dữ liệu quản trị từ máy chủ.';
      setDataError(msg);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  // Register 401 handler for expired Passcode tokens
  useEffect(() => {
    registerUnauthorizedHandler(() => {
      if (authMode === 'passcode') {
        setCurrentUser(null);
        setAuthMode(null);
        setLoginError('Phiên Passcode đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.');
      }
    });
  }, [authMode]);

  // Listen to Firebase Auth state OR restore Passcode Bearer session
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;

      if (!fbUser) {
        const storedToken = getStoredAdminToken();
        if (storedToken) {
          setIsCheckingSession(true);
          try {
            const officer = await fetchCurrentOfficer();
            if (!active) return;
            setCurrentUser(officer);
            setAuthMode('passcode');
            setLoginError('');
          } catch {
            if (!active) return;
            setStoredAdminToken(null);
            setCurrentUser(null);
            setAuthMode(null);
          } finally {
            if (active) setIsCheckingSession(false);
          }
          return;
        }

        setCurrentUser(null);
        setAuthMode(null);
        setIsCheckingSession(false);
        return;
      }

      setIsCheckingSession(true);
      try {
        const officer = await resolveAdminOfficerFromFirebaseUser(fbUser);
        if (!active) return;
        if (!officer) {
          setLoginError(
            'Tài khoản Google này chưa được cấp quyền quản trị hoặc chưa xác minh email. Vui lòng sử dụng Passcode cán bộ hoặc liên hệ Quản trị viên.'
          );
          await signOut(auth);
          setCurrentUser(null);
          setAuthMode(null);
          return;
        }
        await seedFirestoreDefaultsIfNeeded(fbUser);

        // Flush any pending edits made by Passcode-only officers into Cloud Firestore
        try {
          const overrides = await fetchPasscodeOverrides();
          const hasDirty = Object.values(overrides.flags || {}).some(Boolean);
          if (hasDirty) {
            if (overrides.flags.articles) {
              try {
                overrides.articles = await fetchAdminArticles();
              } catch {
                // fallback to published articles already in overrides
              }
            }
            await syncPasscodeOverridesToFirestore(overrides, officer);
            await clearPasscodeOverrides();
          }
        } catch {
          // Ignore auxiliary override sync errors
        }

        if (!active) return;
        setStoredAdminToken(null);
        setCurrentUser(officer);
        setAuthMode('firebase');
        setLoginError('');
        if (justSignedInRef.current) {
          justSignedInRef.current = false;
          showToast(
            'success',
            'Đăng nhập thành công',
            `Xin chào ${officer.name} (${officer.roleLabel})`
          );
        }
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể xác thực tài khoản quản trị Firebase.';
        setLoginError(msg);
        setCurrentUser(null);
        setAuthMode(null);
      } finally {
        if (active) setIsCheckingSession(false);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [showToast]);

  // Check whether first-run admin passcode setup is available when logged out
  useEffect(() => {
    if (currentUser) return;
    let active = true;
    fetchSetupStatus()
      .then((needed) => {
        if (active) setNeedsAdminSetup(needed);
      })
      .catch(() => {
        if (active) setNeedsAdminSetup(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser]);

  // Real-time Subscriptions (Firebase Mode -> Firestore + Passcode API; Passcode Mode -> Express API + SSE)
  useEffect(() => {
    if (!currentUser || !authMode) return;

    if (authMode === 'passcode') {
      void loadPasscodeModeData(currentUser);
      const es = new EventSource('/api/events');
      es.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data) as { type?: string };
          if (msg.type === 'sync') {
            void loadPasscodeModeData(currentUser);
          }
        } catch {
          // ignore keepalive/malformed event
        }
      };
      return () => {
        es.close();
      };
    }

    setIsLoadingData(true);
    setDataError(null);
    const loaded = new Set<string>();
    const markReady = (k: string) => {
      loaded.add(k);
      if (loaded.size >= 2) setIsLoadingData(false);
    };

    const unsubs = [
      subscribePublicPortalConfig((cfg) => {
        setPortalConfig(mergePortalConfig(cfg));
        markReady('config');
      }),
      subscribeAdminProcedures((procs) => {
        setProcedures(procs);
        markReady('procedures');
      }),
      subscribeAdminArticles((arts) => {
        setArticles(arts);
        markReady('articles');
      }),
      subscribeAdminLegalDocs((docs) => {
        setLegalDocs(docs);
        markReady('legalDocs');
      }),
      subscribeAdminFaqs((faqList) => {
        setFaqs(faqList);
        markReady('faqs');
      }),
      subscribeAdminInquiries((inqList) => {
        setInquiries(inqList);
        markReady('inquiries');
      }),
      subscribeAdminAuditLogs((logs) => {
        setAuditLogs(logs);
        markReady('logs');
      }),
    ];

    if (currentUser.role === 'admin') {
      void refreshPasscodeAccounts();
    } else {
      setPasscodes([]);
    }

    void refreshMediaLibrary();

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [currentUser, authMode, reloadNonce, refreshMediaLibrary, refreshPasscodeAccounts, loadPasscodeModeData]);

  // Support deep-link /admin/procedures/:slug to open a dedicated procedure page directly
  useEffect(() => {
    if (typeof window === 'undefined' || procedures.length === 0) return;
    const match = window.location.pathname.match(/^\/admin\/procedures\/([^/]+)/);
    if (match && match[1] && !editingProc) {
      const target = procedures.find((p) => p.slug === decodeURIComponent(match[1]));
      if (target) {
        setAdminTab('procedures');
        setEditingProc(JSON.parse(JSON.stringify(target)));
        setIsAddingProc(false);
      }
    }
  }, [procedures, editingProc]);

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    const cleanCode = passcodeInput.trim();
    if (!cleanCode) {
      setLoginError('Vui lòng nhập mã Passcode cán bộ.');
      return;
    }
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const res = await loginWithPasscode(cleanCode);
      setAuthMode('passcode');
      setCurrentUser(res.user);
      setPasscodeInput('');
      showToast(
        'success',
        'Đăng nhập thành công',
        `Xin chào ${res.user.rank} ${res.user.name} (${res.user.roleLabel})`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Mã Passcode không chính xác hoặc đã bị thu hồi.';
      setLoginError(msg);
      showToast('error', 'Đăng nhập thất bại', msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleFirstAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    const cleanName = setupName.trim();
    const cleanRank = setupRank.trim();
    const cleanCode = setupPasscode.trim();
    if (!cleanName || !cleanRank) {
      setLoginError('Vui lòng nhập đầy đủ Họ tên và Cấp bậc cán bộ quản trị.');
      return;
    }
    if (cleanCode.length < 8) {
      setLoginError('Mã Passcode quản trị mới phải có tối thiểu 8 ký tự.');
      return;
    }
    if (cleanCode !== setupConfirm.trim()) {
      setLoginError('Hai lần nhập mã Passcode chưa khớp nhau.');
      return;
    }
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const res = await setupFirstAdmin({
        name: cleanName,
        rank: cleanRank,
        passcode: cleanCode,
      });
      setNeedsAdminSetup(false);
      setSetupPasscode('');
      setSetupConfirm('');
      setAuthMode('passcode');
      setCurrentUser(res.user);
      showToast(
        'success',
        'Đã thiết lập Quản trị viên',
        `Tài khoản ${res.user.rank} ${res.user.name} đã sẵn sàng.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể thiết lập tài khoản Quản trị viên.';
      setLoginError(msg);
      showToast('error', 'Thiết lập thất bại', msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setLoginError('');
    setIsLoggingIn(true);
    justSignedInRef.current = true;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      justSignedInRef.current = false;
      const msg =
        err instanceof Error
          ? err.message
          : 'Đăng nhập Google thất bại. Vui lòng thử lại.';
      setLoginError(msg);
      showToast('error', 'Đăng nhập thất bại', msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (authMode === 'firebase') {
      await signOut(auth);
    } else {
      await logoutOfficer();
    }
    setCurrentUser(null);
    setAuthMode(null);
    setEditingProc(null);
    setIsAddingProc(false);
    setAdminTab('overview');
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin/procedures')) {
      window.history.replaceState({}, '', '/admin');
    }
    showToast('info', 'Đã đăng xuất', 'Phiên làm việc quản trị đã kết thúc an toàn.');
  };

  const openConfirm = (opts: Omit<ConfirmState, 'isOpen'>) => {
    setConfirmState({ ...opts, isOpen: true });
  };

  const executeConfirm = async () => {
    if (!confirmState || isConfirmRunning) return;
    setIsConfirmRunning(true);
    try {
      await confirmState.action();
      setConfirmState(null);
    } finally {
      setIsConfirmRunning(false);
    }
  };

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'editor';
  const isAdmin = currentUser?.role === 'admin';

  // =========================================================================
  // ARTICLE HANDLERS
  // =========================================================================
  const handleUploadArticleImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editingArticle) return;
    setIsUploadingMedia(true);
    setUploadError(null);
    try {
      const uploaded = await uploadAdminFiles(files);
      const onlyImages = uploaded.filter((f) => f.kind === 'image');
      if (onlyImages.length < uploaded.length) {
        showToast('warning', 'Lưu ý định dạng', 'Một số tệp không phải hình ảnh đã được phân loại sang tệp đính kèm.');
      }
      setEditingArticle((prev) =>
        prev
          ? {
              ...prev,
              images: [...prev.images, ...uploaded.filter((f) => f.kind === 'image')],
              attachments: [...prev.attachments, ...uploaded.filter((f) => f.kind === 'document')],
            }
          : null
      );
      showToast('success', 'Tải ảnh thành công', `Đã tải lên ${uploaded.length} tệp.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tải hình ảnh thất bại.';
      setUploadError(msg);
      showToast('error', 'Lỗi tải hình ảnh', msg);
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleUploadArticleAttachments = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editingArticle) return;
    setIsUploadingMedia(true);
    setUploadError(null);
    try {
      const uploaded = await uploadAdminFiles(files);
      setEditingArticle((prev) =>
        prev
          ? {
              ...prev,
              attachments: [...prev.attachments, ...uploaded],
            }
          : null
      );
      showToast('success', 'Tải tệp đính kèm thành công', `Đã thêm ${uploaded.length} tài liệu.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tải tài liệu PDF/tệp đính kèm thất bại.';
      setUploadError(msg);
      showToast('error', 'Lỗi tải tài liệu', msg);
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleSaveArticle = async (e: React.FormEvent, overrideStatus?: ArticleStatus) => {
    e.preventDefault();
    if (!editingArticle || !canEdit || !currentUser || isSavingArticle) return;
    const finalStatus = overrideStatus || editingArticle.status;
    setIsSavingArticle(true);

    try {
      const payload = {
        title: editingArticle.title.trim(),
        category: editingArticle.category,
        excerpt: editingArticle.excerpt.trim(),
        content: editingArticle.content.trim(),
        status: finalStatus,
        isPinned: editingArticle.isPinned,
        images: editingArticle.images,
        attachments: editingArticle.attachments,
      };

      if (authMode === 'passcode') {
        if (editingArticle.id) {
          await updateAdminArticle(editingArticle.id, payload);
        } else {
          await createAdminArticle(payload);
        }
        await loadPasscodeModeData(currentUser);
        showToast(
          'success',
          finalStatus === 'published' ? 'Đã xuất bản bài viết' : 'Đã lưu bản nháp bài viết',
          'Thay đổi đã được lưu và đồng bộ ngay lên Cổng thông tin.'
        );
      } else if (editingArticle.id) {
        const existing = articles.find((a) => a.id === editingArticle.id);
        await updateArticleInFirestore(
          editingArticle.id,
          { ...payload, existingPublishedAt: existing?.publishedAt ?? null },
          currentUser
        );
        showToast(
          'success',
          finalStatus === 'published' ? 'Đã cập nhật & xuất bản bài viết' : 'Đã lưu bản nháp bài viết',
          'Dữ liệu đã được đồng bộ lên Cloud Firestore & Cổng thông tin người dân.'
        );
      } else {
        await createArticleInFirestore(payload, currentUser);
        showToast(
          'success',
          finalStatus === 'published' ? 'Đã xuất bản bài viết mới' : 'Đã lưu bản nháp mới',
          finalStatus === 'published'
            ? 'Người dân có thể xem ngay tại mục Bài viết & Thông báo.'
            : 'Bản nháp chỉ hiển thị trong khu vực Quản trị.'
        );
      }
      setEditingArticle(null);
      setUploadError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Đăng/cập nhật bài viết thất bại.';
      showToast('error', 'Thao tác bài viết thất bại', msg);
    } finally {
      setIsSavingArticle(false);
    }
  };

  const handleQuickToggleArticleStatus = async (art: Article) => {
    if (!canEdit || !currentUser) return;
    const nextStatus: ArticleStatus = art.status === 'published' ? 'draft' : 'published';
    try {
      if (authMode === 'passcode') {
        await updateAdminArticle(art.id, {
          title: art.title,
          category: art.category,
          excerpt: art.excerpt,
          content: art.content,
          status: nextStatus,
          isPinned: art.isPinned,
          images: art.images,
          attachments: art.attachments,
        });
        await loadPasscodeModeData(currentUser);
      } else {
        await updateArticleInFirestore(
          art.id,
          {
            title: art.title,
            category: art.category,
            excerpt: art.excerpt,
            content: art.content,
            status: nextStatus,
            isPinned: art.isPinned,
            images: art.images,
            attachments: art.attachments,
            existingPublishedAt: art.publishedAt ?? null,
          },
          currentUser
        );
      }
      showToast(
        'success',
        nextStatus === 'published' ? 'Đã xuất bản công khai' : 'Đã thu hồi về bản nháp',
        art.title
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể thay đổi trạng thái bài viết.';
      showToast('error', 'Thao tác thất bại', msg);
    }
  };

  const handleDeleteArticle = (art: Article) => {
    if (!canEdit || !currentUser) return;
    openConfirm({
      title: 'Xác nhận xóa bài viết',
      message: `Đồng chí có chắc chắn muốn xóa vĩnh viễn bài viết "${art.title}"? Bài viết sẽ bị gỡ ngay lập tức khỏi Cổng thông tin người dân.`,
      confirmLabel: 'Xóa bài viết',
      variant: 'danger',
      action: async () => {
        try {
          if (authMode === 'passcode') {
            await deleteAdminArticle(art.id);
            await loadPasscodeModeData(currentUser);
          } else {
            await deleteArticleInFirestore(art, currentUser);
          }
          showToast('success', 'Đã xóa bài viết', art.title);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể xóa bài viết.';
          showToast('error', 'Xóa bài viết thất bại', msg);
        }
      },
    });
  };

  // =========================================================================
  // PROCEDURE HANDLERS (Dedicated Page Routing per Procedure)
  // =========================================================================
  const openProcedurePage = (proc: Procedure) => {
    setAdminTab('procedures');
    setEditingProc(JSON.parse(JSON.stringify(proc)));
    setIsAddingProc(false);
    setIsMobileSidebarOpen(false);
    if (typeof window !== 'undefined' && proc.slug) {
      window.history.replaceState({}, '', `/admin/procedures/${encodeURIComponent(proc.slug)}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNewProcedurePage = () => {
    const newProc: Procedure = {
      id: `gplx-${Date.now()}`,
      slug: `thu-tuc-moi-${Date.now()}`,
      code: '',
      title: 'Thủ tục hành chính mới',
      shortDescription: 'Mô tả tóm tắt thủ tục hành chính mới ban hành.',
      category: 'cap-moi',
      categoryLabel: 'Thủ tục mới',
      targetAudience: ['Công dân đủ điều kiện theo quy định'],
      conditions: ['Đáp ứng tiêu chuẩn theo quy định Bộ Công an'],
      dossier: [{ id: 'd-new-1', name: 'Thẻ Căn cước / CCCD bản chính đối chiếu', isOriginal: true, isCopy: false }],
      dossierCount: '01 bộ',
      executionMethod: {
        online: 'Nộp qua Cổng DVC Bộ Công an',
        inPerson: 'Nộp trực tiếp tại Phòng CSGT',
      },
      receptionPlace: ['Phòng CSGT Công an TP Đà Nẵng'],
      steps: [
        { step: 1, title: 'Tiếp nhận hồ sơ', description: 'Kiểm tra tính hợp lệ', department: 'Phòng CSGT' },
      ],
      processingTime: '',
      fee: {
        amount: '115.000 VNĐ / lần',
        unit: 'VNĐ / lần',
        note: 'Áp dụng mức lệ phí thống nhất 115.000 VNĐ / lần theo quy định hiện hành.',
        legalBasis: 'Thông tư số 37/2023/TT-BTC và Thông tư số 63/2023/TT-BTC',
      },
      result: 'Giấy phép lái xe / Giấy xác nhận',
      legalBases: [
        {
          documentName: 'Thông tư 108/2026/TT-BCA',
          documentNumber: '108/2026/TT-BCA',
          article: 'Điều 1',
          effectiveDate: '2026',
        },
      ],
      forms: [],
      faqs: [],
      importantNotes: [],
      extraSections: [],
      onlineServiceUrl: 'https://dichvucong.bocongan.gov.vn',
      isOfficial: true,
      lastUpdated: new Date().toLocaleDateString('vi-VN'),
    };
    setAdminTab('procedures');
    setEditingProc(newProc);
    setIsAddingProc(true);
    setIsMobileSidebarOpen(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/admin/procedures/them-moi');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProcedurePage = () => {
    setEditingProc(null);
    setIsAddingProc(false);
    if (typeof window !== 'undefined' && window.location.pathname !== '/admin') {
      window.history.replaceState({}, '', '/admin');
    }
  };

  const handleToggleProcedureVisibility = async (proc: Procedure) => {
    if (!canEdit || !currentUser) return;
    try {
      if (authMode === 'passcode') {
        await toggleAdminProcedureVisibility(proc.id);
        await loadPasscodeModeData(currentUser);
      } else {
        const idx = procedures.findIndex((p) => p.id === proc.id);
        const sortOrder = idx >= 0 ? idx + 1 : procedures.length + 1;
        await toggleProcedureVisibilityInFirestore(proc, sortOrder, currentUser);
      }
      if (editingProc && editingProc.id === proc.id) {
        setEditingProc({ ...editingProc, isHidden: !proc.isHidden });
      }
      showToast(
        'success',
        proc.isHidden ? 'Đã hiển thị thủ tục' : 'Đã ẩn thủ tục',
        proc.title
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể cập nhật trạng thái thủ tục.';
      showToast('error', 'Thao tác thất bại', msg);
    }
  };

  const handleSaveProcedure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProc || !canEdit || !currentUser || isSavingProc) return;
    setIsSavingProc(true);
    try {
      if (authMode === 'passcode') {
        const saved = isAddingProc
          ? await createAdminProcedure(editingProc)
          : await updateAdminProcedure(editingProc.id, editingProc);
        await loadPasscodeModeData(currentUser);
        showToast(
          'success',
          isAddingProc ? 'Đã thêm thủ tục mới' : 'Đã lưu thay đổi thủ tục',
          saved.title
        );
        setEditingProc(saved);
        if (isAddingProc) {
          setIsAddingProc(false);
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', `/admin/procedures/${encodeURIComponent(saved.slug)}`);
          }
        }
      } else if (isAddingProc) {
        const saved = await createProcedureInFirestore(
          editingProc,
          procedures.length + 1,
          currentUser
        );
        showToast('success', 'Đã thêm thủ tục mới', saved.title);
        setEditingProc(saved);
        setIsAddingProc(false);
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', `/admin/procedures/${encodeURIComponent(saved.slug)}`);
        }
      } else {
        const idx = procedures.findIndex((p) => p.id === editingProc.id);
        const sortOrder = idx >= 0 ? idx + 1 : procedures.length + 1;
        const saved = await updateProcedureInFirestore(
          editingProc.id,
          editingProc,
          sortOrder,
          currentUser
        );
        showToast('success', 'Đã lưu thay đổi thủ tục', saved.title);
        setEditingProc(saved);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu thông tin thủ tục.';
      showToast('error', 'Lưu thủ tục thất bại', msg);
    } finally {
      setIsSavingProc(false);
    }
  };

  const handleDeleteProcedure = (proc: Procedure) => {
    if (!isAdmin || !currentUser) return;
    openConfirm({
      title: 'Xác nhận xóa thủ tục hành chính',
      message: `Đồng chí có chắc chắn muốn xóa thủ tục "${proc.title}" khỏi hệ thống?`,
      confirmLabel: 'Xóa thủ tục',
      variant: 'danger',
      action: async () => {
        try {
          if (authMode === 'passcode') {
            await deleteAdminProcedure(proc.id);
            await loadPasscodeModeData(currentUser);
          } else {
            await deleteProcedureInFirestore(proc, currentUser);
          }
          if (editingProc && editingProc.id === proc.id) {
            closeProcedurePage();
          }
          showToast('success', 'Đã xóa thủ tục', proc.title);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể xóa thủ tục.';
          showToast('error', 'Xóa thất bại', msg);
        }
      },
    });
  };

  // =========================================================================
  // MEDIA & UPLOADED FILES LIBRARY HANDLERS
  // =========================================================================
  const handleUploadLibraryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !canEdit) return;
    setIsUploadingLibraryFiles(true);
    try {
      const uploaded = await uploadAdminFiles(files);
      showToast('success', `Đã tải lên ${uploaded.length} tệp tin mới`);
      await refreshMediaLibrary();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải tệp tin lên máy chủ.';
      showToast('error', 'Tải tệp thất bại', msg);
    } finally {
      setIsUploadingLibraryFiles(false);
      e.target.value = '';
    }
  };

  const handleDeleteUploadedFile = (file: UploadedFileMeta) => {
    if (!isAdmin) return;
    openConfirm({
      title: 'Xác nhận xóa tệp khỏi kho lưu trữ',
      message: `Đồng chí có chắc chắn muốn xóa vĩnh viễn tệp "${file.originalName}"? Nếu bài viết hoặc văn bản đang gắn tệp này thì liên kết tải tệp sẽ ngừng hoạt động.`,
      confirmLabel: 'Xóa tệp tin',
      variant: 'danger',
      action: async () => {
        try {
          await deleteAdminFile(file.id);
          showToast('success', 'Đã xóa tệp tin', file.originalName);
          await refreshMediaLibrary();
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể xóa tệp tin.';
          showToast('error', 'Xóa thất bại', msg);
        }
      },
    });
  };

  const handleCopyFileUrl = async (url: string) => {
    try {
      const fullUrl =
        typeof window !== 'undefined' ? `${window.location.origin}${url}` : url;
      await navigator.clipboard.writeText(fullUrl);
      showToast('success', 'Đã sao chép đường dẫn tệp', url);
    } catch {
      showToast('info', 'Đường dẫn tệp', url);
    }
  };

  // =========================================================================
  // LEGAL DOC HANDLERS
  // =========================================================================
  const handleUploadLegalDocPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingDocPdf(true);
    try {
      const uploaded = await uploadAdminFiles(files);
      if (uploaded[0]) {
        setNewDoc((prev) => ({
          ...prev,
          attachmentFileId: uploaded[0].id,
          downloadName: uploaded[0].originalName,
        }));
        showToast('success', 'Đã đính kèm tệp văn bản', uploaded[0].originalName);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tải tệp văn bản thất bại.';
      showToast('error', 'Lỗi tải tệp văn bản', msg);
    } finally {
      setIsUploadingDocPdf(false);
      e.target.value = '';
    }
  };

  const openAddLegalDocModal = () => {
    setEditingDocId(null);
    setNewDoc({
      number: '',
      title: '',
      type: 'Thông tư',
      issuer: 'Bộ Công an',
      issueDate: '',
      effectiveDate: '',
      status: 'Còn hiệu lực',
      summary: '',
      highlightsText: '',
    });
    setIsAddingDoc(true);
  };

  const openEditLegalDocModal = (doc: LegalDocument) => {
    setEditingDocId(doc.id);
    setNewDoc({
      number: doc.number,
      title: doc.title,
      type: doc.type,
      issuer: doc.issuer,
      issueDate: doc.issueDate,
      effectiveDate: doc.effectiveDate,
      status: doc.status,
      summary: doc.summary,
      highlightsText: (doc.contentHighlights || []).join('\n'),
      attachmentFileId: doc.attachmentFileId,
      downloadName: doc.downloadName,
    });
    setIsAddingDoc(true);
  };

  const handleSaveLegalDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !currentUser || isSavingDoc) return;
    setIsSavingDoc(true);
    try {
      const highlights = newDoc.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const docPayload: LegalDocument = {
        id: editingDocId || `doc-${Date.now()}`,
        number: newDoc.number.trim(),
        title: newDoc.title.trim(),
        type: newDoc.type,
        issuer: newDoc.issuer.trim() || 'Bộ Công an',
        issueDate: newDoc.issueDate.trim() || new Date().toLocaleDateString('vi-VN'),
        effectiveDate: newDoc.effectiveDate.trim() || new Date().toLocaleDateString('vi-VN'),
        status: newDoc.status,
        summary: newDoc.summary.trim(),
        contentHighlights: highlights.length ? highlights : [newDoc.summary.trim()],
        attachmentFileId: newDoc.attachmentFileId,
        downloadName: newDoc.downloadName,
      };

      if (authMode === 'passcode') {
        if (editingDocId) {
          await updateAdminLegalDoc(editingDocId, docPayload);
          showToast('success', 'Đã cập nhật văn bản pháp luật', docPayload.number);
        } else {
          await createAdminLegalDoc(docPayload);
          showToast('success', 'Đã ban hành văn bản pháp luật', docPayload.number);
        }
        await loadPasscodeModeData(currentUser);
      } else if (editingDocId) {
        const idx = legalDocs.findIndex((d) => d.id === editingDocId);
        const sortOrder = idx >= 0 ? idx + 1 : legalDocs.length + 1;
        await updateLegalDocInFirestore(editingDocId, docPayload, sortOrder, currentUser);
        showToast('success', 'Đã cập nhật văn bản pháp luật', docPayload.number);
      } else {
        await createLegalDocInFirestore(docPayload, legalDocs.length + 1, currentUser);
        showToast('success', 'Đã ban hành văn bản pháp luật', docPayload.number);
      }
      setIsAddingDoc(false);
      setEditingDocId(null);
      setNewDoc({
        number: '',
        title: '',
        type: 'Thông tư',
        issuer: 'Bộ Công an',
        issueDate: '',
        effectiveDate: '',
        status: 'Còn hiệu lực',
        summary: '',
        highlightsText: '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu văn bản pháp luật.';
      showToast('error', 'Lưu văn bản thất bại', msg);
    } finally {
      setIsSavingDoc(false);
    }
  };

  const handleToggleDocStatus = async (docItem: LegalDocument) => {
    if (!canEdit || !currentUser) return;
    const nextStatus: LegalDocument['status'] =
      docItem.status === 'Còn hiệu lực' ? 'Hết hiệu lực' : 'Còn hiệu lực';
    try {
      if (authMode === 'passcode') {
        const updated = await toggleAdminLegalDocStatus(docItem.id);
        await loadPasscodeModeData(currentUser);
        showToast('success', 'Đã đổi trạng thái văn bản', `${docItem.number}: ${updated.status}`);
      } else {
        const idx = legalDocs.findIndex((d) => d.id === docItem.id);
        const sortOrder = idx >= 0 ? idx + 1 : legalDocs.length + 1;
        await updateLegalDocInFirestore(
          docItem.id,
          { ...docItem, status: nextStatus },
          sortOrder,
          currentUser
        );
        showToast('success', 'Đã đổi trạng thái văn bản', `${docItem.number}: ${nextStatus}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể đổi trạng thái văn bản.';
      showToast('error', 'Thao tác thất bại', msg);
    }
  };

  const handleDeleteLegalDoc = (docItem: LegalDocument) => {
    if (!isAdmin || !currentUser) return;
    openConfirm({
      title: 'Xác nhận xóa văn bản pháp luật',
      message: `Xác nhận xóa văn bản số hiệu "${docItem.number}" khỏi kho dữ liệu pháp luật?`,
      confirmLabel: 'Xóa văn bản',
      variant: 'danger',
      action: async () => {
        try {
          if (authMode === 'passcode') {
            await deleteAdminLegalDoc(docItem.id);
            await loadPasscodeModeData(currentUser);
          } else {
            await deleteLegalDocInFirestore(docItem, currentUser);
          }
          showToast('success', 'Đã xóa văn bản pháp luật', docItem.number);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể xóa văn bản.';
          showToast('error', 'Xóa thất bại', msg);
        }
      },
    });
  };

  // =========================================================================
  // FAQ & INQUIRY HANDLERS
  // =========================================================================
  const openAddFaqModal = () => {
    setEditingFaqId(null);
    setNewFaq({
      category: 'Điểm GPLX & Phục hồi điểm',
      question: '',
      answer: '',
      relatedProcedureSlug: '',
    });
    setIsAddingFaq(true);
  };

  const openEditFaqModal = (faq: FAQItem) => {
    setEditingFaqId(faq.id);
    setNewFaq({
      category: faq.category,
      question: faq.question,
      answer: faq.answer,
      relatedProcedureSlug: faq.relatedProcedureSlug || '',
    });
    setIsAddingFaq(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !currentUser || !newFaq.question.trim() || !newFaq.answer.trim()) return;
    try {
      if (authMode === 'passcode') {
        if (editingFaqId) {
          await updateAdminFaq(editingFaqId, {
            id: editingFaqId,
            category: newFaq.category,
            question: newFaq.question.trim(),
            answer: newFaq.answer.trim(),
            relatedProcedureSlug: newFaq.relatedProcedureSlug.trim() || undefined,
          });
          showToast('success', 'Đã cập nhật câu hỏi thường gặp', newFaq.question);
        } else {
          await createAdminFaq({
            category: newFaq.category,
            question: newFaq.question.trim(),
            answer: newFaq.answer.trim(),
            relatedProcedureSlug: newFaq.relatedProcedureSlug.trim() || undefined,
          });
          showToast('success', 'Đã thêm câu hỏi thường gặp', newFaq.question);
        }
        await loadPasscodeModeData(currentUser);
      } else if (editingFaqId) {
        const idx = faqs.findIndex((f) => f.id === editingFaqId);
        const sortOrder = idx >= 0 ? idx + 1 : faqs.length + 1;
        await updateFaqInFirestore(
          editingFaqId,
          {
            id: editingFaqId,
            category: newFaq.category,
            question: newFaq.question.trim(),
            answer: newFaq.answer.trim(),
            relatedProcedureSlug: newFaq.relatedProcedureSlug.trim() || undefined,
          },
          sortOrder,
          currentUser
        );
        showToast('success', 'Đã cập nhật câu hỏi thường gặp', newFaq.question);
      } else {
        await createFaqInFirestore(
          {
            category: newFaq.category,
            question: newFaq.question.trim(),
            answer: newFaq.answer.trim(),
            relatedProcedureSlug: newFaq.relatedProcedureSlug.trim() || undefined,
          },
          faqs.length + 1,
          currentUser
        );
        showToast('success', 'Đã thêm câu hỏi thường gặp', newFaq.question);
      }
      setIsAddingFaq(false);
      setEditingFaqId(null);
      setNewFaq({
        category: 'Điểm GPLX & Phục hồi điểm',
        question: '',
        answer: '',
        relatedProcedureSlug: '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu câu hỏi.';
      showToast('error', 'Lưu FAQ thất bại', msg);
    }
  };

  const handleDeleteFaq = (faq: FAQItem) => {
    if (!isAdmin || !currentUser) return;
    openConfirm({
      title: 'Xác nhận xóa câu hỏi',
      message: `Xóa câu hỏi "${faq.question}" khỏi danh mục Hỏi đáp công khai?`,
      confirmLabel: 'Xóa câu hỏi',
      variant: 'danger',
      action: async () => {
        try {
          if (authMode === 'passcode') {
            await deleteAdminFaq(faq.id);
            await loadPasscodeModeData(currentUser);
          } else {
            await deleteFaqInFirestore(faq, currentUser);
          }
          showToast('success', 'Đã xóa câu hỏi FAQ');
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể xóa câu hỏi.';
          showToast('error', 'Xóa thất bại', msg);
        }
      },
    });
  };

  const handleAnswerInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answeringInquiry || !inquiryAnswerText.trim() || !canEdit || !currentUser) return;
    try {
      if (authMode === 'passcode') {
        await answerAdminInquiry(
          answeringInquiry.id,
          inquiryAnswerText.trim(),
          publishInquiryToFaq
        );
        await loadPasscodeModeData(currentUser);
      } else {
        await answerInquiryInFirestore(
          answeringInquiry,
          inquiryAnswerText.trim(),
          publishInquiryToFaq,
          currentUser,
          faqs.length + 1
        );
      }
      showToast(
        'success',
        'Đã phản hồi phiếu hỏi đáp',
        publishInquiryToFaq
          ? `Phiếu ${answeringInquiry.ticketCode} đã được đăng lên mục Hỏi đáp.`
          : `Đã lưu giải đáp cho phiếu ${answeringInquiry.ticketCode}.`
      );
      setAnsweringInquiry(null);
      setInquiryAnswerText('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể lưu câu trả lời.';
      showToast('error', 'Phản hồi thất bại', msg);
    }
  };

  // =========================================================================
  // OFFICER RBAC MANAGEMENT HANDLERS (ADMIN ONLY - PASSCODE-ONLY, NO GMAIL)
  // =========================================================================
  const handleCreateOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !currentUser || isCreatingAccount) return;

    const cleanName = newAccountForm.name.trim();
    const cleanRank = newAccountForm.rank.trim();
    const rawCode = newAccountForm.passcode.trim();
    if (!cleanName || !cleanRank) {
      showToast('error', 'Thiếu thông tin', 'Vui lòng nhập đầy đủ Họ tên và Cấp bậc cán bộ.');
      return;
    }
    if (rawCode && rawCode.length < 6) {
      showToast('error', 'Passcode quá ngắn', 'Mã Passcode phải có tối thiểu 6 ký tự.');
      return;
    }

    const finalPasscode = rawCode || generateRandomPasscode();
    setIsCreatingAccount(true);
    try {
      const created = await createPasscodeAccount({
        name: cleanName,
        rank: cleanRank,
        role: newAccountForm.role,
        passcode: finalPasscode,
      });

      if (authMode === 'firebase') {
        try {
          await createOfficerInFirestore(
            {
              id: created.id,
              name: cleanName,
              rank: cleanRank,
              role: newAccountForm.role,
              passcodeHint: created.passcodeHint,
            },
            currentUser
          );
        } catch {
          // Passcode account already persisted securely in SQLite DB
        }
      }

      await refreshPasscodeAccounts();
      setRevealedPasscodeModal({
        title: 'Đã cấp mã Passcode cán bộ mới',
        officerLabel: `${created.rank} ${created.name}`,
        roleLabel: created.roleLabel,
        passcode: finalPasscode,
      });
      setNewAccountForm({
        name: '',
        rank: 'Thiếu tá',
        role: 'editor',
        passcode: '',
      });
      showToast('success', 'Đã tạo tài khoản Passcode mới', `${created.rank} ${created.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo tài khoản Passcode.';
      showToast('error', 'Tạo tài khoản thất bại', msg);
    } finally {
      setIsCreatingAccount(false);
    }
  };

  const handleChangeAccountRole = async (acc: PasscodeAccountRecord, nextRole: AdminRole) => {
    if (!isAdmin || !currentUser || acc.role === nextRole) return;
    try {
      await updatePasscodeAccount(acc.id, { role: nextRole });
      if (authMode === 'firebase') {
        try {
          await updateOfficerInFirestore(acc.id, { role: nextRole }, currentUser);
        } catch {
          // ignore auxiliary Firestore mirror error
        }
      }
      await refreshPasscodeAccounts();
      showToast('success', 'Đã thay đổi quyền truy cập', `${acc.rank} ${acc.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể thay đổi quyền tài khoản.';
      showToast('error', 'Đổi quyền thất bại', msg);
    }
  };

  const handleToggleAccountRevoke = (acc: PasscodeAccountRecord) => {
    if (!isAdmin || !currentUser) return;
    const isRevoking = acc.status === 'active';
    openConfirm({
      title: isRevoking ? 'Thu hồi quyền truy cập cán bộ' : 'Khôi phục quyền truy cập cán bộ',
      message: isRevoking
        ? `Đồng chí có chắc chắn muốn THU HỒI quyền truy cập của "${acc.rank} ${acc.name}"?`
        : `Khôi phục quyền truy cập cho cán bộ "${acc.rank} ${acc.name}"?`,
      confirmLabel: isRevoking ? 'Thu hồi ngay' : 'Khôi phục quyền',
      variant: isRevoking ? 'danger' : 'warning',
      action: async () => {
        try {
          const nextStatus = isRevoking ? 'revoked' : 'active';
          await updatePasscodeAccount(acc.id, { status: nextStatus });
          if (authMode === 'firebase') {
            try {
              await updateOfficerInFirestore(acc.id, { status: nextStatus }, currentUser);
            } catch {
              // ignore auxiliary Firestore mirror error
            }
          }
          await refreshPasscodeAccounts();
          showToast(
            'success',
            isRevoking ? 'Đã thu hồi quyền truy cập' : 'Đã kích hoạt lại tài khoản',
            `${acc.rank} ${acc.name}`
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Thao tác thất bại.';
          showToast('error', 'Lỗi cập nhật trạng thái', msg);
        }
      },
    });
  };

  const handleConfirmResetPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !currentUser || !resetPasscodeTarget || isResettingPasscode) return;
    const rawCode = resetPasscodeValue.trim();
    if (rawCode && rawCode.length < 6) {
      showToast('error', 'Passcode quá ngắn', 'Passcode mới phải có tối thiểu 6 ký tự.');
      return;
    }
    const finalCode = rawCode || generateRandomPasscode();
    setIsResettingPasscode(true);
    try {
      await updatePasscodeAccount(resetPasscodeTarget.id, { newPasscode: finalCode });
      await refreshPasscodeAccounts();
      const target = resetPasscodeTarget;
      setResetPasscodeTarget(null);
      setResetPasscodeValue('');
      setRevealedPasscodeModal({
        title: 'Đã cấp lại mã Passcode mới',
        officerLabel: `${target.rank} ${target.name}`,
        roleLabel: target.roleLabel,
        passcode: finalCode,
      });
      showToast('success', 'Đã cấp lại Passcode mới', `${target.rank} ${target.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể cấp lại Passcode.';
      showToast('error', 'Cấp lại Passcode thất bại', msg);
    } finally {
      setIsResettingPasscode(false);
    }
  };

  const handleDeleteAccount = (acc: PasscodeAccountRecord) => {
    if (!isAdmin || !currentUser) return;
    openConfirm({
      title: 'Xóa vĩnh viễn tài khoản Passcode',
      message: `Xác nhận xóa tài khoản "${acc.rank} ${acc.name}" khỏi hệ thống? Thao tác này không thể hoàn tác.`,
      confirmLabel: 'Xóa vĩnh viễn',
      variant: 'danger',
      action: async () => {
        try {
          await deletePasscodeAccount(acc.id);
          if (authMode === 'firebase') {
            try {
              await deleteOfficerInFirestore(acc, currentUser);
            } catch {
              // ignore auxiliary Firestore mirror error
            }
          }
          await refreshPasscodeAccounts();
          showToast('success', 'Đã xóa tài khoản Passcode', `${acc.rank} ${acc.name}`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Không thể xóa tài khoản.';
          showToast('error', 'Xóa thất bại', msg);
        }
      },
    });
  };

  const handleResetDefaults = () => {
    if (!isAdmin || !currentUser) return;
    openConfirm({
      title: 'Khôi phục dữ liệu chuẩn Thông tư 108',
      message:
        'Thao tác này sẽ khôi phục 8 thủ tục GPLX, văn bản pháp luật, FAQ và cấu hình cổng (hotline 0236.3821.306, bỏ đơn đề nghị). Các bài viết đã đăng vẫn được giữ nguyên.',
      confirmLabel: 'Khôi phục dữ liệu chuẩn',
      variant: 'warning',
      action: async () => {
        try {
          if (authMode === 'passcode') {
            await resetDefaultData();
            await loadPasscodeModeData(currentUser);
            showToast('success', 'Đã khôi phục dữ liệu chuẩn Bộ Công an');
          } else {
            await resetAllDefaultDataInFirestore(currentUser);
            showToast('success', 'Đã khôi phục dữ liệu chuẩn Bộ Công an trên Cloud Firestore');
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Khôi phục dữ liệu thất bại.';
          showToast('error', 'Khôi phục thất bại', msg);
        }
      },
    });
  };

  // =========================================================================
  // RENDER: CHECKING SESSION
  // =========================================================================
  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-[#0b1e3d] flex items-center justify-center p-6 text-white">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-blue-100">
            Đang xác thực phiên làm việc cán bộ qua Firebase Auth...
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: STANDALONE LOGIN GATE (PASSCODE PRIMARY + GOOGLE ADMIN SECONDARY)
  // =========================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#07152b] via-[#0b1e3d] to-[#4b0b10] flex flex-col">
        {/* Officer Top Strip */}
        <header className="border-b border-white/10 bg-[#07152b]/90">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <img
                src="/assets/aistudio/Phu_hieu_canh_sat_giao_thong_b6c8b7fd.png"
                alt="Phù hiệu CSGT"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[10px] sm:text-xs font-bold text-amber-300 uppercase tracking-wider truncate">
                  PHÒNG CẢNH SÁT GIAO THÔNG – CÔNG AN TP ĐÀ NẴNG
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 truncate">
                  Cổng Quản Trị Nội Dung Nghiệp Vụ (/admin)
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateCitizen}
              className="px-3 sm:px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg border border-white/20 inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Về Cổng Người Dân</span>
              <span className="sm:hidden">Trang chủ</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
            <div className="p-6 sm:p-7 bg-gradient-to-r from-[#0b1e3d] via-[#0f2b5c] to-[#8b151b] text-white text-center space-y-2.5 border-b-4 border-amber-400">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-amber-400/50 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-7 h-7 text-amber-300" />
              </div>
              <h1 className="text-lg font-extrabold tracking-tight">
                ĐĂNG NHẬP CỔNG QUẢN TRỊ
              </h1>
              <p className="text-xs text-blue-100 leading-relaxed">
                Dành riêng cho cán bộ Phòng CSGT được cấp mã Passcode hoặc Quản trị viên hệ thống
              </p>
            </div>

            <div className="p-6 sm:p-7 space-y-5 text-xs">
              {loginError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-start gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Primary Passcode Login or First-Run Admin Setup Form */}
              {needsAdminSetup ? (
                <form onSubmit={handleFirstAdminSetup} className="space-y-3">
                  <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl leading-relaxed">
                    <strong>Thiết lập Passcode quản trị lần đầu:</strong> Các mã mặc định cũ đã được thu hồi để bảo vệ hệ thống. Vui lòng tạo tài khoản Quản trị viên đầu tiên với Passcode riêng (tối thiểu 8 ký tự).
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={setupRank}
                      onChange={(e) => setSetupRank(e.target.value)}
                      placeholder="Cấp bậc (VD: Đại úy)"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
                    />
                    <input
                      type="text"
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      placeholder="Họ và tên"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
                    />
                  </div>
                  <input
                    type={showPasscodeInput ? 'text' : 'password'}
                    value={setupPasscode}
                    onChange={(e) => setSetupPasscode(e.target.value)}
                    placeholder="Tạo mã Passcode mới (tối thiểu 8 ký tự)..."
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
                  />
                  <input
                    type={showPasscodeInput ? 'text' : 'password'}
                    value={setupConfirm}
                    onChange={(e) => setSetupConfirm(e.target.value)}
                    placeholder="Nhập lại mã Passcode mới..."
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
                  />
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-3.5 px-4 bg-[#991b1b] hover:bg-red-800 text-white font-bold rounded-xl transition-colors cursor-pointer text-xs uppercase tracking-wider shadow-md disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-300" />
                    <span>{isLoggingIn ? 'Đang khởi tạo...' : 'Tạo Passcode Quản trị viên'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePasscodeLogin} className="space-y-3">
                  <label className="block font-bold text-slate-800">
                    Mã Passcode Cán bộ (Không cần tài khoản Gmail)
                  </label>
                  <div className="relative flex items-center">
                    <KeyRound className="w-4 h-4 text-[#0f2b5c] absolute left-3.5 pointer-events-none" />
                    <input
                      type={showPasscodeInput ? 'text' : 'password'}
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Nhập mã Passcode được cấp..."
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscodeInput((v) => !v)}
                      className="absolute right-3 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                      aria-label={showPasscodeInput ? 'Ẩn Passcode' : 'Hiện Passcode'}
                    >
                      {showPasscodeInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-3.5 px-4 bg-[#991b1b] hover:bg-red-800 text-white font-bold rounded-xl transition-colors cursor-pointer text-xs uppercase tracking-wider shadow-md disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    <KeyRound className="w-4 h-4 text-amber-300" />
                    <span>
                      {isLoggingIn ? 'Đang xác thực...' : 'Đăng nhập bằng Passcode Cán bộ'}
                    </span>
                  </button>
                </form>
              )}

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-slate-200" />
                <span className="px-3 text-[11px] font-semibold text-slate-400 uppercase">
                  Hoặc quản trị viên Google
                </span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={isLoggingIn}
                  onClick={handleGoogleLogin}
                  className="w-full py-3 px-4 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-xl transition-colors cursor-pointer text-xs shadow-sm disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>Đăng nhập Quản trị viên Google</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filtered articles & procedures
  const filteredAdminArticles = articles.filter((a) => {
    if (articleFilter === 'all') return true;
    return a.status === articleFilter;
  });

  const filteredAdminProcedures = procedures.filter((p) => {
    const q = procedureSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q)
    );
  });

  const publishedArticleCount = articles.filter((a) => a.status === 'published').length;
  const pendingInquiryCount = inquiries.filter((i) => i.status === 'pending').length;

  const latestUpdateDate = (() => {
    const dates: string[] = [];
    articles.forEach((a) => {
      if (a.updatedAt) dates.push(a.updatedAt);
    });
    const parsedDates = dates
      .map((d) => new Date(d))
      .filter((d) => !Number.isNaN(d.getTime()))
      .sort((a, b) => b.getTime() - a.getTime());
    if (parsedDates.length > 0) {
      return parsedDates[0].toLocaleDateString('vi-VN');
    }
    if (procedures[0]?.lastUpdated) return procedures[0].lastUpdated;
    return new Date().toLocaleDateString('vi-VN');
  })();

  const switchAdminTab = (tab: AdminTab, subTab?: ConfigSubTab) => {
    setAdminTab(tab);
    setConfigInitialSubTab(subTab);
    setIsMobileSidebarOpen(false);
    if (tab !== 'procedures') {
      closeProcedurePage();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sidebarItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Tổng quan', icon: LayoutGrid },
    { id: 'procedures', label: `Thủ tục GPLX (${procedures.length} mục)`, icon: CheckSquare },
    { id: 'legal', label: 'Văn bản pháp luật', icon: Scale },
    {
      id: 'faqs',
      label: 'Hỏi đáp (FAQ)',
      icon: HelpCircle,
      badge: pendingInquiryCount > 0 ? pendingInquiryCount : undefined,
    },
    { id: 'articles', label: 'Tin tức & Bài viết', icon: FileText },
    { id: 'categories', label: 'Quản lý danh mục', icon: ListTree },
    { id: 'directories', label: 'Cơ sở Y tế & Điểm GPLX', icon: Hospital },
    { id: 'media', label: 'Hình ảnh & Tài liệu', icon: ImageIcon },
    ...(isAdmin
      ? [{ id: 'passcodes' as AdminTab, label: 'Phân quyền Cán bộ', icon: KeyRound }]
      : []),
    { id: 'settings', label: 'Cài đặt & Liên hệ', icon: Settings },
    { id: 'logs', label: 'Lịch sử cập nhật', icon: History },
  ];

  const handleOpenNewArticleComposer = () => {
    setAdminTab('articles');
    closeProcedurePage();
    setUploadError(null);
    setEditingArticle({
      title: '',
      category: 'Thông báo nghiệp vụ',
      excerpt: '',
      content: '',
      status: 'draft',
      isPinned: false,
      images: [],
      attachments: [],
    });
  };

  // =========================================================================
  // RENDER: STANDALONE ADMIN WORKSPACE (/admin) — LEFT SIDEBAR DESIGN
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 flex overflow-x-hidden">
      {/* Mobile Sidebar Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Left Navy Sidebar (Fixed on Desktop, Drawer on Mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0b1d3a] text-white border-r-2 border-[#b91c1c] flex flex-col justify-between transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0 ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Sidebar Brand Header */}
          <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-xs">
                <img
                  src="/assets/aistudio/Phu_hieu_canh_sat_giao_thong_b6c8b7fd.png"
                  alt="Phù hiệu CSGT"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider truncate">
                  PHÒNG CSGT ĐÀ NẴNG
                </div>
                <div className="text-sm font-bold text-white leading-tight truncate">
                  Quản trị Cổng GPLX
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
              aria-label="Đóng menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Vertical Navigation Toolbar */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchAdminTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#c81e1e] text-white font-semibold shadow-xs'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold shrink-0 ${
                        isActive ? 'bg-white text-[#c81e1e]' : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Officer Identity & Logout */}
        <div className="p-3 border-t border-white/10 space-y-2.5 bg-[#091832]">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="text-xs font-bold text-white truncate">
              {currentUser.rank} {currentUser.name}
            </div>
            <div className="text-[11px] font-semibold text-amber-400 mt-0.5">
              {currentUser.roleLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-3 rounded-xl border border-white/15 hover:bg-white/10 text-slate-100 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean White Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
              aria-label="Mở thanh công cụ quản trị"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs sm:text-sm font-medium text-slate-500 truncate">
              Cổng hướng dẫn thủ tục GPLX · Phân hệ Quản trị
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onNavigateCitizen}
              className="px-2.5 sm:px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Xem trang công khai"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Xem trang công khai</span>
              <span className="sm:hidden">Trang chủ</span>
            </button>

            {canEdit && (
              <button
                type="button"
                onClick={handleOpenNewArticleComposer}
                className="px-3 sm:px-4 py-2 bg-[#0b1d3a] hover:bg-[#163567] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đăng bài mới</span>
                <span className="sm:hidden">Đăng bài</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* Role Notice for Viewer */}
          {!canEdit && (
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-center gap-2.5 text-xs text-amber-950 font-medium">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                Đồng chí đang đăng nhập với quyền <strong>Người xem (Chỉ đọc)</strong>. Mọi thao tác đăng bài, chỉnh sửa, tải tệp và xóa dữ liệu đã bị khóa trên máy chủ.
              </span>
            </div>
          )}

          {/* Database Sync Error Banner */}
          {dataError && (
            <div className="p-4 bg-red-50 border border-red-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{dataError}</span>
              </div>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="px-3 py-1.5 bg-[#991b1b] text-white rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Kết nối lại</span>
              </button>
            </div>
          )}

          {/* Loading Overlay */}
          {isLoadingData && articles.length === 0 && procedures.length === 0 && (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
              <div className="w-7 h-7 border-3 border-[#0f2b5c] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-medium">Đang tải dữ liệu từ cơ sở dữ liệu máy chủ...</p>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 0: SYSTEM OVERVIEW DASHBOARD (Matching Screenshot) */}
          {/* =============================================================== */}
          {adminTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-2xl font-bold text-[#0b1e3d]">Tổng quan hệ thống</h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Quản lý {procedures.length} thủ tục GPLX, văn bản pháp luật, hỏi đáp, bài viết chuyên đề và phân quyền quản trị.
                </p>
              </div>

              {/* 5 KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <button
                  type="button"
                  onClick={() => switchAdminTab('procedures')}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 text-left shadow-xs hover:border-blue-300 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Thủ tục GPLX trong DB</div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 tabular-nums">
                    {procedures.length}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchAdminTab('legal')}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 text-left shadow-xs hover:border-blue-300 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Văn bản pháp luật DB</div>
                  <div className="text-2xl sm:text-3xl font-bold text-blue-600 mt-2 tabular-nums">
                    {legalDocs.length}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchAdminTab('faqs')}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 text-left shadow-xs hover:border-blue-300 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Câu hỏi FAQ DB</div>
                  <div className="text-2xl sm:text-3xl font-bold text-amber-600 mt-2 tabular-nums">
                    {faqs.length}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchAdminTab('articles')}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 text-left shadow-xs hover:border-blue-300 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Bài viết / Thông báo</div>
                  <div className="text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
                    <span className="text-emerald-600">{publishedArticleCount}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-slate-900">{articles.length}</span>
                  </div>
                </button>

                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
                  <div className="text-xs font-medium text-slate-500">Cập nhật gần nhất</div>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 mt-2 tabular-nums">
                    {latestUpdateDate}
                  </div>
                </div>
              </div>

              {/* 2-Column Bottom Overview Panels */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Recent Articles Panel */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#0b1e3d]">
                      Bài viết & Thông báo gần đây
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchAdminTab('articles')}
                      className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                    >
                      Xem tất cả
                    </button>
                  </div>

                  {articles.length === 0 ? (
                    <div className="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center space-y-2">
                      <p className="text-xs text-slate-500">Chưa có bài viết hoặc thông báo nào.</p>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={handleOpenNewArticleComposer}
                          className="px-3.5 py-2 bg-[#0b1d3a] text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Soạn bài viết đầu tiên</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {articles.slice(0, 5).map((art) => (
                        <div
                          key={art.id}
                          className="p-3.5 bg-slate-50/60 hover:bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-4 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {art.title}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {art.category} ·{' '}
                              <span
                                className={
                                  art.status === 'published'
                                    ? 'text-emerald-700 font-semibold'
                                    : 'text-slate-600'
                                }
                              >
                                {art.status === 'published' ? 'Đã xuất bản' : 'Đã ẩn'}
                              </span>{' '}
                              ·{' '}
                              <span className="tabular-nums">
                                {new Date(art.updatedAt).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                          </div>

                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                setAdminTab('articles');
                                setUploadError(null);
                                setEditingArticle({
                                  id: art.id,
                                  title: art.title,
                                  category: art.category,
                                  excerpt: art.excerpt,
                                  content: art.content,
                                  status: art.status,
                                  isPinned: art.isPinned,
                                  images: art.images || [],
                                  attachments: art.attachments || [],
                                });
                              }}
                              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
                            >
                              Chỉnh sửa
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Admin Quick Shortcuts Panel */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-[#0b1e3d]">Lối tắt quản trị</h2>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => switchAdminTab('procedures')}
                      className="w-full px-4 py-3 bg-white hover:bg-red-50/40 border border-slate-200 hover:border-red-200 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
                    >
                      <span>Quản lý {procedures.length} thủ tục GPLX</span>
                      <FileCheck2 className="w-4 h-4 text-[#c81e1e] shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => switchAdminTab('legal')}
                      className="w-full px-4 py-3 bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
                    >
                      <span>Quản lý văn bản pháp luật</span>
                      <Scale className="w-4 h-4 text-slate-500 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => switchAdminTab('faqs')}
                      className="w-full px-4 py-3 bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
                    >
                      <span>Quản lý Hỏi đáp (FAQ)</span>
                      <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => switchAdminTab('directories')}
                      className="w-full px-4 py-3 bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
                    >
                      <span>Cơ sở khám chữa bệnh & Điểm GPLX</span>
                      <Hospital className="w-4 h-4 text-slate-500 shrink-0" />
                    </button>

                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => switchAdminTab('passcodes')}
                        className="w-full px-4 py-3 bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
                      >
                        <span>Phân quyền Cán bộ ({passcodes.length})</span>
                        <KeyRound className="w-4 h-4 text-slate-500 shrink-0" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => switchAdminTab('categories', 'proceduresSection')}
                        className="w-full px-4 py-3 bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
                      >
                        <span>Quản lý danh mục & Cấu hình cổng</span>
                        <ListTree className="w-4 h-4 text-slate-500 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        {/* =============================================================== */}
        {/* TAB 1: ARTICLES & NOTICES (Multi-image, PDF, Draft/Publish) */}
        {/* =============================================================== */}
        {adminTab === 'articles' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
                  Quản lý Bài viết & Thông báo nghiệp vụ
                </h2>
                <p className="text-xs text-slate-500">
                  Bài viết ở trạng thái <strong>Xuất bản</strong> sẽ hiển thị ngay lập tức trên Cổng Người dân. <strong>Bản nháp</strong> được bảo mật nội bộ.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-white border border-slate-200 rounded-xl p-1 flex flex-wrap text-xs">
                  {[
                    { id: 'all', label: `Tất cả (${articles.length})` },
                    { id: 'published', label: `Đã xuất bản (${articles.filter((a) => a.status === 'published').length})` },
                    { id: 'draft', label: `Bản nháp (${articles.filter((a) => a.status === 'draft').length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setArticleFilter(f.id as 'all' | 'published' | 'draft')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        articleFilter === f.id ? 'bg-[#0f2b5c] text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadError(null);
                      setEditingArticle({
                        title: '',
                        category: 'Thông báo nghiệp vụ',
                        excerpt: '',
                        content: '',
                        status: 'draft',
                        isPinned: false,
                        images: [],
                        attachments: [],
                      });
                    }}
                    className="px-4 py-2.5 bg-[#991b1b] hover:bg-red-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Soạn bài viết mới</span>
                  </button>
                )}
              </div>
            </div>

            {filteredAdminArticles.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                Chưa có bài viết nào trong bộ lọc hiện tại.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAdminArticles.map((art) => (
                  <div
                    key={art.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      {art.images?.[0] ? (
                        <img
                          src={art.images[0].url}
                          alt={art.title}
                          className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0f2b5c] shrink-0">
                          <Newspaper className="w-7 h-7" />
                        </div>
                      )}

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          {art.status === 'published' ? (
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-bold rounded">
                              Đã xuất bản công khai
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-bold rounded">
                              Bản nháp (Ẩn với người dân)
                            </span>
                          )}
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded">
                            {art.category}
                          </span>
                          {art.isPinned && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-[#991b1b] font-bold rounded">
                              <Pin className="w-3 h-3" />
                              Ghim
                            </span>
                          )}
                          <span className="text-slate-400 font-mono">
                            Cập nhật: {formatViDateTime(art.updatedAt)}
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                          {art.title}
                        </h3>

                        <p className="text-xs text-slate-600 line-clamp-2">{art.excerpt}</p>

                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                          <span>Tác giả: {art.authorRank} {art.authorName}</span>
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5 text-blue-700" />
                            {art.images.length} hình ảnh
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Paperclip className="w-3.5 h-3.5 text-[#991b1b]" />
                            {art.attachments.length} tệp PDF/đính kèm
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyShareLink(`/bai-viet/${art.id}`, art.title, showToast)
                        }
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        title="Sao chép liên kết bài viết để gửi tuyên truyền"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#0f2b5c]" />
                        <span>Copy link</span>
                      </button>

                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleQuickToggleArticleStatus(art)}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                              art.status === 'published'
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            {art.status === 'published' ? 'Chuyển về nháp' : 'Xuất bản ngay'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setUploadError(null);
                              setEditingArticle({
                                id: art.id,
                                title: art.title,
                                category: art.category,
                                excerpt: art.excerpt,
                                content: art.content,
                                status: art.status,
                                isPinned: art.isPinned,
                                images: art.images || [],
                                attachments: art.attachments || [],
                              });
                            }}
                            className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] border border-blue-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Sửa</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(art)}
                            className="px-3 py-2 bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: PROCEDURES MANAGER (LIST + DEDICATED PAGE PER PROCEDURE) */}
        {/* =============================================================== */}
        {adminTab === 'procedures' && (
          editingProc ? (
            <AdminProcedureEditorModal
              procedure={editingProc}
              allProcedures={procedures}
              isAdding={isAddingProc}
              isSaving={isSavingProc}
              canEdit={canEdit}
              onChange={(next) => setEditingProc(next)}
              onSwitchProcedure={(proc) => openProcedurePage(proc)}
              onToggleVisibility={() => handleToggleProcedureVisibility(editingProc)}
              onClose={closeProcedurePage}
              onSubmit={handleSaveProcedure}
            />
          ) : (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0b1e3d]">
                    Danh sách thủ tục hành chính về Giấy phép lái xe ({procedures.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chọn bất kỳ thủ tục nào để mở trang biên tập chi tiết riêng cho thủ tục đó.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => switchAdminTab('categories', 'proceduresSection')}
                      className="px-3.5 py-2 bg-white hover:bg-blue-50 text-[#0f2b5c] border border-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Chỉnh thông báo, bộ lọc & nhãn mục Thủ tục</span>
                    </button>
                  )}

                  {canEdit && (
                    <button
                      type="button"
                      onClick={openNewProcedurePage}
                      className="px-4 py-2 bg-[#0b1d3a] hover:bg-[#163b7d] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Thêm thủ tục mới</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs flex items-center gap-2.5">
                <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
                <input
                  type="text"
                  value={procedureSearch}
                  onChange={(e) => setProcedureSearch(e.target.value)}
                  placeholder="Tìm kiếm nhanh thủ tục theo tên, nhóm nghiệp vụ hoặc mô tả..."
                  className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 focus:outline-hidden"
                />
                {procedureSearch && (
                  <button
                    type="button"
                    onClick={() => setProcedureSearch('')}
                    className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer"
                  >
                    Xóa lọc
                  </button>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Tên thủ tục</th>
                        <th className="py-3 px-4">Nhóm</th>
                        <th className="py-3 px-4">Lệ phí quy định</th>
                        <th className="py-3 px-4 text-center">Trạng thái</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAdminProcedures.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => openProcedurePage(p)}
                              className="font-bold text-slate-900 hover:text-[#0f2b5c] text-left cursor-pointer"
                            >
                              {p.title}
                            </button>
                            <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {p.shortDescription}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {p.categoryLabel}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#0f2b5c] tabular-nums whitespace-nowrap">
                            {p.fee.amount}
                          </td>
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            {p.isHidden ? (
                              <span className="text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded font-semibold text-[11px]">
                                Đang ẩn
                              </span>
                            ) : (
                              <span className="text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded font-semibold text-[11px]">
                                Công khai
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                copyShareLink(`/thu-tuc/${p.slug}`, p.title, showToast)
                              }
                              className="p-1.5 text-[#0f2b5c] hover:bg-blue-50 rounded-lg cursor-pointer align-middle"
                              title="Sao chép liên kết công khai của thủ tục"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openProcedurePage(p)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] border border-blue-200 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>{canEdit ? 'Mở trang chỉnh sửa' : 'Xem chi tiết'}</span>
                            </button>
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => handleToggleProcedureVisibility(p)}
                                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer align-middle"
                                title={p.isHidden ? 'Hiển thị ra công chúng' : 'Ẩn thủ tục'}
                              >
                                {p.isHidden ? (
                                  <Eye className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <EyeOff className="w-4 h-4" />
                                )}
                              </button>
                            )}
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeleteProcedure(p)}
                                className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg cursor-pointer align-middle"
                                title="Xóa thủ tục"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        )}

        {/* =============================================================== */}
        {/* TAB 3: LEGAL DOCUMENTS MANAGER */}
        {/* =============================================================== */}
        {adminTab === 'legal' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
                Quản lý Văn bản quy phạm pháp luật
              </h2>
              {canEdit && (
                <button
                  type="button"
                  onClick={openAddLegalDocModal}
                  className="px-3.5 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm văn bản & Tải PDF</span>
                </button>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Số hiệu</th>
                      <th className="py-3 px-4">Tên văn bản</th>
                      <th className="py-3 px-4">Cơ quan</th>
                      <th className="py-3 px-4">Tệp PDF</th>
                      <th className="py-3 px-4 text-center">Tình trạng</th>
                      <th className="py-3 px-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {legalDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-mono font-bold text-amber-900">{doc.number}</td>
                        <td className="py-3 px-4 font-bold text-slate-900 max-w-xs">{doc.title}</td>
                        <td className="py-3 px-4 text-slate-600">{doc.issuer}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {doc.attachmentFileId ? (
                            <a
                              href={`/api/files/${doc.attachmentFileId}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-800 hover:underline font-semibold inline-flex items-center gap-1"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              <span>{doc.downloadName || 'Xem PDF'}</span>
                            </a>
                          ) : (
                            <span className="text-slate-400">Bản tóm tắt</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              doc.status === 'Còn hiệu lực'
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditLegalDocModal(doc)}
                                className="p-1.5 text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                                title="Chỉnh sửa văn bản"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleDocStatus(doc)}
                                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                                title="Chuyển trạng thái hiệu lực"
                              >
                                <RefreshCcw className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteLegalDoc(doc)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              title="Xóa văn bản"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 4: FAQs & CITIZEN INQUIRIES */}
        {/* =============================================================== */}
        {adminTab === 'faqs' && (
          <div className="space-y-8">
            {/* Citizen Inquiries Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d] flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#991b1b]" />
                  <span>Câu hỏi / Kiến nghị công dân gửi từ cổng trực tuyến ({inquiries.length})</span>
                </h2>
              </div>

              {inquiries.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  Chưa có câu hỏi nào do công dân gửi về.
                </div>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#0f2b5c] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                            {inq.ticketCode}
                          </span>
                          <span className="font-bold text-slate-900">{inq.citizenName}</span>
                          {inq.citizenPhone && <span className="text-slate-500">· ĐT: {inq.citizenPhone}</span>}
                          {inq.citizenEmail && <span className="text-slate-500">· {inq.citizenEmail}</span>}
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded font-bold text-[11px] ${
                            inq.status === 'answered'
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {inq.status === 'answered' ? 'Đã trả lời' : 'Chờ xử lý'}
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 leading-relaxed">
                        <strong>Nội dung hỏi:</strong> {inq.question}
                      </div>

                      {inq.answer && (
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 leading-relaxed">
                          <strong>Phản hồi của CSGT:</strong> {inq.answer}
                        </div>
                      )}

                      {canEdit && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setAnsweringInquiry(inq);
                              setInquiryAnswerText(inq.answer || '');
                              setPublishInquiryToFaq(inq.status !== 'answered');
                            }}
                            className="px-3.5 py-1.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{inq.answer ? 'Cập nhật trả lời' : 'Trả lời công dân'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Public FAQs List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
                  Danh mục Câu hỏi thường gặp công khai ({faqs.length})
                </h2>
                {canEdit && (
                  <button
                    type="button"
                    onClick={openAddFaqModal}
                    className="px-3.5 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm câu hỏi FAQ</span>
                  </button>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs">
                {faqs.map((f) => (
                  <div key={f.id} className="p-4 flex items-start justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
                        {f.category}
                      </span>
                      <div className="font-bold text-slate-900 text-sm">{f.question}</div>
                      <div className="text-slate-600 whitespace-pre-line">{f.answer}</div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => openEditFaqModal(f)}
                          className="p-1.5 text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                          title="Chỉnh sửa câu hỏi"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteFaq(f)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          title="Xóa câu hỏi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB: CATEGORIES & CONTENT STRUCTURE CMS */}
        {/* =============================================================== */}
        {adminTab === 'categories' && (
          <AdminPortalConfigTab
            config={portalConfig}
            procedures={procedures}
            officer={currentUser}
            authMode={authMode || 'firebase'}
            canEdit={canEdit}
            isAdmin={isAdmin}
            initialSubTab={configInitialSubTab}
            visibleSubTabs={['proceduresSection', 'wizardAndExtra', 'home']}
            sectionTitle="Quản lý danh mục & Cấu trúc nội dung"
            sectionSubtitle="Điều chỉnh bộ lọc nhóm thủ tục GPLX, nội dung tra cứu tình huống, công cụ tính quá hạn và tiêu đề các trang."
            onConfigSaved={(next) => setPortalConfig(mergePortalConfig(next))}
            openConfirm={openConfirm}
          />
        )}

        {/* =============================================================== */}
        {/* TAB: MEDICAL FACILITIES & GPLX SERVICE POINTS DIRECTORY */}
        {/* =============================================================== */}
        {adminTab === 'directories' && (
          <AdminDirectoriesTab
            config={portalConfig}
            officer={currentUser}
            authMode={authMode || 'firebase'}
            canEdit={canEdit}
            isAdmin={isAdmin}
            onConfigSaved={(next) => setPortalConfig(mergePortalConfig(next))}
            openConfirm={openConfirm}
          />
        )}

        {/* =============================================================== */}
        {/* TAB: MEDIA & DOCUMENTS LIBRARY */}
        {/* =============================================================== */}
        {adminTab === 'media' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
                  Kho Hình ảnh & Tài liệu PDF đính kèm ({uploadedFiles.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quản lý toàn bộ hình ảnh minh họa và tài liệu PDF/DOCX đã tải lên máy chủ để gắn vào bài viết, văn bản pháp luật và thủ tục GPLX.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-slate-100 rounded-xl p-1 flex text-xs">
                  {[
                    { id: 'all', label: `Tất cả (${uploadedFiles.length})` },
                    {
                      id: 'image',
                      label: `Hình ảnh (${uploadedFiles.filter((f) => f.kind === 'image').length})`,
                    },
                    {
                      id: 'document',
                      label: `Tài liệu (${uploadedFiles.filter((f) => f.kind === 'document').length})`,
                    },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setMediaFilter(f.id as 'all' | 'image' | 'document')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        mediaFilter === f.id
                          ? 'bg-[#0b1d3a] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {canEdit && (
                  <label className="px-4 py-2 bg-[#0b1d3a] hover:bg-[#163b7d] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingLibraryFiles ? 'Đang tải...' : 'Tải lên tệp mới'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
                      disabled={isUploadingLibraryFiles}
                      onChange={handleUploadLibraryFiles}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {uploadedFiles.filter((f) => mediaFilter === 'all' || f.kind === mediaFilter).length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2 text-xs text-slate-500">
                <ImageIcon className="w-8 h-8 text-slate-300 mx-auto" />
                <div>Chưa có hình ảnh hoặc tài liệu nào được tải lên kho lưu trữ.</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {uploadedFiles
                  .filter((f) => mediaFilter === 'all' || f.kind === mediaFilter)
                  .map((file) => (
                    <div
                      key={file.id}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
                    >
                      {file.kind === 'image' ? (
                        <div className="aspect-16/9 bg-slate-100 border-b border-slate-100 overflow-hidden">
                          <img
                            src={file.url}
                            alt={file.originalName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="h-28 bg-blue-50/70 border-b border-slate-100 flex flex-col items-center justify-center gap-1.5 text-[#0f2b5c]">
                          <Paperclip className="w-6 h-6 text-[#991b1b]" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">
                            {file.mimeType.includes('pdf') ? 'Tài liệu PDF' : 'Tệp đính kèm'}
                          </span>
                        </div>
                      )}

                      <div className="p-4 space-y-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900 truncate" title={file.originalName}>
                            {file.originalName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5 flex items-center justify-between">
                            <span>{formatBytes(file.size)}</span>
                            <span>{new Date(file.createdAt).toLocaleDateString('vi-VN')}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyFileUrl(file.url)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                              title="Sao chép đường dẫn"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy link</span>
                            </button>
                            <a
                              href={file.downloadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] rounded-lg font-semibold inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              <span>Tải về</span>
                            </a>
                          </div>

                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUploadedFile(file)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="Xóa tệp khỏi máy chủ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB: SETTINGS, CONTACT, HEADER, BANNER & FOOTER */}
        {/* =============================================================== */}
        {adminTab === 'settings' && (
          <div className="space-y-4">
            {isAdmin && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[#0b1e3d]">Đồng bộ dữ liệu gốc Bộ Công an</div>
                  <div className="text-slate-500">
                    Khôi phục 8 thủ tục GPLX, văn bản pháp luật, FAQ và cấu hình cổng theo Thông tư 108 (giữ nguyên bài viết đã đăng).
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục dữ liệu chuẩn</span>
                </button>
              </div>
            )}

            <AdminPortalConfigTab
              config={portalConfig}
              procedures={procedures}
              officer={currentUser}
              authMode={authMode || 'firebase'}
              canEdit={canEdit}
              isAdmin={isAdmin}
              initialSubTab={configInitialSubTab}
              visibleSubTabs={['header', 'banner', 'contact', 'footer']}
              sectionTitle="Cài đặt Hệ thống, Đầu trang, Banner & Thông tin Liên hệ"
              sectionSubtitle="Chỉnh sửa thông tin đơn vị, logo, ảnh Banner (nhiều ảnh trình chiếu), địa chỉ trụ sở tiếp nhận, hotline, giờ làm việc, liên kết VNeTraffic và chân trang."
              onConfigSaved={(next) => setPortalConfig(mergePortalConfig(next))}
              openConfirm={openConfirm}
            />
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 5: OFFICER RBAC MANAGEMENT (PASSCODE-ONLY, NO GMAIL) */}
        {/* =============================================================== */}
        {adminTab === 'passcodes' && isAdmin && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-[#0b1e3d] flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#991b1b]" />
                  <span>Cấp Passcode & Phân quyền Cán bộ (Không cần Gmail)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tạo mã Passcode đăng nhập riêng cho từng cán bộ và phân quyền truy cập (Quản trị viên / Biên tập viên / Chỉ đọc). Không yêu cầu tài khoản Gmail.
                </p>
              </div>

              <form onSubmit={handleCreateOfficer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs items-end">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Họ tên cán bộ *</label>
                  <input
                    type="text"
                    required
                    value={newAccountForm.name}
                    onChange={(e) => setNewAccountForm({ ...newAccountForm, name: e.target.value })}
                    placeholder="Nguyễn Văn Minh"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Cấp bậc *</label>
                  <input
                    type="text"
                    required
                    value={newAccountForm.rank}
                    onChange={(e) => setNewAccountForm({ ...newAccountForm, rank: e.target.value })}
                    placeholder="Thiếu tá"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Phân quyền</label>
                  <select
                    value={newAccountForm.role}
                    onChange={(e) =>
                      setNewAccountForm({ ...newAccountForm, role: e.target.value as AdminRole })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5"
                  >
                    <option value="admin">Quản trị viên (Toàn quyền)</option>
                    <option value="editor">Biên tập viên (Đăng/Sửa bài)</option>
                    <option value="viewer">Người xem (Chỉ đọc)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">
                    Mã Passcode (để trống tự sinh)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newAccountForm.passcode}
                      onChange={(e) =>
                        setNewAccountForm({ ...newAccountForm, passcode: e.target.value })
                      }
                      placeholder="VD: CSGT-2026-01"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setNewAccountForm({ ...newAccountForm, passcode: generateRandomPasscode() })
                      }
                      className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg font-semibold shrink-0 cursor-pointer"
                      title="Tạo ngẫu nhiên mã Passcode"
                    >
                      Tự sinh
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isCreatingAccount}
                  className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isCreatingAccount ? 'Đang tạo...' : 'Tạo Passcode'}</span>
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Cán bộ</th>
                      <th className="py-3 px-4">Mã Passcode (gợi ý)</th>
                      <th className="py-3 px-4">Quyền truy cập</th>
                      <th className="py-3 px-4">Trạng thái</th>
                      <th className="py-3 px-4">Đăng nhập cuối</th>
                      <th className="py-3 px-4 text-right">Thao tác quản trị</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {passcodes.map((acc) => {
                      const isSelf = acc.id === currentUser.id;
                      return (
                        <tr key={acc.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">
                              {acc.rank} {acc.name}
                              {isSelf && (
                                <span className="ml-2 text-[10px] bg-blue-100 text-blue-900 px-1.5 py-0.5 rounded font-bold">
                                  Đang đăng nhập
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-700">
                            {acc.passcodeHint}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              disabled={Boolean(isSelf)}
                              value={acc.role}
                              onChange={(e) =>
                                handleChangeAccountRole(acc, e.target.value as AdminRole)
                              }
                              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-60"
                            >
                              <option value="admin">Quản trị viên</option>
                              <option value="editor">Biên tập viên</option>
                              <option value="viewer">Người xem (Chỉ đọc)</option>
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            {acc.status === 'active' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded font-semibold text-[11px]">
                                <ShieldCheck className="w-3 h-3" />
                                Đang hoạt động
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-800 border border-red-200 rounded font-semibold text-[11px]">
                                <Ban className="w-3 h-3" />
                                Đã thu hồi
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                            {formatViDateTime(acc.lastLoginAt || acc.createdAt)}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setResetPasscodeTarget(acc);
                                setResetPasscodeValue(generateRandomPasscode());
                              }}
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] border border-blue-200 rounded-lg text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                              title="Cấp lại mã Passcode mới cho cán bộ này"
                            >
                              <KeyRound className="w-3 h-3" />
                              <span>Đổi mã</span>
                            </button>

                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleToggleAccountRevoke(acc)}
                                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 ${
                                    acc.status === 'active'
                                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200'
                                  }`}
                                >
                                  {acc.status === 'active' ? (
                                    <>
                                      <Ban className="w-3 h-3" />
                                      <span>Thu hồi</span>
                                    </>
                                  ) : (
                                    <>
                                      <RotateCcw className="w-3 h-3" />
                                      <span>Khôi phục</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteAccount(acc)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                  title="Xóa tài khoản"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 6: AUDIT LOGS */}
        {/* =============================================================== */}
        {adminTab === 'logs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
                Nhật ký kiểm soát thay đổi nội dung hệ thống
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                {auditLogs.length} bản ghi gần nhất
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Thời gian</th>
                      <th className="py-3 px-4">Cán bộ thực hiện</th>
                      <th className="py-3 px-4">Hành động</th>
                      <th className="py-3 px-4">Đối tượng tác động</th>
                      <th className="py-3 px-4">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                        <td className="py-2.5 px-4 text-blue-900 font-bold whitespace-nowrap">
                          {log.userName}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-slate-800">{log.action}</td>
                        <td className="py-2.5 px-4 text-slate-700 max-w-xs truncate">{log.target}</td>
                        <td className="py-2.5 px-4 text-slate-500">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        </main>
      </div>

      {/* ================================================================= */}
      {/* MODAL: CREATE / EDIT ARTICLE (Multi-Image & PDF Upload) */}
      {/* ================================================================= */}
      {editingArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn"
          onClick={() => {
            if (!isSavingArticle && !isUploadingMedia) setEditingArticle(null);
          }}
        >
          <div
            className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0b1e3d] text-white flex items-center justify-between border-b-4 border-amber-400">
              <div>
                <h3 className="text-base font-bold">
                  {editingArticle.id ? 'Chỉnh sửa bài viết / thông báo' : 'Soạn bài viết / thông báo mới'}
                </h3>
                <span className="text-xs text-blue-200">
                  Hỗ trợ tải lên nhiều hình ảnh và tài liệu PDF / văn bản đính kèm
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="p-1.5 hover:bg-white/10 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => handleSaveArticle(e)}
              className="p-6 overflow-y-auto space-y-5 text-xs flex-1"
            >
              {uploadError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block font-bold text-slate-700">Tiêu đề bài viết *</label>
                  <input
                    type="text"
                    required
                    value={editingArticle.title}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, title: e.target.value })
                    }
                    placeholder="Nhập tiêu đề thông báo chính thức..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-700">Chuyên mục</label>
                  <select
                    value={editingArticle.category}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, category: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                  >
                    <option value="Thông báo nghiệp vụ">Thông báo nghiệp vụ</option>
                    <option value="Quy định mới">Quy định mới</option>
                    <option value="Cảnh báo an ninh">Cảnh báo an ninh</option>
                    <option value="Hướng dẫn thủ tục">Hướng dẫn thủ tục</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">
                  Tóm tắt ngắn (Hiển thị trên thẻ bài viết)
                </label>
                <input
                  type="text"
                  value={editingArticle.excerpt}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, excerpt: e.target.value })
                  }
                  placeholder="Để trống sẽ tự động trích 160 ký tự đầu của nội dung..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">Nội dung chi tiết *</label>
                <textarea
                  required
                  rows={7}
                  value={editingArticle.content}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, content: e.target.value })
                  }
                  placeholder="Nhập nội dung chi tiết bài viết, hướng dẫn thực hiện..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs sm:text-sm text-slate-900 leading-relaxed"
                />
              </div>

              {/* Multi-Image Upload Box */}
              <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#0b1e3d] flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-blue-800" />
                      <span>Hình ảnh minh họa ({editingArticle.images.length} ảnh)</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Có thể chọn nhiều ảnh cùng lúc (JPG, PNG, WEBP, GIF — tối đa 25MB/ảnh).
                    </p>
                  </div>

                  <label className="px-3.5 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingMedia ? 'Đang tải...' : 'Tải lên nhiều ảnh'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={isUploadingMedia}
                      onChange={handleUploadArticleImages}
                      className="hidden"
                    />
                  </label>
                </div>

                {editingArticle.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {editingArticle.images.map((img) => (
                      <div
                        key={img.id}
                        className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white aspect-4/3"
                      >
                        <img
                          src={img.url}
                          alt={img.originalName}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingArticle({
                              ...editingArticle,
                              images: editingArticle.images.filter((i) => i.id !== img.id),
                            })
                          }
                          className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-full shadow-md cursor-pointer hover:bg-red-700"
                          title="Gỡ ảnh này"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Multi-PDF & Document Attachments Upload Box */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#0b1e3d] flex items-center gap-1.5">
                      <Paperclip className="w-4 h-4 text-[#991b1b]" />
                      <span>Tài liệu PDF & Tệp đính kèm ({editingArticle.attachments.length} tệp)</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Hỗ trợ PDF, DOCX, XLSX, PPTX, TXT, ZIP (tối đa 25MB/tệp). Người dân có thể tải trực tiếp.
                    </p>
                  </div>

                  <label className="px-3.5 py-2 bg-[#991b1b] hover:bg-red-800 text-white font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingMedia ? 'Đang tải...' : 'Tải lên PDF / Tệp'}</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
                      disabled={isUploadingMedia}
                      onChange={handleUploadArticleAttachments}
                      className="hidden"
                    />
                  </label>
                </div>

                {editingArticle.attachments.length > 0 && (
                  <div className="space-y-2">
                    {editingArticle.attachments.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between gap-2 p-2.5 bg-white border border-slate-200 rounded-lg"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 truncate">
                            {file.originalName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {formatBytes(file.size)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingArticle({
                              ...editingArticle,
                              attachments: editingArticle.attachments.filter((f) => f.id !== file.id),
                            })
                          }
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                          title="Gỡ tệp đính kèm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pin & Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingArticle.isPinned}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, isPinned: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#991b1b]"
                  />
                  <span>Ghim bài viết lên đầu trang</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isSavingArticle || isUploadingMedia}
                    onClick={() => setEditingArticle(null)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={isSavingArticle || isUploadingMedia}
                    onClick={(e) => handleSaveArticle(e, 'draft')}
                    className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold rounded-lg border border-amber-300 cursor-pointer disabled:opacity-60"
                  >
                    Lưu làm Bản nháp
                  </button>
                  <button
                    type="button"
                    disabled={isSavingArticle || isUploadingMedia}
                    onClick={(e) => handleSaveArticle(e, 'published')}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSavingArticle ? 'Đang lưu...' : 'Xuất bản công khai'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Procedure Editor now renders inline on its own page inside the Procedures tab */}

      {/* ================================================================= */}
      {/* MODAL: ADD / EDIT LEGAL DOCUMENT + PDF UPLOAD */}
      {/* ================================================================= */}
      {isAddingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn"
          onClick={() => {
            setIsAddingDoc(false);
            setEditingDocId(null);
          }}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0b1e3d] text-white flex items-center justify-between border-b-4 border-amber-400">
              <h3 className="text-base font-bold">
                {editingDocId ? 'Chỉnh sửa văn bản pháp luật' : 'Thêm văn bản pháp luật mới'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingDoc(false);
                  setEditingDocId(null);
                }}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLegalDoc} className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Số hiệu văn bản *</label>
                  <input
                    type="text"
                    required
                    value={newDoc.number}
                    onChange={(e) => setNewDoc({ ...newDoc, number: e.target.value })}
                    placeholder="Ví dụ: 112/2026/TT-BCA"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Loại văn bản</label>
                  <select
                    value={newDoc.type}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, type: e.target.value as LegalDocument['type'] })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="Thông tư">Thông tư</option>
                    <option value="Luật">Luật</option>
                    <option value="Nghị định">Nghị định</option>
                    <option value="Quyết định">Quyết định</option>
                    <option value="Tài liệu hướng dẫn">Tài liệu hướng dẫn</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tình trạng hiệu lực</label>
                  <select
                    value={newDoc.status}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, status: e.target.value as LegalDocument['status'] })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="Còn hiệu lực">Còn hiệu lực</option>
                    <option value="Đang cập nhật/xác minh">Đang cập nhật/xác minh</option>
                    <option value="Hết hiệu lực">Hết hiệu lực</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tên đầy đủ của văn bản *</label>
                <input
                  type="text"
                  required
                  value={newDoc.title}
                  onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cơ quan ban hành</label>
                  <input
                    type="text"
                    value={newDoc.issuer}
                    onChange={(e) => setNewDoc({ ...newDoc, issuer: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày ban hành</label>
                  <input
                    type="text"
                    value={newDoc.issueDate}
                    onChange={(e) => setNewDoc({ ...newDoc, issueDate: e.target.value })}
                    placeholder="DD/MM/YYYY"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ngày hiệu lực</label>
                  <input
                    type="text"
                    value={newDoc.effectiveDate}
                    onChange={(e) => setNewDoc({ ...newDoc, effectiveDate: e.target.value })}
                    placeholder="DD/MM/YYYY"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tóm tắt nội dung *</label>
                <textarea
                  required
                  rows={3}
                  value={newDoc.summary}
                  onChange={(e) => setNewDoc({ ...newDoc, summary: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Các điều khoản trọng tâm (mỗi dòng 1 ý)
                </label>
                <textarea
                  rows={3}
                  value={newDoc.highlightsText}
                  onChange={(e) => setNewDoc({ ...newDoc, highlightsText: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-[#0b1e3d]">Tệp PDF văn bản gốc (tùy chọn)</div>
                  <div className="text-[11px] text-slate-600 truncate">
                    {newDoc.downloadName || 'Chưa tải tệp PDF đính kèm'}
                  </div>
                </div>
                <label className="px-3 py-2 bg-[#0f2b5c] text-white rounded-lg font-semibold cursor-pointer shrink-0">
                  <span>{isUploadingDocPdf ? 'Đang tải...' : 'Chọn tệp PDF'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    disabled={isUploadingDocPdf}
                    onChange={handleUploadLegalDocPdf}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingDoc(false);
                    setEditingDocId(null);
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSavingDoc || isUploadingDocPdf}
                  className="px-5 py-2 bg-[#0f2b5c] text-white font-semibold rounded-lg cursor-pointer"
                >
                  {isSavingDoc ? 'Đang lưu...' : 'Lưu văn bản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: ADD / EDIT FAQ */}
      {/* ================================================================= */}
      {isAddingFaq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn"
          onClick={() => {
            setIsAddingFaq(false);
            setEditingFaqId(null);
          }}
        >
          <div
            className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0b1e3d] text-white flex items-center justify-between border-b-4 border-amber-400">
              <h3 className="text-base font-bold">
                {editingFaqId ? 'Chỉnh sửa câu hỏi thường gặp (FAQ)' : 'Thêm câu hỏi thường gặp (FAQ)'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingFaq(false);
                  setEditingFaqId(null);
                }}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFaq} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Chuyên mục</label>
                  <select
                    value={newFaq.category}
                    onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="Điểm GPLX & Phục hồi điểm">Điểm GPLX & Phục hồi điểm</option>
                    <option value="GPLX Quá hạn">GPLX Quá hạn</option>
                    <option value="Mất GPLX">Mất GPLX</option>
                    <option value="Đổi GPLX">Đổi GPLX</option>
                    <option value="GPLX Quốc tế">GPLX Quốc tế</option>
                    <option value="Giải đáp công dân">Giải đáp công dân</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Thủ tục liên quan (tùy chọn)</label>
                  <select
                    value={newFaq.relatedProcedureSlug}
                    onChange={(e) =>
                      setNewFaq({ ...newFaq, relatedProcedureSlug: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="">-- Không gắn thủ tục cụ thể --</option>
                    {procedures.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Câu hỏi *</label>
                <input
                  type="text"
                  required
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nội dung giải đáp *</label>
                <textarea
                  required
                  rows={4}
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingFaq(false);
                    setEditingFaqId(null);
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0f2b5c] text-white font-semibold rounded-lg cursor-pointer">
                  Lưu câu hỏi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: ANSWER CITIZEN INQUIRY */}
      {/* ================================================================= */}
      {answeringInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn"
          onClick={() => setAnsweringInquiry(null)}
        >
          <div
            className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0b1e3d] text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Giải đáp kiến nghị công dân</h3>
                <span className="text-xs text-amber-300 font-mono">{answeringInquiry.ticketCode}</span>
              </div>
              <button type="button" onClick={() => setAnsweringInquiry(null)} className="p-1 hover:bg-white/10 rounded cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAnswerInquiry} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <strong className="block text-slate-900 mb-1">
                  Câu hỏi của {answeringInquiry.citizenName}:
                </strong>
                <p className="text-slate-700">{answeringInquiry.question}</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nội dung trả lời *</label>
                <textarea
                  required
                  rows={4}
                  value={inquiryAnswerText}
                  onChange={(e) => setInquiryAnswerText(e.target.value)}
                  placeholder="Nhập hướng dẫn cụ thể căn cứ quy định pháp luật..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3"
                />
              </div>

              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={publishInquiryToFaq}
                  onChange={(e) => setPublishInquiryToFaq(e.target.checked)}
                  className="w-4 h-4 accent-[#0f2b5c]"
                />
                <span>Đồng thời đăng công khai lên mục Hỏi đáp cho người dân tham khảo</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAnsweringInquiry(null)} className="px-4 py-2 border border-slate-300 rounded-lg cursor-pointer">
                  Hủy
                </button>
                <button type="submit" className="px-5 py-2 bg-[#0f2b5c] text-white font-semibold rounded-lg cursor-pointer">
                  Lưu phản hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: RESET OFFICER PASSCODE                                     */}
      {/* ================================================================= */}
      {resetPasscodeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn"
          onClick={() => !isResettingPasscode && setResetPasscodeTarget(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0b1e3d] text-white flex items-center justify-between border-b-4 border-amber-400">
              <div>
                <h3 className="text-base font-bold">Cấp lại mã Passcode mới</h3>
                <span className="text-xs text-amber-300">
                  {resetPasscodeTarget.rank} {resetPasscodeTarget.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => !isResettingPasscode && setResetPasscodeTarget(null)}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmResetPasscode} className="p-6 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">
                  Mã Passcode mới (tối thiểu 6 ký tự)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={resetPasscodeValue}
                    onChange={(e) => setResetPasscodeValue(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setResetPasscodeValue(generateRandomPasscode())}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg font-semibold cursor-pointer"
                  >
                    Tạo ngẫu nhiên
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isResettingPasscode}
                  onClick={() => setResetPasscodeTarget(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isResettingPasscode}
                  className="px-5 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {isResettingPasscode ? 'Đang cập nhật...' : 'Xác nhận đổi mã'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: ONE-TIME PASSCODE REVEAL                                   */}
      {/* ================================================================= */}
      {revealedPasscodeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn"
          onClick={() => setRevealedPasscodeModal(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-gradient-to-r from-[#0b1e3d] to-[#8b151b] text-white flex items-center justify-between border-b-4 border-amber-400">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-300" />
                <h3 className="text-base font-bold">{revealedPasscodeModal.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setRevealedPasscodeModal(null)}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="font-bold text-slate-900 text-sm">
                  {revealedPasscodeModal.officerLabel}
                </div>
                <div className="text-slate-600">
                  Quyền hạn: <strong>{revealedPasscodeModal.roleLabel}</strong>
                </div>
              </div>

              <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-xl text-center space-y-2">
                <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
                  Mã Passcode đăng nhập (chỉ hiển thị một lần)
                </div>
                <div className="text-xl font-extrabold font-mono tracking-widest text-[#0b1e3d] select-all">
                  {revealedPasscodeModal.passcode}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(revealedPasscodeModal.passcode);
                      showToast('success', 'Đã sao chép mã Passcode');
                    } catch {
                      showToast('info', 'Mã Passcode', revealedPasscodeModal.passcode);
                    }
                  }}
                  className="px-4 py-2 bg-[#0f2b5c] hover:bg-[#163b7d] text-white rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép mã Passcode</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Hãy gửi mã Passcode này trực tiếp cho cán bộ sử dụng để đăng nhập tại trang quản trị <strong className="font-mono">/admin</strong> mà không cần tài khoản Gmail.
              </p>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setRevealedPasscodeModal(null)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg cursor-pointer"
                >
                  Đã lưu lại, đóng cửa sổ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* REUSABLE CONFIRMATION DIALOG (Delete / Revoke / Reset) */}
      {/* ================================================================= */}
      <ConfirmDialog
        isOpen={Boolean(confirmState?.isOpen)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        isLoading={isConfirmRunning}
        onConfirm={executeConfirm}
        onCancel={() => {
          if (!isConfirmRunning) setConfirmState(null);
        }}
      />
    </div>
  );
};
