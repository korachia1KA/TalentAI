import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { offreApi } from '@/api/offreApi';
import { OffreRequest } from '@/types/offre';
import OffreForm from '@/components/offre/OffreForm';

export default function ModifierOffrePage() {
    const { id } = useParams<{ id: string }>();
    const { userId, entrepriseId } = useAuth();
    const { notifier } = useToast();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [initialData, setInitialData] = useState<OffreRequest & { id?: string } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadOffre = async () => {
            if (!id) return;
            try {
                const offre = await offreApi.getById(id);
                setInitialData({
                    id: offre.id,
                    recruteurId: offre.recruteurId,
                    entrepriseId: offre.entrepriseId,
                    titre: offre.titre,
                    description: offre.description,
                    salaire: offre.salaire || undefined,
                    dateExpiration: offre.dateExpiration || undefined,
                    urgente: offre.urgente,
                    niveauExperience: offre.niveauExperience,
                    niveauEtude: offre.niveauEtude,
                    typeContrat: offre.typeContrat,
                    modeTravail: offre.modeTravail,
                    secteurId: offre.secteur?.id || '',
                    villeId: offre.ville?.id || '',
                    competences: offre.competences.map((c) => ({
                        competenceId: c.competence.id,
                        niveauRequis: c.niveauRequis,
                        obligatoire: c.obligatoire,
                        poidsDansMatching: c.poidsDansMatching,
                    })),
                });
            } catch {
                notifier('erreur', "Erreur lors du chargement de l'offre");
                navigate('/recruiter/offres');
            } finally {
                setLoading(false);
            }
        };
        loadOffre();
    }, [id, notifier, navigate]);

    const handleSubmit = async (data: OffreRequest) => {
        if (!id) return;
        setIsSubmitting(true);
        try {
            await offreApi.update(id, data);
            notifier('succes', 'Offre modifiée avec succès !');
            navigate('/recruiter/offres');
        } catch {
            notifier('erreur', 'Erreur lors de la modification');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <p>Chargement...</p>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Modifier l'offre
                </h1>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-6">
                <OffreForm
                    initialData={initialData || undefined}
                    recruteurId={userId || ''}
                    entrepriseId={entrepriseId || ''}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                />
            </div>
        </div>
    );
}
