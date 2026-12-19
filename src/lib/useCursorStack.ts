import { useState } from 'react'

export interface CursorPager {
  cursor: string | undefined
  page: number
  canPrev: boolean
  goPrev: () => void
  goNext: (nextCursor: string | null | undefined) => void
}

// Курсорная навигация API не возвращает предыдущий курсор — храним стек сами,
// чтобы «Назад» возвращал на просмотренную страницу
export function useCursorStack(): CursorPager {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined])
  return {
    cursor: cursors[cursors.length - 1],
    page: cursors.length,
    canPrev: cursors.length > 1,
    goPrev: () => setCursors((stack) => stack.slice(0, -1)),
    goNext: (nextCursor: string | null | undefined) => setCursors((stack) => [...stack, nextCursor ?? undefined]),
  }
}
