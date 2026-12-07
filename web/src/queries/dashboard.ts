import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'

import { loadDashboard } from '@src/api/dashboard'
import type { IDashboard } from '@src/types/dashboard'

const DASHBOARD_QUERY_KEY: string = 'service-usage'

export function useDashboard(service: string | null): UseQueryResult<IDashboard> {
  return useQuery({
    queryKey:        [DASHBOARD_QUERY_KEY, service],
    queryFn:         ({ signal }: { signal: AbortSignal }): Promise<IDashboard> => loadDashboard(service, signal),
    placeholderData: keepPreviousData,
  })
}
