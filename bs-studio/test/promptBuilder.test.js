import { describe, it, expect } from 'vitest';
import {
  buildSeoPrompt,
  buildIdeasPrompt,
  buildAnalysisPrompt,
} from '../src/services/promptBuilder.js';

describe('buildSeoPrompt', () => {
  it('includes the topic, audience, format and language', () => {
    const { prompt } = buildSeoPrompt({
      topic: 'बिहार का इतिहास',
      audience: 'School students',
      kind: 'Essay video',
      lang: 'Hindi',
      images: [],
    });
    expect(prompt).toContain('बिहार का इतिहास');
    expect(prompt).toContain('School students');
    expect(prompt).toContain('Essay video');
    expect(prompt).toContain('Hindi');
  });

  it('does not mention images when none are attached', () => {
    const { prompt } = buildSeoPrompt({ topic: 'X', audience: 'A', kind: 'K', lang: 'L', images: [] });
    expect(prompt).not.toMatch(/attached/i);
  });

  it('mentions images when they are attached', () => {
    const { prompt } = buildSeoPrompt({
      topic: 'X', audience: 'A', kind: 'K', lang: 'L', images: [{ mimeType: 'image/jpeg', data: 'aGk=' }],
    });
    expect(prompt).toMatch(/attached/i);
  });
});

describe('buildIdeasPrompt', () => {
  it('returns a JSON-shape instruction with ideas key', () => {
    const { prompt } = buildIdeasPrompt({ topic: 'गणित', audience: 'A', kind: 'K', images: [] });
    expect(prompt).toContain('"ideas"');
    expect(prompt).toContain('गणित');
  });
});

describe('buildAnalysisPrompt', () => {
  it('instructs not to invent numbers', () => {
    const { prompt } = buildAnalysisPrompt({ title: 'V', topic: 'T', day: 4 });
    expect(prompt).toMatch(/Never invent a number/i);
    expect(prompt).toContain('4 days after publishing');
  });
});
