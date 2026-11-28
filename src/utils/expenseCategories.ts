/**
 * Expense categories offered by the Add/Update Expense form.
 * Kept as a single source of truth so every expense form uses the same list.
 */
export const expenseCategories = [
  'Electricity',
  'Salaries',
  'Others',
  'Labs',
  'Water',
  'Gas',
  'Materials',
  'Equipments',
  'Telephone',
  'Internet',
] as const

export type ExpenseCategory = (typeof expenseCategories)[number]

/**
 * Dropdown options for a category, with the currently stored value prepended
 * when it is not in the list so expenses recorded before this list existed can
 * still be edited without losing their original category.
 */
export function expenseCategoryOptions(
  currentValue?: string | null,
): string[] {
  const current = currentValue?.trim() ?? ''
  if (current === '') return [...expenseCategories]
  return expenseCategories.includes(current as ExpenseCategory)
    ? [...expenseCategories]
    : [current, ...expenseCategories]
}
