import type { ReactNode } from 'react'
import { ForbiddenPage } from '../../pages/common/ForbiddenPage'
import { useAuthStore } from '../../store/authStore'
import type { Role } from '../../types/auth.types'

interface RoleGuardProps {
  allow: Role[]
  children: ReactNode
}

export function RoleGuard({ allow, children }: RoleGuardProps) {
  const role = useAuthStore((state) => state.user?.role ?? null)

  if (!role || !allow.includes(role)) {
    return <ForbiddenPage />
  }

  return <>{children}</>
}
