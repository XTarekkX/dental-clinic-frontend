import { figureClassName, sectionTitleClassName, statValueClassName } from '../../utils/typeStyles'
import type { ReactNode } from 'react'
import { labelClassName, statSurfaceClassName } from '../../utils/formStyles'
import { CHART_COLORS } from '../../utils/chartColors'

export function DateInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-400 bg-white px-3 py-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      />
    </div>
  )
}

export function ReportStat({
  label,
  value,
  helper,
}: {
  label: string
  value: string
  helper: string
}) {
  return (
    <div className={statSurfaceClassName}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 ${figureClassName}`}>
        {value}
      </p>
      <p className="mt-1 text-sm text-slate-500">{helper}</p>
    </div>
  )
}

export function ChartPanel({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className={sectionTitleClassName}>{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {children}
    </section>
  )
}

export function CompactMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 ${statValueClassName}`}>
        {value}
      </p>
    </div>
  )
}

export function LegendList({
  data,
  colorFor,
}: {
  data: Array<{ name: string; value: number }>
  colorFor?: (name: string) => string
}) {
  if (data.length === 0) return null

  return (
    <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
      {data.map((item, index) => (
        <div key={item.name} className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-slate-600">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: colorFor
                  ? colorFor(item.name)
                  : CHART_COLORS[index % CHART_COLORS.length],
              }}
              aria-hidden="true"
            />
            {item.name}
          </span>
          <span className="font-semibold tabular-nums text-slate-900">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export function MiniEmpty({ title }: { title: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">
      {title}
    </div>
  )
}
