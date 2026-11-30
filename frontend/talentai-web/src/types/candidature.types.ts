export type StatutCandidature = 'EN_ATTENTE' | 'ENTRETIEN' | 'ACCEPTE' | 'REFUSE'

export interface CandidatureCreateDTO {
  offreId: string;
  cvId: string;
  lettreMotivationId?: string;
  // ✅ INFOS CANDIDAT
  candidatEmail?: string;
  candidatPrenom?: string;
  candidatNom?: string;
  // ✅ INFOS RECRUTEUR
  recruteurId?: string;
  recruteurEmail?: string;
  recruteurPrenom?: string;
  // ✅ INFOS OFFRE
  offreTitre?: string;
}

export interface CandidatureDTO {
  id: string
  candidatId: string
  offreId: string
  statut: StatutCandidature
  scoreTechnique: number | null
  dateSoumission: string
  dateDerniereModification: string
}

export interface ScoreMatchingDTO {
  scoreTechnique: number
  justificationTextuelle: string
  competencesValidees: string[]
  competencesManquantes: string[]
}

export interface ProfilComportementalDTO {
  alignementCulturel: number
  softSkillsDetectees: string[]
  syntheseLettre: string
}

export interface GuideEntretienDTO {
  questionsTechniques: string[]
  questionsComportementales: string[]
  pointsForts: string[]
  zonesOmbre: string[]
}

export interface NoteInterneDTO {
  id: string
  recruteurId: string
  contenu: string
  dateCreation: string
}

export interface CandidatureDetailDTO {
  id: string
  candidatId: string
  offreId: string
  cvId: string
  lettreMotivationId: string | null
  statut: StatutCandidature
  dateSoumission: string
  dateDerniereModification: string
  analyseIADisponible: boolean
  scoreMatching: ScoreMatchingDTO | null
  profilComportemental: ProfilComportementalDTO | null
  guideEntretien: GuideEntretienDTO | null
  notesInternes: NoteInterneDTO[]
}

// src/types/candidature.types.ts

export interface ChangerStatutDTO {
  nouveauStatut: StatutCandidature;
  candidatEmail?: string;    // ✅ AJOUTER
  candidatPrenom?: string;   // ✅ AJOUTER
}

export interface NoteInterneCreateDTO {
  recruteurId: string
  contenu: string
}

export interface AnalyseMLDTO {
  id: string
  modelName: string
  prediction: number
  probabilityMatch: number
  probabilityNoMatch: number
  shortlisted: boolean
  shapExplanation: string | null
  limeExplanation: string | null
  dateExecution: string
}

