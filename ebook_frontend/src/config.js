// Configuration de l'API
const config = {
  // URL de base de l'API - à modifier selon l'environnement
  API_BASE_URL: process.env.NODE_ENV === 'production' 
    ? 'https://votre-backend-deploye.render.com' // Remplacez par l'URL de votre backend déployé
    : '', // En développement, utilise le proxy Vite

  // Endpoints de l'API
  endpoints: {
    ebooks: '/api/ebooks',
    auth: {
      login: '/api/auth/login',
      logout: '/api/auth/logout',
      createAdmin: '/api/auth/create-admin',
      checkSession: '/api/auth/check-session'
    },
    admin: {
      ebooks: '/api/admin/ebooks',
      upload: '/api/admin/upload-ebook',
      delete: '/api/admin/ebooks'
    }
  }
}

// Fonction utilitaire pour construire l'URL complète
export const getApiUrl = (endpoint) => {
  return `${config.API_BASE_URL}${endpoint}`
}

export default config

