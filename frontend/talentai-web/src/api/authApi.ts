// src/api/authApi.ts
import apiClient, { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from './client';
import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  RegisterRequest,
  UtilisateurResume,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/auth.types';

export const authApi = {
  register: async (dto: RegisterRequest): Promise<UtilisateurResume> => {
    const { data } = await apiClient.post<UtilisateurResume>('/auth/register', dto);
    return data;
  },

  login: async (dto: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', dto);
    const data = response.data;
    
    console.log('📥 Réponse login reçue:', data);

    // Vérifier que les données sont présentes
    if (!data) {
      throw new Error('Aucune réponse du serveur');
    }

    // Extraire les tokens (support des deux formats)
    const accessToken = data.accessToken || data.token || data.access_token;
    const refreshToken = data.refreshToken || data.refresh_token;

    if (!accessToken) {
      console.error('❌ Aucun accessToken dans la réponse:', data);
      throw new Error('Token d\'accès manquant');
    }

    // Stocker les tokens
    localStorage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }

    // Stocker les informations utilisateur
    const userId = data.userId || data.id || data.user_id;
    if (userId && data.email) {
      const userData = {
        userId: userId,
        email: data.email,
        role: data.role || 'CANDIDAT',
        nom: data.nom || '',
        prenom: data.prenom || '',
        telephone: data.telephone || '',
        statut: data.statut || '',
        estActif: data.estActif ?? true,
        dateInscription: data.dateInscription || new Date().toISOString(),
        dateDerniereConnexion: data.dateDerniereConnexion || null,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      console.log('✅ Utilisateur stocké avec userId:', userData.userId);
    } else {
      console.error('❌ userId ou email manquant dans la réponse:', data);
    }

    // Vérifier que les données sont bien stockées
    console.log('🔍 Vérification localStorage:');
    console.log('  - token:', localStorage.getItem(TOKEN_KEY) ? '✅ Présent' : '❌ Absent');
    console.log('  - refresh:', localStorage.getItem(REFRESH_TOKEN_KEY) ? '✅ Présent' : '❌ Absent');
    console.log('  - user:', localStorage.getItem(USER_KEY) ? '✅ Présent' : '❌ Absent');

    // Construire la réponse au format attendu
    const loginResponse: LoginResponse = {
      accessToken: accessToken,
      refreshToken: refreshToken || '',
      tokenType: data.tokenType || 'Bearer',
      userId: userId,
      email: data.email,
      role: data.role || 'CANDIDAT',
      nom: data.nom || '',
      prenom: data.prenom || '',
      telephone: data.telephone || '',
      statut: data.statut || '',
      estActif: data.estActif ?? true,
      dateInscription: data.dateInscription || new Date().toISOString(),
      dateDerniereConnexion: data.dateDerniereConnexion || null,
      expiresIn: data.expiresIn || 86400000,
      message: data.message || 'Connexion réussie',
      success: data.success ?? true,
    };

    console.log('✅ LoginResponse construite:', {
      userId: loginResponse.userId,
      email: loginResponse.email,
      role: loginResponse.role,
    });

    return loginResponse;
  },

  refreshToken: async (): Promise<RefreshTokenResponse> => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      throw new Error('Aucun refresh token disponible');
    }

    const { data } = await apiClient.post<RefreshTokenResponse>('/auth/refresh-token', {
      refreshToken
    });

    localStorage.setItem(TOKEN_KEY, data.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);

    // Mettre à jour l'utilisateur
    if (data.userId) {
      const userStr = localStorage.getItem(USER_KEY);
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          user.userId = data.userId;
          user.email = data.email || user.email;
          user.role = data.role || user.role;
          user.nom = data.nom || user.nom;
          user.prenom = data.prenom || user.prenom;
          localStorage.setItem(USER_KEY, JSON.stringify(user));
        } catch (e) {}
      }
    }

    console.log('✅ Tokens rafraîchis');
    return data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      console.log('🗑️ Tokens et utilisateur supprimés');
    }
  },

  forgotPassword: async (dto: ForgotPasswordRequest): Promise<void> => {
    await apiClient.post('/auth/forgot-password', null, {
      params: { email: dto.email }
    });
  },

  resetPassword: async (dto: ResetPasswordRequest): Promise<void> => {
    await apiClient.post('/auth/reset-password', null, {
      params: {
        token: dto.token,
        newPassword: dto.nouveauMotDePasse
      }
    });
  },

  verifyEmail: async (token: string): Promise<void> => {
    await apiClient.get('/auth/verify-email', {
      params: { token }
    });
  },

  resendVerification: async (email: string): Promise<void> => {
    await apiClient.post('/auth/resend-verification', null, {
      params: { email }
    });
  },

  // ============ UTILITAIRES ============
  getCurrentUser: (): any => {
    const userStr = localStorage.getItem(USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },

  getUserId: (): string | null => {
    const user = authApi.getCurrentUser();
    return user?.userId || null;
  },

  isAuthenticated: (): boolean => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isValid = payload.exp * 1000 > Date.now();
      console.log('🔍 Token valide:', isValid);
      return isValid;
    } catch {
      return false;
    }
  },

  getAccessToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  getRefreshToken: (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }
};