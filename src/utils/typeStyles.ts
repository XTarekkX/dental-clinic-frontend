/**
 * Typographic roles. The serif is spent deliberately: page titles, the
 * sign-in headline and KPI figures. Section headings, labels, tables and
 * controls all stay in Archivo.
 */

/** The page display heading. One `<h1>` per page, and this is it. */
export const pageTitleClassName =
  'font-heading text-[1.75rem] font-medium leading-[1.15] tracking-[-0.01em] text-slate-900 sm:text-[2rem]'

/** A large figure: dashboard KPIs and report totals. */
export const statValueClassName =
  'font-heading text-[2rem] font-medium leading-none tabular-nums text-slate-900'

/** A summary figure inside a panel — the same voice, one step down. */
export const figureClassName =
  'font-heading text-2xl font-medium tabular-nums text-slate-900'

/** Section heading inside a panel, modal or tab — the one step below the
 *  page title. Weight carries the hierarchy, not a new size. */
export const sectionTitleClassName = 'text-base font-semibold text-slate-900'

/** Sub-heading inside a section (cards, empty states, error states). */
export const cardTitleClassName = 'text-sm font-semibold text-slate-900'

/** The name of the thing you are looking at — a patient in a detail page
 *  or a details modal. One step below the page title, same voice. */
export const entityTitleClassName =
  'text-lg font-medium tracking-[-0.005em] text-slate-900'
