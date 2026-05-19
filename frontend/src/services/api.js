import axios from 'axios';

/**
 * Configuration de l'instance Axios pour les appels API vers le backend.
 */
const api = axios.create({
    baseURL: 'http://localhost:8080/api', // URL de base du backend Spring Boot
});

/**
 * Intercepteur de requête :
 * S'exécute avant chaque appel API pour injecter automatiquement le token JWT 
 * dans les en-têtes (Header Authorization) si celui-ci est présent dans le localStorage.
 */
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;
