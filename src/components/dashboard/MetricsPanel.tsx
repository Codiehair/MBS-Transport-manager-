'use client'

import type { Delivery } from '@/hooks/useDeliveries'

interface MetricsPanelProps {
  deliveries: Delivery[]
}

export function MetricsPanel({ deliveries }: MetricsPanelProps) {
  const metrics = {
    scheduled: deliveries.filter((d) => d.status === 'SCHEDULED').length,
    inTransit: deliveries.filter((d) => d.status === 'IN_TRANSIT').length,
    delivered: deliveries.filter((d) => d.status === 'DELIVERED').length,
    delayed: deliveries.filter((d) => d.status === 'DELAYED').length,
    unassigned: deliveries.filter((d) => !d.driver).length,
  }

  const total = deliveries.length

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-3">Overview</h2>
        <div className="space-y-2">
          <MetricCard label="Total Deliveries" value={total} color="gray" />
          <MetricCard label="Unassigned" value={metrics.unassigned} color="orange" />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">By Status</h3>
        <div className="space-y-2">
          <MetricCard label="Scheduled" value={metrics.scheduled} color="blue" />
          <MetricCard label="In Transit" value={metrics.inTransit} color="yellow" />
          <MetricCard label="Delivered" value={metrics.delivered} color="green" />
          <MetricCard label="Delayed" value={metrics.delayed} color="red" />
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorClasses = {
    gray: 'bg-gray-100 text-gray-900 border-gray-200',
    blue: 'bg-blue-50 text-blue-900 border-blue-200',
    yellow: 'bg-yellow-50 text-yellow-900 border-yellow-200',
    green: 'bg-green-50 text-green-900 border-green-200',
    red: 'bg-red-50 text-red-900 border-red-200',
    orange: 'bg-orange-50 text-orange-900 border-orange-200',
  }

  return (
    <div className={`p-3 rounded-lg border ${colorClasses[color as keyof typeof colorClasses]}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-2xl font-bold">{value}</span>
      </div>
    </div>
  )
}
