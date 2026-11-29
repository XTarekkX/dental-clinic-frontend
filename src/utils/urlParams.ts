/** Read a page number from the URL, ignoring invalid or negative values. */
export const parsePageParam = (value: string | null): number => {
  if (!value) return 0
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0
}

/** Keep the URL tidy by omitting page 0. */
export const setPageParam = (params: URLSearchParams, page: number) => {
  if (page > 0) params.set('page', String(page))
  else params.delete('page')
}

/** Accept only ISO yyyy-mm-dd values from the URL. */
export const parseDateParam = (
  value: string | null,
  fallback: string,
): string => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return fallback
  const parsed = new Date(`${value}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? fallback : value
}
