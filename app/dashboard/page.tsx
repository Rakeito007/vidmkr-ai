'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Project {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
    } else {
      fetchProjects()
    }
  }, [session, status, router])

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      if (response.ok) {
        const data = await response.json()
        setProjects(data)
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const createProject = async () => {
    setCreating(true)
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'New Project',
          description: 'A new video project',
        }),
      })

      if (response.ok) {
        const project = await response.json()
        router.push(`/projects/${project.id}`)
      }
    } catch (error) {
      console.error('Failed to create project:', error)
    } finally {
      setCreating(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-background-page flex items-center justify-center">
        <div className="text-text-primary">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-background-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">
            Welcome to Vidmkr.ai, {session.user?.email}!
          </h1>
          <p className="text-gray-400 mt-2">
            Your video creation dashboard
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-background-card p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              Create New Project
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Start creating amazing videos
            </p>
            <button 
              onClick={createProject}
              disabled={creating}
              className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'New Project'}
            </button>
          </div>

          <div className="bg-background-card p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              View Pricing
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Upgrade your plan
            </p>
            <button 
              onClick={() => router.push('/pricing')}
              className="bg-accent-500 hover:bg-accent-600 text-white font-medium py-2 px-4 rounded-lg"
            >
              View Plans
            </button>
          </div>

          <div className="bg-background-card p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              Account Settings
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Manage your account
            </p>
            <button className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg">
              Settings
            </button>
          </div>
        </div>

        {/* Projects */}
        <div className="bg-background-card p-6 rounded-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-text-primary">
              Your Projects
            </h2>
            <button 
              onClick={createProject}
              disabled={creating}
              className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-50"
            >
              {creating ? 'Creating...' : '+ New Project'}
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4">No projects yet</p>
              <button 
                onClick={createProject}
                disabled={creating}
                className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Your First Project'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors cursor-pointer"
                  onClick={() => router.push(`/projects/${project.id}`)}
                >
                  <h3 className="text-lg font-medium text-text-primary mb-2">
                    {project.name}
                  </h3>
                  {project.description && (
                    <p className="text-gray-400 text-sm mb-3">
                      {project.description}
                    </p>
                  )}
                  <div className="text-xs text-gray-500">
                    Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}