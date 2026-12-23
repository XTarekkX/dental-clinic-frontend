/**
 * Shared form and control styles — one spacing scale, one motion language,
 * one visual language for every field and button in the app.
 *
 * Import these instead of repeating the class string in each form.
 *
 * Colour roles: brand teal = interactive, clay = destructive/error.
 *
 * Motion: every control responds on pointer-down, not on release —
 * press = 0.97 scale + a shade shift over 120ms on the iOS ease-out
 * curve. Focus comes from the global `:focus-visible` outline in
 * index.css; never add `focus:outline-none` to a button.
 */

/** Field label above the control. Never use placeholders as labels. */
export const labelClassName = 'mb-2 block text-sm font-medium text-slate-700'

/** Text input, textarea and native select. */
export const inputClassName =
  'w-full rounded-lg border border-slate-400 bg-white px-3 py-3 text-sm text-slate-900 placeholder:text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600'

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

/* --- Buttons ------------------------------------------------------------- */

/** Press-response motion shared by every button: instant pointer-down
 *  feedback on the fluid ease-out curve. */
export const buttonMotionClassName =
  'transition-[background-color,border-color,color,transform] duration-fast ease-fluid active:scale-[0.97]'

/** Every button: gap for optional icons, one radius, one focus treatment. */
const buttonBase = `inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ${buttonMotionClassName} disabled:cursor-not-allowed disabled:opacity-70`

/** Two sizes only: `default` for actions and footers, `compact` for dense
 *  chrome (table rows, card headers, empty states). */
export const primaryButtonClassName = `${buttonBase} px-5 py-3 bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800`
export const secondaryButtonClassName = `${buttonBase} px-5 py-3 border border-slate-400 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100`
export const dangerButtonClassName = `${buttonBase} px-5 py-3 bg-clay-600 text-white hover:bg-clay-700 active:bg-clay-800`
export const ghostButtonClassName = `${buttonBase} px-5 py-3 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100`

export const primaryCompactButtonClassName = `${buttonBase} px-4 py-2 bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800`
export const secondaryCompactButtonClassName = `${buttonBase} px-4 py-2 border border-slate-400 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100`
export const dangerCompactButtonClassName = `${buttonBase} px-4 py-2 bg-clay-600 text-white hover:bg-clay-700 active:bg-clay-800`
export const ghostCompactButtonClassName = `${buttonBase} px-4 py-2 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 active:bg-slate-100`

/** Legacy alias — the primary action at the default size. */
export const submitButtonClassName = primaryButtonClassName

/** Icon-only button (40px target) with a hairline — row and toolbar chrome. */
export const iconButtonClassName = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 ${buttonMotionClassName} hover:bg-slate-50 hover:text-slate-700 active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50`

/** Icon-only button without a border — modal close, ghost chrome. */
export const iconBareButtonClassName = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 ${buttonMotionClassName} hover:bg-slate-100 hover:text-slate-700 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50`
