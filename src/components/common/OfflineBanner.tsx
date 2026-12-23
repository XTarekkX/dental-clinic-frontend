import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { RefreshCw, WifiOff } from 'lucide-react'
import { toAppError } from '../../utils/apiErrors'

export function OfflineBanner() {
  const queryClient = useQueryClient()
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine)
  const [networkFailure, setNetworkFailure] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const goOffline = () => setIsOffline(true)
    const goOnline = () => {
      setIsOffline(false)
      setNetworkFailure(false)
    }

    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  useEffect(() => {
    return queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== 'updated') return
      if (event.query.state.status !== 'error') return
      const error = event.query.state.error
      if (toAppError(error).status === null) setNetworkFailure(true)
    })
  }, [queryClient])

  const visible = isOffline || networkFailure

  const retry = async () => {
    setIsRetrying(true)
    await queryClient.refetchQueries({ type: 'active' })
    setIsRetrying(false)
    if (navigator.onLine) setNetworkFailure(false)
  }

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          role="status"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={
            reduceMotion
              ? { duration: 0.15 }
              : { type: 'spring', bounce: 0, duration: 0.25 }
          }
          className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lift"
        >
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>
              {isOffline
                ? 'You are offline. Saved work stays here until the connection returns.'
                : 'The server could not be reached. Check the connection and try again.'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void retry()}
            disabled={isRetrying || isOffline}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-medium text-white transition-[background-color,transform] duration-fast ease-fluid hover:bg-amber-700 active:scale-[0.97] active:bg-amber-800 disabled:opacity-60"
          >
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? 'Retrying...' : 'Retry'}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
