'use client';

import {
  COVER_LETTER_LENGTH_UI_OPTIONS,
  COVER_LETTER_TONE_UI_OPTIONS,
  type CoverLetterLength,
  type CoverLetterTone,
} from '@/lib/cover-letter-options';

interface CoverLetterPreferencesPanelProps {
  tone: CoverLetterTone;
  length: CoverLetterLength;
  onToneChange: (tone: CoverLetterTone) => void;
  onLengthChange: (length: CoverLetterLength) => void;
  onDraftTouch: () => void;
}

export function CoverLetterPreferencesPanel({
  tone,
  length,
  onToneChange,
  onLengthChange,
  onDraftTouch,
}: CoverLetterPreferencesPanelProps) {
  return (
    <section className="relative z-10 rounded-xl border border-border bg-card p-6 sm:p-8">
      <h2 className="mb-6 text-lg font-semibold text-foreground">Preferences</h2>

      <div className="space-y-6">
        <div>
          <p id="cover-letter-tone" className="mb-2 text-[15px] font-semibold text-foreground">Tone</p>
          <div role="group" aria-labelledby="cover-letter-tone" className="grid grid-cols-1 gap-2">
            {COVER_LETTER_TONE_UI_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={tone === option.value}
                onClick={() => {
                  onDraftTouch();
                  onToneChange(option.value);
                }}
                className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-all ${
                  tone === option.value
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-foreground'
                }`}
              >
                {option.label}
                <span
                  className={`mt-0.5 block text-xs font-medium opacity-75 ${
                    tone === option.value ? 'text-primary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p id="cover-letter-length" className="mb-2 text-[15px] font-semibold text-foreground">Length</p>
          <div role="group" aria-labelledby="cover-letter-length" className="grid grid-cols-1 gap-2">
            {COVER_LETTER_LENGTH_UI_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={length === option.value}
                onClick={() => {
                  onDraftTouch();
                  onLengthChange(option.value);
                }}
                className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-all ${
                  length === option.value
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-foreground'
                }`}
              >
                {option.label}
                <span
                  className={`mt-0.5 block text-xs font-medium opacity-75 ${
                    length === option.value ? 'text-primary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
