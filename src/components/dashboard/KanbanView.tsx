'use client'

import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent } from '@dnd-kit/core'
import { useState } from 'react'
import { KanbanColumn } from './KanbanColumn'
import { DeliveryCard } from './DeliveryCard'
import toast from 'react-hot-toast'
import type { Delivery } from '@/hooks/useDeliveries'

interface KanbanViewProps {
  deliveries: Delivery[]
  onStatusChange: (deliveryId: string, newStatus: string) => Promise<void>
  onUpdate?: () => void
}

const columns = [
  { id: 'SCHEDULED', title: 'Scheduled', color: 'blue' },
  { id: 'IN_TRANSIT', title: 'In Transit', color: 'yellow' },
  { id: 'DELIVERED', title: 'Delivered', color: 'green' },
  { id: 'DELAYED', title: 'Delayed', color: 'orange' },
  { id: 'CANCELLED', title: 'Cancelled', color: 'red' },
]

export function KanbanView({ deliveries, onStatusChange, onUpdate }: KanbanViewProps) {
  const [activeDelivery, setActiveDelivery] = useState<Delivery | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  function handleDragStart(event: DragStartEvent) {
    const delivery = event.active.data.current?.delivery
    if (delivery) {
      setActiveDelivery(delivery)
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveDelivery(null)

    if (!over || active.id === over.id) return

    const delivery = active.data.current?.delivery as Delivery
    const newStatus = over.id as string

    if (delivery && delivery.status !== newStatus) {
      try {
        await onStatusChange(delivery.id, newStatus)
        toast.success(`Delivery ${delivery.orderNumber} moved to ${newStatus.replace('_', ' ')}`)
      } catch (error) {
        toast.error('Failed to update delivery status')
      }
    }
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 p-4 h-full overflow-x-auto">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            color={column.color}
            deliveries={deliveries.filter((d) => d.status === column.id)}
            onUpdate={onUpdate}
          />
        ))}
      </div>

      <DragOverlay>
        {activeDelivery ? (
          <div className="rotate-3 scale-105">
            <DeliveryCard delivery={activeDelivery} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
