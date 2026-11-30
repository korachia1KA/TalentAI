// src/components/header/NotificationDropdown.tsx
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { notificationApi } from "@/api/notificationApi";
import { adminApi } from "@/api/adminApi";
import { fileApi } from "@/api/fileApi";
import { offreApi } from "@/api/offreApi";
import { entrepriseApi } from "@/api/entrepriseApi";
import { extraireMessageErreur } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import type { NotificationDTO } from "@/types/notification.types";
import {
  FaBell,
  FaEnvelope,
  FaCheckCircle,
  FaSpinner,
  FaInbox,
  FaPaperPlane,
  FaUserPlus,
  FaFileAlt,
  FaBriefcase,
  FaChartLine,
  FaShieldAlt,
  FaChevronRight,
  FaClock,
  FaUsers,
  FaUserCheck,
  FaCalendarAlt,
  FaBuilding,
  FaUser
} from "react-icons/fa";

// ============================================================
// TYPES
// ============================================================
interface NotificationAvecAction extends NotificationDTO {
  createur?: CreateurInfo;
  isLoadingCreateur?: boolean;
  offreDetails?: OffreDetails;
  isLoadingOffre?: boolean;
  donnees?: NotificationData;
}

interface CreateurInfo {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  photoProfilFileId?: string;
  photoProfilUrl?: string;
  role?: string;
  poste?: string;
  entrepriseNom?: string;
}

interface OffreDetails {
  id: string;
  titre: string;
  entrepriseId: string;
  entrepriseNom: string;
  entrepriseLogoUrl?: string;
  recruteurId: string;
}

interface NotificationData {
  offreId?: string;
  candidatureId?: string;
  recruteurId?: string;
  candidatId?: string;
  offreTitre?: string;
  prenomCandidat?: string;
  nomCandidat?: string;
  score?: string;
  nomRecruteur?: string;
  entreprise?: string;
}

// ============================================================
// CONFIGURATIONS
// ============================================================
const TYPE_ICONS: Record<string, { icon: JSX.Element; color: string; bg: string; label: string }> = {
  CONFIRMATION_CANDIDATURE: {
    icon: <FaFileAlt className="w-3.5 h-3.5" />,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-500/10",
    label: "Confirmation candidature"
  },
  CHANGEMENT_STATUT_CANDIDATURE: {
    icon: <FaBriefcase className="w-3.5 h-3.5" />,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-500/10",
    label: "Changement statut"
  },
  RESULTAT_ANALYSE_IA_DISPONIBLE: {
    icon: <FaChartLine className="w-3.5 h-3.5" />,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    label: "Analyse IA disponible"
  },
  CONFIRMATION_INSCRIPTION: {
    icon: <FaUserPlus className="w-3.5 h-3.5" />,
    color: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-50 dark:bg-sky-500/10",
    label: "Confirmation inscription"
  },
  VERIFICATION_EMAIL: {
    icon: <FaEnvelope className="w-3.5 h-3.5" />,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    label: "Vérification email"
  },
  RESET_MOT_DE_PASSE: {
    icon: <FaShieldAlt className="w-3.5 h-3.5" />,
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-500/10",
    label: "Réinitialisation MDP"
  },
  NOUVELLE_CANDIDATURE_RECRUTEUR: {
    icon: <FaUsers className="w-3.5 h-3.5" />,
    color: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-50 dark:bg-indigo-500/10",
    label: "Nouvelle candidature"
  },
  NOUVEAU_RECRUTEUR: {
    icon: <FaUserCheck className="w-3.5 h-3.5" />,
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-50 dark:bg-violet-500/10",
    label: "Nouveau recruteur"
  },
  MESSAGE_RECU: {
    icon: <FaPaperPlane className="w-3.5 h-3.5" />,
    color: "text-cyan-600 dark:text-cyan-400",
    bg: "bg-cyan-50 dark:bg-cyan-500/10",
    label: "Nouveau message"
  },
  RAPPEL_ENTRETIEN: {
    icon: <FaCalendarAlt className="w-3.5 h-3.5" />,
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-50 dark:bg-orange-500/10",
    label: "Rappel entretien"
  }
};

const STATUT_BADGE: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  EN_ATTENTE: {
    label: "Non lue",
    color: "text-amber-700 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    dot: "bg-amber-500"
  },
  ENVOYEE: {
    label: "Lue",
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    dot: "bg-emerald-500"
  },
  ECHOUEE: {
    label: "Non lue",
    color: "text-red-700 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-500/10",
    dot: "bg-red-500"
  }
};

