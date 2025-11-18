'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'

interface MaterialFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  material?: {
    id: string
    name: string
    sku: string
    category: string
    description?: string
    quantity: number
    unit: string
    weight?: number
  }
}

export function MaterialForm({ onSuccess, onCancel, material }: MaterialFormProps) {
  const [formData, setFormData] = useState({
    name: material?.name || '',
    sku: material?.sku || '',
    category: material?.category || '',
    description: material?.description || '',
    quantity: material?.quantity?.toString() || '',
    unit: material?.unit || '',
    weight: material?.weight?.toString() || ''
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.sku || !formData.category || !formData.quantity || !formData.unit) {
      toast.error('Please fill in all required fields')
      return
    }

    const quantity = parseInt(formData.quantity)
    if (isNaN(quantity)) {
      toast.error('Quantity must be a number')
      return
    }

    let weight: number | undefined
    if (formData.weight) {
      weight = parseFloat(formData.weight)
      if (isNaN(weight)) {
        toast.error('Weight must be a number')
        return
      }
    }

    setSubmitting(true)
    try {
      const url = material ? `/api/materials/${material.id}` : '/api/materials'
      const method = material ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          description: formData.description || null,
          quantity,
          unit: formData.unit,
          weight: weight || null
        })
      })

      if (!response.ok) {
        throw new Error('Failed to save material')
      }

      toast.success(material ? 'Material updated successfully' : 'Material added successfully')
      onSuccess?.()
    } catch (error) {
      console.error('Failed to save material:', error)
      toast.error('Failed to save material')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg border">
      <h2 className="text-2xl font-semibold">
        {material ? 'Edit Material' : 'Add New Material'}
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Material Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Steel Beams I-100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            SKU *
          </label>
          <input
            type="text"
            value={formData.sku}
            onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="STL-BEAM-I100"
            required
            disabled={!!material}
          />
          {material && (
            <p className="text-xs text-gray-500 mt-1">SKU cannot be changed</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category *
        </label>
        <input
          type="text"
          value={formData.category}
          onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Structural Steel, Concrete, Wood, etc."
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Product description..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quantity *
          </label>
          <input
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="100"
            required
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Unit *
          </label>
          <input
            type="text"
            value={formData.unit}
            onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="kg, m3, pieces"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Weight (kg)
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.weight}
            onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="25.5"
            min="0"
          />
        </div>
      </div>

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
          {submitting ? 'Saving...' : material ? 'Update Material' : 'Add Material'}
        </button>
      </div>
    </form>
  )
}
