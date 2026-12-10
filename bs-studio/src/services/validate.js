import { config } from '../config.js';
import { InputError } from '../utils/errors.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGES = config.limits.maxImages;
const MAX_IMAGE_BYTES = config.limits.maxImageBytesPer;
const MAX_TEXT = 2000;

// Per-feature image cap (analysis uses fewer screenshots to save tokens).
const FEATURE_IMAGE_LIMITS = { seo: 3, ideas: 3, analysis: 2 };

function cleanText(value, { required = false, field = 'field' } = {}) {
  const s = String(value == null ? '' : value).trim();
  if (required && !s) {
    const err = new InputError('वीडियो का टॉपिक लिखो।', 'missing_topic');
    if (field === 'topic') throw err;
    throw new InputError(`${field} खाली है।`, 'invalid_input');
  }
  if (s.length > MAX_TEXT) throw new InputError(`ज़्यादा लंबा है (अधिकतम ${MAX_TEXT} अक्षर)।`, 'invalid_input');
  return s;
}

/**
 * Normalize and validate an "image" from the frontend.
 * Accepts base64 data (optionally with a data URI prefix).
 */
function cleanImage(img, index) {
  let raw = String(img?.data || '');
  const mime = raw.match(/^data:([a-z/]+);base64,/);
  let mimeType = img?.mimeType || '';
  if (mime) {
    mimeType = mime[1];
    raw = raw.slice(raw.indexOf(',') + 1);
  }
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    throw new InputError('सिर्फ JPG / PNG / WEBP फोटो डालो।', 'image_type_unsupported');
  }
  // Approximate decoded byte size from base64 length.
  const approxBytes = (raw.length * 3) / 4;
  if (approxBytes > MAX_IMAGE_BYTES) {
    throw new InputError(`फोटो बहुत बड़ी है (अधिकतम ${Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB)।`, 'image_too_large');
  }
  if (raw.length === 0) throw new InputError('फोटो का डेटा खाली है।', 'invalid_input');
  return { mimeType, data: raw };
}

export function cleanImages(images, max = MAX_IMAGES) {
  if (!Array.isArray(images) || images.length === 0) return [];
  if (images.length > Math.min(max, MAX_IMAGES)) {
    throw new InputError(`ज़्यादा फोटो मत डालो (अधिकतम ${Math.min(max, MAX_IMAGES)})।`, 'too_many_images', { max: Math.min(max, MAX_IMAGES) });
  }
  return images.map(cleanImage);
}

export function cleanGenerateBody(body = {}) {
  const feature = String(body.feature || '');
  if (!['seo', 'ideas', 'analysis'].includes(feature)) {
    throw new InputError('अमान्य कार्य (feature)।', 'invalid_input');
  }
  // Topic is required for SEO and analysis, optional for the ideas generator.
  const topic = cleanText(body.topic, { required: feature !== 'ideas', field: 'topic' });
  const audience = cleanText(body.audience || 'School students', { field: 'audience' });
  const kind = cleanText(body.kind || 'Explanation video', { field: 'kind' });
  const lang = cleanText(body.lang || 'Hindi', { field: 'lang' });
  const images = cleanImages(body.images, FEATURE_IMAGE_LIMITS[feature]);
  const day = Number.parseInt(body.day, 10);
  return {
    feature,
    topic,
    audience,
    kind,
    lang,
    images,
    day: Number.isNaN(day) ? 1 : Math.max(1, Math.min(28, day)),
  };
}

const ALLOWED_PROVIDERS = new Set(['gemini', 'openai', 'openrouter', 'groq', 'xai']);

export function cleanSettings(body = {}) {
  const provider = String(body.provider || '').trim();
  if (!ALLOWED_PROVIDERS.has(provider)) {
    throw new InputError('अमान्य provider।', 'invalid_input');
  }
  const apiKey = String(body.apiKey || '').trim();
  if (apiKey.length > 300) throw new InputError('API key बहुत लंबी है।', 'invalid_input');
  if (/\s/.test(apiKey)) throw new InputError('API key में स्पेस नहीं हो सकता।', 'invalid_input');
  const model = String(body.model || '').trim();
  if (model.length > 120) throw new InputError('Model नाम बहुत लंबा है।', 'invalid_input');
  return { provider, apiKey, model };
}

export function cleanVideosBody(videos) {
  if (!Array.isArray(videos)) throw new InputError('वीडियो की सूची सही नहीं है।', 'invalid_input');
  const MAXV = 500;
  if (videos.length > MAXV) throw new InputError(`ज़्यादा वीडियो (अधिकतम ${MAXV})।`, 'invalid_input');
  return videos.map((v) => ({
    id: cleanText(v.id, { field: 'id' }),
    title: cleanText(v.title, { required: true, field: 'title' }),
    topic: cleanText(v.topic || '', { field: 'topic' }),
    start: cleanText(v.start || '', { field: 'start' }),
    analysis: v.analysis || null,
  }));
}
