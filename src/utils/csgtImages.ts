import csgtDrivingYardImg from '../assets/images/csgt_danang_driving_yard_1798865265711.jpg';
import csgtTheoryRoomImg from '../assets/images/csgt_danang_theory_room_1798865267627.jpg';
import csgtCardHandoverImg from '../assets/images/csgt_danang_card_handover_1798865267114.jpg';
import csgtAdminDeskImg from '../assets/images/hero_danang_admin_desk_1794322106378.jpg';
import danangCivicTrafficImg from '../assets/images/danang_civic_traffic_1794322105604.jpg';
import type { Article, BannerHeroSlide } from '../types';
import { sanitizeSafeMediaUrl } from './safeUrl';

export const CSGT_IMAGES = {
  drivingYard: csgtDrivingYardImg,
  theoryRoom: csgtTheoryRoomImg,
  cardHandover: csgtCardHandoverImg,
  adminDesk: csgtAdminDeskImg,
  danangCivic: danangCivicTrafficImg,
} as const;

export const CSGT_DEFAULT_SLIDES: BannerHeroSlide[] = [
  {
    id: 'slide-default-1',
    url: '/src/assets/images/hero_danang_admin_desk_1794322106378.jpg',
    badge: 'Đội sát hạch cấp GPLX – Phòng CSGT Đà Nẵng',
    caption: 'Bộ phận Một cửa tiếp nhận và giải quyết thủ tục cấp đổi GPLX phục vụ nhân dân',
  },
  {
    id: 'slide-default-2',
    url: '/src/assets/images/csgt_danang_driving_yard_1798865265711.jpg',
    badge: 'Sân sát hạch thực hành lái xe Đà Nẵng',
    caption: 'Đội sát hạch cấp GPLX giám sát kỳ thi thực hành công khai, minh bạch, đúng quy định',
  },
  {
    id: 'slide-default-3',
    url: '/src/assets/images/csgt_danang_theory_room_1798865267627.jpg',
    badge: 'Phòng sát hạch lý thuyết trên máy tính',
    caption: 'Kiểm tra lý thuyết và phục hồi điểm GPLX theo Luật Trật tự, ATGT đường bộ 2024',
  },
  {
    id: 'slide-default-4',
    url: '/src/assets/images/csgt_danang_card_handover_1798865267114.jpg',
    badge: 'Trả kết quả GPLX vật liệu PET',
    caption: 'Cán bộ Phòng CSGT Đà Nẵng trao trả Giấy phép lái xe đúng hẹn, tận tình phục vụ công dân',
  },
];

const BUNDLED_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/csgt_danang_driving_yard_1798865265711.jpg': csgtDrivingYardImg,
  '/src/assets/images/csgt_danang_theory_room_1798865267627.jpg': csgtTheoryRoomImg,
  '/src/assets/images/csgt_danang_card_handover_1798865267114.jpg': csgtCardHandoverImg,
  '/src/assets/images/hero_danang_admin_desk_1794322106378.jpg': csgtAdminDeskImg,
  '/src/assets/images/danang_civic_traffic_1794322105604.jpg': danangCivicTrafficImg,
};

/**
 * Resolves stored `/src/assets/images/...` URLs to Vite-bundled asset URLs
 * so both dev and production builds always render crisp imagery without 404s.
 */
export function resolveCsgtImageUrl(rawUrl?: string | null, fallbackKey: keyof typeof CSGT_IMAGES = 'drivingYard'): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return CSGT_IMAGES[fallbackKey];
  if (BUNDLED_ASSET_MAP[trimmed]) return BUNDLED_ASSET_MAP[trimmed];
  return sanitizeSafeMediaUrl(trimmed, CSGT_IMAGES[fallbackKey]);
}

const FALLBACK_ARTICLE_IMAGES = [
  {
    url: csgtAdminDeskImg,
    caption: 'Đội sát hạch cấp GPLX – Phòng CSGT Công an TP Đà Nẵng',
  },
  {
    url: csgtTheoryRoomImg,
    caption: 'Phòng sát hạch lý thuyết – Phòng CSGT Công an TP Đà Nẵng',
  },
  {
    url: csgtDrivingYardImg,
    caption: 'Sân sát hạch thực hành lái xe – Phòng CSGT Công an TP Đà Nẵng',
  },
  {
    url: csgtCardHandoverImg,
    caption: 'Trả kết quả GPLX – Phòng CSGT Công an TP Đà Nẵng',
  },
];

/**
 * Returns the article's first uploaded image if present; otherwise returns
 * a domain-authentic photo of Đội sát hạch cấp GPLX – Phòng CSGT Đà Nẵng.
 */
export function getArticleCoverImage(
  article: Pick<Article, 'id' | 'category' | 'title' | 'images'>,
  indexHint = 0
): { url: string; alt: string; isFallback: boolean } {
  const uploaded = article.images?.[0];
  if (uploaded && uploaded.url) {
    return {
      url: resolveCsgtImageUrl(uploaded.url, 'drivingYard'),
      alt: article.title,
      isFallback: false,
    };
  }

  const hay = `${article.category || ''} ${article.title || ''}`.toLowerCase();
  if (hay.includes('điểm') || hay.includes('kiểm tra') || hay.includes('lý thuyết') || hay.includes('105')) {
    return {
      url: csgtTheoryRoomImg,
      alt: 'Phòng sát hạch lý thuyết – Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng',
      isFallback: true,
    };
  }
  if (hay.includes('đổi') || hay.includes('vneid') || hay.includes('trực tuyến') || hay.includes('cấp lại')) {
    return {
      url: csgtCardHandoverImg,
      alt: 'Cấp đổi, trả GPLX – Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng',
      isFallback: true,
    };
  }
  if (hay.includes('cảnh báo') || hay.includes('lừa đảo') || hay.includes('an ninh')) {
    return {
      url: csgtAdminDeskImg,
      alt: 'Bộ phận Một cửa – Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng',
      isFallback: true,
    };
  }

  const picked = FALLBACK_ARTICLE_IMAGES[Math.abs(indexHint) % FALLBACK_ARTICLE_IMAGES.length];
  return {
    url: picked.url,
    alt: picked.caption,
    isFallback: true,
  };
}

/**
 * Parses an article timestamp robustly so newest articles always appear first.
 */
export function getArticleTimestamp(article: Pick<Article, 'publishedAt' | 'createdAt' | 'updatedAt'>): number {
  const raw = article.publishedAt || article.createdAt || article.updatedAt || '';
  if (!raw) return 0;
  const parsed = Date.parse(raw);
  if (!Number.isNaN(parsed)) return parsed;
  // Support dd/mm/yyyy if ever entered manually
  const dmY = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmY) {
    const [, dd, mm, yyyy] = dmY;
    const t = new Date(Number(yyyy), Number(mm) - 1, Number(dd)).getTime();
    return Number.isNaN(t) ? 0 : t;
  }
  return 0;
}

export function sortArticlesNewestFirst(list: Article[]): Article[] {
  return [...list].sort((a, b) => {
    const diff = getArticleTimestamp(b) - getArticleTimestamp(a);
    if (diff !== 0) return diff;
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return (b.updatedAt || '').localeCompare(a.updatedAt || '');
  });
}
