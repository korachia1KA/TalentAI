// templateApi.ts
import { apiClient } from './client'
import type { TypeNotification } from '@/types/notification.types'

export interface TemplateDTO {
  id: string
  type: TypeNotification
  sujet: string
  corpsHtml: string
  variablesRequises: string[]
  actif: boolean
  langue: string
}

export interface TemplateCreateDTO {
  type: TypeNotification
  sujet: string
  corpsHtml: string
  variablesRequises: string[]
  langue?: string
}

export const templateApi = {
  listerTous: async (): Promise<TemplateDTO[]> => {
    const { data } = await apiClient.get<TemplateDTO[]>('/templates')
    return data
  },

  getTemplate: async (id: string): Promise<TemplateDTO> => {
    const { data } = await apiClient.get<TemplateDTO>(`/templates/${id}`)
    return data
  },

  getTemplateByType: async (type: TypeNotification): Promise<TemplateDTO> => {
    const { data } = await apiClient.get<TemplateDTO>(`/templates/type/${type}`)
    return data
  },

  creer: async (dto: TemplateCreateDTO): Promise<TemplateDTO> => {
    const { data } = await apiClient.post<TemplateDTO>('/templates', dto)
    return data
  },

  modifier: async (id: string, dto: TemplateCreateDTO): Promise<TemplateDTO> => {
    const { data } = await apiClient.put<TemplateDTO>(`/templates/${id}`, dto)
    return data
  },

  toggleActif: async (id: string): Promise<TemplateDTO> => {
    const { data } = await apiClient.patch<TemplateDTO>(`/templates/${id}/actif`)
    return data
  },

  previewTemplate: async (payload: { htmlContent: string; contexte?: Record<string, unknown> }): Promise<string> => {
    const { data } = await apiClient.post<string>('/templates/preview', payload)
    return data
  },

  supprimer: async (id: string): Promise<void> => {
    await apiClient.delete(`/templates/${id}`)
  }
}