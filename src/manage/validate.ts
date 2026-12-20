import type { VideoInput } from '../types';

export interface FormValues {
  pageUrl: string;
  title: string;
  description: string;
  year: string;
  credit: string;
  embedUrl: string;
  posterUrl: string;
  startTime: string;
}

export type FormErrors = Partial<Record<keyof FormValues, string>>;

export const EMPTY_FORM: FormValues = {
  pageUrl: '',
  title: '',
  description: '',
  year: '',
  credit: '',
  embedUrl: '',
  posterUrl: '',
  startTime: '',
};

/**
 * Archives usually hand out an embed as an <iframe ...> snippet.
 * Accept a pasted snippet and keep only its src (plain string parsing).
 */
export function extractEmbedUrl(raw: string): string {
  const text = raw.trim();
  if (!/<iframe/i.test(text)) return text;
  const match = text.match(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
}

/** "90", "1:30" or "1:02:03" -> seconds. Empty -> 0. Invalid -> null. */
export function parseTime(raw: string): number | null {
  const text = raw.trim();
  if (!text) return 0;
  if (!/^\d+(:[0-5]?\d){0,2}$/.test(text)) return null;
  return text.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

export function formatTime(seconds: number): string {
  const s = Math.floor(seconds);
  const mm = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return s >= 3600 ? `${Math.floor(s / 3600)}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`;
}

function parseHttps(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function sameAddress(a: URL, b: URL): boolean {
  const norm = (u: URL) => `${u.host}${u.pathname.replace(/\/+$/, '')}${u.search}`;
  return norm(a) === norm(b);
}

export function validate(values: FormValues): { errors: FormErrors; input?: VideoInput } {
  const errors: FormErrors = {};
  const pageUrl = values.pageUrl.trim();
  const title = values.title.trim();
  const embedUrl = extractEmbedUrl(values.embedUrl);
  const posterUrl = values.posterUrl.trim();

  const page = parseHttps(pageUrl);
  if (!page) errors.pageUrl = 'יש להזין קישור https תקין לדף הסרטון בארכיון.';
  if (!title) errors.title = 'יש להזין כותרת.';

  if (embedUrl) {
    const embed = parseHttps(embedUrl);
    if (!embed) errors.embedUrl = 'קישור ההטמעה חייב להיות כתובת https תקינה.';
    else if (page && sameAddress(embed, page))
      errors.embedUrl = 'זה הקישור לדף הסרטון, לא קישור הטמעה. יש להזין את קישור ההטמעה שהארכיון סיפק, או להשאיר ריק.';
  }
  if (posterUrl && !parseHttps(posterUrl)) errors.posterUrl = 'קישור התמונה חייב להיות כתובת https תקינה.';

  const startSeconds = parseTime(values.startTime);
  if (startSeconds === null) errors.startTime = 'יש להזין זמן כמו 1:00 או מספר שניות.';

  if (Object.keys(errors).length > 0) return { errors };

  const input: VideoInput = { pageUrl, title, description: values.description.trim() };
  const year = values.year.trim();
  const credit = values.credit.trim();
  if (year) input.year = year;
  if (credit) input.credit = credit;
  if (embedUrl) input.embedUrl = embedUrl;
  if (posterUrl) input.posterUrl = posterUrl;
  if (startSeconds) input.startSeconds = startSeconds;
  return { errors, input };
}
