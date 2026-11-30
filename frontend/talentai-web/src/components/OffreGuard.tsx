// src/components/OffreGuard.tsx
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { offreApi } from '@/api/offreApi'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { FaSpinner, FaExclamationTriangle, FaBuilding } from 'react-icons/fa'

interface OffreGuardProps {
  children: React.ReactNode
}

export function OffreGuard({ children }: OffreGuardProps) {
  const { offreId } = useParams<{ offreId: string }>()
  const navigate = useNavigate()
  const { notifier } = useToast()
  const { userId, isAuthenticated } = useAuth()
  
  const [loading, setLoading] = useState(true)
  const [offre, setOffre] = useState<any>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    const checkOffre = async () => {
      if (!offreId) {
        setErreur('Offre non spécifiée')
        setLoading(false)
        return
      }

      if (!isAuthenticated) {
        setErreur('Vous devez être connecté')
        setLoading(false)
        return
      }

      try {
        console.log('🔍 Vérification de l\'offre:', offreId)
        const offreData = await offreApi.getById(offreId)
        setOffre(offreData)
        
        console.log('✅ Offre trouvée:', offreData.titre)

        // Vérifier que l'offre est active
        const statut = offreData.statut?.toUpperCase() || ''
        if (!['ACTIVE', 'PUBLIEE', 'OUVERTE'].includes(statut)) {
          setErreur('Cette offre n\'est plus disponible')
          notifier('erreur', 'Offre non disponible')
        }

        // Vérifier que l'utilisateur n'est pas le recruteur
        if (offreData.recruteurId && offreData.recruteurId === userId) {
          setErreur('Vous ne pouvez pas postuler à votre propre offre')
          notifier('erreur', 'Action non autorisée')
        }

        // Vérifier la date d'expiration
        if (offreData.dateExpiration) {
          const dateExpiration = new Date(offreData.dateExpiration)
          if (dateExpiration < new Date()) {
            setErreur('Cette offre a expiré')
            notifier('erreur', 'Offre expirée')
          }
        }

      } catch (error: any) {
        console.error('❌ Erreur lors de la vérification de l\'offre:', error)
        
        if (error.response?.status === 404) {
          setErreur('L\'offre n\'existe pas ou a été supprimée')
          notifier('erreur', 'Offre introuvable')
        } else if (error.response?.status === 403) {
          setErreur('Vous n\'avez pas accès à cette offre')
          notifier('erreur', 'Accès non autorisé')
        } else {
          setErreur('Erreur lors du chargement de l\'offre')
          notifier('erreur', 'Erreur technique')
        }
      } finally {
        setLoading(false)
      }
    }

    checkOffre()
  }, [offreId, userId, isAuthenticated, navigate, notifier])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <FaSpinner className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-gray-500 dark:text-gray-400">Vérification de l'offre...</p>
      </div>
    )
  }

  if (erreur || !offre) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 px-4 text-center">
        <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
          <FaExclamationTriangle className="w-10 h-10 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {erreur || 'Offre non disponible'}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          {erreur?.includes('propre') 
            ? 'Vous ne pouvez pas postuler à une offre que vous avez créée.'
            : 'L\'offre à laquelle vous essayez de postuler n\'est plus disponible.'}
        </p>
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => navigate('/offres')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
          >
            Voir les offres
          </button>
          {erreur?.includes('propre') && (
            <button
              onClick={() => navigate('/mes-offres')}
              className="px-6 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-colors"
            >
              Mes offres
            </button>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}