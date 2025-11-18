'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'

interface DriverFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  driver?: {
    id: string
    name: string
    email: string
  }
}

export function DriverForm({ onSuccess, onCancel, driver }: DriverFormProps) {
  const [formData, setFormData] = useState({
    name: driver?.name || '',
    email: driver?.email || '',
    password: ''
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!driver && !formData.password) {
      toast.error('Password is required for new drivers')
      return
    }

    setSubmitting(true)
    try {
      const url = driver ? `/api/users/${driver.id}` : '/api/users'
      const method = driver ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          role: 'DRIVER'
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save driver')
      }

      toast.success(driver ? 'Driver updated successfully' : 'Driver created successfully')
      onSuccess?.()
    } catch (error) {
      console.error('Failed to save driver:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to save driver'
      toast.error(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg">
      <h2 className="text-2xl font-semibold">
        {driver ? 'Edit Driver' : 'Add New Driver'}
      </h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Full Name *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email *
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
          disabled={!!driver}
        />
        {driver && (
          <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
        )}
      </div>

      {!driver && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password *
          </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={!driver}
            minLength={6}
          />
          <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
        </div>
      )}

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
          {submitting ? 'Saving...' : driver ? 'Update Driver' : 'Add Driver'}
        </button>
      </div>
    </form>
  )
}
