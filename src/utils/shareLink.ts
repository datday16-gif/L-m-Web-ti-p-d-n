import type { ToastType } from '../components/ToastProvider';

export function buildShareUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (typeof window === 'undefined') return normalized;
  return `${window.location.origin}${normalized}`;
}

export async function copyShareLink(
  path: string,
  label: string,
  showToast: (type: ToastType, title: string, message?: string) => void
): Promise<boolean> {
  const fullUrl = buildShareUrl(path);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(fullUrl);
      showToast('success', `Đã sao chép liên kết ${label}`, fullUrl);
      return true;
    }
  } catch {
    // Fallback below when iframe blocks clipboard API
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = fullUrl;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (ok) {
      showToast('success', `Đã sao chép liên kết ${label}`, fullUrl);
      return true;
    }
  } catch {
    // ignore fallback error
  }

  showToast('info', `Liên kết chia sẻ (${label})`, fullUrl);
  return false;
}
