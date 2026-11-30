// src/components/entretien/PlanifierEntretienModal.tsx
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { entretienApi } from '@/api/entretienApi';
import { candidatureApi } from '@/api/candidatureApi';
import { FaTimes, FaSpinner, FaCalendarAlt, FaClock, FaVideo, FaMapMarkerAlt, FaPhone, FaSearch, FaCheckCircle } from 'react-icons/fa';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    candidatureId?: string;        // ✅ ID pré-sélectionné
    selectedDate?: string | null;
    onSuccess: () => void;
}

export function PlanifierEntretienModal({
                                            isOpen,
                                            onClose,
                                            candidatureId: preSelectedCandidatureId,
                                            selectedDate,
                                            onSuccess
                                        }: Props) {
    const { notifier } = useToast();
    const [loading, setLoading] = useState(false);
    const [loadingCandidatures, setLoadingCandidatures] = useState(false);
    const [candidatures, setCandidatures] = useState<any[]>([]);
    const [search, setSearch] = useState('');

    // ✅ État pour la candidature sélectionnée
    const [selectedCandidatureId, setSelectedCandidatureId] = useState('');

    // Formulaire
    const [date, setDate] = useState('');
    const [heure, setHeure] = useState('10:00');
    const [duree, setDuree] = useState(30);
    const [type, setType] = useState<'PHYSIQUE' | 'VIDEO' | 'PHONE'>('VIDEO');
    const [lieu, setLieu] = useState('');
    const [lienVideo, setLienVideo] = useState('');
    const [notes, setNotes] = useState('');

    // ✅ Cacher la sélection de candidature si déjà fournie
    const showCandidatureSelector = !preSelectedCandidatureId;

    // Charger les candidatures en attente
    useEffect(() => {
        if (isOpen && showCandidatureSelector) {
            loadCandidatures();
        }
    }, [isOpen, showCandidatureSelector]);

    // ✅ PRÉ-SÉLECTIONNER LA CANDIDATURE SI FOURNIE
    useEffect(() => {
        if (isOpen && preSelectedCandidatureId) {
            setSelectedCandidatureId(preSelectedCandidatureId);
            // Récupérer le titre pour l'affichage
            const fetchCandidature = async () => {
                try {
                    const data = await candidatureApi.getDetail(preSelectedCandidatureId);
                    setSearch(data.offreTitre || data.id.slice(0, 8));
                } catch (error) {
                    setSearch(preSelectedCandidatureId.slice(0, 8));
                }
            };
            fetchCandidature();
        }
    }, [isOpen, preSelectedCandidatureId]);

    // Pré-remplir la date si sélectionnée
    useEffect(() => {
        if (selectedDate) {
            const dateObj = new Date(selectedDate);
            setDate(dateObj.toISOString().split('T')[0]);
            setHeure(dateObj.toTimeString().slice(0, 5));
        }
    }, [selectedDate]);

    const loadCandidatures = async () => {
        try {
            setLoadingCandidatures(true);
            const data = await candidatureApi.mesCandidatures();
            // Filtrer les candidatures en attente ou en entretien
            const filtered = data.filter(c =>
                c.statut === 'EN_ATTENTE' || c.statut === 'ENTRETIEN'
            );
            setCandidatures(filtered);
        } catch (error) {
            notifier('erreur', 'Erreur lors du chargement des candidatures');
        } finally {
            setLoadingCandidatures(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // ✅ Utiliser l'ID sélectionné ou pré-sélectionné
        const finalCandidatureId = preSelectedCandidatureId || selectedCandidatureId;

        if (!finalCandidatureId) {
            notifier('erreur', 'Veuillez sélectionner une candidature');
            return;
        }
        if (!date || !heure) {
            notifier('erreur', 'Veuillez sélectionner une date et une heure');
            return;
        }

        setLoading(true);
        try {
            const dateHeure = new Date(`${date}T${heure}`).toISOString();
            await entretienApi.planifier({
                candidatureId: finalCandidatureId,
                dateHeure,
                dureeMinutes: duree,
                type,
                lieu,
                lienVideo,
                notesRecruteur: notes,
            });
            notifier('succes', '✅ Entretien planifié avec succès !');
            onSuccess();
            onClose();
        } catch (error) {
            notifier('erreur', '❌ Erreur lors de la planification');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const filteredCandidatures = candidatures.filter(c =>
        c.offreTitre?.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <FaCalendarAlt className="text-blue-500" />
                        Planifier un entretien
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
                    >
                        <FaTimes className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* ✅ BANNIÈRE SI CANDIDATURE PRÉ-SÉLECTIONNÉE */}
                {preSelectedCandidatureId && (
                    <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                        <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                            <FaCheckCircle className="w-4 h-4" />
                            Candidature sélectionnée : <strong>{search || 'En cours...'}</strong>
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* ✅ Sélection de la candidature (cachée si pré-sélectionnée) */}
                    {showCandidatureSelector && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Candidature *
                            </label>
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Rechercher par titre ou ID..."
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="mt-2 max-h-48 overflow-y-auto space-y-1 border border-gray-200 dark:border-gray-700 rounded-xl p-1">
                                {loadingCandidatures ? (
                                    <div className="flex justify-center py-4">
                                        <FaSpinner className="w-6 h-6 animate-spin text-blue-500" />
                                    </div>
                                ) : filteredCandidatures.length === 0 ? (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                                        Aucune candidature en attente
                                    </p>
                                ) : (
                                    filteredCandidatures.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedCandidatureId(c.id);
                                                setSearch(c.offreTitre || c.id.slice(0, 8));
                                            }}
                                            className={`w-full text-left px-4 py-2.5 rounded-lg transition-all ${
                                                selectedCandidatureId === c.id
                                                    ? 'bg-blue-50 dark:bg-blue-500/20 border border-blue-300 dark:border-blue-500'
                                                    : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                                            }`}
                                        >
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {c.offreTitre || 'Offre sans titre'}
                                                {selectedCandidatureId === c.id && (
                                                    <span className="ml-2 text-xs text-green-600 dark:text-green-400">✅ Sélectionnée</span>
                                                )}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                ID: {c.id.slice(0, 8)} • Statut: {c.statut}
                                            </p>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* ✅ Si pré-sélectionnée, on stocke l'ID caché */}
                    {preSelectedCandidatureId && (
                        <input type="hidden" value={preSelectedCandidatureId} />
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        {/* Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Date *
                            </label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Heure */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Heure *
                            </label>
                            <input
                                type="time"
                                value={heure}
                                onChange={(e) => setHeure(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>

                    {/* Durée */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Durée
                        </label>
                        <select
                            value={duree}
                            onChange={(e) => setDuree(Number(e.target.value))}
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value={15}>15 minutes</option>
                            <option value={30}>30 minutes</option>
                            <option value={45}>45 minutes</option>
                            <option value={60}>1 heure</option>
                            <option value={90}>1h30</option>
                            <option value={120}>2 heures</option>
                        </select>
                    </div>

                    {/* Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Type d'entretien
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={() => setType('VIDEO')}
                                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                    type === 'VIDEO'
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                            >
                                <FaVideo className="w-4 h-4" />
                                Visio
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('PHYSIQUE')}
                                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                    type === 'PHYSIQUE'
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                            >
                                <FaMapMarkerAlt className="w-4 h-4" />
                                Physique
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('PHONE')}
                                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                    type === 'PHONE'
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                            >
                                <FaPhone className="w-4 h-4" />
                                Téléphone
                            </button>
                        </div>
                    </div>

                    {/* Lieu (si physique) */}
                    {type === 'PHYSIQUE' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Lieu *
                            </label>
                            <input
                                type="text"
                                value={lieu}
                                onChange={(e) => setLieu(e.target.value)}
                                placeholder="Adresse, salle..."
                                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required={type === 'PHYSIQUE'}
                            />
                        </div>
                    )}

                    {/* Lien vidéo (si visio) */}
                    {type === 'VIDEO' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Lien vidéo
                            </label>
                            <input
                                type="url"
                                value={lienVideo}
                                onChange={(e) => setLienVideo(e.target.value)}
                                placeholder="https://meet.google.com/..."
                                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    )}

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Notes pour le candidat
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Informations supplémentaires..."
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-all"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <FaSpinner className="w-4 h-4 animate-spin" />
                                    Planification...
                                </>
                            ) : (
                                <>
                                    <FaCalendarAlt className="w-4 h-4" />
                                    Planifier
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}