import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, Calendar, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getApiUrl } from '../config'

const EbookCard = ({ ebook }) => {
  const [isDownloading, setIsDownloading] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleDownload = async () => {
    try {
      setIsDownloading(true)
      const response = await fetch(getApiUrl(`/api/ebooks/${ebook.id}/download`))
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${ebook.title}.${ebook.file_format.toLowerCase()}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        console.error('Erreur lors du téléchargement')
      }
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error)
    } finally {
      setIsDownloading(false)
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
      day: 'numeric'
    })
  }

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="group relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300"
    >
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 via-purple-600/0 to-pink-600/0 group-hover:from-blue-600/10 group-hover:via-purple-600/10 group-hover:to-pink-600/10 transition-all duration-500 rounded-2xl"></div>
      
      {/* Cover Image */}
      <div className="relative h-64 bg-gradient-to-br from-gray-800 to-gray-700 overflow-hidden">
        {ebook.cover_image && !imageError ? (
          <motion.img
            src={`/api/ebooks/${ebook.id}/cover`}
            alt={ebook.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImageError(true)}
            whileHover={{ scale: 1.1 }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="p-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl"
            >
              <FileText className="h-16 w-16 text-white" />
            </motion.div>
          </div>
        )}
        
        {/* Format Badge */}
        <div className="absolute top-4 right-4">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              ebook.file_format === 'PDF' 
                ? 'bg-red-500/90 text-white' 
                : 'bg-green-500/90 text-white'
            } backdrop-blur-sm`}
          >
            {ebook.file_format}
          </motion.span>
        </div>

        {/* Download Count */}
        <div className="absolute top-4 left-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center space-x-1 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1"
          >
            <Eye className="h-3 w-3 text-gray-300" />
            <span className="text-xs text-gray-300">{ebook.download_count}</span>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <motion.h3
          className="text-xl font-bold text-white mb-3 line-clamp-2 group-hover:text-blue-400 transition-colors duration-300"
          whileHover={{ x: 4 }}
        >
          {ebook.title}
        </motion.h3>

        {/* Metadata */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center text-sm text-gray-400">
            <Calendar className="h-4 w-4 mr-2" />
            {formatDate(ebook.upload_date)}
          </div>
          {ebook.file_size && (
            <div className="flex items-center text-sm text-gray-400">
              <FileText className="h-4 w-4 mr-2" />
              {formatFileSize(ebook.file_size)}
            </div>
          )}
        </div>

        {/* Download Button */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 group-hover:shadow-lg group-hover:shadow-blue-500/25"
          >
            {isDownloading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
              />
            ) : (
              <Download className="h-5 w-5 mr-2" />
            )}
            {isDownloading ? 'Téléchargement...' : 'Télécharger'}
          </Button>
        </motion.div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl"></div>
    </motion.div>
  )
}

export default EbookCard

