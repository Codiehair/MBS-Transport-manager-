'use client'

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDate } from '@/lib/utils'
import type { Delivery } from '@/hooks/useDeliveries'
import { useState } from 'react'
import { DeliveryDetailsModal } from './DeliveryDetailsModal'

interface DeliveryCardProps {
  delivery: Delivery
  isDragging?: boolean
  onUpdate?: () => void
}

export function DeliveryCard({ delivery, isDragging, onUpdate }: DeliveryCardProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: delivery.id,
    data: { delivery },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
  }

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(false)
    setShowDetails(true)
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
    setShowDetails(true)
  }

  const handleClose = () => {
    setShowDetails(false)
    setIsEditing(false)
    onUpdate?.()
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-white border rounded-lg p-3 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-50 rotate-3' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={delivery.status as any} />
          <span className="text-xs text-gray-500 font-medium">#{delivery.orderNumber}</span>
        </div>
        <span className="text-xs text-gray-400">
          {new Date(delivery.updatedAt).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      <h3 className="font-semibold text-sm mb-1 text-gray-900">{delivery.customer.name}</h3>
      <p className="text-xs text-gray-600 mb-2 flex items-center gap-1">
        <span>📍</span>
        <span className="truncate">{delivery.deliveryAddress}, {delivery.deliveryCity}</span>
      </p>

      {(delivery.purchaseOrder || delivery.salesOrder) && (
        <div className="flex gap-2 mb-2 text-xs">
          {delivery.purchaseOrder && (
            <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded font-medium">
              PO: {delivery.purchaseOrder}
            </span>
          )}
          {delivery.salesOrder && (
            <span className="px-2 py-1 bg-green-50 text-green-700 rounded font-medium">
              SO: {delivery.salesOrder}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-xs mb-2 text-gray-700">
        <span className="flex items-center gap-1">
          <span>⏰</span>
          <span>{formatDate(delivery.scheduledDate)}</span>
        </span>
        <span className="flex items-center gap-1">
          <span>📦</span>
          <span>{delivery.items.length} item{delivery.items.length !== 1 ? 's' : ''}</span>
        </span>
      </div>

      {delivery.driver ? (
        <div className="flex items-center gap-2 text-xs mb-2 p-2 bg-blue-50 rounded">
          <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-[10px]">
            {delivery.driver.name.split(' ').map(n => n[0]).join('')}
          </div>
          <span className="font-medium text-blue-900">{delivery.driver.name}</span>
        </div>
      ) : (
        <div className="text-xs text-orange-600 p-2 bg-orange-50 rounded mb-2 font-medium">
          ⚠️ No driver assigned
        </div>
      )}

      <div className="flex gap-2 mt-3 pt-2 border-t border-gray-100">
        <button
          onClick={handleView}
          className="text-xs text-blue-600 hover:underline font-medium"
        >
          View
        </button>
        <button
          onClick={handleEdit}
          className="text-xs text-blue-600 hover:underline font-medium"
        >
          Edit
        </button>
        {!delivery.driver && (
          <button className="text-xs text-green-600 hover:underline font-medium">Assign</button>
        )}
      </div>

      {showDetails && (
        <DeliveryDetailsModal
          delivery={delivery}
          isEditing={isEditing}
          onClose={handleClose}
        />
      )}
    </div>
  )
}
