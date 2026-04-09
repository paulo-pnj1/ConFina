import { DashboardSkeleton } from '@/components/ui/Skeleton'
import { AppLayout } from '@/components/layout/Sidebar'

export default function DashboardLoading() {
  return (
    <AppLayout>
      <DashboardSkeleton />
    </AppLayout>
  )
}
