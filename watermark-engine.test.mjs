import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESET_PURPOSES,
  formatStampDate,
  buildWatermarkText,
  computeFitSize,
  computeCombinedLayout,
  normalizeStyleOptions,
  resolveExportFormat,
  estimateDataUrlBytes
} from './watermark-engine.js';

test('formatStampDate converts AD ISO date to ROC or AD format', () => {
  assert.equal(formatStampDate('2026-12-14', true), '民國115年12月14日');
  assert.equal(formatStampDate('2026-01-05', false), '2026/01/05');
  assert.equal(formatStampDate('invalid', true), '');
});

test('buildWatermarkText composes recipient, purpose, and ROC date cleanly', () => {
  const text = buildWatermarkText({
    baseText: '僅供本次房屋租賃簽約核對身分使用・禁止他用',
    recipient: '王小明房東',
    isoDate: '2026-12-14',
    includeDate: true,
    useRocDate: true
  });
  assert.equal(
    text,
    '限「王小明房東」專用｜僅供本次房屋租賃簽約核對身分使用・禁止他用｜民國115年12月14日'
  );

  const fallback = buildWatermarkText({ baseText: '', includeDate: false });
  assert.equal(fallback, PRESET_PURPOSES[0].text);
});

test('computeFitSize preserves aspect ratio and caps max edge', () => {
  const scaled = computeFitSize(4000, 2500, 1600);
  assert.equal(scaled.width, 1600);
  assert.equal(scaled.height, 1000);

  const untouched = computeFitSize(800, 500, 1600);
  assert.equal(untouched.width, 800);
  assert.equal(untouched.height, 500);
  assert.equal(untouched.scale, 1);
});

test('computeCombinedLayout stacks front and back IDs cleanly with centered X', () => {
  const layout = computeCombinedLayout({ width: 1000, height: 630 }, { width: 1000, height: 630 });
  assert.equal(layout.canvasWidth, 1400);
  assert.equal(layout.blocks.length, 2);
  assert.equal(layout.blocks[0].role, 'front');
  assert.equal(layout.blocks[1].role, 'back');
  assert.ok(layout.blocks[1].y > layout.blocks[0].y + layout.blocks[0].height);
  assert.ok(layout.canvasHeight > layout.blocks[1].y + layout.blocks[1].height);
});

test('normalizeStyleOptions clamps out-of-range numbers and invalid colors', () => {
  const norm = normalizeStyleOptions({
    color: '#ff00ff',
    opacity: 9,
    fontSize: 2,
    angleDeg: -200,
    spacingX: 50,
    spacingY: 999
  });
  assert.equal(norm.color, '#dc2626');
  assert.equal(norm.opacity, 0.75);
  assert.equal(norm.fontSize, 14);
  assert.equal(norm.angleDeg, -60);
  assert.equal(norm.spacingX, 140);
  assert.equal(norm.spacingY, 320);
});

test('resolveExportFormat defaults to compact JPEG 0.88 and supports PNG', () => {
  const jpg = resolveExportFormat('jpeg');
  assert.equal(jpg.mime, 'image/jpeg');
  assert.equal(jpg.ext, 'jpg');
  assert.equal(jpg.quality, 0.88);

  const png = resolveExportFormat('png');
  assert.equal(png.mime, 'image/png');
  assert.equal(png.ext, 'png');
  assert.equal(png.quality, undefined);
});

test('estimateDataUrlBytes calculates decoded byte size accurately', () => {
  // "Hello" in base64 is "SGVsbG8=" (5 bytes)
  assert.equal(estimateDataUrlBytes('data:text/plain;base64,SGVsbG8='), 5);
  assert.equal(estimateDataUrlBytes('invalid'), 0);
});import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESET_PURPOSES,
  formatStampDate,
  buildWatermarkText,
  computeFitSize,
  computeCombinedLayout,
  normalizeStyleOptions
} from './watermark-engine.js';

test('formatStampDate converts AD ISO date to ROC or AD format', () => {
  assert.equal(formatStampDate('2026-12-14', true), '民國115年12月14日');
  assert.equal(formatStampDate('2026-01-05', false), '2026/01/05');
  assert.equal(formatStampDate('invalid', true), '');
});

test('buildWatermarkText composes recipient, purpose, and ROC date cleanly', () => {
  const text = buildWatermarkText({
    baseText: '僅供本次房屋租賃簽約核對身分使用・禁止他用',
    recipient: '王小明房東',
    isoDate: '2026-12-14',
    includeDate: true,
    useRocDate: true
  });
  assert.equal(
    text,
    '限「王小明房東」專用｜僅供本次房屋租賃簽約核對身分使用・禁止他用｜民國115年12月14日'
  );

  const fallback = buildWatermarkText({ baseText: '', includeDate: false });
  assert.equal(fallback, PRESET_PURPOSES[0].text);
});

test('computeFitSize preserves aspect ratio and caps max edge', () => {
  const scaled = computeFitSize(4000, 2500, 1600);
  assert.equal(scaled.width, 1600);
  assert.equal(scaled.height, 1000);

  const untouched = computeFitSize(800, 500, 1600);
  assert.equal(untouched.width, 800);
  assert.equal(untouched.height, 500);
  assert.equal(untouched.scale, 1);
});

test('computeCombinedLayout stacks front and back IDs cleanly with centered X', () => {
  const layout = computeCombinedLayout({ width: 1000, height: 630 }, { width: 1000, height: 630 });
  assert.equal(layout.canvasWidth, 1400);
  assert.equal(layout.blocks.length, 2);
  assert.equal(layout.blocks[0].role, 'front');
  assert.equal(layout.blocks[1].role, 'back');
  assert.ok(layout.blocks[1].y > layout.blocks[0].y + layout.blocks[0].height);
  assert.ok(layout.canvasHeight > layout.blocks[1].y + layout.blocks[1].height);
});

test('normalizeStyleOptions clamps out-of-range numbers and invalid colors', () => {
  const norm = normalizeStyleOptions({
    color: '#ff00ff',
    opacity: 9,
    fontSize: 2,
    angleDeg: -200,
    spacingX: 50,
    spacingY: 999
  });
  assert.equal(norm.color, '#dc2626');
  assert.equal(norm.opacity, 0.75);
  assert.equal(norm.fontSize, 14);
  assert.equal(norm.angleDeg, -60);
  assert.equal(norm.spacingX, 140);
  assert.equal(norm.spacingY, 320);
});
