import { DeliveryStatus } from '@/types'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: DeliveryStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    SCHEDULED: 'bg-blue-100 text-blue-800',
    IN_TRANSIT: 'bg-yellow-100 text-yellow-800',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    DELAYED: 'bg-orange-100 text-orange-800'
  }

  const labels = {
    SCHEDULED: 'Scheduled',
    IN_TRANSIT: 'In Transit',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
    DELAYED: 'Delayed'
  }

  return (
    <span className={cn('px-2 py-1 text-xs font-medium rounded-full', styles[status])}>
      {labels[status]}
    </span>
  )
}
