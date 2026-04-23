import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

/**
 * Instance Axios configurée pour les requêtes à l'API FHIR
 * Ajoute automatiquement le header Authorization avec le JWT token
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Intercepteur pour ajouter le token JWT à chaque requête
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Intercepteur pour gérer les erreurs 401 (token expiré)
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Service d'authentification
 */
export const authService = {
  /**
   * Authentifie l'utilisateur et stocke le token JWT
   * @param {string} username
   * @param {string} password
   * @returns {Promise<{access: string, refresh: string}>}
   */
  login: async (username, password) => {
    try {
      // L'endpoint JWT est à /api/token/ selon la configuration Django
      const response = await axios.post(
        `${API_BASE_URL}/token/`,
        { username, password },
        { headers: { 'Content-Type': 'application/json' } }
      );
      const { access } = response.data;
      localStorage.setItem('access_token', access);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Erreur de connexion');
    }
  },

  logout: () => {
    localStorage.removeItem('access_token');
  },

  getToken: () => localStorage.getItem('access_token'),

  isAuthenticated: () => !!localStorage.getItem('access_token'),
};

/**
 * Service pour les patients
 */
export const patientService = {
  /**
   * Récupère la liste des patients au format FHIR
   * @returns {Promise<Array>} Liste des patients
   */
  getAll: async (params = {}) => {
    try {
      const response = await apiClient.get('/patients/', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des patients:', error);
      throw error;
    }
  },

  /**
   * Récupère les détails d'un patient spécifique
   * @param {string|number} id - ID du patient
   * @returns {Promise<Object>} Données du patient au format FHIR
   */
  getById: async (id) => {
    try {
      const response = await apiClient.get(`/patients/${id}/`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du patient ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupère les observations médicales d'un patient
   * @param {string|number} id - ID du patient
   * @param {Object} params - Paramètres de filtrage (date_from, date_to)
   * @returns {Promise<Array>} Liste des observations
   */
  getObservations: async (id, params = {}) => {
    try {
      const response = await apiClient.get(`/patients/${id}/observations/`, { params });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des observations du patient ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée un nouveau patient
   * @param {Object} patientData
   * @returns {Promise<Object>}
   */
  create: async (patientData) => {
    try {
      const response = await apiClient.post('/patients/', patientData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création du patient:', error);
      throw error;
    }
  },

  /**
   * Met à jour un patient
   * @param {string|number} id
   * @param {Object} patientData
   * @returns {Promise<Object>}
   */
  update: async (id, patientData) => {
    try {
      const response = await apiClient.put(`/patients/${id}/`, patientData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du patient ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime un patient
   * @param {string|number} id
   * @returns {Promise<void>}
   */
  delete: async (id) => {
    try {
      await apiClient.delete(`/patients/${id}/`);
    } catch (error) {
      console.error(`Erreur lors de la suppression du patient ${id}:`, error);
      throw error;
    }
  },
};

/**
 * Service pour les observations
 */
export const observationService = {
  /**
   * Récupère toutes les observations
   * @returns {Promise<Array>}
   */
  getAll: async (params = {}) => {
    try {
      const response = await apiClient.get('/observations/', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des observations:', error);
      throw error;
    }
  },

  /**
   * Crée une nouvelle observation
   * @param {Object} observationData
   * @returns {Promise<Object>}
   */
  create: async (observationData) => {
    try {
      const response = await apiClient.post('/observations/', observationData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'observation:', error);
      throw error;
    }
  },
};

export default apiClient;
