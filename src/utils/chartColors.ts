/**
 * Shared chart palette: one accent (the clinic teal) plus neutral slate
 * steps. Colour never carries meaning on its own — every series keeps its
 * text label (guideline §2).
 */

/** The one accent: the thing that matters in a chart. */
export const CHART_ACCENT = '#059669'

/** Neutral steps, light to dark, for everything that is not the accent. */
export const CHART_NEUTRAL = ['#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b']

/** Kept for callers that need a generic sequence; index 0 is the accent. */
export const CHART_COLORS = [CHART_ACCENT, ...CHART_NEUTRAL]

/**
 * Invoice status slice colours: Paid leads in the accent, the other
 * statuses sit in neutral steps so the donut reads as one quiet ring.
 */
export const INVOICE_STATUS_COLORS: Record<string, string> = {
  Draft: '#e2e8f0',
  Issued: '#cbd5e1',
  Partial: '#94a3b8',
  Paid: CHART_ACCENT,
  Cancelled: '#64748b',
}

/** Neutral grid colour so charts stay focused on the data (guideline §2). */
export const CHART_GRID_COLOR = '#e2e8f0'

/** Axis/tick colour — slate-500, readable on white. */
export const CHART_AXIS_COLOR = '#64748b'

/** Figures on axes use the mono stack so columns of numbers line up. */
export const CHART_TICK_STYLE = {
  fontSize: 12,
  fill: CHART_AXIS_COLOR,
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
} as const
