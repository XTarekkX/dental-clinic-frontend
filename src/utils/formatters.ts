import { format } from 'date-fns'
import type { Gender } from '../types/patient.types'

export const formatCurrency = (value: number | null | undefined) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value ?? 0)
}

/** Grouped integer for counts, so 3164 reads as 3,164 (guideline §5). */
export const formatCount = (value: number | null | undefined) => {
  return new Intl.NumberFormat('en-US').format(value ?? 0)
}

/** Sentence-case label for a gender enum, never the raw MALE/FEMALE value. */
export const formatGender = (value?: Gender | string | null) => {
  if (!value) return '—'
  return value.charAt(0) + value.slice(1).toLowerCase()
}

export const formatDateTime = (value: string | null | undefined) => {
  if (!value) return '-'
  return format(new Date(value), 'MMM d, yyyy h:mm a')
}

export const formatDate = (value: string | null | undefined) => {
  if (!value) return '-'
  return format(new Date(value), 'MMM d, yyyy')
}

export const formatTime = (value: string | null | undefined) => {
  if (!value) return '-'
  return format(new Date(value), 'h:mm a')
}

export const formatMonthYear = (value: string | Date) => {
  return format(new Date(value), 'MMMM yyyy')
}

export const formatFullName = (firstName?: string, lastName?: string) => {
  return `${firstName ?? ''} ${lastName ?? ''}`.trim() || '-'
}

/** Sentence-case label for an auth role (DOCTOR -> Doctor). */
export const formatRoleLabel = (role?: string | null) => {
  const value = role ?? 'DOCTOR'
  return value.charAt(0) + value.slice(1).toLowerCase()
}