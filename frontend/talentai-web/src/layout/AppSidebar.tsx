// src/components/Layout/AppSidebar.tsx
import { useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSidebar } from '../context/SidebarContext';
import { useAuth } from '@/context/AuthContext';
import {
  Home,
  Database,
  Calendar as CalendarIcon,
  Brain,
  BarChart3,
  Mail,
  Bell,
  Settings,
  User,
  Users,
  Briefcase,
  FileText,
  Star,
  Clock,
  UserPlus,
  TrendingUp,
  Layers,
  Zap,
  Sparkles,
  ChevronDown,
  Menu,
  X
} from 'lucide-react';

// ============================================================
// TYPES
// ============================================================
type NavItem = {
  name: string;
  path?: string;
  icon: React.ReactNode;
  children?: { name: string; path: string; icon: React.ReactNode }[];
};

// ============================================================
// MENU CANDIDAT
// ============================================================
const candidatNav: NavItem[] = [
  { name: 'Tableau de bord', path: '/dashboard', icon: <Home className="w-5 h-5" /> },
  {
    name: "Offres d'emploi",
    icon: <Briefcase className="w-5 h-5" />,
    children: [
      { name: 'Toutes les offres', path: '/offres', icon: <Layers className="w-4 h-4" /> },
      { name: 'Mes offres favorites', path: '/offres/favorites', icon: <Star className="w-4 h-4" /> },
    ]
  },
  { name: 'Calendrier', path: '/calendrier', icon: <CalendarIcon className="w-5 h-5" /> },
  { name: 'Mes candidatures', path: '/mes-candidatures', icon: <FileText className="w-5 h-5" /> },
  { name: 'Messagerie', path: '/messages', icon: <Mail className="w-5 h-5" /> },
  { name: 'Notifications', path: '/notifications', icon: <Bell className="w-5 h-5" /> },
  { name: 'Préférences', path: '/preferences', icon: <Settings className="w-5 h-5" /> },
  { name: 'Mon profil', path: '/profil', icon: <User className="w-5 h-5" /> },
];

// ============================================================
// MENU RECRUTEUR
// ============================================================
const recruteurNav: NavItem[] = [
  { name: 'Tableau de bord', path: '/dashboard', icon: <Home className="w-5 h-5" /> },
  {
    name: 'Gestion des offres',
    icon: <Briefcase className="w-5 h-5" />,
    children: [
      { name: 'Liste des offres', path: '/recruiter/offres', icon: <Layers className="w-4 h-4" /> },
      { name: 'Ajouter une offre', path: '/recruiter/offres/nouvelle', icon: <UserPlus className="w-4 h-4" /> },
    ]
  },
  { name: 'Calendrier', path: '/calendrier', icon: <CalendarIcon className="w-5 h-5" /> },
  { name: 'Candidatures reçues', path: '/candidatures-recues', icon: <Users className="w-5 h-5" /> },
  { name: 'Messagerie', path: '/messages', icon: <Mail className="w-5 h-5" /> },
  { name: 'Notifications', path: '/notifications', icon: <Bell className="w-5 h-5" /> },
  { name: 'Préférences', path: '/preferences', icon: <Settings className="w-5 h-5" /> },
  { name: 'Mon profil', path: '/profil', icon: <User className="w-5 h-5" /> },
];

// ============================================================
// MENU ADMIN
// ============================================================
const adminNav: NavItem[] = [
  { name: 'Tableau de bord', path: '/dashboard', icon: <Home className="w-5 h-5" /> },
  {
    name: 'Gestion des données',
    icon: <Database className="w-5 h-5" />,
    children: [
      { name: 'Utilisateurs', path: '/admin/users', icon: <Users className="w-4 h-4" /> },
      { name: 'Villes', path: '/admin/villes', icon: <Layers className="w-4 h-4" /> },
      { name: 'Compétences', path: '/admin/competences', icon: <Sparkles className="w-4 h-4" /> },
      { name: 'Secteurs', path: '/admin/secteurs', icon: <Briefcase className="w-4 h-4" /> },
    ]
  },
  { name: 'Calendrier', path: '/calendrier', icon: <CalendarIcon className="w-5 h-5" /> },
  {
    name: 'Intelligence Artificielle',
    icon: <Brain className="w-5 h-5" />,
    children: [
      { name: 'Fine-Tuning', path: '/admin/fine-tuning', icon: <Zap className="w-4 h-4" /> },
      { name: 'Base Vectorielle (RAG)', path: '/admin/vector-indexing', icon: <Zap className="w-4 h-4" /> },
    ]
  },
  { name: 'Rapports & Statistiques', path: '/admin/rapports', icon: <BarChart3 className="w-5 h-5" /> },
  { name: 'Templates emails', path: '/admin/templates', icon: <Mail className="w-5 h-5" /> },
  { name: 'Messagerie', path: '/messages', icon: <Mail className="w-5 h-5" /> },
  { name: 'Notifications', path: '/notifications', icon: <Bell className="w-5 h-5" /> },
  { name: 'Préférences', path: '/preferences', icon: <Settings className="w-5 h-5" /> },
  { name: 'Mon profil', path: '/profil', icon: <User className="w-5 h-5" /> },
];

const roleLabel: Record<string, string> = {
  CANDIDAT: 'Candidat',
  RECRUTEUR: 'Recruteur',
  ADMINISTRATEUR: 'Administrateur',
};

