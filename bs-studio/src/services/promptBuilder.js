/**
 * Builds the prompts for each feature. Kept separately so they are
 * unit-testable and centralized.
 */

const CHANNEL =
  'the Indian education channel "Smart Bihar Study" (essays and study help for kids and school students in Hindi)';

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Title/tag/hashtag/description SEO generator.
 */
export function buildSeoPrompt({ topic, audience, kind, lang, images }) {
  const parts = [];
  parts.push(
    `You are a YouTube SEO expert for ${CHANNEL}.`,
    `Video topic: "${topic}".`,
    `Target audience: ${audience}. Format: ${kind}. Output language: ${lang}.`,
  );
  if (images.length) {
    parts.push('Photos are attached (scene, thumbnail or study material from the video): use what is visible so titles and tags match the video.');
  }
  parts.push(
    'Return ONLY JSON with this exact shape:',
    '{"titles":["10 titles, best first"],"tags":["searchable tags"],"hashtags":["2 hashtags"],"description":"a ready description in the output language"}',
  );
  return { system: 'You always respond with valid JSON only.', prompt: parts.join('\n') };
}

/**
 * Video idea generator with streaming-friendly incremental output.
 */
export function buildIdeasPrompt({ topic, audience, kind, images }) {
  const parts = [];
  parts.push(
    `You are a YouTube growth strategist for ${CHANNEL}.`,
    `Today's date is ${today()}.`,
    `Audience: ${audience}. Format: ${kind}.`,
  );
  if (topic.trim()) parts.push(`Base idea/topic: "${topic}".`);
  if (images.length) parts.push('Attached photos may contain study material; use what is visible.');
  parts.push(
    'Return ONLY JSON: {"ideas":[{"topic":"a short video title","angle":"why it will work in one line"}]} with 8-10 ideas.',
  );
  return { system: 'You always respond with valid JSON only.', prompt: parts.join('\n') };
}

/**
 * Analytics screenshot analysis prompt.
 */
export function buildAnalysisPrompt({ title, topic, day }) {
  const prompt =
    `You are a YouTube growth coach for ${CHANNEL}. The attached images are YouTube Studio ` +
    `analytics screenshots for this video: "${title}" (topic: ${topic || 'n/a'}), taken ${Math.max(1, day)} days after publishing.\n` +
    `Read the numbers that are really visible (views, impressions, CTR, average view duration, retention, traffic sources, subscribers, audience age/place). ` +
    `Never invent a number; if something is not visible, say so.\n` +
    `Write in very simple Devanagari Hindi with short sentences (words like CTR, views, thumbnail may stay in English). Be honest and practical; do not promise rank or views.\n` +
    `Return ONLY JSON: {"summary":"3-4 simple lines on how the video did","numbers":[{"label":"Views","value":"..."}],"good":["..."],"problems":["..."],"actions":["5 concrete steps for THIS video: title, thumbnail, first 5 seconds, description, pinned comment"],"next":["3 next video ideas, each with a short title"],"tip":"one upload-time or series tip"}`;
  return { system: 'You always respond with valid JSON only.', prompt };
}
