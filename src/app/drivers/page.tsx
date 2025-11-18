'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card } from '@/components/Card'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDate } from '@/lib/utils'
import { DriverForm } from '@/components/drivers/DriverForm'
import toast, { Toaster } from 'react-hot-toast'

interface Delivery {
  id: string
  orderNumber: string
  status: 'SCHEDULED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DELAYED'
  scheduledDate: string
  customer: {
    name: string
  }
  deliveryAddress: string
  deliveryCity: string
  currentLat?: number
  currentLng?: number
}

export default function DriversPage() {
  const router = useRouter()
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [showDriverForm, setShowDriverForm] = useState(false)

  useEffect(() => {
    fetchDeliveries()
  }, [])

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/deliveries')
      if (response.ok) {
        const data = await response.json()
        // Filter to only show in-transit deliveries for map view
        const activeDeliveries = data.filter((d: Delivery) =>
          d.status === 'IN_TRANSIT' || d.status === 'SCHEDULED'
        )
        setDeliveries(activeDeliveries)
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateDeliveryStatus = async (deliveryId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/deliveries/${deliveryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      if (response.ok) {
        fetchDeliveries()
      }
    } catch (error) {
      console.error('Error updating delivery:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Driver Dashboard</h1>
          <button
            onClick={() => setShowDriverForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Add Driver
          </button>
        </div>

        {showDriverForm && (
          <div className="mb-6">
            <DriverForm
              onSuccess={() => {
                setShowDriverForm(false)
                toast.success('Driver added successfully!')
              }}
              onCancel={() => setShowDriverForm(false)}
            />
          </div>
        )}

        {deliveries.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">No active deliveries</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {deliveries.map((delivery) => (
              <Card key={delivery.id}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold">{delivery.orderNumber}</h3>
                      <StatusBadge status={delivery.status} />
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p><strong>Customer:</strong> {delivery.customer.name}</p>
                      <p><strong>Address:</strong> {delivery.deliveryAddress}, {delivery.deliveryCity}</p>
                      <p><strong>Scheduled:</strong> {formatDate(delivery.scheduledDate)}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {delivery.status === 'SCHEDULED' && (
                      <button
                        onClick={() => updateDeliveryStatus(delivery.id, 'IN_TRANSIT')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                      >
                        Start Delivery
                      </button>
                    )}
                    {delivery.status === 'IN_TRANSIT' && (
                      <button
                        onClick={() => updateDeliveryStatus(delivery.id, 'DELIVERED')}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
