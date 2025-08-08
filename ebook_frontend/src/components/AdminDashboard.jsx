import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Upload, Trash2, FileText, Image, Plus, BookOpen, Download, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { getApiUrl } from '../config'

const AdminDashboard = ({ setIsAuthenticated }) => {
  const [ebooks, setEbooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    ebookFile: null,
    coverFile: null
  })

  useEffect(() => {
    fetchEbooks()
  }, [])

  const fetchEbooks = async () => {
    try {
      const response = await fetch(getApiUrl('/api/admin/ebooks'), {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setEbooks(data.ebooks || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des ebooks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!formData.title || !formData.ebookFile) {
      setMessage({ type: 'error', text: 'Titre et fichier ebook requis' })
      return
    }

    setUploading(true)
    setMessage({ type: '', text: '' })

    try {
      const uploadData = new FormData()
      uploadData.append('title', formData.title)
      uploadData.append('ebook_file', formData.ebookFile)
      if (formData.coverFile) {
        uploadData.append('cover_file', formData.coverFile)
      }

      const response = await fetch(getApiUrl('/api/admin/ebooks'), {
        method: 'POST',
        credentials: 'include',
        body: uploadData
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Ebook uploadé avec succès!' })
        setFormData({ title: '', ebookFile: null, coverFile: null })
        setShowUploadForm(false)
        fetchEbooks()
      } else {
        setMessage({ type: 'error', text: data.error || 'Erreur lors de l\'upload' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur de connexion au serveur' })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (ebookId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet ebook ?')) return

    try {
      const response = await fetch(getApiUrl(`/api/admin/ebooks/${ebookId}`), {
        method: 'DELETE',
        credentials: 'include'
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Ebook supprimé avec succès!' })
        fetchEbooks()
      } else {
        const data = await response.json()
        setMessage({ type: 'error', text: data.error || 'Erreur lors de la suppression' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur de connexion au serveur' })
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Taille inconnue'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-white mb-2">Dashboard Admin</h1>
          <p className="text-gray-400">Gérez votre collection d'ebooks</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Ebooks</p>
                <p className="text-white text-3xl font-bold">{ebooks.length}</p>
              </div>
              <BookOpen className="h-12 w-12 text-blue-200" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Téléchargements</p>
                <p className="text-white text-3xl font-bold">
                  {ebooks.reduce((sum, ebook) => sum + ebook.download_count, 0)}
                </p>
              </div>
              <Download className="h-12 w-12 text-purple-200" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-pink-100 text-sm">Formats</p>
                <p className="text-white text-3xl font-bold">
                  {new Set(ebooks.map(e => e.file_format)).size}
                </p>
              </div>
              <FileText className="h-12 w-12 text-pink-200" />
            </div>
          </div>
        </motion.div>

        {/* Messages */}
        {message.text && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6"
          >
            <Alert className={`${
              message.type === 'success' 
                ? 'border-green-500/50 bg-green-500/10' 
                : 'border-red-500/50 bg-red-500/10'
            }`}>
              <AlertDescription className={`${
                message.type === 'success' ? 'text-green-400' : 'text-red-400'
              }`}>
                {message.text}
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Upload Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl"
          >
            <Plus className="h-5 w-5 mr-2" />
            Ajouter un Ebook
          </Button>
        </motion.div>

        {/* Upload Form */}
        {showUploadForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 mb-8"
          >
            <h3 className="text-xl font-bold text-white mb-4">Ajouter un nouvel ebook</h3>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Titre de l'ebook
                </label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-gray-800/50 border-gray-600 focus:border-blue-500 text-white"
                  placeholder="Entrez le titre de l'ebook"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Fichier Ebook (PDF/ePub)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".pdf,.epub"
                      onChange={(e) => setFormData({ ...formData, ebookFile: e.target.files[0] })}
                      className="hidden"
                      id="ebook-file"
                      required
                    />
                    <label
                      htmlFor="ebook-file"
                      className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 transition-colors"
                    >
                      <FileText className="h-6 w-6 text-gray-400 mr-2" />
                      <span className="text-gray-400">
                        {formData.ebookFile ? formData.ebookFile.name : 'Choisir un fichier'}
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Image de couverture (optionnel)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFormData({ ...formData, coverFile: e.target.files[0] })}
                      className="hidden"
                      id="cover-file"
                    />
                    <label
                      htmlFor="cover-file"
                      className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 transition-colors"
                    >
                      <Image className="h-6 w-6 text-gray-400 mr-2" />
                      <span className="text-gray-400">
                        {formData.coverFile ? formData.coverFile.name : 'Choisir une image'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button
                  type="submit"
                  disabled={uploading}
                  className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
                >
                  {uploading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                  ) : (
                    <Upload className="h-5 w-5 mr-2" />
                  )}
                  {uploading ? 'Upload...' : 'Uploader'}
                </Button>
                
                <Button
                  type="button"
                  onClick={() => setShowUploadForm(false)}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Annuler
                </Button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Ebooks List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-2xl font-bold text-white mb-6">Ebooks ({ebooks.length})</h2>
          
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
              />
            </div>
          ) : ebooks.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="h-24 w-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-gray-400 mb-4">Aucun ebook</h3>
              <p className="text-gray-500">Commencez par ajouter votre premier ebook</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {ebooks.map((ebook) => (
                <motion.div
                  key={ebook.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-white line-clamp-2">{ebook.title}</h3>
                    <Button
                      onClick={() => handleDelete(ebook.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-400">
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 mr-2" />
                      {ebook.file_format} • {formatFileSize(ebook.file_size)}
                    </div>
                    <div className="flex items-center">
                      <Download className="h-4 w-4 mr-2" />
                      {ebook.download_count} téléchargements
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      {formatDate(ebook.upload_date)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default AdminDashboard

