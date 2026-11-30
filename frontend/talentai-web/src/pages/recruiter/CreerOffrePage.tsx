import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { offreApi } from '@/api/offreApi';
import { OffreRequest } from '@/types/offre';
import OffreForm from '@/components/offre/OffreForm';

export default function CreerOffrePage() {
    const { userId, entrepriseId } = useAuth();
    const { notifier } = useToast();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const recruteurId = userId || '';
    const entrepriseIdValue = entrepriseId || '';

    const handleSubmit = async (data: OffreRequest) => {
        setIsSubmitting(true);
        try {
            console.log('📤 Données envoyées:', JSON.stringify(data, null, 2));
            await offreApi.create(data);
            notifier('succes', 'Offre créée avec succès !');
            navigate('/recruiter/offres');
        } catch (error: any) {
            console.error('❌ Erreur backend:', error?.response?.data);
            notifier('erreur', error?.response?.data?.message || 'Erreur lors de la création');
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Créer une nouvelle offre
                </h1>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-6">
                <OffreForm
                    recruteurId={recruteurId}
                    entrepriseId={entrepriseIdValue}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                />
            </div>
        </div>
    );
}
