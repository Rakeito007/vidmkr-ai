'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface ImportResult {
  success: boolean
  imported: number
  requested: number
  errors: number
  images: any[]
  errorDetails: any[]
}

export default function ImageAdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)

  const [formData, setFormData] = useState({
    source: 'unsplash',
    category: 'business',
    subcategory: 'office',
    count: 20,
    query: 'business meeting',
  })

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background-page flex items-center justify-center">
        <div className="text-text-primary">Loading...</div>
      </div>
    )
  }

  if (!session) {
    router.push('/api/auth/signin')
    return null
  }

  const handleImport = async () => {
    setImporting(true)
    setResult(null)

    try {
      const response = await fetch('/api/images/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error('Import failed:', error)
      setResult({
        success: false,
        imported: 0,
        requested: formData.count,
        errors: 1,
        images: [],
        errorDetails: [{ error: 'Network error' }],
      })
    } finally {
      setImporting(false)
    }
  }

  const predefinedCategories = [
    { category: 'business', subcategory: 'office', query: 'business meeting' },
    { category: 'business', subcategory: 'office', query: 'office workspace' },
    { category: 'business', subcategory: 'office', query: 'team collaboration' },
    { category: 'technology', subcategory: 'ai', query: 'artificial intelligence' },
    { category: 'technology', subcategory: 'ai', query: 'machine learning' },
    { category: 'technology', subcategory: 'ai', query: 'data visualization' },
    { category: 'nature', subcategory: 'landscape', query: 'mountain landscape' },
    { category: 'nature', subcategory: 'landscape', query: 'ocean view' },
    { category: 'nature', subcategory: 'landscape', query: 'forest path' },
    { category: 'lifestyle', subcategory: 'health', query: 'fitness workout' },
    { category: 'lifestyle', subcategory: 'health', query: 'healthy food' },
    { category: 'lifestyle', subcategory: 'health', query: 'meditation yoga' },
  ]

  return (
    <div className="min-h-screen bg-background-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">
            Image Library Admin
          </h1>
          <p className="text-gray-400 mt-2">
            Bulk import images from free sources
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Import Form */}
          <div className="bg-background-card p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              Bulk Import Images
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Source
                </label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                >
                  <option value="unsplash">Unsplash (Best Quality)</option>
                  <option value="pexels">Pexels (Good Variety)</option>
                  <option value="pixabay">Pixabay (Simple & Clean)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                  placeholder="e.g., business, technology, nature"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Subcategory
                </label>
                <input
                  type="text"
                  value={formData.subcategory}
                  onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                  placeholder="e.g., office, ai, landscape"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Search Query
                </label>
                <input
                  type="text"
                  value={formData.query}
                  onChange={(e) => setFormData({ ...formData, query: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                  placeholder="e.g., business meeting, technology, nature"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Number of Images
                </label>
                <input
                  type="number"
                  value={formData.count}
                  onChange={(e) => setFormData({ ...formData, count: parseInt(e.target.value) })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                  min="1"
                  max="100"
                />
              </div>

              <button
                onClick={handleImport}
                disabled={importing}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg disabled:opacity-50"
              >
                {importing ? 'Importing...' : 'Import Images'}
              </button>
            </div>
          </div>

          {/* Quick Import Templates */}
          <div className="bg-background-card p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              Quick Import Templates
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {predefinedCategories.map((template, index) => (
                <button
                  key={index}
                  onClick={() => setFormData({
                    ...formData,
                    category: template.category,
                    subcategory: template.subcategory,
                    query: template.query,
                  })}
                  className="text-left p-3 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                >
                  <div className="font-medium text-text-primary">
                    {template.category} - {template.subcategory}
                  </div>
                  <div className="text-sm text-gray-400">
                    "{template.query}"
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="mt-8 bg-background-card p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              Import Results
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-green-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-400">
                  {result.imported}
                </div>
                <div className="text-sm text-gray-400">Successfully Imported</div>
              </div>

              <div className="bg-blue-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-400">
                  {result.requested}
                </div>
                <div className="text-sm text-gray-400">Requested</div>
              </div>

              <div className="bg-red-900/20 p-4 rounded-lg">
                <div className="text-2xl font-bold text-red-400">
                  {result.errors}
                </div>
                <div className="text-sm text-gray-400">Errors</div>
              </div>
            </div>

            {result.errorDetails.length > 0 && (
              <div className="mb-4">
                <h3 className="text-lg font-medium text-text-primary mb-2">
                  Errors
                </h3>
                <div className="bg-red-900/20 p-4 rounded-lg">
                  {result.errorDetails.map((error, index) => (
                    <div key={index} className="text-red-400 text-sm">
                      {error.error}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.images.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-text-primary mb-2">
                  Imported Images
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {result.images.slice(0, 8).map((image) => (
                    <div key={image.id} className="bg-gray-800 p-2 rounded-lg">
                      <img
                        src={image.thumbnail}
                        alt={image.title}
                        className="w-full h-20 object-cover rounded"
                      />
                      <div className="text-xs text-gray-400 mt-1 truncate">
                        {image.title}
                      </div>
                    </div>
                  ))}
                </div>
                {result.images.length > 8 && (
                  <div className="text-sm text-gray-400 mt-2">
                    ... and {result.images.length - 8} more images
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
