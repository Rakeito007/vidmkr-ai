'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'

interface Project {
  id: string
  name: string
  description: string | null
  scenes: Scene[]
}

interface ProjectSettings {
  resolution: string
  fps: number
  duration: number
}

interface Scene {
  id: string
  type: 'text' | 'image' | 'video' | 'audio'
  content: string
  duration: number
  position: {
    x: number
    y: number
  }
  audioUrl?: string
  mediaUrl?: string
  mediaType?: 'image' | 'video'
}

export default function ProjectEditorPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [rendering, setRendering] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const [generatingAudio, setGeneratingAudio] = useState<string | null>(null)
  const [renderResult, setRenderResult] = useState<{ renderId: string; outputUrl: string; status: string } | null>(null)
  const [settings, setSettings] = useState<ProjectSettings>({
    resolution: '1080p',
    fps: 30,
    duration: 60,
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/api/auth/signin')
      return
    }

    fetchProject()
  }, [session, status, router, projectId])

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      if (response.ok) {
        const projectData = await response.json()
        setProject(projectData)
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Failed to fetch project:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const saveProject = async () => {
    if (!project) return

    setSaving(true)
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(project),
      })

      if (response.ok) {
        // Show success message
        console.log('Project saved successfully')
      }
    } catch (error) {
      console.error('Failed to save project:', error)
    } finally {
      setSaving(false)
    }
  }

  const renderProject = async () => {
    if (!project) return

    setRendering(true)
    try {
      const response = await fetch('/api/render', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: project.id,
          scenes: project.scenes,
          settings: settings,
        }),
      })

      if (response.ok) {
        const renderData = await response.json()
        console.log('Render completed:', renderData)
        setRenderResult(renderData)
      } else {
        const errorData = await response.json()
        console.error('Render failed:', errorData)
        alert(`Render failed: ${errorData.error}`)
      }
    } catch (error) {
      console.error('Failed to start render:', error)
      alert('Failed to start render. Please try again.')
    } finally {
      setRendering(false)
    }
  }

  const addScene = () => {
    if (!project) return

    const newScene: Scene = {
      id: Date.now().toString(),
      type: 'text',
      content: 'New scene',
      duration: 5,
      position: { x: 0, y: 0 },
    }

    setProject({
      ...project,
      scenes: [...project.scenes, newScene],
    })
  }

  const updateScene = (sceneId: string, updates: Partial<Scene>) => {
    if (!project) return

    setProject({
      ...project,
      scenes: project.scenes.map((scene) =>
        scene.id === sceneId ? { ...scene, ...updates } : scene
      ),
    })
  }

  const deleteScene = (sceneId: string) => {
    if (!project) return

    setProject({
      ...project,
      scenes: project.scenes.filter((scene) => scene.id !== sceneId),
    })
  }

  const searchMedia = async () => {
    if (!searchQuery.trim()) return

    setSearching(true)
    try {
      const response = await fetch(`/api/media/search?query=${encodeURIComponent(searchQuery)}&category=all`)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data.results)
      }
    } catch (error) {
      console.error('Failed to search media:', error)
    } finally {
      setSearching(false)
    }
  }

  const generateAudio = async (sceneId: string, text: string) => {
    if (!text.trim()) return

    setGeneratingAudio(sceneId)
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      })

      if (response.ok) {
        const data = await response.json()
        updateScene(sceneId, { audioUrl: data.url })
      }
    } catch (error) {
      console.error('Failed to generate audio:', error)
    } finally {
      setGeneratingAudio(null)
    }
  }

  const attachMedia = (sceneId: string, mediaUrl: string, mediaType: 'image' | 'video') => {
    updateScene(sceneId, { 
      mediaUrl, 
      mediaType,
      type: mediaType === 'image' ? 'image' : 'video'
    })
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-background-page flex items-center justify-center">
        <div className="text-text-primary">Loading...</div>
      </div>
    )
  }

  if (!session || !project) {
    return null
  }

  return (
    <div className="min-h-screen bg-background-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">
              {project.name}
            </h1>
            {project.description && (
              <p className="text-gray-400 mt-2">{project.description}</p>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={saveProject}
              disabled={saving}
              className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={renderProject}
              disabled={rendering || project.scenes.length === 0}
              className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg disabled:opacity-50"
            >
              {rendering ? 'Rendering...' : 'Render Video'}
            </button>
          </div>
        </div>

        {/* Render Result */}
        {renderResult && (
          <div className="mb-8 bg-background-card p-6 rounded-lg border border-gray-700">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Render Complete! 🎉
            </h3>
            <div className="space-y-3">
              <p className="text-gray-300">
                {renderResult.message || 'Your video has been rendered successfully!'}
              </p>
              <div className="flex gap-4">
                <a
                  href={renderResult.outputUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-accent-500 hover:bg-accent-600 text-white font-medium py-2 px-4 rounded-lg"
                >
                  Download MP4
                </a>
                <button
                  onClick={() => setRenderResult(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timeline */}
          <div className="lg:col-span-2">
            <div className="bg-background-card p-6 rounded-lg">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-text-primary">
                  Timeline
                </h2>
                <button
                  onClick={addScene}
                  className="bg-accent-500 hover:bg-accent-600 text-white font-medium py-2 px-4 rounded-lg"
                >
                  Add Scene
                </button>
              </div>

              {project.scenes.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400 mb-4">No scenes yet</p>
                  <button
                    onClick={addScene}
                    className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg"
                  >
                    Add Your First Scene
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {project.scenes.map((scene, index) => (
                    <div
                      key={scene.id}
                      className="bg-gray-800 p-4 rounded-lg border border-gray-700"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-medium text-text-primary">
                          Scene {index + 1}
                        </h3>
                        <button
                          onClick={() => deleteScene(scene.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Type
                          </label>
                          <select
                            value={scene.type}
                            onChange={(e) =>
                              updateScene(scene.id, {
                                type: e.target.value as Scene['type'],
                              })
                            }
                            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                          >
                            <option value="text">Text</option>
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                            <option value="audio">Audio</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Duration (seconds)
                          </label>
                          <input
                            type="number"
                            value={scene.duration}
                            onChange={(e) =>
                              updateScene(scene.id, {
                                duration: parseInt(e.target.value),
                              })
                            }
                            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                            min="1"
                            max="60"
                          />
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Content
                        </label>
                        <textarea
                          value={scene.content}
                          onChange={(e) =>
                            updateScene(scene.id, { content: e.target.value })
                          }
                          className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                          rows={3}
                          placeholder="Enter scene content..."
                        />
                        
                        {/* Audio Generation */}
                        {scene.type === 'audio' && (
                          <div className="mt-3">
                            <button
                              onClick={() => generateAudio(scene.id, scene.content)}
                              disabled={generatingAudio === scene.id || !scene.content.trim()}
                              className="bg-accent-500 hover:bg-accent-600 text-white font-medium py-2 px-4 rounded-md disabled:opacity-50"
                            >
                              {generatingAudio === scene.id ? 'Generating...' : 'Generate Audio'}
                            </button>
                            {scene.audioUrl && (
                              <div className="mt-2">
                                <audio controls className="w-full">
                                  <source src={scene.audioUrl} type="audio/mpeg" />
                                </audio>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {/* Media Search */}
                        {(scene.type === 'image' || scene.type === 'video') && (
                          <div className="mt-3">
                            <div className="flex gap-2 mb-2">
                              <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search for images/videos..."
                                className="flex-1 bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                                onKeyPress={(e) => e.key === 'Enter' && searchMedia()}
                              />
                              <button
                                onClick={searchMedia}
                                disabled={searching || !searchQuery.trim()}
                                className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-md disabled:opacity-50"
                              >
                                {searching ? 'Searching...' : 'Search'}
                              </button>
                            </div>
                            
                            {searchResults.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                                {searchResults.slice(0, 6).map((result) => (
                                  <div
                                    key={result.id}
                                    className="relative cursor-pointer group"
                                    onClick={() => attachMedia(scene.id, result.url, result.type)}
                                  >
                                    <img
                                      src={result.thumbnail}
                                      alt={result.tags}
                                      className="w-full h-20 object-cover rounded-md"
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-md flex items-center justify-center">
                                      <span className="text-white text-xs opacity-0 group-hover:opacity-100">
                                        Attach
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                            
                            {scene.mediaUrl && (
                              <div className="mt-2">
                                <img
                                  src={scene.mediaUrl}
                                  alt="Attached media"
                                  className="w-full h-32 object-cover rounded-md"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Settings Panel */}
          <div className="lg:col-span-1">
            <div className="bg-background-card p-6 rounded-lg mb-6">
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Project Settings
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Resolution
                  </label>
                  <select
                    value={settings.resolution}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        resolution: e.target.value,
                      })
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                  >
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="4K">4K</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Frame Rate
                  </label>
                  <select
                    value={settings.fps}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fps: parseInt(e.target.value),
                      })
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                  >
                    <option value={24}>24 FPS</option>
                    <option value={30}>30 FPS</option>
                    <option value={60}>60 FPS</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Total Duration (seconds)
                  </label>
                  <input
                    type="number"
                    value={settings.duration}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        duration: parseInt(e.target.value),
                      })
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-text-primary"
                    min="1"
                    max="300"
                  />
                </div>
              </div>
            </div>

            {/* Project Stats */}
            <div className="bg-background-card p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-text-primary mb-4">
                Project Stats
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Scenes:</span>
                  <span className="text-text-primary">{project.scenes.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Duration:</span>
                  <span className="text-text-primary">
                    {project.scenes.reduce((acc, scene) => acc + scene.duration, 0)}s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Resolution:</span>
                  <span className="text-text-primary">{settings.resolution}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
