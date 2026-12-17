import { useCallback, useSyncExternalStore } from 'react'

/**
 * Tracks a CSS media query. The server snapshot is `false`, so anything that
 * prerenders sees the mobile branch; components that only mount after a user
 * action (like the contact dialog) read the real value on their first render.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