const roleColors: Record<string, string> = {
  CANDIDAT: 'from-amber-500 to-orange-600',
  RECRUTEUR: 'from-violet-500 to-purple-600',
  ADMINISTRATEUR: 'from-indigo-500 to-violet-600',
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { role, isAuthenticated } = useAuth();
  const [openMenus, setOpenMenus] = useState<string[]>([]);

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  const isChildActive = useCallback(
    (children: { path: string }[]) => children?.some(child => location.pathname === child.path),
    [location.pathname]
  );

  const toggleMenu = (name: string) => {
    setOpenMenus(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const getNav = (): NavItem[] => {
    if (!isAuthenticated) return [];
    if (role === 'CANDIDAT') return candidatNav;
    if (role === 'RECRUTEUR') return recruteurNav;
    if (role === 'ADMINISTRATEUR') return adminNav;
    return [];
  };

  const nav = getNav();
  const showText = isExpanded || isHovered || isMobileOpen;
  const roleColor = role ? roleColors[role] : 'from-indigo-500 to-violet-600';

  const linkClass = (active: boolean) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-sm font-medium
    ${active
      ? `bg-gradient-to-r ${roleColor} text-white shadow-lg shadow-${roleColor.split(' ')[1]}/25`
      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
    }
    ${!showText ? 'justify-center' : ''}`;

  const childLinkClass = (active: boolean) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200
    ${active
      ? `text-${role === 'ADMINISTRATEUR' ? 'indigo' : role === 'RECRUTEUR' ? 'violet' : 'amber'}-600 dark:text-${role === 'ADMINISTRATEUR' ? 'indigo' : role === 'RECRUTEUR' ? 'violet' : 'amber'}-400 bg-${role === 'ADMINISTRATEUR' ? 'indigo' : role === 'RECRUTEUR' ? 'violet' : 'amber'}-50 dark:bg-${role === 'ADMINISTRATEUR' ? 'indigo' : role === 'RECRUTEUR' ? 'violet' : 'amber'}-900/20`
      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 left-0 h-screen transition-all duration-300 ease-in-out z-50
        bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-700/50
        ${isExpanded || isMobileOpen ? 'w-[290px]' : isHovered ? 'w-[290px]' : 'w-[88px]'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Logo */}
      <div className={`py-5 px-5 flex items-center gap-3 border-b border-slate-200/60 dark:border-slate-700/50 ${!showText ? 'justify-center' : 'justify-start'}`}>
        <div className={`flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${roleColor} flex-shrink-0 shadow-lg`}>
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        {showText && (
          <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Talent <span className="text-indigo-500 dark:text-indigo-400">AI</span>
          </span>
        )}
      </div>

      {/* Navigation avec scroll personnalisé */}
      <div
        className="flex flex-col flex-1 py-4 px-3 overflow-y-auto"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(148, 163, 184, 0.3) transparent',
        }}
      >
        {/* ✅ Styles pour le scroll personnalisé (dans le style inline) */}
        <style>{`
          .sidebar-scroll::-webkit-scrollbar {
            width: 3px;
            height: 3px;
          }
          .sidebar-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .sidebar-scroll::-webkit-scrollbar-thumb {
            background: rgba(148, 163, 184, 0.3);
            border-radius: 10px;
            transition: background 0.2s;
          }
          .sidebar-scroll::-webkit-scrollbar-thumb:hover {
            background: rgba(148, 163, 184, 0.5);
          }
          .dark .sidebar-scroll::-webkit-scrollbar-thumb {
            background: rgba(71, 85, 105, 0.4);
          }
          .dark .sidebar-scroll::-webkit-scrollbar-thumb:hover {
            background: rgba(71, 85, 105, 0.6);
          }
        `}</style>

        <nav className="sidebar-scroll">
          {showText && role && (
            <p className="mb-4 px-3 text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-semibold">
              {roleLabel[role]}
            </p>
          )}
          {!showText && (
            <div className="flex justify-center mb-4">
              <div className="w-6 h-0.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
            </div>
          )}

          <ul className="flex flex-col gap-1">
            {nav.map((item) => {
              const hasActiveChild = item.children && isChildActive(item.children);
              const isOpen = openMenus.includes(item.name);

              return (
                <li key={item.name}>
                  {item.children ? (
                    <div>
                      <button
                        onClick={() => toggleMenu(item.name)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-sm font-medium
                          ${hasActiveChild || isOpen
                            ? `text-${role === 'ADMINISTRATEUR' ? 'indigo' : role === 'RECRUTEUR' ? 'violet' : 'amber'}-600 dark:text-${role === 'ADMINISTRATEUR' ? 'indigo' : role === 'RECRUTEUR' ? 'violet' : 'amber'}-400`
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                          }
                          ${!showText ? 'justify-center' : ''}`}
                      >
                        <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                          {item.icon}
                        </span>
                        {showText && (
                          <>
                            <span className="truncate flex-1 text-left">{item.name}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                          </>
                        )}
                      </button>

                      {showText && isOpen && (
                        <ul className="mt-1 ml-6 flex flex-col gap-1 border-l-2 border-slate-200 dark:border-slate-700/50 pl-3">
                          {item.children.map((child) => (
                            <li key={child.path}>
                              <Link
                                to={child.path}
                                className={childLinkClass(isActive(child.path))}
                              >
                                <span className="w-4 h-4 flex-shrink-0">{child.icon}</span>
                                {child.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <Link to={item.path!} className={linkClass(isActive(item.path!))}>
                      <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                        {item.icon}
                      </span>
                      {showText && (
                        <span className="truncate">{item.name}</span>
                      )}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom section - User info */}
        {showText && (
          <div className="mt-auto pt-4 border-t border-slate-200/60 dark:border-slate-700/50">
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleColor} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
                {role?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                  {role || 'Utilisateur'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {roleLabel[role as string] || 'Utilisateur'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default AppSidebar;