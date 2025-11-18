'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card } from '@/components/Card'
import { CSVUpload } from '@/components/csv/CSVUpload'
import { MaterialForm } from '@/components/materials/MaterialForm'
import toast, { Toaster } from 'react-hot-toast'

interface Material {
  id: string
  name: string
  sku: string
  category: string
  description?: string
  quantity: number
  unit: string
  weight?: number
}

export default function InventoryPage() {
  const router = useRouter()
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)

  useEffect(() => {
    fetchMaterials()
  }, [])

  const fetchMaterials = async () => {
    try {
      const response = await fetch('/api/materials')
      if (response.ok) {
        const data = await response.json()
        setMaterials(data)
      }
    } catch (error) {
      console.error('Error fetching materials:', error)
      toast.error('Failed to load inventory')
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
          <h1 className="text-3xl font-bold">Inventory</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              {showUpload ? 'Hide Import' : 'Import'}
            </button>
            <button
              onClick={() => {
                setEditingMaterial(null)
                setShowForm(true)
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Add Material
            </button>
          </div>
        </div>

        {showForm && (
          <div className="mb-6">
            <MaterialForm
              material={editingMaterial || undefined}
              onSuccess={() => {
                fetchMaterials()
                setShowForm(false)
                setEditingMaterial(null)
              }}
              onCancel={() => {
                setShowForm(false)
                setEditingMaterial(null)
              }}
            />
          </div>
        )}

        {showUpload && (
          <div className="bg-white rounded-lg p-6 mb-6 border">
            <h2 className="text-xl font-semibold mb-4">Bulk Upload Materials</h2>
            <CSVUpload
              uploadUrl="/api/materials/upload"
              templateName="materials-template.csv"
              acceptedFields={['name', 'sku', 'category', 'quantity', 'unit', 'weight (optional)', 'description (optional)']}
              onSuccess={() => {
                fetchMaterials()
                setShowUpload(false)
              }}
            />
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">CSV Format</h3>
              <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                <li><strong>name</strong> - Material name (required)</li>
                <li><strong>sku</strong> - Stock keeping unit (required, unique)</li>
                <li><strong>category</strong> - Material category (required)</li>
                <li><strong>quantity</strong> - Available quantity as number (required)</li>
                <li><strong>unit</strong> - Unit of measurement, e.g. "kg", "m3", "pieces" (required)</li>
                <li><strong>weight</strong> - Weight in kg as number (optional)</li>
                <li><strong>description</strong> - Material description (optional)</li>
              </ul>
            </div>
          </div>
        )}

        {materials.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">No materials in inventory</p>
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
                    SKU
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Weight (kg)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {materials.map((material) => (
                  <tr key={material.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {material.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.sku}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {material.weight || '-'}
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
