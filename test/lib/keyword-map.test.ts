import { describe, expect, it } from 'vitest'

import { countKeywords, markText, toBlocks, toKeywords } from '@/lib/keyword-map'

const labels = (text: string, matched: string[], missing: string[] = []) =>
  markText(text, toKeywords(matched, missing))
    .filter((segment) => segment.keyword)
    .map((segment) => segment.text)

describe('markText', () => {
  it('finds whole words in any case, singular or plural', () => {
    expect(labels('Write tests, then test again. Testing counts.', ['Tests'])).toEqual(['tests', 'test'])
    expect(labels('A design-system for all', ['Design systems'])).toEqual(['design-system'])
  })

  it('tells similar names apart', () => {
    expect(labels('JavaScript and Java', ['Java'])).toEqual(['Java'])
    expect(labels('C++ and C# but also C.', ['C'])).toEqual(['C'])
    expect(labels('Go is fun. We go fast.', ['Go'])).toEqual(['Go'])
    expect(labels('Built on Next.js.', ['Next.js'])).toEqual(['Next.js'])
  })

  it('keeps every character and prefers the longer keyword', () => {
    const text = 'React Native apps, then React.'
    const segments = markText(text, toKeywords(['React', 'React Native'], []))
    expect(segments.map((segment) => segment.text).join('')).toBe(text)
    expect(segments.filter((segment) => segment.keyword).map((segment) => segment.text)).toEqual(['React Native', 'React'])
  })

  it('survives keywords with symbols and empty keywords', () => {
    expect(labels('Uses C++ (17) and .NET', ['C++ (modern)', '.NET', ' ', '()'])).toEqual(['C++', '.NET'])
  })
})

describe('toKeywords', () => {
  it('drops repeats, and a missing keyword wins over a covered one', () => {
    const keywords = toKeywords(['React', 'react', 'Git'], ['git'])
    expect(keywords.map(({ label, status }) => [label, status])).toEqual([['git', 'missing'], ['React', 'covered']])
  })
})

describe('toBlocks', () => {
  it('reads headings, bullets and dated rows', () => {
    const blocks = toBlocks('Asha Rao\nPune\n\nExperience\nLumen Pay\t2023 to now\nEngineer\n• Built it\n  and shipped it.\n')
    expect(blocks.map((block) => block.kind)).toEqual(['title', 'meta', 'heading', 'row', 'sub', 'item'])
    expect(blocks[3]).toMatchObject({ text: 'Lumen Pay', aside: '2023 to now' })
    expect(blocks[5].text).toBe('Built it and shipped it.')
  })

  it('counts keywords across blocks', () => {
    const keywords = toKeywords(['React'], [])
    expect(countKeywords(toBlocks('Role\n\nReact here.\nReact there.'), keywords).get('k0')).toBe(2)
  })
})
