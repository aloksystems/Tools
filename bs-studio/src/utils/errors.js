/**
 * Central error types + user-facing (Hindi-first) messages.
 * The frontend renders `message` directly; HTTP status drives state.
 */
export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export class InputError extends AppError {
  constructor(message = 'Invalid request.', code = 'invalid_input') {
    super(400, code, message);
  }
}

export class ProviderError extends AppError {
  constructor(code, message) {
    super(502, code, message);
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'थोड़ी देर रुककर फिर कोशिश करो।') {
    super(429, 'rate_limited', message);
  }
}

const USER_MESSAGES = {
  invalid_input: 'इनपुट सही नहीं है। फिर से कोशिश करो।',
  missing_topic: 'वीडियो का टॉपिक लिखो।',
  too_many_images: 'ज़्यादा फोटो मत डालो (अधिकतम {{max}})।',
  image_too_large: 'फोटो बहुत बड़ी है (अधिकतम {{max}} MB)।',
  image_type_unsupported: 'सिर्फ JPG / PNG / WEBP फोटो डालो।',
  ai_not_configured: 'AI अभी सेट नहीं है। सर्वर पर API key डालो।',
  ai_error: 'AI से जवाब नहीं मिला। फिर से कोशिश करो।',
  ai_parse_error: 'जवाब अधूरा रह गया। एक बार फिर दबाओ।',
  ai_safety: 'AI ने इसको बनाने से मना कर दिया। टॉपिक बदलकर फिर कोशिश करो।',
  rate_limited: 'थोड़ी देर रुककर फिर कोशिश करो।',
  not_found: 'सामग्री नहीं मिली।',
  internal: 'कुछ गड़बड़ हो गई। फिर से कोशिश करो।',
};

/** Map a code to a friendly Hindi message, applying placeholders. */
export function userMessage(code, vars = {}) {
  const tpl = USER_MESSAGES[code] || USER_MESSAGES.internal;
  return tpl.replace(/{{(\w+)}}/g, (_, k) => (k in vars ? String(vars[k]) : ''));
}

/** Normalize an unknown thrown error into an AppError. */
export function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err && typeof err === 'object' && err.status) {
    return new AppError(err.status, err.code || 'internal', err.message || userMessage('internal'));
  }
  // Map common provider failure reasons.
  if (err && err.cause && err.cause.code) {
    const c = err.cause.code;
    if (c === 'SAFETY') return new AppError(422, 'ai_safety', userMessage('ai_safety'));
    if (c === 'EMPTY' || c === 'INVALID_JSON') return new ProviderError('ai_parse_error', userMessage('ai_parse_error'));
    if (c === 'NOT_CONFIGURED') return new AppError(503, 'ai_not_configured', userMessage('ai_not_configured'));
  }
  return new AppError(500, 'internal', userMessage('internal'));
}
