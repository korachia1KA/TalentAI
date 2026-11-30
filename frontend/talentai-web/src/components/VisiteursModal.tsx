// src/components/VisiteursModal.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { offreApi, VisiteurDTO } from '@/api/offreApi';
import { adminApi } from '@/api/adminApi';
import { fileApi } from '@/api/fileApi';
import { useToast } from '@/context/ToastContext';
import { FaTimes, FaUserCircle, FaClock, FaEnvelope, FaSpinner, FaExternalLinkAlt } from 'react-icons/fa';

interface VisiteursModalProps {
    isOpen: boolean;
    onClose: () => void;
    offreId: string;
    offreTitre: string;
}

interface VisiteurAvecPhoto extends VisiteurDTO {
    photoUrl?: string | null;
    loadingPhoto?: boolean;
    loadingUser?: boolean;
}

export function VisiteursModal({ isOpen, onClose, offreId, offreTitre }: VisiteursModalProps) {
    const { notifier } = useToast();
    const navigate = useNavigate();
    const [visiteurs, setVisiteurs] = useState<VisiteurAvecPhoto[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && offreId) {
            chargerVisiteurs();
        }
    }, [isOpen, offreId]);

    const chargerVisiteurs = async () => {
        setLoading(true);
        try {
            const data = await offreApi.getVisiteursByOffre(offreId);
            const visiteursAvecPhoto = data.map(visiteur => ({
                ...visiteur,
                photoUrl: null,
                loadingPhoto: true,
                loadingUser: true,
            }));
            setVisiteurs(visiteursAvecPhoto);
            
            await chargerInfosUtilisateurs(visiteursAvecPhoto);
        } catch (error) {
            console.error('Erreur chargement visiteurs:', error);
            notifier('erreur', 'Erreur lors du chargement des visiteurs');
        } finally {
            setLoading(false);
        }
    };

    const chargerInfosUtilisateurs = async (visiteursList: VisiteurAvecPhoto[]) => {
        const promises = visiteursList.map(async (visiteur) => {
            try {
                const user = await adminApi.getUserById(visiteur.utilisateurId);
                
                let photoUrl = null;
                if (user.photoProfilFileId) {
                    try {
                        photoUrl = await fileApi.getFileHttpUrl(user.photoProfilFileId);
                    } catch (error) {
                        console.error(`Erreur chargement photo pour ${visiteur.utilisateurId}:`, error);
                    }
                }
                
                return {
                    ...visiteur,
                    nom: user.nom || 'Utilisateur',
                    prenom: user.prenom || '',
                    email: user.email || '',
                    photoUrl: photoUrl || null,
                    loadingPhoto: false,
                    loadingUser: false,
                };
            } catch (error) {
                console.error(`Erreur récupération utilisateur ${visiteur.utilisateurId}:`, error);
                return {
                    ...visiteur,
                    photoUrl: null,
                    loadingPhoto: false,
                    loadingUser: false,
                };
            }
        });

        const resultats = await Promise.all(promises);
        setVisiteurs(resultats);
    };

    const handleViewProfile = (userId: string) => {
        onClose();
        navigate(`/admin/users/${userId}`);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div 
                className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="flex items-center justify-center min-h-screen p-4">
                <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden">
                    <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                👥 Visiteurs de l'offre
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                {offreTitre} • {visiteurs.length} visiteur{visiteurs.length > 1 ? 's' : ''}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <FaTimes className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </button>
                    </div>

                    <div className="p-6 overflow-y-auto max-h-[60vh]">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <FaSpinner className="w-8 h-8 animate-spin text-blue-500" />
                                <span className="ml-3 text-gray-500 dark:text-gray-400">
                                    Chargement des visiteurs...
                                </span>
                            </div>
                        ) : visiteurs.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                    <FaUserCircle className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Aucun visiteur n'a encore consulté cette offre.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {visiteurs.map((visiteur, index) => (
                                    <div
                                        key={visiteur.utilisateurId || index}
                                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                                    >
                                        <div className="flex items-center gap-4 min-w-0 flex-1">
                                            <div className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                                {visiteur.loadingPhoto || visiteur.loadingUser ? (
                                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                                ) : visiteur.photoUrl ? (
                                                    <img
                                                        src={visiteur.photoUrl}
                                                        alt={`${visiteur.prenom} ${visiteur.nom}`}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                            const parent = e.currentTarget.parentElement;
                                                            if (parent) {
                                                                parent.textContent = 
                                                                    (visiteur.prenom?.[0] || '').toUpperCase() + 
                                                                    (visiteur.nom?.[0] || '').toUpperCase();
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <>
                                                        {(visiteur.prenom?.[0] || '').toUpperCase()}
                                                        {(visiteur.nom?.[0] || '').toUpperCase()}
                                                    </>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-medium text-gray-900 dark:text-white truncate">
                                                    {visiteur.prenom} {visiteur.nom}
                                                </p>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        <FaEnvelope className="w-3 h-3" />
                                                        {visiteur.email || 'Email non disponible'}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FaClock className="w-3 h-3" />
                                                        {visiteur.dateConsultation ? new Date(visiteur.dateConsultation).toLocaleString('fr-FR') : 'Date inconnue'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
                                                #{index + 1}
                                            </span>
                                            {/* ✅ BOUTON VOIR LE PROFIL */}
                                            <button
                                                onClick={() => handleViewProfile(visiteur.utilisateurId)}
                                                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 rounded-lg transition-colors whitespace-nowrap"
                                            >
                                                <FaExternalLinkAlt className="w-3 h-3" />
                                                Voir profil
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30 flex justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            Total: {visiteurs.length} visiteur{visiteurs.length > 1 ? 's' : ''}
                        </span>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                        >
                            Fermer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}