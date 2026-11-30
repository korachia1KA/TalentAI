// src/components/offre/OffreForm.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/context/ToastContext';
import { secteurApi } from '@/api/secteurApi';
import { villeApi } from '@/api/villeApi';
import { competenceApi } from '@/api/competenceApi';
import { OffreRequest, CompetenceRequiseRequest } from '@/types/offre';
import {
    NIVEAU_EXPERIENCE_OPTIONS,
    NIVEAU_ETUDE_OPTIONS,
    TYPE_CONTRAT_OPTIONS,
    MODE_TRAVAIL_OPTIONS,
    NIVEAU_MAITRISE_OPTIONS,
    DEVISE_OPTIONS,
    PERIODICITE_OPTIONS,
} from '@/constants/offre';

interface OffreFormProps {
    initialData?: Partial<OffreRequest & { id?: string }>;
    onSubmit: (data: OffreRequest) => Promise<void>;
    isSubmitting: boolean;
    recruteurId: string;
    entrepriseId: string;
}

export default function OffreForm({
                                      initialData,
                                      onSubmit,
                                      isSubmitting,
                                      recruteurId,
                                      entrepriseId,
                                  }: OffreFormProps) {
    const { notifier } = useToast();
    const navigate = useNavigate();

    const [formData, setFormData] = useState<OffreRequest>({
        recruteurId,
        entrepriseId,
        titre: '',
        description: '',
        salaire: { devise: 'MAD', periodicite: 'MENSUEL', negociable: false },
        dateExpiration: undefined,
        urgente: false,
        niveauExperience: 'DEBUTANT',
        niveauEtude: 'BAC',
        typeContrat: 'CDI',
        modeTravail: 'SUR_SITE',
        secteurId: '',
        villeId: '',
        competences: [],
    });

    const [secteurs, setSecteurs] = useState<{ id: string; nom: string }[]>([]);
    const [villes, setVilles] = useState<{ id: string; nom: string; pays: string }[]>([]);
    const [competencesDisponibles, setCompetencesDisponibles] = useState<
        { id: string; nom: string; categorie: string }[]
    >([]);
    const [loadingLists, setLoadingLists] = useState(true);

    useEffect(() => {
        const loadLists = async () => {
            try {
                const [secteursData, villesData, competencesData] = await Promise.all([
                    secteurApi.getAllValidees(),
                    villeApi.getAllValidees(),
                    competenceApi.getAllValidees(),
                ]);
                setSecteurs(secteursData);
                setVilles(villesData);
                setCompetencesDisponibles(competencesData);
            } catch (error) {
                notifier('erreur', 'Erreur lors du chargement des listes');
            } finally {
                setLoadingLists(false);
            }
        };
        loadLists();
    }, [notifier]);

    useEffect(() => {
        if (initialData) {
            setFormData({
                recruteurId: initialData.recruteurId || recruteurId,
                entrepriseId: initialData.entrepriseId || entrepriseId,
                titre: initialData.titre || '',
                description: initialData.description || '',
                salaire: initialData.salaire || { devise: 'MAD', periodicite: 'MENSUEL', negociable: false },
                dateExpiration: initialData.dateExpiration || undefined,
                urgente: initialData.urgente || false,
                niveauExperience: initialData.niveauExperience || 'DEBUTANT',
                niveauEtude: initialData.niveauEtude || 'BAC',
                typeContrat: initialData.typeContrat || 'CDI',
                modeTravail: initialData.modeTravail || 'SUR_SITE',
                secteurId: initialData.secteurId || '',
                villeId: initialData.villeId || '',
                competences: initialData.competences || [],
            });
        }
    }, [initialData, recruteurId, entrepriseId]);

    const handleChange = (field: keyof OffreRequest, value: any) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSalaireChange = (field: string, value: any) => {
        setFormData((prev) => ({
            ...prev,
            salaire: { ...prev.salaire, [field]: value },
        }));
    };

    const handleCompetenceChange = (
        index: number,
        field: keyof CompetenceRequiseRequest,
        value: any
    ) => {
        const newCompetences = [...formData.competences];
        newCompetences[index] = { ...newCompetences[index], [field]: value };
        setFormData((prev) => ({ ...prev, competences: newCompetences }));
    };

    const addCompetence = () => {
        if (competencesDisponibles.length === 0) {
            notifier('info', 'Aucune compétence disponible');
            return;
        }
        setFormData((prev) => ({
            ...prev,
            competences: [
                ...prev.competences,
                {
                    competenceId: competencesDisponibles[0].id,
                    niveauRequis: 'INTERMEDIAIRE',
                    obligatoire: true,
                    poidsDansMatching: 50,
                },
            ],
        }));
    };

    const removeCompetence = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            competences: prev.competences.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.titre.trim()) {
            notifier('erreur', 'Le titre est obligatoire');
            return;
        }
        if (!formData.secteurId) {
            notifier('erreur', 'Le secteur est obligatoire');
            return;
        }
        if (!formData.villeId) {
            notifier('erreur', 'La ville est obligatoire');
            return;
        }
        if (formData.competences.length === 0) {
            notifier('erreur', 'Ajoutez au moins une compétence');
            return;
        }
        try {
            await onSubmit(formData);
        } catch (error) {
            // erreur gérée dans le parent
        }
    };

    if (loadingLists) {
        return <p>Chargement des listes...</p>;
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Titre */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Titre de l'offre *
                </label>
                <input
                    type="text"
                    value={formData.titre}
                    onChange={(e) => handleChange('titre', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                />
            </div>

            {/* Description */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Description
                </label>
                <textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={5}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                />
            </div>

            {/* Salaire */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Salaire min
                    </label>
                    <input
                        type="number"
                        value={formData.salaire?.montantMin || ''}
                        onChange={(e) =>
                            handleSalaireChange('montantMin', parseFloat(e.target.value) || undefined)
                        }
                        className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Salaire max
                    </label>
                    <input
                        type="number"
                        value={formData.salaire?.montantMax || ''}
                        onChange={(e) =>
                            handleSalaireChange('montantMax', parseFloat(e.target.value) || undefined)
                        }
                        className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Devise
                    </label>
                    <select
                        value={formData.salaire?.devise || 'MAD'}
                        onChange={(e) => handleSalaireChange('devise', e.target.value)}
                        className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    >
                        {DEVISE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Périodicité
                    </label>
                    <select
                        value={formData.salaire?.periodicite || 'MENSUEL'}
                        onChange={(e) => handleSalaireChange('periodicite', e.target.value)}
                        className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    >
                        {PERIODICITE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        checked={formData.salaire?.negociable || false}
                        onChange={(e) => handleSalaireChange('negociable', e.target.checked)}
                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label className="text-sm text-gray-700 dark:text-gray-300">Salaire négociable</label>
                </div>
            </div>

            {/* Date expiration */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Date d'expiration
                </label>
                <input
                    type="datetime-local"
                    value={formData.dateExpiration || ''}
                    onChange={(e) => handleChange('dateExpiration', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                />
            </div>

            {/* Urgente */}
            <div className="flex items-center gap-3">
                <input
                    type="checkbox"
                    checked={formData.urgente || false}
                    onChange={(e) => handleChange('urgente', e.target.checked)}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label className="text-sm text-gray-700 dark:text-gray-300">Offre urgente</label>
            </div>

            {/* Niveau expérience */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Niveau d'expérience requis *
                </label>
                <select
                    value={formData.niveauExperience}
                    onChange={(e) => handleChange('niveauExperience', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                >
                    {NIVEAU_EXPERIENCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Niveau étude */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Niveau d'études requis *
                </label>
                <select
                    value={formData.niveauEtude}
                    onChange={(e) => handleChange('niveauEtude', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                >
                    {NIVEAU_ETUDE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Type contrat */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Type de contrat *
                </label>
                <select
                    value={formData.typeContrat}
                    onChange={(e) => handleChange('typeContrat', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                >
                    {TYPE_CONTRAT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Mode travail */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Mode de travail *
                </label>
                <select
                    value={formData.modeTravail}
                    onChange={(e) => handleChange('modeTravail', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                >
                    {MODE_TRAVAIL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Secteur */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Secteur d'activité *
                </label>
                <select
                    value={formData.secteurId}
                    onChange={(e) => handleChange('secteurId', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                >
                    <option value="">Sélectionnez un secteur</option>
                    {secteurs.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.nom}
                        </option>
                    ))}
                </select>
            </div>

            {/* Ville */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Ville *
                </label>
                <select
                    value={formData.villeId}
                    onChange={(e) => handleChange('villeId', e.target.value)}
                    className="w-full border-4 border-gray-700 dark:border-gray-400 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 transition-all duration-200 shadow-sm"
                    required
                >
                    <option value="">Sélectionnez une ville</option>
                    {villes.map((v) => (
                        <option key={v.id} value={v.id}>
                            {v.nom} ({v.pays})
                        </option>
                    ))}
                </select>
            </div>

            {/* Compétences */}
            <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Compétences requises *
                </label>
                {formData.competences.map((comp, index) => (
                    <div
                        key={index}
                        className="flex flex-wrap items-center gap-3 mb-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                        <select
                            value={comp.competenceId}
                            onChange={(e) =>
                                handleCompetenceChange(index, 'competenceId', e.target.value)
                            }
                            className="flex-1 min-w-[150px] border-2 border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400"
                        >
                            {competencesDisponibles.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.nom} ({c.categorie})
                                </option>
                            ))}
                        </select>
                        <select
                            value={comp.niveauRequis}
                            onChange={(e) =>
                                handleCompetenceChange(index, 'niveauRequis', e.target.value)
                            }
                            className="border-2 border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400"
                        >
                            {NIVEAU_MAITRISE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <label className="flex items-center gap-1 text-sm">
                            <input
                                type="checkbox"
                                checked={comp.obligatoire}
                                onChange={(e) =>
                                    handleCompetenceChange(index, 'obligatoire', e.target.checked)
                                }
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            Obligatoire
                        </label>
                        <button
                            type="button"
                            onClick={() => removeCompetence(index)}
                            className="text-red-600 hover:text-red-800 font-bold text-lg"
                        >
                            ×
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={addCompetence}
                    className="mt-2 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                    + Ajouter une compétence
                </button>
            </div>

            {/* Boutons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                    Annuler
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting
                        ? 'Enregistrement...'
                        : initialData?.id
                            ? 'Modifier'
                            : 'Créer'}
                </button>
            </div>
        </form>
    );
}