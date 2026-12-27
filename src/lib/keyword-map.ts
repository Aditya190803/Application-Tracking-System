/**
 * Finds a scan's keywords in the job posting and in the resume, so the two can
 * be shown side by side. Works on the text the app already stores.
 */

export type KeywordStatus = 'covered' | 'missing'

export interface Keyword {
  id: string
  label: string
  status: KeywordStatus
}

export interface Segment {
  text: string
  keyword?: Keyword
}

export type BlockKind = 'title' | 'meta' | 'heading' | 'row' | 'sub' | 'item' | 'text'

export interface Block {
  kind: BlockKind
  text: string
  /** The right-hand part of a row, such as the dates of a job. */
  aside?: string
}

const BULLET = /^\s*(?:[•·●▪◦‣*–-])\s+/

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Matches a keyword as a whole word, in any case, singular or plural, spaced or hyphenated. */
export function keywordPattern(label: string): RegExp | null {
  const words = label
    .replace(/\(.*?\)/g, ' ')
    .trim()
    .split(/[\s\-_/]+/)
    .filter(Boolean)
  if (words.length === 0) return null

  const last = words.length - 1
  const source = words
    .map((word, index) => {
      const plural = index === last && word.length > 3 && /[^s]s$/i.test(word)
      const stem = escapeRegExp(plural ? word.slice(0, -1) : word)
      return index === last && /[a-z]$/i.test(word) ? `${stem}s?` : stem
    })
    .join('[\\s\\-_/]+')

  // One- and two-letter names such as Go, R or AI keep their case, so "go" the verb is left alone.
  const flags = words.join('').length <= 2 ? 'gu' : 'giu'
  return new RegExp(`(?<![\\p{L}\\p{N}])${source}(?![\\p{L}\\p{N}+#])`, flags)
}

export function toKeywords(matched: string[], missing: string[]): Keyword[] {
  const seen = new Set<string>()
  const keywords: Keyword[] = []
  const add = (labels: string[], status: KeywordStatus) => {
    for (const raw of labels) {
      const label = raw.trim()
      const key = label.toLowerCase()
      if (!label || seen.has(key)) continue
      seen.add(key)
      keywords.push({ id: `k${keywords.length}`, label, status })
    }
  }
  add(missing, 'missing')
  add(matched, 'covered')
  return keywords
}

/** Splits text into plain and keyword parts. Where two keywords overlap, the longer one wins. */
export function markText(text: string, keywords: Keyword[]): Segment[] {
  const hits: { start: number; end: number; keyword: Keyword }[] = []
  for (const keyword of keywords) {
    const pattern = keywordPattern(keyword.label)
    if (!pattern) continue
    for (const match of text.matchAll(pattern)) {
      hits.push({ start: match.index, end: match.index + match[0].length, keyword })
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end)

  const segments: Segment[] = []
  let position = 0
  for (const hit of hits) {
    if (hit.start < position) continue
    if (hit.start > position) segments.push({ text: text.slice(position, hit.start) })
    segments.push({ text: text.slice(hit.start, hit.end), keyword: hit.keyword })
    position = hit.end
  }
  if (position < text.length) segments.push({ text: text.slice(position) })
  return segments
}

/** How often each keyword appears, by keyword id. */
export function countKeywords(blocks: Block[], keywords: Keyword[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const block of blocks) {
    for (const { keyword } of markText(block.text, keywords)) {
      if (keyword) counts.set(keyword.id, (counts.get(keyword.id) ?? 0) + 1)
    }
  }
  return counts
}

const isShort = (line: string, max = 60) => line.length <= max && !/[.;,]$/.test(line)

/** Reads plain text, as pasted or taken from a PDF, into simple blocks. */
export function toBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map((line) => line.trimEnd())
  const blocks: Block[] = []
  let afterGap = true

  lines.forEach((line, index) => {
    const content = line.trim()
    if (!content) {
      afterGap = true
      return
    }

    const previous = blocks.at(-1)
    const [main, ...rest] = content.split(/\t+/)

    if (BULLET.test(line)) {
      blocks.push({ kind: 'item', text: content.replace(BULLET, '') })
    } else if (!previous && isShort(content)) {
      blocks.push({ kind: 'title', text: content })
    } else if (previous?.kind === 'title' && !afterGap) {
      blocks.push({ kind: 'meta', text: content.replace(/\t+/g, '  ') })
    } else if (rest.length > 0 && isShort(content, 90)) {
      blocks.push({ kind: 'row', text: main, aside: rest.join(' ') })
    } else if (previous?.kind === 'row' && !afterGap && isShort(content)) {
      blocks.push({ kind: 'sub', text: content })
    } else if (isShort(content, 45) && ((afterGap && lines[index + 1]?.trim()) || /:$/.test(content))) {
      blocks.push({ kind: 'heading', text: content.replace(/:$/, '') })
    } else if (!afterGap && previous && /^(item|text)$/.test(previous.kind) && /^[a-z(]/.test(content)) {
      // A sentence that a PDF broke over two lines
      previous.text += ` ${content}`
    } else {
      blocks.push({ kind: 'text', text: content })
    }
    afterGap = false
  })

  return blocks
}
