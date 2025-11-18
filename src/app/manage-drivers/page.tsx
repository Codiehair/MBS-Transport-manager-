'use client'

import { useEffect, useState } from 'react'
import { CSVUpload } from '@/components/csv/CSVUpload'
import { DriverForm } from '@/components/drivers/DriverForm'
import toast, { Toaster } from 'react-hot-toast'

interface Driver {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
}

export default function ManageDriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null)

  useEffect(() => {
    fetchDrivers()
  }, [])

  const fetchDrivers = async () => {
    try {
      const response = await fetch('/api/users?role=DRIVER')
      if (response.ok) {
        const data = await response.json()
        setDrivers(data)
      }
    } catch (error) {
      console.error('Error fetching drivers:', error)
      toast.error('Failed to load drivers')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this driver?')) return

    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Driver deleted successfully')
        fetchDrivers()
      } else {
        throw new Error('Failed to delete driver')
      }
    } catch (error) {
      console.error('Error deleting driver:', error)
      toast.error('Failed to delete driver')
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
          <h1 className="text-3xl font-bold">Manage Drivers</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              {showUpload ? 'Hide Import' : 'Import'}
            </button>
            <button
              onClick={() => {
                setEditingDriver(null)
                setShowForm(true)
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Add Driver
            </button>
          </div>
        </div>

        {showUpload && (
          <div className="bg-white rounded-lg p-6 mb-6 border">
            <h2 className="text-xl font-semibold mb-4">Bulk Upload Drivers</h2>
            <CSVUpload
              uploadUrl="/api/drivers/upload"
              templateName="drivers-template.csv"
              acceptedFields={['name', 'email', 'password (optional)']}
              onSuccess={() => {
                fetchDrivers()
                setShowUpload(false)
              }}
            />
          </div>
        )}

        {showForm && (
          <div className="mb-6">
            <DriverForm
              driver={editingDriver || undefined}
              onSuccess={() => {
                fetchDrivers()
                setShowForm(false)
                setEditingDriver(null)
              }}
              onCancel={() => {
                setShowForm(false)
                setEditingDriver(null)
              }}
            />
          </div>
        )}

        <div className="bg-white rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Added
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {drivers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      No drivers found. Add one using the form or upload a CSV file.
                    </td>
                  </tr>
                ) : (
                  drivers.map((driver) => (
                    <tr key={driver.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{driver.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{driver.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {driver.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(driver.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => {
                            setEditingDriver(driver)
                            setShowForm(true)
                          }}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(driver.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">CSV Upload Format</h3>
          <p className="text-sm text-blue-800 mb-2">
            Your CSV file should have the following columns:
          </p>
          <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
            <li><strong>name</strong> - Full name of the driver (required)</li>
            <li><strong>email</strong> - Email address (required, must be unique)</li>
            <li><strong>password</strong> - Password for new drivers (optional, defaults to "Driver123!")</li>
          </ul>
          <p className="text-xs text-blue-600 mt-2">
            Note: If a driver with the same email exists, their information will be updated.
          </p>
        </div>
      </div>
    </main>
  )
}
