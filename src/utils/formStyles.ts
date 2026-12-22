/**
 * Shared form control styles (one spacing scale, one visual language for
 * every field).
 *
 * Import these instead of repeating the class string in each form.
 *
 * Colour roles: brand teal = interactive, clay = destructive/error.
 */

/** Field label above the control. Never use placeholders as labels. */
export const labelClassName = 'mb-2 block text-sm font-medium text-slate-700'

/** Text input, textarea and native select. */
export const inputClassName =
  'w-full rounded-lg border border-slate-400 bg-white px-3 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500'

/** Surface for a standalone KPI/number block: a background shift against the
 *  page, not a card — no border, no grouping chrome. Same control radius as
 *  every panel on the page. */
export const statSurfaceClassName =
  'rounded-lg bg-white px-4 py-4 shadow-[0_1px_2px_rgba(35,33,25,0.05)]'

/** Inline error text below a control. */
export const errorTextClassName = 'mt-2 text-xs text-clay-700'

/** Wrapper for a single labelled field. */
export const fieldClassName = 'min-w-0'

/** Modal form footer with actions aligned to the end. */
export const formFooterClassName =
  'flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6'

/** Primary submit button. */
export const submitButtonClassName =
  'inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70'

/** Secondary/neutral button. */
export const secondaryButtonClassName =
  'inline-flex items-center justify-center rounded-lg border border-slate-400 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70'

/** Destructive button (confirm dialogs, isolated from safe actions). */
export const dangerButtonClassName =
  'inline-flex items-center justify-center rounded-lg bg-clay-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-clay-700 disabled:cursor-not-allowed disabled:opacity-70'
