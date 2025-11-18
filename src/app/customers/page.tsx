'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card } from '@/components/Card'
import { CSVUpload } from '@/components/csv/CSVUpload'
import { CustomerForm } from '@/components/customers/CustomerForm'
import toast, { Toaster } from 'react-hot-toast'

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  postalCode: string
}

export default function CustomersPage() {
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers')
      if (response.ok) {
        const data = await response.json()
        setCustomers(data)
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
      toast.error('Failed to load customers')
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
          <h1 className="text-3xl font-bold">Customers</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              {showUpload ? 'Hide Import' : 'Import'}
            </button>
            <button
              onClick={() => {
                setEditingCustomer(null)
                setShowForm(true)
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Add Client
            </button>
          </div>
        </div>

        {showForm && (
          <div className="mb-6">
            <CustomerForm
              customer={editingCustomer || undefined}
              onSuccess={() => {
                fetchCustomers()
                setShowForm(false)
                setEditingCustomer(null)
              }}
              onCancel={() => {
                setShowForm(false)
                setEditingCustomer(null)
              }}
            />
          </div>
        )}

        {showUpload && (
          <div className="bg-white rounded-lg p-6 mb-6 border">
            <h2 className="text-xl font-semibold mb-4">Bulk Upload Customers</h2>
            <CSVUpload
              uploadUrl="/api/customers/upload"
              templateName="customers-template.csv"
              acceptedFields={['name', 'email', 'phone', 'address', 'city', 'postalCode']}
              onSuccess={() => {
                fetchCustomers()
                setShowUpload(false)
              }}
            />
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">CSV Format</h3>
              <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                <li><strong>name</strong> - Customer name (required)</li>
                <li><strong>email</strong> - Email address (required, unique)</li>
                <li><strong>phone</strong> - Phone number (required)</li>
                <li><strong>address</strong> - Street address (required)</li>
                <li><strong>city</strong> - City (required)</li>
                <li><strong>postalCode</strong> - Postal/ZIP code (required)</li>
              </ul>
            </div>
          </div>
        )}

        {customers.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">No customers found</p>
          </Card>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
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
                    Phone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    City
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {customer.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.phone}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {customer.address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {customer.city}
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
