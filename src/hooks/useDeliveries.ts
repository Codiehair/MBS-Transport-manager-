import { useState, useEffect } from 'react'

export interface Delivery {
  id: string
  orderNumber: string
  purchaseOrder?: string | null
  salesOrder?: string | null
  status: 'SCHEDULED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DELAYED'
  scheduledDate: string
  completedDate?: string
  pickupAddress: string
  deliveryAddress: string
  deliveryCity: string
  deliveryPostal: string
  currentLat?: number
  currentLng?: number
  customer: {
    id: string
    name: string
    email: string
    phone: string
  }
  driver?: {
    id: string
    name: string
    email: string
  }
  items: Array<{
    id: string
    quantity: number
    material: {
      id: string
      name: string
      sku: string
    }
  }>
  createdAt: string
  updatedAt: string
}

export function useDeliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDeliveries = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/deliveries')
      if (!response.ok) throw new Error('Failed to fetch deliveries')
      const data = await response.json()
      setDeliveries(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const updateDeliveryStatus = async (deliveryId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/deliveries/${deliveryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!response.ok) throw new Error('Failed to update delivery')
      const updatedDelivery = await response.json()
      setDeliveries((prev) =>
        prev.map((d) => (d.id === deliveryId ? updatedDelivery : d))
      )
    } catch (err) {
      console.error('Error updating delivery:', err)
      throw err
    }
  }

  const assignDriver = async (deliveryId: string, driverId: string | null) => {
    try {
      const response = await fetch(`/api/deliveries/${deliveryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId }),
      })
      if (!response.ok) throw new Error('Failed to assign driver')
      const updatedDelivery = await response.json()
      setDeliveries((prev) =>
        prev.map((d) => (d.id === deliveryId ? updatedDelivery : d))
      )
    } catch (err) {
      console.error('Error assigning driver:', err)
      throw err
    }
  }

  useEffect(() => {
    fetchDeliveries()
  }, [])

  return {
    deliveries,
    loading,
    error,
    updateDeliveryStatus,
    assignDriver,
    refetch: fetchDeliveries,
  }
}
