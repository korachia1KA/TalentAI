// src/types/notification.types.ts

// ✅ Type dynamique venant de l'API
export type TypeNotification = string

export type StatutNotification = 'EN_ATTENTE' | 'ENVOYEE' | 'ECHOUEE'

export interface NotificationDTO {
  id: string
  type: TypeNotification
  sujet: string
  statut: StatutNotification
  dateCreation: string
  dateEnvoi: string | null
}

export interface PreferenceNotificationDTO {
  id: string
  type: TypeNotification
  canalEmailActif: boolean
  canalInAppActif: boolean
}

export interface PreferenceNotificationUpdateDTO {
  type: TypeNotification
  canalEmailActif: boolean
  canalInAppActif: boolean
}

export interface PlageSilenceDTO {
  id?: string
  heureDebut: string
  heureFin: string
  fuseauHoraire?: string
  joursActifs?: string[]
}

// ✅ Labels par défaut (frontend)
export const TYPES_NOTIFICATION_LABELS: Record<string, string> = {
  CONFIRMATION_CANDIDATURE: 'Confirmation de candidature',
  CHANGEMENT_STATUT_CANDIDATURE: 'Changement de statut',
  RESULTAT_ANALYSE_IA_DISPONIBLE: 'Analyse IA disponible',
  CONFIRMATION_INSCRIPTION: "Confirmation d'inscription",
  VERIFICATION_EMAIL: 'Vérification email',
  RESET_MOT_DE_PASSE: 'Réinitialisation mot de passe',
  CHANGEMENT_EMAIL: 'Changement email'
}