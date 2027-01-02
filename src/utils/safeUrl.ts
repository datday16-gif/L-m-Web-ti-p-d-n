/**
 * Safe URL validators for citizen-facing and admin-supplied links/media.
 * Blocks javascript:, vbscript:, data: (for links), and protocol-relative // URLs.
 */

export function sanitizeSafeHref(raw?: string | null, fallback = '#'): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return fallback;

  // Allow safe same-origin relative paths (never protocol-relative //)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeSafeMediaUrl(raw?: string | null, fallback = ''): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  // Allow strictly safe raster image data URIs if ever present
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function openSafeExternalUrl(raw?: string | null): void {
  const safe = sanitizeSafeHref(raw, '');
  if (!safe || safe === '#') return;
  if (typeof window !== 'undefined') {
    window.open(safe, '_blank', 'noopener,noreferrer');
  }
}
