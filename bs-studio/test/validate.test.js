import { describe, it, expect } from 'vitest';
import { cleanGenerateBody, cleanImages, cleanVideosBody } from '../src/services/validate.js';
import { AppError } from '../src/utils/errors.js';

function expectErr(fn, code) {
  let err;
  try { fn(); } catch (e) { err = e; }
  expect(err).toBeInstanceOf(AppError);
  expect(err.code).toBe(code);
}

describe('cleanGenerateBody', () => {
  it('rejects an unknown feature', () => {
    expectErr(() => cleanGenerateBody({ feature: 'hack' }), 'invalid_input');
  });

  it('rejects a missing topic for seo', () => {
    expectErr(() => cleanGenerateBody({ feature: 'seo' }), 'missing_topic');
  });

  it('applies defaults and caps the day', () => {
    const out = cleanGenerateBody({ feature: 'ideas', topic: '  गणित ', day: 999 });
    expect(out.topic).toBe('गणित');
    expect(out.day).toBe(28);
    expect(out.audience).toBe('School students');
  });
});

describe('cleanImages', () => {
  it('accepts a valid jpeg data URI and strips the prefix', () => {
    const b64 = Buffer.from('hello').toString('base64');
    const imgs = cleanImages([{ data: `data:image/jpeg;base64,${b64}` }]);
    expect(imgs).toHaveLength(1);
    expect(imgs[0].mimeType).toBe('image/jpeg');
    expect(imgs[0].data).toBe(b64);
  });

  it('rejects unsupported types', () => {
    expectErr(() => cleanImages([{ mimeType: 'image/gif', data: 'aGk=' }]), 'image_type_unsupported');
  });

  it('rejects too many images', () => {
    const many = Array.from({ length: 9 }, () => ({ mimeType: 'image/jpeg', data: 'aGk=' }));
    expectErr(() => cleanImages(many), 'too_many_images');
  });

  it('caps analysis images at 2', () => {
    const two = Array.from({ length: 3 }, () => ({ mimeType: 'image/jpeg', data: 'aGk=' }));
    expectErr(() => cleanImages(two, 2), 'too_many_images');
    const ok = cleanImages(two.slice(0, 2), 2);
    expect(ok).toHaveLength(2);
  });
});

describe('cleanVideosBody', () => {
  it('requires a title on each video', () => {
    expectErr(() => cleanVideosBody([{ id: 'a' }]), 'invalid_input');
  });

  it('passes through valid videos', () => {
    const out = cleanVideosBody([{ id: 'a', title: 'V', topic: 'T', start: '2026-01-01' }]);
    expect(out[0].title).toBe('V');
    expect(out[0].analysis).toBeNull();
  });
});
