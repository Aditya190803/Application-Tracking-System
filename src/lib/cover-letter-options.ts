// Kept free of server imports: the cover letter page loads this in the browser.
export const TONE_OPTIONS = {
  professional: { label: 'Professional', wordCount: 300, paragraphs: 4 },
  friendly: { label: 'Friendly', wordCount: 250, paragraphs: 3 },
  enthusiastic: { label: 'Enthusiastic', wordCount: 350, paragraphs: 4 },
};

export const LENGTH_OPTIONS = {
  concise: { label: 'Concise', wordCount: 200, paragraphs: 3 },
  standard: { label: 'Standard', wordCount: 300, paragraphs: 4 },
  detailed: { label: 'Detailed', wordCount: 400, paragraphs: 5 },
};

export type CoverLetterTone = keyof typeof TONE_OPTIONS;
export type CoverLetterLength = keyof typeof LENGTH_OPTIONS;

const TONE_DESCRIPTIONS: Record<CoverLetterTone, string> = {
  professional: 'Formal and business-like',
  friendly: 'Warm and approachable',
  enthusiastic: 'Energetic and passionate',
};

const LENGTH_DESCRIPTIONS: Record<CoverLetterLength, string> = {
  concise: '~200 words',
  standard: '~300 words',
  detailed: '~400 words',
};

export const COVER_LETTER_TONE_UI_OPTIONS = (Object.keys(TONE_OPTIONS) as CoverLetterTone[]).map(
  (value) => ({
    value,
    label: TONE_OPTIONS[value].label,
    description: TONE_DESCRIPTIONS[value],
  }),
);

export const COVER_LETTER_LENGTH_UI_OPTIONS = (Object.keys(LENGTH_OPTIONS) as CoverLetterLength[]).map(
  (value) => ({
    value,
    label: LENGTH_OPTIONS[value].label,
    description: LENGTH_DESCRIPTIONS[value],
  }),
);

export function isValidCoverLetterTone(tone: string): tone is CoverLetterTone {
  return Object.hasOwn(TONE_OPTIONS, tone);
}

export function isValidCoverLetterLength(length: string): length is CoverLetterLength {
  return Object.hasOwn(LENGTH_OPTIONS, length);
}
