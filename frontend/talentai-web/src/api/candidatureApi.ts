import { apiClient } from './client'
import type {
  CandidatureCreateDTO,
  CandidatureDTO,
  CandidatureDetailDTO,
  ChangerStatutDTO,
  NoteInterneCreateDTO,
  NoteInterneDTO,
  AnalyseMLDTO
} from '@/types/candidature.types'

export const candidatureApi = {
  postuler: async (dto: CandidatureCreateDTO): Promise<CandidatureDTO> => {
    const { data } = await apiClient.post<CandidatureDTO>('/candidatures', dto)
    return data
  },

  mesCandidatures: async (): Promise<CandidatureDTO[]> => {
    const { data } = await apiClient.get<CandidatureDTO[]>('/candidatures/mes-candidatures')
    return data
  },

  listerParOffre: async (offreId: string): Promise<CandidatureDTO[]> => {
    const { data } = await apiClient.get<CandidatureDTO[]>(`/candidatures/offres/${offreId}`)
    return data
  },

  getDetail: async (candidatureId: string): Promise<CandidatureDetailDTO> => {
    const { data } = await apiClient.get<CandidatureDetailDTO>(`/candidatures/${candidatureId}`)
    return data
  },

  changerStatut: async (candidatureId: string, dto: ChangerStatutDTO): Promise<CandidatureDTO> => {
    const { data } = await apiClient.patch<CandidatureDTO>(`/candidatures/${candidatureId}/statut`, dto)
    return data
  },

  ajouterNote: async (candidatureId: string, dto: NoteInterneCreateDTO): Promise<NoteInterneDTO> => {
    const { data } = await apiClient.post<NoteInterneDTO>(`/candidatures/${candidatureId}/notes`, dto)
    return data
  },
  supprimer: async (candidatureId: string): Promise<void> => {
    await apiClient.delete(`/candidatures/${candidatureId}`)
  },

  getAnalysesML: async (candidatureId: string): Promise<AnalyseMLDTO[]> => {
    const { data } = await apiClient.get<AnalyseMLDTO[]>(`/candidatures/${candidatureId}/analyses-ml`)
    return data
  },
}
