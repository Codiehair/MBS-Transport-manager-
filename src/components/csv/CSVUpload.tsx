'use client'

import { useState, useRef } from 'react'
import toast from 'react-hot-toast'

interface CSVUploadProps {
  uploadUrl: string
  templateName: string
  onSuccess?: () => void
  acceptedFields: string[]
}

interface UploadResult {
  total: number
  created: number
  updated: number
  skipped: number
  errors: string[]
}

export function CSVUpload({ uploadUrl, templateName, onSuccess, acceptedFields }: CSVUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.csv')) {
      toast.error('Please select a CSV file')
      return
    }

    setUploading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      setResult(data.results)

      if (data.results.errors.length === 0) {
        toast.success(`Successfully uploaded: ${data.results.created} created, ${data.results.updated} updated`)
        onSuccess?.()
      } else {
        toast.error(`Upload completed with ${data.results.errors.length} error(s)`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to upload file')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const downloadTemplate = () => {
    const headers = acceptedFields.join(',')
    const blob = new Blob([headers], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = templateName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Template downloaded')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className={`px-4 py-2 rounded-lg font-medium ${
            uploading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {uploading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Uploading...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload CSV
            </span>
          )}
        </button>

        <button
          onClick={downloadTemplate}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
        >
          Download Template
        </button>
      </div>

      {result && (
        <div className="bg-white border rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-gray-900">Upload Results</h3>

          <div className="grid grid-cols-4 gap-3 text-sm">
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-gray-600">Total Rows</div>
              <div className="text-xl font-semibold text-gray-900">{result.total}</div>
            </div>
            <div className="p-3 bg-green-50 rounded">
              <div className="text-green-600">Created</div>
              <div className="text-xl font-semibold text-green-900">{result.created}</div>
            </div>
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-blue-600">Updated</div>
              <div className="text-xl font-semibold text-blue-900">{result.updated}</div>
            </div>
            <div className="p-3 bg-orange-50 rounded">
              <div className="text-orange-600">Skipped</div>
              <div className="text-xl font-semibold text-orange-900">{result.skipped}</div>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="mt-3">
              <h4 className="font-medium text-red-700 mb-2">Errors:</h4>
              <div className="bg-red-50 border border-red-200 rounded p-3 max-h-40 overflow-y-auto">
                {result.errors.map((error, i) => (
                  <div key={i} className="text-sm text-red-700 py-1">
                    {error}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="text-xs text-gray-500 space-y-1">
        <p><strong>Required fields:</strong> {acceptedFields.join(', ')}</p>
        <p><strong>Note:</strong> Existing records will be updated based on email (drivers/customers) or SKU (materials)</p>
      </div>
    </div>
  )
}