// Palette d'avatars
const AVATAR_COLORS = [
  '#3E5C9A', '#5C6B73', '#7A5C8F', '#4F7A6B',
  '#8A6A3D', '#6B5B95', '#3D6B8A', '#8A4F5E'
];

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export default function NotificationDropdown() {
  const { userId } = useAuth();
  const { notifier } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationAvecAction[]>([]);
  const [loading, setLoading] = useState(false);
  const [nonLuesCount, setNonLuesCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  // ============================================================
  // FONCTIONS DE CHARGEMENT
  // ============================================================

  function parseNotificationData(notification: NotificationDTO): NotificationData {
    try {
      if (notification.contenuRendu) {
        return JSON.parse(notification.contenuRendu);
      }
    } catch (e) {
      return { message: notification.contenuRendu };
    }
    return {};
  }

  async function chargerOffreDetails(offreId: string): Promise<OffreDetails | null> {
    try {
      const offre = await offreApi.getById(offreId);
      let entrepriseLogoUrl: string | undefined;

      if (offre.entrepriseId) {
        try {
          const entreprise = await entrepriseApi.getEntrepriseById(offre.entrepriseId);
          try {
            entrepriseLogoUrl = await fileApi.getFileHttpfUrl(entreprise?.logoUrl);
          } catch {
            entrepriseLogoUrl = undefined;
          }
        } catch {
          // Ignorer
        }
      }

      return {
        id: offre.id,
        titre: offre.titre,
        entrepriseId: offre.entrepriseId,
        entrepriseNom: offre.entrepriseNom || 'Entreprise',
        entrepriseLogoUrl,
        recruteurId: offre.recruteurId
      };
    } catch (error) {
      console.error('Erreur chargement offre:', error);
      return null;
    }
  }

  async function chargerCreateur(notification: NotificationAvecAction): Promise<CreateurInfo | null> {
    const data = notification.donnees || {};
    let createurId: string | null = null;

    switch (notification.type) {
      case 'CHANGEMENT_STATUT_CANDIDATURE':
        createurId = data.recruteurId || null;
        break;
      case 'NOUVELLE_CANDIDATURE_RECRUTEUR':
        createurId = data.candidatId || null;
        break;
      case 'CONFIRMATION_CANDIDATURE':
        if (data.offreId && notification.offreDetails) {
          createurId = notification.offreDetails.recruteurId;
        }
        break;
      case 'NOUVEAU_RECRUTEUR':
        createurId = data.recruteurId || notification.destinataireId;
        break;
      case 'RESULTAT_ANALYSE_IA_DISPONIBLE':
        createurId = data.candidatId || notification.destinataireId;
        break;
      default:
        createurId = notification.destinataireId;
    }

    if (!createurId) return null;

    try {
      const userData = await adminApi.getUserById(createurId);
      let photoUrl = null;
      if (userData.photoProfilFileId) {
        try {
          photoUrl = await fileApi.getFileHttpUrl(userData.photoProfilFileId);
        } catch {
          photoUrl = null;
        }
      }

      return {
        id: userData.id,
        nom: userData.nom || '',
        prenom: userData.prenom || '',
        email: userData.email || '',
        photoProfilFileId: userData.photoProfilFileId,
        photoProfilUrl: photoUrl || undefined,
        role: userData.role,
        poste: userData.poste,
        entrepriseNom: userData.entrepriseNom
      };
    } catch (error) {
      console.error(`Erreur chargement créateur ${createurId}:`, error);
      return null;
    }
  }

  // ============================================================
  // CHARGEMENT DES NOTIFICATIONS
  // ============================================================
  useEffect(() => {
    if (!userId) return;

    const chargerNotifications = async () => {
      setLoading(true);
      try {
        const data = await notificationApi.getHistoriqueInApp(userId);

        // Trier par date décroissante
        const sorted = [...data].sort((a, b) =>
          new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
        );

        // Garder les 10 dernières
        const top10 = sorted.slice(0, 10);

        // Enrichir les notifications
        const notificationsEnrichies: NotificationAvecAction[] = [];

        for (const notification of top10) {
          const donnees = parseNotificationData(notification);

          const notifEnrichie: NotificationAvecAction = {
            ...notification,
            donnees,
            isLoadingCreateur: true,
            isLoadingOffre: false
          };

          // Charger les détails de l'offre si nécessaire
          if (donnees.offreId) {
            notifEnrichie.isLoadingOffre = true;
            chargerOffreDetails(donnees.offreId).then(offreDetails => {
              setNotifications(prev =>
                prev.map(n =>
                  n.id === notification.id
                    ? { ...n, offreDetails, isLoadingOffre: false }
                    : n
                )
              );
            });
          }

          // Charger le créateur
          chargerCreateur(notifEnrichie).then(createur => {
            setNotifications(prev =>
              prev.map(n =>
                n.id === notification.id
                  ? { ...n, createur, isLoadingCreateur: false }
                  : n
              )
            );
          });

          notificationsEnrichies.push(notifEnrichie);
        }

        setNotifications(notificationsEnrichies);

        // Compter les non lues (sur toutes les notifications)
        const nonLues = data.filter(n => n.statut !== 'ENVOYEE').length;
        setNonLuesCount(nonLues);

      } catch (error) {
        console.error("Erreur chargement notifications:", error);
        const message = extraireMessageErreur(error);
        notifier('erreur', message);
      } finally {
        setLoading(false);
      }
    };

    chargerNotifications();

    const interval = setInterval(chargerNotifications, 30000);
    return () => clearInterval(interval);
  }, [userId, notifier]);

  // Fermer le dropdown au clic en dehors
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ============================================================
  // FONCTIONS UTILITAIRES
  // ============================================================

  const getTimeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours} h`;
    if (days < 7) return `${days} j`;
    return new Date(date).toLocaleDateString('fr-FR');
  };

  const getAvatarColor = (letter: string): string => {
    const index = letter.charCodeAt(0) % AVATAR_COLORS.length;
    return AVATAR_COLORS[index];
  };

  const getAvatar = (createur: CreateurInfo | null | undefined, isLoading: boolean) => {
    if (isLoading) {
      return <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-gray-700 animate-pulse" />;
    }

    if (createur?.photoProfilUrl) {
      return (
        <img
          src={createur.photoProfilUrl}
          alt={`${createur.prenom} ${createur.nom}`}
          className="w-22 h-22 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              `https://ui-avatars.com/api/?name=${createur.prenom}+${createur.nom}&background=2953D9&color=fff&size=64&bold=true&rounded=true`;
          }}
        />
      );
    }

    const initial = createur?.prenom?.[0] || createur?.nom?.[0] || 'U';
    return (
      <div
        className="w-22 h-22 rounded-full flex items-center justify-center text-white text-sm font-semibold ring-1 ring-black/5 dark:ring-white/10 flex-shrink-0"
        style={{ backgroundColor: getAvatarColor(initial) }}
      >
        {initial.toUpperCase()}
      </div>
    );
  };

  // ============================================================
  // RENDU
  // ============================================================
  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bouton de notification */}
      <button
        className="relative flex items-center justify-center w-11 h-11 text-gray-500 transition-colors bg-white border border-gray-200 rounded-full hover:text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
        onClick={toggleDropdown}
        aria-label="Notifications"
      >
        <FaBell className="w-5 h-5" />

        {nonLuesCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full shadow-lg">
            {nonLuesCount > 9 ? '9+' : nonLuesCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-[420px] max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl shadow-black/10 dark:shadow-black/30 overflow-hidden z-50">

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
                <FaBell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <h5 className="text-base font-semibold text-gray-900 dark:text-white">
                Notifications
              </h5>
              {nonLuesCount > 0 && (
                <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 rounded-full">
                  {nonLuesCount} non lue{nonLuesCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <button
              onClick={toggleDropdown}
              className="p-1.5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Liste des notifications */}
          <div className="max-h-[460px] overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <FaSpinner className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                  <FaInbox className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Aucune notification
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Les notifications apparaitront ici
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                const typeInfo = TYPE_ICONS[notification.type] || TYPE_ICONS.CONFIRMATION_CANDIDATURE;
                const statutInfo = STATUT_BADGE[notification.statut] || STATUT_BADGE.EN_ATTENTE;
                const estNonLue = notification.statut !== 'ENVOYEE';
                const data = notification.donnees || {};
                const createur = notification.createur;
                const isLoadingCreateur = notification.isLoadingCreateur;
                const offreDetails = notification.offreDetails;
                const isLoadingOffre = notification.isLoadingOffre;

                const isConfirmationCandidature = notification.type === 'CONFIRMATION_CANDIDATURE';

                let detailTexte = '';
                let offreTitre = data.offreTitre || '';
                let entrepriseNom = '';

                if (offreDetails) {
                  offreTitre = offreDetails.titre;
                  entrepriseNom = offreDetails.entrepriseNom;
                }

                switch (notification.type) {
                  case 'CONFIRMATION_CANDIDATURE':
                    detailTexte = `Poste : ${offreTitre || 'Non spécifié'}`;
                    if (entrepriseNom) detailTexte += ` · ${entrepriseNom}`;
                    break;
                  case 'CHANGEMENT_STATUT_CANDIDATURE':
                    detailTexte = `${data.ancienStatut || '?'} → ${data.nouveauStatut || '?'}`;
                    if (offreTitre) detailTexte += ` · ${offreTitre}`;
                    break;
                  case 'NOUVELLE_CANDIDATURE_RECRUTEUR':
                    detailTexte = `${data.prenomCandidat || 'Candidat'} ${data.nomCandidat || ''}`;
                    if (offreTitre) detailTexte += ` · ${offreTitre}`;
                    break;
                  case 'RESULTAT_ANALYSE_IA_DISPONIBLE':
                    detailTexte = `Score : ${data.score || 'N/A'}%`;
                    if (offreTitre) detailTexte += ` · ${offreTitre}`;
                    break;
                  case 'NOUVEAU_RECRUTEUR':
                    detailTexte = `${data.nomRecruteur || 'Nouveau recruteur'} - ${data.entreprise || ''}`;
                    break;
                  default:
                    detailTexte = notification.sujet || '';
                }

                return (
                  <div
                    key={notification.id}
                    className={`flex items-start gap-3 px-5 py-3.5 border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                      estNonLue ? 'bg-blue-50/30 dark:bg-blue-950/10' : ''
                    }`}
                  >
                    {/* Avatar ou Logo */}
                    <div className="flex-shrink-0 pt-0.5">
                      {isConfirmationCandidature ? (
                        isLoadingOffre ? (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-gray-700 animate-pulse" />
                        ) : offreDetails?.entrepriseLogoUrl ? (
                          <img
                            src={offreDetails.entrepriseLogoUrl}
                            alt={entrepriseNom || 'Logo'}
                            className="w-22 h-22 rounded-lg object-contain border border-slate-200 dark:border-gray-700 bg-white p-1"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                `https://ui-avatars.com/api/?name=${entrepriseNom?.[0] || 'E'}&background=2953D9&color=fff&size=48&bold=true&rounded=true`;
                            }}
                          />
                        ) : (
                          <div className="w-22 h-22 rounded-lg bg-[#0B1220] dark:bg-gray-700 flex items-center justify-center text-white text-sm font-semibold">
                            {entrepriseNom?.[0] || 'E'}
                          </div>
                        )
                      ) : (
                        getAvatar(createur, isLoadingCreateur || false)
                      )}
                    </div>

                    {/* Contenu */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-0.5">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${typeInfo.color}`}>
                          {typeInfo.icon}
                          {typeInfo.label}
                        </span>

                        {estNonLue && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        )}

                        {isConfirmationCandidature && offreDetails && (
                          <span className="text-xs text-gray-400 dark:text-gray-500 inline-flex items-center gap-1">
                            <FaBuilding className="w-3 h-3" />
                            {offreDetails.entrepriseNom}
                          </span>
                        )}

                        {createur && !isConfirmationCandidature && (
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            par <span className="font-medium text-gray-600 dark:text-gray-300">
                              {createur.prenom} {createur.nom}
                            </span>
                            {createur.poste && ` · ${createur.poste}`}
                            {createur.entrepriseNom && ` · ${createur.entrepriseNom}`}
                          </span>
                        )}
                      </div>

                      <p className={`text-sm ${estNonLue ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-300'}`}>
                        {notification.sujet}
                      </p>

                      {detailTexte && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {detailTexte}
                        </p>
                      )}

                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1">
                          <FaClock className="w-3 h-3" />
                          {getTimeAgo(notification.dateCreation)}
                        </span>
                        <span className="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full" />
                        <span className={`inline-flex items-center gap-1 ${statutInfo.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statutInfo.dot}`} />
                          {statutInfo.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
            <Link
              to="/notifications"
              onClick={closeDropdown}
              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-all hover:shadow-sm"
            >
              Voir toutes les notifications
              <FaChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #374151;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #4b5563;
        }
      `}</style>
    </div>
  );
}