import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { useToast } from '../../core/toast/toastContext'
import { awaitReadModel } from './consistency'
import type { ConsistencyCheck } from './consistency'

// После мутации ждём, пока read-модель отразит изменение, и только затем
// обновляем кэш. Если за отведённое время не сошлось — обновляем всё равно и предупреждаем
export function useSyncAfterMutation<R extends string>(
  invalidate: (queryClient: QueryClient, resource: R) => void,
) {
  const toast = useToast()
  const queryClient = useQueryClient()
  return useCallback(
    (resources: readonly R[], check: ConsistencyCheck) => {
      void (async () => {
        const consistent = await awaitReadModel(check)
        for (const resource of resources) invalidate(queryClient, resource)
        if (!consistent) {
          toast.info('Данные обновляются с задержкой', {
            description: 'Список может отставать от изменений — обновите страницу через несколько секунд.',
          })
        }
      })()
    },
    [toast, queryClient, invalidate],
  )
}
