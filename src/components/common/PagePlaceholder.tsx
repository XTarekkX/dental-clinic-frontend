interface PagePlaceholderProps {
  title: string
  description: string
}

export function PagePlaceholder({
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-slate-900">
        {title}
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>

      <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-sm text-slate-500">
        This page is under construction. Content will be added soon.
      </div>
    </div>
  )
}
