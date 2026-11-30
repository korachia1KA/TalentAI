// src/api/client.ts
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { RefreshTokenResponse } from '@/types/auth.types';

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  erreur?: string;
  message: string;
  chemin?: string;
  details?: string[];
}

export const TOKEN_KEY = 'talentai_access_token';
export const REFRESH_TOKEN_KEY = 'talentai_refresh_token';
export const USER_KEY = 'talentai_user';

export const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000,
});

// Instance séparée pour le refresh
const refreshClient = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000,
});

// ============================================
// INTERCEPTEUR DE REQUÊTE - Juste le token
// ============================================
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY);
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token ajouté à la requête:', config.url);
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Erreur intercepteur requête:', error);
    return Promise.reject(error);
  }
);

// ============================================
// GESTION DU REFRESH TOKEN
// ============================================
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: Error | null = null) => {
  if (error) {
    failedQueue.forEach(({ reject }) => reject(error));
  } else {
    failedQueue.forEach(({ resolve }) => resolve(null));
  }
  failedQueue = [];
};

const clearSession = (redirectTo: string = '/connexion') => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  console.log('🗑️ Session effacée');
  
  if (window.location.pathname !== redirectTo && 
      window.location.pathname !== '/inscription') {
    window.location.href = redirectTo;
  }
};

const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  
  if (!refreshToken) {
    console.error('❌ Aucun refresh token disponible');
    throw new Error('Aucun refresh token disponible');
  }

  try {
    console.log('🔄 Tentative de rafraîchissement du token...');
    
    const { data } = await refreshClient.post<RefreshTokenResponse>('/auth/refresh-token', {
      refreshToken
    });

    localStorage.setItem(TOKEN_KEY, data.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    
    if (data.userId || data.email) {
      const userData = {
        userId: data.userId,
        email: data.email,
        role: data.role,
        nom: data.nom,
        prenom: data.prenom,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    }
    
    console.log('✅ Tokens rafraîchis avec succès');
    return data.accessToken;
  } catch (error) {
    console.error('❌ Erreur lors du rafraîchissement du token:', error);
    throw error;
  }
};

// ============================================
// INTERCEPTEUR DE RÉPONSE
// ============================================
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ Réponse reçue:', response.config.url, response.status);
    return response;
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { 
      _retry?: boolean;
      _retryCount?: number;
    };

    const isAuthEndpoint = 
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/refresh-token') ||
      originalRequest?.url?.includes('/auth/verify-email') ||
      originalRequest?.url?.includes('/auth/resend-verification');

    console.log(`📡 Erreur ${error.response?.status} sur:`, originalRequest?.url);

    if (error.response?.status === 401 && !isAuthEndpoint && !originalRequest._retry) {
      if (originalRequest._retryCount && originalRequest._retryCount >= 3) {
        console.error('❌ Trop de tentatives de refresh, redirection vers login');
        clearSession();
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;

      if (isRefreshing) {
        console.log('⏳ Refresh en cours, requête mise en file d\'attente');
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            const token = localStorage.getItem(TOKEN_KEY);
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        isRefreshing = false;
        processQueue();
        
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        console.log('🔄 Réessai de la requête avec nouveau token:', originalRequest.url);
        return apiClient(originalRequest);
        
      } catch (refreshError) {
        isRefreshing = false;
        processQueue(refreshError as Error);
        console.error('❌ Refresh échoué, redirection vers login');
        clearSession();
        return Promise.reject(error);
      }
    }

    if (error.response?.status === 401 && isAuthEndpoint) {
      console.log('🔒 Erreur 401 sur route auth, effacement de la session');
      clearSession();
    }

    return Promise.reject(error);
  }
);

export function extraireMessageErreur(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    
    if (data?.details && data.details.length > 0) {
      return data.details.join(' — ');
    }
    
    if (data?.message) {
      return data.message;
    }
    
    if (error.response?.status === 400) {
      return 'La requête est invalide. Veuillez vérifier vos informations.';
    }
    
    if (error.response?.status === 401) {
      return 'Email ou mot de passe incorrect.';
    }
    
    if (error.response?.status === 403) {
      return 'Vous n\'avez pas les permissions nécessaires.';
    }
    
    if (error.response?.status === 404) {
      return 'La ressource demandée n\'existe pas.';
    }
    
    if (error.response?.status === 409) {
      return 'Un compte existe déjà avec cet email.';
    }
    
    if (error.response?.status === 500) {
      return 'Une erreur serveur est survenue. Veuillez réessayer plus tard.';
    }
    
    if (error.code === 'ECONNABORTED') {
      return 'La requête a expiré. Veuillez vérifier votre connexion internet.';
    }
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'Une erreur inattendue s\'est produite. Veuillez réessayer.';
}

export default apiClient;