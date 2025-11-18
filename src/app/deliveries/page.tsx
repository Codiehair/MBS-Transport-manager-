'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card } from '@/components/Card'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDate } from '@/lib/utils'
import { DeliveryForm } from '@/components/delivery/DeliveryForm'
import toast, { Toaster } from 'react-hot-toast'
import Link from 'next/link'

interface Delivery {
  id: string
  orderNumber: string
  status: 'SCHEDULED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DELAYED'
  scheduledDate: string
  customer: {
    name: string
  }
  driver?: {
    name: string
  }
  deliveryAddress: string
  deliveryCity: string
}

export default function DeliveriesPage() {
  const router = useRouter()
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchDeliveries()
  }, [filter])

  const fetchDeliveries = async () => {
    try {
      const url = filter !== 'all' ? `/api/deliveries?status=${filter}` : '/api/deliveries'
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setDeliveries(data)
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    } finally {
      setLoading(false)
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
          <h1 className="text-3xl font-bold">Deliveries</h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Schedule Delivery
          </button>
        </div>

        {showForm && (
          <div className="mb-6">
            <DeliveryForm
              onSuccess={() => {
                fetchDeliveries()
                setShowForm(false)
                toast.success('Delivery scheduled successfully!')
              }}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        <div className="mb-6 flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('SCHEDULED')}
            className={`px-4 py-2 rounded-md ${filter === 'SCHEDULED' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border'}`}
          >
            Scheduled
          </button>
          <button
            onClick={() => setFilter('IN_TRANSIT')}
            className={`px-4 py-2 rounded-md ${filter === 'IN_TRANSIT' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border'}`}
          >
            In Transit
          </button>
          <button
            onClick={() => setFilter('DELIVERED')}
            className={`px-4 py-2 rounded-md ${filter === 'DELIVERED' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border'}`}
          >
            Delivered
          </button>
        </div>

        {deliveries.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">No deliveries found</p>
          </Card>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Delivery Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Scheduled Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {deliveries.map((delivery) => (
                  <tr key={delivery.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {delivery.orderNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {delivery.customer.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {delivery.deliveryAddress}, {delivery.deliveryCity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(delivery.scheduledDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {delivery.driver?.name || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={delivery.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        href={`/deliveries/${delivery.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
