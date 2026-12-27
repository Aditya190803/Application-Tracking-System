import type { KeywordStatus } from '@/lib/keyword-map'

/** One joined pair: a keyword in the posting and the place on the right that answers it. */
export interface Ribbon {
  id: string
  keywordId: string
  status: KeywordStatus
  path: string
  /** The small ticks where the ribbon meets each page. */
  ticks: string
}

interface End {
  y: number
  half: number
  visible: boolean
}

const HALF = 9
const TICK = 3

/** Where a mark sits next to the page's edge. A mark scrolled out of view rests at the page's top or bottom. */
function edge(mark: Element, root: DOMRect): End {
  const rect = mark.getBoundingClientRect()
  const view = mark.closest('[data-scroll]')?.getBoundingClientRect()
  const centre = rect.top + rect.height / 2
  if (!view || (centre >= view.top && centre <= view.bottom)) {
    return { y: centre - root.top, half: HALF, visible: true }
  }
  return { y: (centre < view.top ? view.top + 2 : view.bottom - 2) - root.top, half: 1.5, visible: false }
}

const round = (value: number) => Math.round(value * 10) / 10

/**
 * Reads the two pages inside `root` and returns the ribbons between them.
 * Returns none when the pages are stacked, as they are on a phone.
 */
export function measureRibbons(root: HTMLElement): Ribbon[] {
  const left = root.querySelector('[data-page="posting"]')
  const right = root.querySelector('[data-page="resume"]')
  if (!left || !right) return []

  const box = root.getBoundingClientRect()
  const x1 = round(left.getBoundingClientRect().right - box.left)
  const x2 = round(right.getBoundingClientRect().left - box.left)
  if (x2 - x1 < 40) return []

  const middle = round((x1 + x2) / 2)
  const ribbons: Ribbon[] = []

  left.querySelectorAll<HTMLElement>('mark[data-keyword]').forEach((mark, index) => {
    const keywordId = mark.dataset.keyword ?? ''
    const target = right.querySelector(`[data-target="${keywordId}"]`)
    if (!target) return

    const from = edge(mark, box)
    const to = edge(target, box)
    if (!from.visible && !to.visible) return

    const [a, b] = [round(from.y - from.half), round(from.y + from.half)]
    const [c, d] = [round(to.y - to.half), round(to.y + to.half)]
    ribbons.push({
      id: `${keywordId}-${index}`,
      keywordId,
      status: mark.dataset.status === 'missing' ? 'missing' : 'covered',
      path: `M${x1} ${a}C${middle} ${a} ${middle} ${c} ${x2} ${c}V${d}C${middle} ${d} ${middle} ${b} ${x1} ${b}Z`,
      ticks: `M${x1 - TICK} ${a}h${TICK}V${b}h-${TICK}zM${x2} ${c}h${TICK}V${d}h-${TICK}z`,
    })
  })

  return ribbons
}
