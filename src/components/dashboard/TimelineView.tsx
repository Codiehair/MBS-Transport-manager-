'use client'

import { useMemo } from 'react'
import type { Delivery } from '@/hooks/useDeliveries'
import { format, parse } from 'date-fns'

interface TimelineViewProps {
  deliveries: Delivery[]
}

export function TimelineView({ deliveries }: TimelineViewProps) {
  const timeSlots = useMemo(() => {
    const slots = []
    for (let hour = 7; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`)
      slots.push(`${hour.toString().padStart(2, '0')}:30`)
    }
    return slots
  }, [])

  const drivers = useMemo(() => {
    const driverMap = new Map()
    deliveries.forEach((delivery) => {
      if (delivery.driver) {
        driverMap.set(delivery.driver.id, delivery.driver)
      }
    })
    return Array.from(driverMap.values())
  }, [deliveries])

  const unassignedDeliveries = deliveries.filter((d) => !d.driver)

  return (
    <div className="overflow-auto h-full">
      <div className="min-w-[1200px]">
        {/* Header with time slots */}
        <div className="flex sticky top-0 bg-white z-10 border-b">
          <div className="w-40 flex-shrink-0 p-3 border-r font-semibold">
            Driver
          </div>
          <div className="flex-1 flex">
            {timeSlots.map((slot) => (
              <div
                key={slot}
                className="flex-shrink-0 w-24 p-2 border-r text-xs text-center text-gray-600"
              >
                {slot}
              </div>
            ))}
          </div>
        </div>

        {/* Driver rows */}
        {drivers.length > 0 ? (
          drivers.map((driver) => (
            <DriverRow
              key={driver.id}
              driver={driver}
              deliveries={deliveries.filter((d) => d.driver?.id === driver.id)}
              timeSlots={timeSlots}
            />
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            No drivers assigned to deliveries
          </div>
        )}

        {/* Unassigned row */}
        {unassignedDeliveries.length > 0 && (
          <div className="flex border-b bg-orange-50">
            <div className="w-40 flex-shrink-0 p-3 border-r">
              <span className="text-sm font-medium text-orange-900">Unassigned</span>
            </div>
            <div className="flex-1 flex relative h-20">
              {timeSlots.map((slot) => (
                <div key={slot} className="flex-shrink-0 w-24 border-r" />
              ))}
              <div className="absolute inset-0 p-2 flex flex-wrap gap-1">
                {unassignedDeliveries.map((delivery) => (
                  <div
                    key={delivery.id}
                    className="bg-orange-200 border border-orange-400 rounded px-2 py-1 text-xs"
                  >
                    #{delivery.orderNumber}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function DriverRow({
  driver,
  deliveries,
  timeSlots,
}: {
  driver: { id: string; name: string }
  deliveries: Delivery[]
  timeSlots: string[]
}) {
  return (
    <div className="flex border-b hover:bg-gray-50">
      <div className="w-40 flex-shrink-0 p-3 border-r">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-semibold">
            {driver.name.split(' ').map((n) => n[0]).join('')}
          </div>
          <span className="text-sm font-medium">{driver.name}</span>
        </div>
      </div>

      <div className="flex-1 flex relative h-20">
        {timeSlots.map((slot) => (
          <div key={slot} className="flex-shrink-0 w-24 border-r" />
        ))}

        {/* Delivery bars */}
        {deliveries.map((delivery) => {
          const scheduledTime = new Date(delivery.scheduledDate)
          const hour = scheduledTime.getHours()
          const minute = scheduledTime.getMinutes()
          const position = ((hour - 7) * 2 + (minute >= 30 ? 1 : 0)) * 96 // 96px per slot

          const statusColors = {
            SCHEDULED: 'bg-blue-400 border-blue-600',
            IN_TRANSIT: 'bg-yellow-400 border-yellow-600',
            DELIVERED: 'bg-green-400 border-green-600',
            DELAYED: 'bg-red-400 border-red-600',
            CANCELLED: 'bg-gray-400 border-gray-600',
          }

          return (
            <div
              key={delivery.id}
              className={`absolute top-2 h-16 rounded border-2 ${
                statusColors[delivery.status as keyof typeof statusColors]
              } shadow-sm cursor-pointer hover:shadow-md transition-shadow overflow-hidden`}
              style={{
                left: `${position}px`,
                width: '180px', // ~2 time slots
              }}
            >
              <div className="p-2 h-full flex flex-col justify-between">
                <div className="text-xs font-semibold text-gray-900 truncate">
                  #{delivery.orderNumber}
                </div>
                <div className="text-xs text-gray-800 truncate">{delivery.customer.name}</div>
                <div className="text-xs text-gray-700">
                  {format(new Date(delivery.scheduledDate), 'h:mm a')}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
