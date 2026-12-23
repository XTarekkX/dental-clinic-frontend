import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'

interface DataFreshnessProps {
  updatedAt: number | null
  onRefresh: () => void
  isRefreshing?: boolean
}

const describeAge = (updatedAt: number | null) => {
  if (!updatedAt) return 'Waiting for first update'
  const seconds = Math.max(0, Math.round((Date.now() - updatedAt) / 1000))
  if (seconds < 45) return 'Updated just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `Updated ${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Updated ${hours} hr ago`
  return `Updated ${Math.round(hours / 24)} d ago`
}

export function DataFreshness({
  updatedAt,
  onRefresh,
  isRefreshing = false,
}: DataFreshnessProps) {
  const [, tick] = useState(0)

  useEffect(() => {
    if (!updatedAt) return
    const timer = window.setInterval(() => tick((value) => value + 1), 30_000)
    return () => window.clearInterval(timer)
  }, [updatedAt])

  return (
    <div className="inline-flex items-center gap-2 text-xs text-slate-600">
      <span>{describeAge(updatedAt)}</span>
      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        title={isRefreshing ? 'Refreshing data...' : 'Refresh data'}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-400 bg-white px-3 text-xs font-medium text-slate-600 transition-[background-color,transform] duration-fast ease-fluid hover:bg-slate-50 active:scale-[0.97] active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RefreshCw
          aria-hidden="true"
          className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
        />
        {isRefreshing ? 'Refreshing...' : 'Refresh'}
      </button>
    </div>
  )
}
