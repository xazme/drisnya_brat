import { useState } from 'react'

export interface CursorPager {
  cursor: string | undefined
  page: number
  maxPage: number
  canPrev: boolean
  goFirst: () => void
  goPrev: () => void
  goNext: (nextCursor: string | null | undefined) => void
  goToPage: (page: number) => void
}

interface CursorState {
  cursors: (string | undefined)[]
  index: number
}

// Курсорная навигация API не возвращает предыдущий курсор — храним стек сами.
// Уже открытые страницы остаются доступными для выбора, пока не сменились фильтры
export function useCursorStack(): CursorPager {
  const [state, setState] = useState<CursorState>({ cursors: [undefined], index: 0 })
  const { cursors, index } = state

  return {
    cursor: cursors[index],
    page: index + 1,
    maxPage: cursors.length,
    canPrev: index > 0,
    goFirst: () => setState((prev) => (prev.index === 0 ? prev : { ...prev, index: 0 })),
    goPrev: () => setState((prev) => (prev.index === 0 ? prev : { ...prev, index: prev.index - 1 })),
    goNext: (nextCursor) => {
      if (!nextCursor) return
      setState((prev) => {
        const nextIndex = prev.index + 1
        const nextCursors = [...prev.cursors]
        if (nextIndex < nextCursors.length) {
          if (nextCursors[nextIndex] === nextCursor) return { ...prev, index: nextIndex }
          nextCursors[nextIndex] = nextCursor
          nextCursors.length = nextIndex + 1
        } else {
          nextCursors.push(nextCursor)
        }
        return { cursors: nextCursors, index: nextIndex }
      })
    },
    goToPage: (pageNumber) =>
      setState((prev) => {
        const nextIndex = Math.max(0, Math.min(pageNumber - 1, prev.cursors.length - 1))
        return nextIndex === prev.index ? prev : { ...prev, index: nextIndex }
      }),
  }
}
