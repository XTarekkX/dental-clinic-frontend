interface TabsProps<T extends string> {
  tabs: readonly T[]
  activeTab: T
  onChange: (tab: T) => void
  labels?: Partial<Record<T, string>>
}

export function Tabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  labels,
}: TabsProps<T>) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-slate-200 pb-0">
      {tabs.map((tab) => {
        const isActive = tab === activeTab

        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange(tab)}
            className={[
              'whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition -mb-px',
              isActive
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-700',
            ].join(' ')}
          >
            {labels?.[tab] ?? tab}
          </button>
        )
      })}
    </div>
  )
}