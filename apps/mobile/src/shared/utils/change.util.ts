import type { TokenName } from '@budget/tokens/palette'
import type { Delta } from '@budget/domain/types/report.type'

export interface Change {
  text: string
  tone: Extract<TokenName, 'expense' | 'income' | 'muted-foreground'>
  /** There was something to compare with, so "vs last Period" makes sense. */
  compared: boolean
}

// U+FE0E asks for the plain character: iOS draws these arrows as emoji.
const MARKS = {
  list: ['▲', '▼'],
  total: ['↗\uFE0E', '↘\uFE0E'],
} as const

/**
 * How spending changed since the window before, e.g. "▲ 12%". More is bad, so
 * it takes the expense colour, and less takes income's. `style` picks the
 * marks: small triangles in lists, arrows beside a big total.
 */
export function spendingChange(
  delta: Delta | undefined,
  style: keyof typeof MARKS = 'list',
): Change {
  if (!delta || delta.deltaPercent === null) {
    const isNew = !!delta && delta.currentCents > 0
    return {
      text: isNew ? 'New' : '—',
      tone: 'muted-foreground',
      compared: false,
    }
  }
  const percent = Math.round(delta.deltaPercent * 100)
  const [up, down] = MARKS[style]
  return {
    // No arrow when it came out the same.
    text:
      percent === 0 ? '0%' : `${percent > 0 ? up : down} ${Math.abs(percent)}%`,
    tone: changeTone(percent),
    compared: true,
  }
}

function changeTone(percent: number): Change['tone'] {
  if (percent === 0) return 'muted-foreground'
  return percent > 0 ? 'expense' : 'income'
}

export const CHANGE_CLASS: Record<Change['tone'], string> = {
  expense: 'text-expense',
  income: 'text-income',
  'muted-foreground': 'text-muted-foreground',
}
