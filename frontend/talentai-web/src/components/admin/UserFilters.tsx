// src/pages/admin/components/UserFilters.tsx
import { useState } from 'react'
import { ROLES, STATUTS_COMPTE } from '../../types/auth.types'
import type { UserFilterDTO } from '../../types/admin.types'
import { Search, Filter, ChevronDown, ChevronUp, X } from 'lucide-react'

interface UserFiltersProps {
  filters: UserFilterDTO
  onFilterChange: (filters: Partial<UserFilterDTO>) => void
  onSearch: (search: string) => void
}

const selectClasses = `
  w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700
  rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white
  focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
  transition-all duration-200 appearance-none
`

const inputClasses = `
  w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700
  rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white
  focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
  transition-all duration-200 placeholder:text-slate-400 dark:placeholder:text-slate-500
`

export function UserFilters({ filters, onFilterChange, onSearch }: UserFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || '')
  const [expanded, setExpanded] = useState(true)

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(searchValue)
  }

  const handleClearSearch = () => {
    setSearchValue('')
    onSearch('')
  }

  const handleRoleChange = (role: string) => {
    onFilterChange({
      role: role === 'all' ? undefined : role as any,
      page: 0
    })
  }

  const handleStatusChange = (statut: string) => {
    onFilterChange({
      statut: statut === 'all' ? undefined : statut as any,
      page: 0
    })
  }

  const handleActiveChange = (value: string) => {
    onFilterChange({
      estActif: value === 'all' ? undefined : value === 'true',
      page: 0
    })
  }

  const handleSortChange = (sortBy: string) => {
    const direction = sortBy === filters.sortBy && filters.sortDirection === 'asc' ? 'desc' : 'asc'
    onFilterChange({ sortBy, sortDirection: direction })
  }

  const sortBtnClasses = (active: boolean) => `
    px-3 py-1.5 text-xs font-medium rounded-lg border transition-all duration-200
    ${active
      ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/25'
      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
    }
  `

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.role) count++
    if (filters.statut) count++
    if (filters.estActif !== undefined) count++
    if (filters.search) count++
    return count
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Filter className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Filtres
          </span>
          {getActiveFiltersCount() > 0 && (
            <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full">
              {getActiveFiltersCount()}
            </span>
          )}
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
      </div>

      {/* Recherche */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par email, nom ou prénom..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className={`${inputClasses} pl-10 pr-10`}
          />
          {searchValue && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-500/25 transition-all duration-200 whitespace-nowrap flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          Rechercher
        </button>
      </form>

      {/* Filtres avancés */}
      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-200/60 dark:border-slate-700/50">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rôle</label>
            <select
              value={filters.role || 'all'}
              onChange={(e) => handleRoleChange(e.target.value)}
              className={selectClasses}
            >
              <option value="all">Tous les rôles</option>
              {Object.values(ROLES).map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Statut</label>
            <select
              value={filters.statut || 'all'}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={selectClasses}
            >
              <option value="all">Tous les statuts</option>
              {Object.values(STATUTS_COMPTE).map((statut) => (
                <option key={statut} value={statut}>{statut.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">État</label>
            <select
              value={filters.estActif === undefined ? 'all' : String(filters.estActif)}
              onChange={(e) => handleActiveChange(e.target.value)}
              className={selectClasses}
            >
              <option value="all">Tous</option>
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Trier par</label>
            <div className="flex flex-wrap gap-2">
              <button
                className={sortBtnClasses(filters.sortBy === 'dateInscription')}
                onClick={() => handleSortChange('dateInscription')}
              >
                Date {filters.sortBy === 'dateInscription' && (filters.sortDirection === 'asc' ? '↑' : '↓')}
              </button>
              <button
                className={sortBtnClasses(filters.sortBy === 'nom')}
                onClick={() => handleSortChange('nom')}
              >
                Nom {filters.sortBy === 'nom' && (filters.sortDirection === 'asc' ? '↑' : '↓')}
              </button>
              <button
                className={sortBtnClasses(filters.sortBy === 'email')}
                onClick={() => handleSortChange('email')}
              >
                Email {filters.sortBy === 'email' && (filters.sortDirection === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}