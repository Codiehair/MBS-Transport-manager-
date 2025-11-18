'use client'

import { useState, useEffect } from 'react'
import type { Delivery } from '@/hooks/useDeliveries'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface DeliveryDetailsModalProps {
  delivery: Delivery
  isEditing: boolean
  onClose: () => void
}

interface Customer {
  id: string
  name: string
  email: string
  address: string
  city: string
  postalCode: string
}

interface Driver {
  id: string
  name: string
  email: string
}

interface Material {
  id: string
  name: string
  sku: string
  quantity: number
  unit: string
}

export function DeliveryDetailsModal({ delivery, isEditing: initialIsEditing, onClose }: DeliveryDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(initialIsEditing)
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [materials, setMaterials] = useState<Material[]>([])

  const [formData, setFormData] = useState({
    customerId: delivery.customer.id,
    scheduledDate: new Date(delivery.scheduledDate).toISOString().slice(0, 16),
    pickupAddress: delivery.pickupAddress,
    deliveryAddress: delivery.deliveryAddress,
    deliveryCity: delivery.deliveryCity,
    deliveryPostal: delivery.deliveryPostal,
    driverId: delivery.driver?.id || '',
    purchaseOrder: delivery.purchaseOrder || '',
    salesOrder: delivery.salesOrder || '',
    status: delivery.status,
    items: delivery.items.map(item => ({
      materialId: item.material.id,
      quantity: item.quantity
    }))
  })

  useEffect(() => {
    if (isEditing) {
      fetchFormData()
    }
  }, [isEditing])

  const fetchFormData = async () => {
    try {
      const [customersRes, driversRes, materialsRes] = await Promise.all([
        fetch('/api/customers'),
        fetch('/api/users?role=DRIVER'),
        fetch('/api/materials')
      ])

      const [customersData, driversData, materialsData] = await Promise.all([
        customersRes.json(),
        driversRes.json(),
        materialsRes.json()
      ])

      setCustomers(customersData)
      setDrivers(driversData)
      setMaterials(materialsData)
    } catch (error) {
      console.error('Failed to load form data:', error)
      toast.error('Failed to load form data')
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/deliveries/${delivery.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update delivery')
      }

      toast.success('Delivery updated successfully')
      onClose()
    } catch (error) {
      console.error('Failed to update delivery:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to update delivery'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this delivery?')) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/deliveries/${delivery.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete delivery')
      }

      toast.success('Delivery deleted successfully')
      onClose()
    } catch (error) {
      console.error('Failed to delete delivery:', error)
      toast.error('Failed to delete delivery')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              {isEditing ? 'Edit Delivery' : 'Delivery Details'}
            </h2>
            <p className="text-sm text-gray-600">Order #{delivery.orderNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {!isEditing ? (
            // View Mode
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <StatusBadge status={delivery.status as any} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                  <p className="text-gray-900">{delivery.customer.name}</p>
                  <p className="text-sm text-gray-600">{delivery.customer.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Driver</label>
                  {delivery.driver ? (
                    <>
                      <p className="text-gray-900">{delivery.driver.name}</p>
                      <p className="text-sm text-gray-600">{delivery.driver.email}</p>
                    </>
                  ) : (
                    <p className="text-orange-600">No driver assigned</p>
                  )}
                </div>
              </div>

              {(delivery.purchaseOrder || delivery.salesOrder) && (
                <div className="grid grid-cols-2 gap-4">
                  {delivery.purchaseOrder && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Order</label>
                      <p className="text-gray-900">{delivery.purchaseOrder}</p>
                    </div>
                  )}
                  {delivery.salesOrder && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sales Order</label>
                      <p className="text-gray-900">{delivery.salesOrder}</p>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
                <p className="text-gray-900">{formatDate(delivery.scheduledDate)}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Address</label>
                <p className="text-gray-900">{delivery.pickupAddress}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
                <p className="text-gray-900">{delivery.deliveryAddress}</p>
                <p className="text-sm text-gray-600">{delivery.deliveryCity}, {delivery.deliveryPostal}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
                <div className="space-y-2">
                  {delivery.items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium text-gray-900">{item.material.name}</p>
                        <p className="text-sm text-gray-600">SKU: {item.material.sku}</p>
                      </div>
                      <p className="text-gray-900 font-medium">Qty: {item.quantity}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // Edit Mode
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'SCHEDULED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DELAYED' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="IN_TRANSIT">In Transit</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="DELAYED">Delayed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                <select
                  value={formData.customerId}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled
                >
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>{customer.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Customer cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Driver</label>
                <select
                  value={formData.driverId}
                  onChange={(e) => setFormData(prev => ({ ...prev, driverId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Unassigned</option>
                  {drivers.map(driver => (
                    <option key={driver.id} value={driver.id}>{driver.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Order</label>
                  <input
                    type="text"
                    value={formData.purchaseOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, purchaseOrder: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sales Order</label>
                  <input
                    type="text"
                    value={formData.salesOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, salesOrder: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
                <input
                  type="datetime-local"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Address</label>
                <input
                  type="text"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, pickupAddress: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
                <input
                  type="text"
                  value={formData.deliveryAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.deliveryCity}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryCity: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={formData.deliveryPostal}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryPostal: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex items-center justify-between">
          {!isEditing ? (
            <>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium"
              >
                Delete
              </button>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Edit
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
              >
                Cancel Edit
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className={`px-4 py-2 rounded-lg font-medium ${
                  loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
