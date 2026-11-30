// src/pages/admin/AdminCompetencesPage.tsx
import { useState, useEffect, useRef, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/context/ToastContext'
import { profileApi } from '@/api/profileApi'
import type { CompetenceDTO, CreateCompetenceRequest, UpdateCompetenceRequest } from '@/types/competence.types'
import {
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaSearch,
  FaSpinner,
  FaCheckCircle,
  FaTimesCircle,
  FaCode,
  FaLightbulb,
  FaFilter,
  FaTimes,
  FaSave,
  FaArrowLeft,
  FaUserCheck,
  FaUserTimes,
  FaShieldAlt,
  FaExclamationTriangle,
  FaInfoCircle,
  FaDownload,
  FaUpload
} from 'react-icons/fa'

// ============================================================
// TYPES
// ============================================================
type CompetenceCategorie = 'TOUS' | 'PROGRAMMATION' | 'FRAMEWORK' | 'BASE_DONNEES' | 'CLOUD' | 'DEVOPS' | 'SECURITE' | 'DESIGN' | 'MANAGEMENT' | 'COMMUNICATION' | 'LANGUES' | 'AUTRE'

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export function AdminCompetencesPage() {
  const navigate = useNavigate()
  const { notifier } = useToast()

  // ============================================================
  // ÉTATS
  // ============================================================
  const [competences, setCompetences] = useState<CompetenceDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categorieFiltre, setCategorieFiltre] = useState<CompetenceCategorie>('TOUS')
  const [filtreType, setFiltreType] = useState<'TOUS' | 'TECHNIQUE' | 'NON_TECHNIQUE'>('TOUS')

  // États pour le modal d'ajout/modification
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<CreateCompetenceRequest>({
    nom: '',
    categorie: '',
    description: '',
    estCompetenceTechnique: true,
    validee: true
  })
  const [submitting, setSubmitting] = useState(false)

  // États pour le modal de suppression
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // ============================================================
  // CHARGEMENT
  // ============================================================
  useEffect(() => {
    loadCompetences()
  }, [])

  const loadCompetences = async () => {
    try {
      setLoading(true)
      const data = await profileApi.getAllCompetences()
      setCompetences(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Erreur chargement compétences:', error)
      notifier('erreur', 'Erreur lors du chargement des compétences')
    } finally {
      setLoading(false)
    }
  }

  // ============================================================
  // FILTRAGE
  // ============================================================
  const filteredCompetences = competences.filter(comp => {
    // Filtre recherche
    const matchSearch = comp.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (comp.description?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    if (!matchSearch) return false

    // Filtre catégorie
    if (categorieFiltre !== 'TOUS' && comp.categorie !== categorieFiltre) return false

    // Filtre type
    if (filtreType === 'TECHNIQUE' && !comp.estCompetenceTechnique) return false
    if (filtreType === 'NON_TECHNIQUE' && comp.estCompetenceTechnique) return false

    return true
  })

  // ============================================================
  // STATISTIQUES
  // ============================================================
  const stats = {
    total: competences.length,
    techniques: competences.filter(c => c.estCompetenceTechnique).length,
    nonTechniques: competences.filter(c => !c.estCompetenceTechnique).length,
    validees: competences.filter(c => c.validee).length,
    nonValidees: competences.filter(c => !c.validee).length
  }

  // ============================================================
  // CRUD - OUVERTURE MODALS
  // ============================================================
  const handleOpenCreate = () => {
    setIsEditing(false)
    setEditingId(null)
    setFormData({
      nom: '',
      categorie: '',
      description: '',
      estCompetenceTechnique: true,
      validee: true
    })
    setShowModal(true)
  }

  const handleOpenEdit = (competence: CompetenceDTO) => {
    setIsEditing(true)
    setEditingId(competence.id)
    setFormData({
      nom: competence.nom,
      categorie: competence.categorie || '',
      description: competence.description || '',
      estCompetenceTechnique: competence.estCompetenceTechnique,
      validee: competence.validee
    })
    setShowModal(true)
  }

  const handleOpenDelete = (id: string) => {
    setDeleteId(id)
    setShowDeleteModal(true)
  }

  // ============================================================
  // CRUD - SAUVEGARDE
  // ============================================================
  const handleSave = async () => {
    if (!formData.nom.trim()) {
      notifier('erreur', 'Le nom de la compétence est requis')
      return
    }

    try {
      setSubmitting(true)

      if (isEditing && editingId) {
        // Modification
        await profileApi.updateCompetence(editingId, formData as UpdateCompetenceRequest)
        notifier('succes', 'Compétence mise à jour avec succès')
      } else {
        // Création
        await profileApi.createCompetence(formData as CreateCompetenceRequest)
        notifier('succes', 'Compétence créée avec succès')
      }

      await loadCompetences()
      setShowModal(false)
    } catch (error: any) {
      console.error('Erreur sauvegarde compétence:', error)
      notifier('erreur', error.response?.data?.message || 'Erreur lors de la sauvegarde')
    } finally {
      setSubmitting(false)
    }
  }

  // ============================================================
  // CRUD - SUPPRESSION
  // ============================================================
  const handleDelete = async () => {
    if (!deleteId) return

    try {
      setDeleting(true)
      await profileApi.deleteCompetence(deleteId)
      notifier('succes', 'Compétence supprimée avec succès')
      await loadCompetences()
      setShowDeleteModal(false)
    } catch (error: any) {
      console.error('Erreur suppression compétence:', error)
      notifier('erreur', error.response?.data?.message || 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  // ============================================================
  // CRUD - VALIDATION
  // ============================================================
  const handleToggleValidation = async (id: string, currentValidee: boolean) => {
    try {
      const competence = competences.find(c => c.id === id)
      if (!competence) return

      await profileApi.updateCompetence(id, {
        ...competence,
        validee: !currentValidee
      } as UpdateCompetenceRequest)

      notifier('succes', `Compétence ${!currentValidee ? 'validée' : 'invalidée'} avec succès`)
      await loadCompetences()
    } catch (error: any) {
      console.error('Erreur validation compétence:', error)
      notifier('erreur', error.response?.data?.message || 'Erreur lors de la validation')
    }
  }

  // ============================================================
  // RENDU - CHARGEMENT
  // ============================================================
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <FaSpinner className="w-10 h-10 animate-spin text-indigo-500" />
          <p className="text-gray-500 dark:text-gray-400">Chargement des compétences...</p>
        </div>
      </div>
    )
  }

  // ============================================================
  // COMPOSANTS STYLES
  // ============================================================
  const Badge = ({ children, variant = 'primary' }: { children: React.ReactNode; variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' }) => {
    const variants = {
      primary: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400',
      success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
      warning: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
      danger: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
      info: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400'
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
        {children}
      </span>
    )
  }

  const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 ${className}`}>
      {children}
    </div>
  )

  // ============================================================
  // RENDU PRINCIPAL
  // ============================================================
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <button
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors mb-1"
            >
              <FaArrowLeft className="w-4 h-4" />
              Retour au tableau de bord
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Gestion des Compétences
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Gérez la liste globale des compétences disponibles pour les utilisateurs
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
          >
            <FaPlus className="w-4 h-4" />
            Ajouter une compétence
          </button>
        </div>

        {/* STATISTIQUES */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
          </Card>
          <Card className="p-4 text-center border-indigo-200 dark:border-indigo-800">
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.techniques}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Techniques</p>
          </Card>
          <Card className="p-4 text-center border-amber-200 dark:border-amber-800">
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.nonTechniques}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Non techniques</p>
          </Card>
          <Card className="p-4 text-center border-emerald-200 dark:border-emerald-800">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.validees}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Validées</p>
          </Card>
        </div>

        {/* FILTRES */}
        <Card className="mb-6">
          <div className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Rechercher une compétence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            <select
              value={categorieFiltre}
              onChange={(e) => setCategorieFiltre(e.target.value as CompetenceCategorie)}
              className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            >
              <option value="TOUS">Toutes catégories</option>
              <option value="PROGRAMMATION">Programmation</option>
              <option value="FRAMEWORK">Framework</option>
              <option value="BASE_DONNEES">Base de données</option>
              <option value="CLOUD">Cloud</option>
              <option value="DEVOPS">DevOps</option>
              <option value="SECURITE">Sécurité</option>
              <option value="DESIGN">Design</option>
              <option value="MANAGEMENT">Management</option>
              <option value="COMMUNICATION">Communication</option>
              <option value="LANGUES">Langues</option>
              <option value="AUTRE">Autre</option>
            </select>
            <select
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value as 'TOUS' | 'TECHNIQUE' | 'NON_TECHNIQUE')}
              className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            >
              <option value="TOUS">Tous les types</option>
              <option value="TECHNIQUE">Techniques</option>
              <option value="NON_TECHNIQUE">Non techniques</option>
            </select>
          </div>
        </Card>

        {/* LISTE DES COMPÉTENCES */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Catégorie</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Utilisateurs</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredCompetences.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <FaCode className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                        <p>Aucune compétence trouvée</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCompetences.map((competence) => (
                    <tr key={competence.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 dark:text-white">{competence.nom}</span>
                          {competence.estCompetenceTechnique ? (
                            <FaCode className="w-3.5 h-3.5 text-indigo-500" />
                          ) : (
                            <FaLightbulb className="w-3.5 h-3.5 text-amber-500" />
                          )}
                        </div>
                        {competence.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{competence.description}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {competence.categorie ? (
                          <Badge variant="info">{competence.categorie}</Badge>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 text-sm">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={competence.estCompetenceTechnique ? 'primary' : 'warning'}>
                          {competence.estCompetenceTechnique ? 'Technique' : 'Non technique'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {competence.validee ? (
                          <Badge variant="success">
                            <FaCheckCircle className="w-3 h-3" />
                            Validée
                          </Badge>
                        ) : (
                          <Badge variant="warning">
                            <FaTimesCircle className="w-3 h-3" />
                            En attente
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {competence.utilisateurCount || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {/* Bouton Valider/Invalider */}
                          <button
                            onClick={() => handleToggleValidation(competence.id, competence.validee)}
                            className="p-2 text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all"
                            title={competence.validee ? 'Invalider' : 'Valider'}
                          >
                            {competence.validee ? (
                              <FaCheckCircle className="w-4 h-4" />
                            ) : (
                              <FaUserCheck className="w-4 h-4" />
                            )}
                          </button>

                          {/* Bouton Modifier */}
                          <button
                            onClick={() => handleOpenEdit(competence)}
                            className="p-2 text-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-all"
                            title="Modifier"
                          >
                            <FaEdit className="w-4 h-4" />
                          </button>

                          {/* Bouton Supprimer */}
                          <button
                            onClick={() => handleOpenDelete(competence.id)}
                            className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                            title="Supprimer"
                          >
                            <FaTrashAlt className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* ============================================================
            MODAL AJOUT/MODIFICATION
            ============================================================ */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {isEditing ? 'Modifier la compétence' : 'Ajouter une compétence'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                >
                  <FaTimes className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Nom de la compétence *
                  </label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ex: React, Java, Python, Leadership..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Catégorie
                  </label>
                  <select
                    value={formData.categorie}
                    onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Sélectionner une catégorie</option>
                    <option value="PROGRAMMATION">Programmation</option>
                    <option value="FRAMEWORK">Framework</option>
                    <option value="BASE_DONNEES">Base de données</option>
                    <option value="CLOUD">Cloud</option>
                    <option value="DEVOPS">DevOps</option>
                    <option value="SECURITE">Sécurité</option>
                    <option value="DESIGN">Design</option>
                    <option value="MANAGEMENT">Management</option>
                    <option value="COMMUNICATION">Communication</option>
                    <option value="LANGUES">Langues</option>
                    <option value="AUTRE">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Description de la compétence..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Type
                    </label>
                    <select
                      value={formData.estCompetenceTechnique ? 'true' : 'false'}
                      onChange={(e) => setFormData({ ...formData, estCompetenceTechnique: e.target.value === 'true' })}
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="true">Technique</option>
                      <option value="false">Non technique</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Statut
                    </label>
                    <select
                      value={formData.validee ? 'true' : 'false'}
                      onChange={(e) => setFormData({ ...formData, validee: e.target.value === 'true' })}
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="true">Validée</option>
                      <option value="false">En attente</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <FaSpinner className="w-4 h-4 animate-spin" />
                        Sauvegarde...
                      </>
                    ) : (
                      <>
                        <FaSave className="w-4 h-4" />
                        {isEditing ? 'Mettre à jour' : 'Ajouter'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================
            MODAL CONFIRMATION SUPPRESSION
            ============================================================ */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full shadow-2xl p-6">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <FaExclamationTriangle className="w-8 h-8 text-red-500" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
                Confirmer la suppression
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
                Êtes-vous sûr de vouloir supprimer cette compétence ?<br />
                Cette action est irréversible et peut affecter les utilisateurs qui l'ont.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-all"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <>
                      <FaSpinner className="w-4 h-4 animate-spin" />
                      Suppression...
                    </>
                  ) : (
                    <>
                      <FaTrashAlt className="w-4 h-4" />
                      Supprimer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}