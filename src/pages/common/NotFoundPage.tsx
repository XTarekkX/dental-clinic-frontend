import { Compass } from 'lucide-react'
import { StatusPage } from '../../components/common/StatusPage'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <StatusPage
      code="404"
      title="We couldn't find that page"
      description="The link may be out of date, or the page may have moved. Head back to your dashboard and try again."
      icon={<Compass className="h-7 w-7" />}
    />
  )
}
