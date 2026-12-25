import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

/** Pull to refresh: refetch every query the screens on show are using. */
export function usePullToRefresh() {
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = () => {
    setRefreshing(true)
    void queryClient
      .refetchQueries({ type: 'active' })
      .finally(() => setRefreshing(false))
  }

  return { refreshing, onRefresh }
}
