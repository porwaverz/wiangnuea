import test from 'node:test';
import assert from 'node:assert/strict';
import { computeKeyedPixelAlpha, CREATOR_SIGNATURE_SRC } from './signature';

test('computeKeyedPixelAlpha removes white background while preserving blue brush, black ink, and transparent pixels', () => {
  assert.equal(CREATOR_SIGNATURE_SRC, '/assets/aistudio/Untitled15_20261219202003_d14f8f0d.png');

  // Already-transparent pixel remains transparent
  assert.equal(computeKeyedPixelAlpha(255, 255, 255, 0), 0);

  // Pure white background keyed out completely
  assert.equal(computeKeyedPixelAlpha(255, 255, 255, 255), 0);
  assert.equal(computeKeyedPixelAlpha(250, 250, 250, 255), 0);

  // Blue hand-drawn brush stroke stays fully opaque
  assert.equal(computeKeyedPixelAlpha(15, 55, 255, 255), 255);

  // Light anti-aliased blue edge retains substantial opacity
  assert.ok(computeKeyedPixelAlpha(180, 195, 255, 255) >= 120);

  // Black handwritten caption stroke stays fully opaque
  assert.equal(computeKeyedPixelAlpha(12, 12, 12, 255), 255);
});
