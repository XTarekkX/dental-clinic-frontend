import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Edit3, Plus, Trash2 } from 'lucide-react'
import { useInvoices } from '../../hooks/useInvoices'
import { useExpenses } from '../../hooks/useExpenses'
import { useCreateExpense } from '../../hooks/useCreateExpense'
import { useUpdateExpense } from '../../hooks/useUpdateExpense'
import { useDeleteExpense } from '../../hooks/useDeleteExpense'
import { SkeletonRows } from '../../components/common/Skeleton'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Pagination } from '../../components/common/Pagination'
import { ActionMenu } from '../../components/common/ActionMenu'
import { ExpenseForm } from '../../components/forms/ExpenseForm'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'
import {
  parseDateParam,
  parsePageParam,
  setPageParam,
} from '../../utils/urlParams'
import type { Expense, ExpenseRequest } from '../../types/expense.types'
import { inputClassName, labelClassName } from '../../utils/formStyles'

const PAGE_SIZE = 10

const getMonthStart = () => {
  const date = new Date()
  return new Date(date.getFullYear(), date.getMonth(), 1)
    .toISOString()
    .slice(0, 10)
}

const getToday = () => new Date().toISOString().slice(0, 10)

export function ExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePageParam(searchParams.get('page'))
  const startDate = parseDateParam(
    searchParams.get('startDate'),
    getMonthStart(),
  )
  const endDate = parseDateParam(searchParams.get('endDate'), getToday())
  const [createdDoctorId, setCreatedDoctorId] = useState<number | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [deleteExpenseTarget, setDeleteExpenseTarget] =
    useState<Expense | null>(null)

  const invoiceProbeQuery = useInvoices({
    page: 0,
    size: 1,
    status: '',
  })

  const doctorId =
    createdDoctorId ?? invoiceProbeQuery.data?.content[0]?.doctorId ?? null

  const expensesQuery = useExpenses({
    doctorId,
    startDate,
    endDate,
    page,
    size: PAGE_SIZE,
  })

  const expenses = useMemo(
    () => expensesQuery.data?.content ?? [],
    [expensesQuery.data],
  )

  const createExpenseMutation = useCreateExpense({
    onSuccess: (expense) => {
      setCreatedDoctorId(expense.doctorId)
      setIsCreateOpen(false)
      handlePageChange(0)
    },
  })
  const updateExpenseMutation = useUpdateExpense({
    onSuccess: () => setEditingExpense(null),
  })
  const deleteExpenseMutation = useDeleteExpense({
    onSuccess: () => setDeleteExpenseTarget(null),
  })

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  )
  const largestExpense = expenses.reduce(
    (max, expense) => Math.max(max, expense.amount),
    0,
  )
  const categoryCount = new Set(expenses.map((expense) => expense.category)).size

  const handleDateChange = (key: 'startDate' | 'endDate', value: string) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set(key, value)
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  const handleResetDates = () => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set('startDate', getMonthStart())
        next.set('endDate', getToday())
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  const handlePageChange = (value: number) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      setPageParam(next, value)
      return next
    })
  }

  const handleCreateExpense = (values: ExpenseRequest) => {
    createExpenseMutation.mutate(values)
  }

  const handleUpdateExpense = (values: ExpenseRequest) => {
    if (!editingExpense) return
    updateExpenseMutation.mutate({ id: editingExpense.id, values })
  }

  const isWaitingForDoctorId = !doctorId && invoiceProbeQuery.isFetching

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              Expenses
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track clinic costs by date range.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add expense
          </button>
        </div>

        {/* Summary stats */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total in range</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Largest item</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatCurrency(largestExpense)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Categories</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {categoryCount}
            </p>
          </div>
        </section>

        {/* Date filters */}
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="expenseStartDate"
                className={labelClassName}
              >
                Start date
              </label>
              <input
                id="expenseStartDate"
                type="date"
                value={startDate}
                onChange={(event) =>
                  handleDateChange('startDate', event.target.value)
                }
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="expenseEndDate"
                className={labelClassName}
              >
                End date
              </label>
              <input
                id="expenseEndDate"
                type="date"
                value={endDate}
                onChange={(event) =>
                  handleDateChange('endDate', event.target.value)
                }
                className={inputClassName}
              />
            </div>
          </div>
        </section>

        {/* Expense list */}
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
            <h2 className="text-base font-medium text-slate-900">
              Expense records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {doctorId
                ? `${expensesQuery.data?.totalElements ?? 0} records from ${formatDate(startDate)} to ${formatDate(endDate)}`
                : 'Add your first expense to get started.'}
            </p>
          </div>

          {isWaitingForDoctorId ? (
            <div role="status" aria-label="Loading expenses">
              <SkeletonRows rows={4} />
            </div>
          ) : !doctorId ? (
            <div className="p-5">
              <EmptyState
                title="No expenses yet"
                description="Add your first expense to start tracking clinic costs."
                actionLabel="Add expense"
                onAction={() => setIsCreateOpen(true)}
              />
            </div>
          ) : expensesQuery.isLoading ? (
            <div role="status" aria-label="Loading expenses">
              <SkeletonRows rows={5} />
            </div>
          ) : expensesQuery.isError ? (
            <div className="p-5">
              <ErrorState
                error={expensesQuery.error}
                title="We couldn't load expenses"
                onRetry={() => void expensesQuery.refetch()}
              />
            </div>
          ) : expenses.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No expenses found"
                description="No expense records match this date range."
                actionLabel="Reset dates"
                onAction={handleResetDates}
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <div
                  role="table"
                  aria-label="Expense records"
                  className="text-left"
                >
                  <div role="rowgroup">
                    <div
                      role="row"
                      className="grid grid-cols-[1.1fr_1fr_1fr_1.7fr_104px] border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-500"
                    >
                      <div role="columnheader">Date</div>
                      <div role="columnheader">Category</div>
                      <div role="columnheader">Amount</div>
                      <div role="columnheader">Description</div>
                      <div role="columnheader">Actions</div>
                    </div>
                  </div>

                  <div role="rowgroup" className="divide-y divide-slate-100">
                    {expenses.map((expense) => (
                      <div
                        key={expense.id}
                        role="row"
                        className="grid grid-cols-[1.1fr_1fr_1fr_1.7fr_104px] items-center gap-4 px-5 py-4"
                      >
                        <div role="cell">
                          <p className="text-sm text-slate-900">
                            {formatDate(expense.expenseDate)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Added {formatDateTime(expense.createdAt)}
                          </p>
                        </div>
                        <div role="cell">
                          <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                            {expense.category}
                          </span>
                        </div>
                        <div role="cell" className="text-sm font-medium text-slate-900">
                          {formatCurrency(expense.amount)}
                        </div>
                        <div role="cell" className="min-w-0 truncate text-sm text-slate-700">
                          {expense.description || '—'}
                        </div>
                        <div role="cell">
                          <ExpenseActions
                            onEdit={() => setEditingExpense(expense)}
                            onDelete={() => setDeleteExpenseTarget(expense)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile list */}
              <div className="divide-y divide-slate-100 md:hidden">
                {expenses.map((expense) => (
                  <div key={expense.id} className="space-y-3 px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {expense.category}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(expense.expenseDate)}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-slate-900">
                        {formatCurrency(expense.amount)}
                      </p>
                    </div>

                    {expense.description && (
                      <p className="text-sm text-slate-600">
                        {expense.description}
                      </p>
                    )}

                    <ExpenseActions
                      onEdit={() => setEditingExpense(expense)}
                      onDelete={() => setDeleteExpenseTarget(expense)}
                    />
                  </div>
                ))}
              </div>

              <Pagination
                page={expensesQuery.data?.page ?? 0}
                totalPages={expensesQuery.data?.totalPages ?? 0}
                totalElements={expensesQuery.data?.totalElements ?? 0}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </div>

      <Modal
        isOpen={isCreateOpen}
        title="Add expense"
        onClose={() => {
          if (!createExpenseMutation.isPending) setIsCreateOpen(false)
        }}
      >
        <ExpenseForm
          onSubmit={handleCreateExpense}
          isSubmitting={createExpenseMutation.isPending}
        />
      </Modal>

      <Modal
        isOpen={editingExpense !== null}
        title="Edit expense"
        onClose={() => {
          if (!updateExpenseMutation.isPending) setEditingExpense(null)
        }}
      >
        {editingExpense && (
          <ExpenseForm
            expense={editingExpense}
            onSubmit={handleUpdateExpense}
            isSubmitting={updateExpenseMutation.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteExpenseTarget !== null}
        title="Delete expense"
        description="This will permanently delete the selected expense record."
        confirmLabel="Delete expense"
        isConfirming={deleteExpenseMutation.isPending}
        onClose={() => {
          if (!deleteExpenseMutation.isPending) setDeleteExpenseTarget(null)
        }}
        onConfirm={() => {
          if (deleteExpenseTarget) {
            deleteExpenseMutation.mutate(deleteExpenseTarget.id)
          }
        }}
      />
    </>
  )
}

function ExpenseActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Edit expense"
        title="Edit expense"
        onClick={onEdit}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
      >
        <Edit3 className="h-4 w-4" aria-hidden="true" />
      </button>
      <ActionMenu
        label="More actions"
        items={[
          {
            label: 'Delete expense',
            icon: Trash2,
            onClick: onDelete,
            danger: true,
            separator: true,
          },
        ]}
      />
    </div>
  )
}