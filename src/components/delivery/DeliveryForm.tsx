'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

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

interface DeliveryFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export function DeliveryForm({ onSuccess, onCancel }: DeliveryFormProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    customerId: '',
    scheduledDate: '',
    pickupAddress: 'MBS Architectural - 123 Main St, Toronto',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPostal: '',
    driverId: '',
    purchaseOrder: '',
    salesOrder: '',
    items: [{ materialId: '', quantity: 1 }]
  })

  useEffect(() => {
    async function fetchData() {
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
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId)
    if (customer) {
      setFormData(prev => ({
        ...prev,
        customerId,
        deliveryAddress: customer.address,
        deliveryCity: customer.city,
        deliveryPostal: customer.postalCode
      }))
    }
  }

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { materialId: '', quantity: 1 }]
    }))
  }

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }))
  }

  const handleItemChange = (index: number, field: 'materialId' | 'quantity', value: string | number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.customerId) {
      toast.error('Please select a customer')
      return
    }
    if (!formData.scheduledDate) {
      toast.error('Please select a delivery date')
      return
    }
    if (formData.items.some(item => !item.materialId || item.quantity < 1)) {
      toast.error('Please complete all material items')
      return
    }

    setSubmitting(true)
    try {
      console.log('Submitting delivery data:', formData)

      const response = await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      console.log('Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Server error response:', errorData)
        const errorMessage = errorData.details || errorData.error || 'Failed to create delivery'
        throw new Error(errorMessage)
      }

      const result = await response.json()
      console.log('Delivery created successfully:', result)

      toast.success('Delivery created successfully')
      onSuccess?.()
    } catch (error) {
      console.error('Failed to create delivery:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to create delivery'
      toast.error(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg">
      <h2 className="text-2xl font-semibold">Create New Delivery</h2>

      {/* Customer Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Customer *
        </label>
        <select
          value={formData.customerId}
          onChange={(e) => handleCustomerChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        >
          <option value="">Select a customer</option>
          {customers.map(customer => (
            <option key={customer.id} value={customer.id}>
              {customer.name} - {customer.city}
            </option>
          ))}
        </select>
      </div>

      {/* Purchase Order & Sales Order */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Purchase Order (PO)
          </label>
          <input
            type="text"
            value={formData.purchaseOrder}
            onChange={(e) => setFormData(prev => ({ ...prev, purchaseOrder: e.target.value }))}
            placeholder="PO-12345"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sales Order (SO)
          </label>
          <input
            type="text"
            value={formData.salesOrder}
            onChange={(e) => setFormData(prev => ({ ...prev, salesOrder: e.target.value }))}
            placeholder="SO-67890"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Scheduled Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Scheduled Date *
        </label>
        <input
          type="datetime-local"
          value={formData.scheduledDate}
          onChange={(e) => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      {/* Addresses */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pickup Address
        </label>
        <input
          type="text"
          value={formData.pickupAddress}
          onChange={(e) => setFormData(prev => ({ ...prev, pickupAddress: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Delivery Address *
        </label>
        <input
          type="text"
          value={formData.deliveryAddress}
          onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            City *
          </label>
          <input
            type="text"
            value={formData.deliveryCity}
            onChange={(e) => setFormData(prev => ({ ...prev, deliveryCity: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Postal Code *
          </label>
          <input
            type="text"
            value={formData.deliveryPostal}
            onChange={(e) => setFormData(prev => ({ ...prev, deliveryPostal: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      {/* Driver Assignment */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Assign Driver (Optional)
        </label>
        <select
          value={formData.driverId}
          onChange={(e) => setFormData(prev => ({ ...prev, driverId: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Unassigned</option>
          {drivers.map(driver => (
            <option key={driver.id} value={driver.id}>
              {driver.name}
            </option>
          ))}
        </select>
      </div>

      {/* Materials */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Materials *
          </label>
          <button
            type="button"
            onClick={handleAddItem}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            + Add Material
          </button>
        </div>

        <div className="space-y-3">
          {formData.items.map((item, index) => (
            <div key={index} className="flex gap-3">
              <select
                value={item.materialId}
                onChange={(e) => handleItemChange(index, 'materialId', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select material</option>
                {materials.map(material => (
                  <option key={material.id} value={material.id}>
                    {material.name} ({material.sku}) - {material.quantity} {material.unit} available
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Qty"
                required
              />

              {formData.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex gap-3 pt-4 border-t">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className={`flex-1 px-4 py-2 rounded-lg font-medium ${
            submitting
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {submitting ? 'Creating...' : 'Create Delivery'}
        </button>
      </div>
    </form>
  )
}
