// src/pages/admin/components/UserTable.tsx
import { useState } from 'react'
import { adminApi } from '../../api/adminApi'
import { UserRow } from './UserRow'
import { UserDetailModal } from './UserDetailModal'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import type { UserDTO } from '../../types/admin.types'
import { ChevronLeft, ChevronRight, Users } from 'lucide-react'

interface UserTableProps {
  users: UserDTO[]
  loading: boolean
  totalPages: number
  currentPage: number
  onPageChange: (page: number) => void
  onUserUpdate: () => void
  onUserDelete: () => void
  photoUrls?: Record<string, string>  // ✅ AJOUT
}

export function UserTable({
  users,
  loading,
  totalPages,
  currentPage,
  onPageChange,
  onUserUpdate,
  onUserDelete,
  photoUrls = {}  // ✅ AJOUT
}: UserTableProps) {
  const [selectedUser, setSelectedUser] = useState<UserDTO | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [userToDelete, setUserToDelete] = useState<UserDTO | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleViewUser = (user: UserDTO) => {
    setSelectedUser(user)
    setShowDetailModal(true)
  }

  const handleDeleteClick = (user: UserDTO) => {
    setUserToDelete(user)
    setShowDeleteConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!userToDelete) return
    setDeleting(true)
    try {
      await adminApi.deleteUser(userToDelete.id)
      setShowDeleteConfirm(false)
      setUserToDelete(null)
      onUserDelete()
    } catch (err) {
      console.error('Erreur suppression:', err)
    } finally {
      setDeleting(false)
    }
  }

  const handleModalClose = () => {
    setShowDetailModal(false)
    setSelectedUser(null)
  }

  const handleModalUpdate = () => {
    setShowDetailModal(false)
    setSelectedUser(null)
    onUserUpdate()
  }

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Chargement des utilisateurs...
        </div>
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Aucun utilisateur trouvé</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Essayez de modifier vos filtres</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 dark:bg-slate-800/30 border-b border-slate-200/60 dark:border-slate-700/50">
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Utilisateur</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rôle</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Statut</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">État</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Inscription</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                onView={handleViewUser}
                onDelete={handleDeleteClick}
                photoUrl={photoUrls[user.id]}  // ✅ AJOUT
              />
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-700/50">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Page <span className="font-medium text-slate-900 dark:text-white">{currentPage + 1}</span> sur {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-slate-500 dark:text-slate-400 px-2">
              {currentPage + 1} / {totalPages}
            </span>
            <button
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <UserDetailModal
        user={selectedUser}
        isOpen={showDetailModal}
        onClose={handleModalClose}
        onUpdate={handleModalUpdate}
      />

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer l'utilisateur ${userToDelete?.prenom} ${userToDelete?.nom} ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        loading={deleting}
        danger
      />
    </>
  )
}