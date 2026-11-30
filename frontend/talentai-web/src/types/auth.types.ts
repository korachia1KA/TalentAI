// src/types/auth.types.ts

/**
 * Rôles utilisateur
 */
 export type Role = 'CANDIDAT' | 'RECRUTEUR' | 'ADMINISTRATEUR'

 /**
  * Niveaux d'étude
  */
 export type NiveauEtude = 'BAC' | 'BAC_PLUS_2' | 'LICENCE' | 'MASTER' | 'DOCTORAT'
 
 /**
  * Niveaux d'expérience
  */
 export type NiveauExperience = 'DEBUTANT' | 'JUNIOR' | 'CONFIRME' | 'SENIOR' | 'EXPERT'
 
 /**
  * Statut du compte
  */
 export type StatutCompte = 'EN_ATTENTE_VERIFICATION' | 'ACTIF' | 'INACTIF' | 'SUSPENDU' | 'VERROUILLE_TENTATIVES'
 
 /**
  * Type de consentement RGPD
  */
 export type TypeConsentement = 'TRAITEMENT_DONNEES_CANDIDATURE' | 'PARTAGE_PROFIL_RECRUTEURS' | 'COMMUNICATIONS_MARKETING' | 'ANALYSE_IA_CV'
 
 // ============ REQUÊTES ============
 
 /**
  * Requête d'inscription
  */
 export interface RegisterRequest {
   email: string
   password: string
   nom: string
   prenom: string
   telephone?: string
   role: Role
   accepteRGPD?: boolean
 
   // Champs pour CANDIDAT
   photoProfilUrl?: string
   niveauEtude?: NiveauEtude
   niveauExperience?: NiveauExperience
   disponible?: boolean
   adresse?: Adresse
 
   // Champs pour RECRUTEUR
   poste?: string
   entrepriseNom?: string
 
   // Champs pour ADMINISTRATEUR
   niveauAcces?: string
 }
 
 /**
  * Requête de connexion
  */
 export interface LoginRequest {
   email: string
   password: string
 }
 
 /**
  * Requête de rafraîchissement de token
  */
 export interface RefreshTokenRequest {
   refreshToken: string
 }
 
 /**
  * Requête de demande de réinitialisation de mot de passe
  */
 export interface ForgotPasswordRequest {
   email: string
 }
 
 /**
  * Requête de réinitialisation de mot de passe avec token
  */
 export interface ResetPasswordRequest {
   token: string
   nouveauMotDePasse: string
   confirmationMotDePasse?: string
 }
 
 /**
  * Requête de vérification d'email
  */
 export interface VerifyEmailRequest {
   token: string
 }
 
 /**
  * Requête de renvoi de vérification
  */
 export interface ResendVerificationRequest {
   email: string
 }
 
 /**
  * Requête de changement de statut utilisateur
  */
 export interface UserStatusRequest {
   estActif: boolean
 }
 
 // ============ RÉPONSES ============
 
 /**
  * Réponse de connexion
  */
 export interface LoginResponse {
   accessToken: string
   refreshToken: string
   tokenType?: string
   userId: string
   email: string
   role: Role
   nom?: string
   prenom?: string
   telephone?: string
   statut?: string
   estActif?: boolean
   dateInscription?: string
   dateDerniereConnexion?: string | null
   expiresIn?: number
   message?: string
   success?: boolean
 }
 
 /**
  * Réponse de rafraîchissement de token
  */
 export interface RefreshTokenResponse {
   accessToken: string
   refreshToken: string
   tokenType?: string
   userId?: string
   email?: string
   role?: Role
   nom?: string
   prenom?: string
   expiresIn?: number
   message?: string
   success?: boolean
 }
 
 /**
  * Réponse avec utilisateur résumé
  */
 export interface UtilisateurResume {
   id: string
   email: string
   nom: string
   prenom: string
   role: Role
   estActif?: boolean
   statut?: StatutCompte
 }
 
 /**
  * Réponse d'erreur API
  */
 export interface ApiErrorResponse {
   timestamp?: string
   status?: number
   erreur?: string
   message: string
   chemin?: string
   details?: string[]
 }
 
 // ============ ENTITÉS ============
 
 /**
  * Adresse
  */
 export interface Adresse {
   rue: string
   ville: string
   codePostal: string
   pays: string
   latitude?: number
   longitude?: number
 }
 
 /**
  * Consentement RGPD
  */
 export interface ConsentementRGPD {
   id: string
   type: TypeConsentement
   accorde: boolean
   versionPolitique: string
   dateConsentement: string
   dateRetrait: string | null
 }
 
 /**
  * Utilisateur complet
  */
 export interface Utilisateur {
   id: string
   email: string
   nom: string
   prenom: string
   telephone: string
   dateInscription: string
   dateDerniereConnexion: string | null
   statut: StatutCompte
   role: Role
   estActif: boolean
   consentements: ConsentementRGPD[]
   photoProfilUrl?: string
   niveauEtude?: NiveauEtude
   niveauExperience?: NiveauExperience
   disponible?: boolean
   adresse?: Adresse
   poste?: string
   entrepriseNom?: string
   niveauAcces?: string
 }
 
 // ============ PAYLOAD JWT ============
 
 /**
  * Payload du JWT
  */
 export interface JwtPayload {
   sub: string // email
   userId: string
   role: Role
   nom: string
   prenom: string
   iat: number // émis à
   exp: number // expiration
   entrepriseId?: string
   entrepriseNom?: string
 }
 
 // ============ CONTEXTE ============
 
 /**
  * Contexte d'authentification
  */
 export interface AuthContextType {
   userId: string | null
   email: string | null
   nom: string | null
   prenom: string | null
   role: Role | null
   isAuthenticated: boolean
   isLoading: boolean
   setSession: (reponse: LoginResponse) => void
   logout: () => Promise<void>
   refreshUser: () => void
   getAccessToken: () => string | null
 }
 
 // ============ CONSTANTES ============
 
 export const ROLES = {
   CANDIDAT: 'CANDIDAT' as Role,
   RECRUTEUR: 'RECRUTEUR' as Role,
   ADMINISTRATEUR: 'ADMINISTRATEUR' as Role
 } as const
 
 export const STATUTS_COMPTE = {
   EN_ATTENTE_VERIFICATION: 'EN_ATTENTE_VERIFICATION' as StatutCompte,
   ACTIF: 'ACTIF' as StatutCompte,
   INACTIF: 'INACTIF' as StatutCompte,
   SUSPENDU: 'SUSPENDU' as StatutCompte,
   VERROUILLE_TENTATIVES: 'VERROUILLE_TENTATIVES' as StatutCompte
 } as const
 
 export const NIVEAUX_ETUDE = {
   BAC: 'BAC' as NiveauEtude,
   BAC_PLUS_2: 'BAC_PLUS_2' as NiveauEtude,
   LICENCE: 'LICENCE' as NiveauEtude,
   MASTER: 'MASTER' as NiveauEtude,
   DOCTORAT: 'DOCTORAT' as NiveauEtude
 } as const
 
 export const NIVEAUX_EXPERIENCE = {
   DEBUTANT: 'DEBUTANT' as NiveauExperience,
   JUNIOR: 'JUNIOR' as NiveauExperience,
   CONFIRME: 'CONFIRME' as NiveauExperience,
   SENIOR: 'SENIOR' as NiveauExperience,
   EXPERT: 'EXPERT' as NiveauExperience
 } as const
 
 // ============ FONCTIONS UTILITAIRES ============
 
 export function isValidRole(role: string): role is Role {
   return Object.values(ROLES).includes(role as Role)
 }
 
 export function roleToAuthority(role: Role): string {
   return `ROLE_${role}`
 }
 
 export function userHasRole(user: UtilisateurResume | null, requiredRole: Role | Role[]): boolean {
   if (!user) return false
 
   const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
   return roles.some(r => user.role === r)
 }