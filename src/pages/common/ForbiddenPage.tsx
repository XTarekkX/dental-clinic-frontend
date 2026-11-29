import { LockKeyhole } from 'lucide-react'
import { StatusPage } from '../../components/common/StatusPage'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export function ForbiddenPage() {
  useDocumentTitle('Access denied')

  return (
    <StatusPage
      code="403"
      title="You don't have access to this page"
      description="Your account can't open this area. Return to your dashboard, or ask an administrator if you need access."
      icon={<LockKeyhole className="h-7 w-7" />}
    />
  )
}
