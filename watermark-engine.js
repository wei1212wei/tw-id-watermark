/**
 * 2026 台灣身分證／證件影本本機防盜浮水印運算引擎
 * Pure, zero-dependency helpers shared by index.html & unit tests.
 */

export const PRESET_PURPOSES = [
  { id: 'labor', label: '勞務報酬單請款', text: '僅供本次勞務報酬請款報稅使用・禁止他用' },
  { id: 'rent', label: '房屋租賃簽約', text: '僅供本次房屋租賃簽約核對身分使用・禁止他用' },
  { id: 'onboard', label: '新進員工報到', text: '僅供本次新進員工報到加保使用・禁止他用' },
  { id: 'telecom', label: '電信門號申辦', text: '僅供本次電信門號申辦核身使用・禁止他用' },
  { id: 'bank', label: '銀行開戶／辦卡', text: '僅供本次銀行開戶信用卡申辦使用・禁止他用' },
  { id: 'company', label: '公司設立登記', text: '僅供本次公司設立工商登記使用・禁止他用' },
  { id: 'grant', label: '補助／獎學金申請', text: '僅供本次補助獎學金申請核驗使用・禁止他用' },
  { id: 'custom', label: '自訂浮水印文字', text: '僅供本次業務核對身分使用・禁止影印轉作他用' }
];

/**
 * Format an ISO date string (YYYY-MM-DD) into ROC or AD stamp.
 */
export function formatStampDate(isoDate, useRoc = true) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const m = isoDate.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return '';
  const year = Number(m[1]);
  const month = String(Number(m[2])).padStart(2, '0');
  const day = String(Number(m[3])).padStart(2, '0');
  if (useRoc && year > 1911) {
    return `民國${year - 1911}年${month}月${day}日`;
  }
  return `${year}/${month}/${day}`;
}

/**
 * Build final watermark string from base text, optional recipient, and optional date.
 */
export function buildWatermarkText({
  baseText = '',
  recipient = '',
  isoDate = '',
  includeDate = true,
  useRocDate = true
} = {}) {
  const cleanBase = String(baseText || '').trim() || PRESET_PURPOSES[0].text;
  const cleanRecipient = String(recipient || '').trim();
  const datePart = includeDate ? formatStampDate(isoDate, useRocDate) : '';

  const parts = [];
  if (cleanRecipient) {
    parts.push(`限「${cleanRecipient}」專用`);
  }
  parts.push(cleanBase);
  if (datePart) {
    parts.push(datePart);
  }
  return parts.join('｜');
}

/**
 * Compute target dimensions fitting within maxEdge while preserving aspect ratio.
 */
export function computeFitSize(srcWidth, srcHeight, maxEdge = 1600) {
  const w = Math.max(1, Number(srcWidth) || 1);
  const h = Math.max(1, Number(srcHeight) || 1);
  const limit = Math.max(200, Number(maxEdge) || 1600);
  if (w <= limit && h <= limit) {
    return { width: Math.round(w), height: Math.round(h), scale: 1 };
  }
  const scale = Math.min(limit / w, limit / h);
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
    scale
  };
}

/**
 * Compute stacked (front + back) combined canvas layout with clean padding & captions.
 */
export function computeCombinedLayout(frontSize, backSize, {
  targetWidth = 1400,
  padding = 48,
  gap = 44,
  headerHeight = 64,
  labelHeight = 36
} = {}) {
  const innerWidth = Math.max(320, targetWidth - padding * 2);

  const scaleItem = (size) => {
    if (!size || !size.width || !size.height) return null;
    const scale = Math.min(innerWidth / size.width, 900 / size.height);
    const drawW = Math.round(size.width * scale);
    const drawH = Math.round(size.height * scale);
    const x = Math.round((targetWidth - drawW) / 2);
    return { drawW, drawH, x };
  };

  const f = scaleItem(frontSize);
  const b = scaleItem(backSize);
  const blocks = [];
  let cursorY = padding + headerHeight;

  if (f) {
    blocks.push({ role: 'front', label: '正面影本', labelY: cursorY, x: f.x, y: cursorY + labelHeight, width: f.drawW, height: f.drawH });
    cursorY += labelHeight + f.drawH + gap;
  }
  if (b) {
    blocks.push({ role: 'back', label: '反面影本', labelY: cursorY, x: b.x, y: cursorY + labelHeight, width: b.drawW, height: b.drawH });
    cursorY += labelHeight + b.drawH + gap;
  }

  const totalHeight = Math.max(400, cursorY - (blocks.length ? gap : 0) + padding);
  return {
    canvasWidth: targetWidth,
    canvasHeight: totalHeight,
    blocks
  };
}

/**
 * Clamp and validate watermark visual styling options.
 */
export function normalizeStyleOptions(opts = {}) {
  const clamp = (v, min, max, fallback) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };
  const allowedColors = ['#dc2626', '#1e3a8a', '#334155', '#0f766e', '#000000'];
  const color = allowedColors.includes(opts.color) ? opts.color : '#dc2626';

  return {
    color,
    opacity: clamp(opts.opacity, 0.12, 0.75, 0.34),
    fontSize: clamp(opts.fontSize, 14, 48, 24),
    angleDeg: clamp(opts.angleDeg, -60, 60, -28),
    spacingX: clamp(opts.spacingX, 140, 600, 320),
    spacingY: clamp(opts.spacingY, 70, 320, 140)
  };
}

/**
 * Resolve export format settings (compact JPEG vs lossless PNG).
 */
export function resolveExportFormat(format = 'jpeg') {
  if (format === 'png') {
    return { mime: 'image/png', ext: 'png', quality: undefined, label: 'PNG（無損畫質）' };
  }
  return { mime: 'image/jpeg', ext: 'jpg', quality: 0.88, label: 'JPG（輕量小檔・推薦）' };
}

/**
 * Estimate exact decoded byte size of a base64 Data URL.
 */
export function estimateDataUrlBytes(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return 0;
  const idx = dataUrl.indexOf(',');
  if (idx === -1) return 0;
  const b64 = dataUrl.slice(idx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}
