'use client'

import { useDroppable } from '@dnd-kit/core'
import { DeliveryCard } from './DeliveryCard'
import type { Delivery } from '@/hooks/useDeliveries'

interface KanbanColumnProps {
  id: string
  title: string
  deliveries: Delivery[]
  color: string
  onUpdate?: () => void
}

const colorClasses = {
  red: 'bg-red-50 border-red-200',
  blue: 'bg-blue-50 border-blue-200',
  yellow: 'bg-yellow-50 border-yellow-200',
  green: 'bg-green-50 border-green-200',
  orange: 'bg-orange-50 border-orange-200',
}

export function KanbanColumn({ id, title, deliveries, color, onUpdate }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  })

  return (
    <div className="flex-shrink-0 w-80 flex flex-col">
      <div className={`rounded-t-lg p-3 border-t border-x ${colorClasses[color as keyof typeof colorClasses] || 'bg-gray-50 border-gray-200'}`}>
        <h3 className="font-semibold text-sm flex items-center justify-between">
          <span>{title}</span>
          <span className="bg-white px-2 py-0.5 rounded-full text-xs font-bold text-gray-700">
            {deliveries.length}
          </span>
        </h3>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 p-3 space-y-3 min-h-[400px] border-x border-b rounded-b-lg transition-colors ${
          isOver ? 'bg-blue-50 border-blue-300' : 'bg-gray-50 border-gray-200'
        }`}
      >
        {deliveries.length === 0 ? (
          <div className="text-center text-gray-400 text-sm mt-8">
            No deliveries
          </div>
        ) : (
          deliveries.map((delivery) => (
            <DeliveryCard key={delivery.id} delivery={delivery} onUpdate={onUpdate} />
          ))
        )}
      </div>
    </div>
  )
}
