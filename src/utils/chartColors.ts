/**
 * Shared chart palette: one accent (the clinic teal) plus warm neutral
 * steps. Colour never carries meaning on its own — every series keeps its
 * text label.
 */

/** The one accent: the thing that matters in a chart. */
export const CHART_ACCENT = '#008372'

/** Neutral steps, light to dark, for everything that is not the accent. */
export const CHART_NEUTRAL = ['#E4E1DB', '#D0CCC4', '#9C978D', '#79746B']

/** Kept for callers that need a generic sequence; index 0 is the accent. */
export const CHART_COLORS = [CHART_ACCENT, ...CHART_NEUTRAL]

/**
 * Invoice status slice colours: Paid leads in the accent, Cancelled takes
 * the clay signal, the remaining statuses sit in neutral steps so the
 * donut reads as one quiet ring with two meaningful breaks.
 */
export const INVOICE_STATUS_COLORS: Record<string, string> = {
  Draft: '#E4E1DB',
  Issued: '#D0CCC4',
  Partial: '#9C978D',
  Paid: CHART_ACCENT,
  Cancelled: '#A44C38',
}

/** Neutral grid colour so charts stay focused on the data. */
export const CHART_GRID_COLOR = '#E4E1DB'

/** Axis/tick colour — warm mid grey, readable on porcelain. */
export const CHART_AXIS_COLOR = '#79746B'

/** Figures on axes follow the UI face and line up in columns. */
export const CHART_TICK_STYLE = {
  fontSize: 12,
  fill: CHART_AXIS_COLOR,
  fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif',
} as const
