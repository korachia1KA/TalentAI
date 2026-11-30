// src/components/Layout/AppHeader.tsx
import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSidebar } from "../context/SidebarContext";
import { ThemeToggleButton } from "../components/common/ThemeToggleButton";
import NotificationDropdown from "../components/header/NotificationDropdown";
import UserDropdown from "../components/header/UserDropdown";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { offreApi } from "@/api/offreApi";
import { candidatureApi } from "@/api/candidatureApi";
import { adminApi } from "@/api/adminApi";
import {
  Menu,
  X,
  Loader2,
  ArrowRight,
  AlertCircle,
  Search,
  Building2,
  FileText,
  User
} from "lucide-react";

// ============================================================
// TYPES
// ============================================================
interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: 'offre' | 'candidature' | 'user';
  url: string;
  badge?: string;
  badgeColor?: string;
  icon?: JSX.Element;
}

// ============================================================
// CONFIGURATION PAR RÔLE
// ============================================================
const SEARCH_CONFIG = {
  CANDIDAT: {
    placeholder: "Rechercher une offre... (⌘K)",
    label: "Recherche dans les offres",
    color: 'text-blue-600 dark:text-blue-400',
    icon: Building2
  },
  RECRUTEUR: {
    placeholder: "Rechercher une candidature... (⌘K)",
    label: "Recherche dans les candidatures",
    color: 'text-violet-600 dark:text-violet-400',
    icon: FileText
  },
  ADMINISTRATEUR: {
    placeholder: "Rechercher un utilisateur... (⌘K)",
    label: "Recherche dans les utilisateurs",
    color: 'text-emerald-600 dark:text-emerald-400',
    icon: User
  }
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
const AppHeader: React.FC = () => {
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();
  const { role, user, userId } = useAuth();
  const { notifier } = useToast();
  const navigate = useNavigate();

  // États pour la recherche
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const config = SEARCH_CONFIG[role as keyof typeof SEARCH_CONFIG] || SEARCH_CONFIG.CANDIDAT;

  const handleToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen(!isApplicationMenuOpen);
  };

  // ============================================================
  // RACCOURCI CLAVIER ⌘K
  // ============================================================
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }

      if (event.key === 'Escape') {
        setShowResults(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ============================================================
  // FERMER LES RÉSULTATS EN CLIQUANT AILLEURS
  // ============================================================
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ============================================================
  // ✅ RECHERCHE CONTEXTUELLE SELON LE RÔLE (CORRIGÉ)
  // ============================================================
  const performSearch = useCallback(async (term: string) => {
    if (!term.trim() || term.length < 2) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      let searchResults: SearchResult[] = [];

      // ✅ CANDIDAT → Recherche dans les OFFRES
      if (role === 'CANDIDAT') {
        const offres = await offreApi.search(term);
        searchResults = offres.slice(0, 6).map((offre: any) => ({
          id: offre.id,
          title: offre.titre || 'Offre sans titre',
          subtitle: `${offre.entrepriseNom || 'Entreprise'} · ${offre.ville?.nom || 'Localisation'}`,
          type: 'offre' as const,
          url: `/offres/${offre.id}`,
          badge: offre.statut === 'ACTIVE' ? 'Active' : undefined,
          badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
          icon: <Building2 className="w-4 h-4" />
        }));
      }

      // ✅ RECRUTEUR → Recherche dans les OFFRES (car il gère ses offres)
      else if (role === 'RECRUTEUR') {
        try {
          const offres = await offreApi.search(term);
          // Filtrer les offres du recruteur connecté
          const mesOffres = offres.filter((offre: any) => offre.recruteurId === userId);

          searchResults = mesOffres.slice(0, 6).map((offre: any) => ({
            id: offre.id,
            title: offre.titre || 'Offre sans titre',
            subtitle: `${offre.nombreCandidatures || 0} candidature(s) · ${offre.ville?.nom || 'Localisation'}`,
            type: 'offre' as const,
            url: `/recruiter/offres/${offre.id}`,
            badge: offre.statut === 'ACTIVE' ? 'Active' : offre.statut,
            badgeColor: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
            icon: <FileText className="w-4 h-4" />
          }));

          // Si pas de résultats dans ses offres, chercher dans toutes les offres
          if (searchResults.length === 0) {
            searchResults = offres.slice(0, 6).map((offre: any) => ({
              id: offre.id,
              title: offre.titre || 'Offre sans titre',
              subtitle: `${offre.entrepriseNom || 'Entreprise'} · ${offre.ville?.nom || 'Localisation'}`,
              type: 'offre' as const,
              url: `/offres/${offre.id}`,
              icon: <Building2 className="w-4 h-4" />
            }));
          }
        } catch (error) {
          console.warn('⚠️ Erreur recherche offres pour recruteur:', error);
        }
      }

      // ✅ ADMINISTRATEUR → Recherche dans les UTILISATEURS
      else if (role === 'ADMINISTRATEUR') {
        const response = await adminApi.getUsers({
          search: term,
          size: 6
        });

        searchResults = response.users.map((u: any) => ({
          id: u.id,
          title: `${u.prenom || ''} ${u.nom || 'Utilisateur'}`.trim(),
          subtitle: u.email,
          type: 'user' as const,
          url: `/admin/users/${u.id}`,
          badge: u.role,
          badgeColor: u.role === 'CANDIDAT'
            ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
            : u.role === 'RECRUTEUR'
            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
            : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
          icon: <User className="w-4 h-4" />
        }));
      }

      setResults(searchResults);
      setShowResults(true);
      setSelectedIndex(-1);
    } catch (error) {
      console.error('❌ Erreur de recherche:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [role, userId]);

  // ============================================================
  // DEBOUNCE SUR LA RECHERCHE
  // ============================================================
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchTerm.trim().length >= 2) {
      setIsLoading(true);
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(searchTerm);
      }, 300);
    } else {
      setResults([]);
      setShowResults(false);
      setIsLoading(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, performSearch]);

  // ============================================================
  // NAVIGATION CLAVIER
  // ============================================================
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showResults || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev =>
        prev < results.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleSelectResult(results[selectedIndex]);
      }
    }
  };

  // ============================================================
  // SÉLECTIONNER UN RÉSULTAT
  // ============================================================
  const handleSelectResult = (result: SearchResult) => {
    setShowResults(false);
    setSearchTerm('');
    setResults([]);
    navigate(result.url);
  };

  // ============================================================
  // RENDU
  // ============================================================
  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-700/50">
      <div className="flex items-center justify-between px-4 py-3 lg:px-8 lg:py-4">
        {/* Left section */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleToggle}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors lg:hidden"
            aria-label="Toggle Sidebar"
          >
            {isMobileOpen ? (
              <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            ) : (
              <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            )}
          </button>

          <Link to="/" className="lg:hidden">
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              TalentAI
            </span>
          </Link>
        </div>

        {/* Center - Search contextuelle */}
        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="relative w-full" ref={resultsRef}>
            {/* Input avec icône */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => searchTerm.length >= 2 && setShowResults(true)}
                onKeyDown={handleKeyDown}
                placeholder={config.placeholder}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              {isLoading && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-indigo-500" />
              )}
            </div>

            {/* Dropdown des résultats */}
            {showResults && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                {/* Header */}
                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${config.color}`}>
                    {config.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {results.length} résultat{results.length > 1 ? 's' : ''}
                  </span>
                </div>

                {/* Résultats */}
                <div className="max-h-80 overflow-y-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                    </div>
                  ) : results.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Aucun résultat pour "{searchTerm}"
                      </p>
                    </div>
                  ) : (
                    results.map((result, index) => {
                      const isSelected = selectedIndex === index;
                      return (
                        <button
                          key={result.id}
                          onClick={() => handleSelectResult(result)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-500/10'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {/* Icône du type */}
                          <div className={`p-2 rounded-lg ${
                            result.type === 'offre'
                              ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                              : result.type === 'candidature'
                              ? 'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400'
                              : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          }`}>
                            {result.icon}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {result.title}
                              </span>
                              {result.badge && (
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${result.badgeColor}`}>
                                  {result.badge}
                                </span>
                              )}
                            </div>
                            {result.subtitle && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {result.subtitle}
                              </p>
                            )}
                          </div>
                          <ArrowRight className={`w-4 h-4 flex-shrink-0 transition-transform ${
                            isSelected ? 'text-indigo-500 translate-x-1' : 'text-slate-300 dark:text-slate-600'
                          }`} />
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Footer avec raccourcis */}
                {results.length > 0 && (
                  <div className="px-4 py-2 bg-slate-50 dark:bg-slate-700/50 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[10px] text-slate-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-600">↑↓</kbd>
                        Naviguer
                      </span>
                      <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-600">↵</kbd>
                        Ouvrir
                      </span>
                      <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-600">Esc</kbd>
                        Fermer
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleApplicationMenu}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors lg:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-slate-600 dark:text-slate-400">
              <path fillRule="evenodd" clipRule="evenodd" d="M5.99902 10.4951C6.82745 10.4951 7.49902 11.1667 7.49902 11.9951V12.0051C7.49902 12.8335 6.82745 13.5051 5.99902 13.5051C5.1706 13.5051 4.49902 12.8335 4.49902 12.0051V11.9951C4.49902 11.1667 5.1706 10.4951 5.99902 10.4951ZM17.999 10.4951C18.8275 10.4951 19.499 11.1667 19.499 11.9951V12.0051C19.499 12.8335 18.8275 13.5051 17.999 13.5051C17.1706 13.5051 16.499 12.8335 16.499 12.0051V11.9951C16.499 11.1667 17.1706 10.4951 17.999 10.4951ZM13.499 11.9951C13.499 11.1667 12.8275 10.4951 11.999 10.4951C11.1706 10.4951 10.499 11.1667 10.499 11.9951V12.0051C10.499 12.8335 11.1706 13.5051 11.999 13.5051C12.8275 13.5051 13.499 12.8335 13.499 12.0051V11.9951Z" fill="currentColor"/>
            </svg>
          </button>

          <ThemeToggleButton />
          <NotificationDropdown />
          <UserDropdown />
        </div>
      </div>

      {/* Mobile search */}
      <div className={`${isApplicationMenuOpen ? "flex" : "hidden"} lg:hidden px-4 pb-3`}>
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={config.placeholder}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;