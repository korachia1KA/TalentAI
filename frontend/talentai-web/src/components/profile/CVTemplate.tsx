// src/components/profile/CVTemplate.tsx
import { forwardRef } from 'react';
import { UserDTO } from '@/types/profile.types';
import { Experience } from '@/types/experience.types';
import { Formation } from '@/types/formation.types';
import { Certification } from '@/types/certification.types';
import { Langue } from '@/types/langue.types';
import { Projet } from '@/types/projet.types';
import { CompetenceDTO } from '@/types/competence.types';

interface CVTemplateProps {
    user: UserDTO;
    experiences: Experience[];
    formations: Formation[];
    certifications: Certification[];
    langues: Langue[];
    projets: Projet[];
    competences: CompetenceDTO[];
    photoUrl: string | null;
}

export const CVTemplate = forwardRef<HTMLDivElement, CVTemplateProps>(
    ({ user, experiences, formations, certifications, langues, projets, competences, photoUrl }, ref) => {

        const getValidImageUrl = (url: string | null): string => {
            if (url && !url.includes('undefined') && !url.includes('null') && url.startsWith('http')) {
                return url;
            }
            return `https://ui-avatars.com/api/?name=${user.prenom}+${user.nom}&background=1a56db&color=fff&size=200&bold=true&rounded=true`;
        };

        const safePhotoUrl = getValidImageUrl(photoUrl);

        const formatDate = (dateStr: string | null) => {
            if (!dateStr) return 'Présent';
            return new Date(dateStr).toLocaleDateString('fr-FR', {
                month: 'short',
                year: 'numeric'
            });
        };

        const formatDateLong = (dateStr: string | null) => {
            if (!dateStr) return 'Présent';
            return new Date(dateStr).toLocaleDateString('fr-FR', {
                month: 'long',
                year: 'numeric'
            });
        };

        const getNiveauLabel = (niveau: string) => {
            const labels: Record<string, string> = {
                'DEBUTANT': 'Débutant',
                'INTERMEDIAIRE': 'Intermédiaire',
                'AVANCE': 'Avancé',
                'COURANT': 'Courant',
                'NATIF': 'Natif'
            };
            return labels[niveau] || niveau;
        };

        const getNiveauEtudeLabel = (niveau: string) => {
            const labels: Record<string, string> = {
                'BAC': 'BAC',
                'BAC_PLUS_2': 'BAC+2',
                'LICENCE': 'Licence',
                'MASTER': 'Master',
                'DOCTORAT': 'Doctorat'
            };
            return labels[niveau] || niveau;
        };

        const getStatutLabel = (statut: string) => {
            const labels: Record<string, string> = {
                'TERMINE': 'Terminé',
                'EN_COURS': 'En cours',
                'EN_PAUSE': 'En pause',
                'ABANDONNE': 'Abandonné'
            };
            return labels[statut] || statut;
        };

        // Séparer les compétences techniques et non techniques
        const competencesTechniques = competences?.filter(c => c.estCompetenceTechnique) || [];
        const competencesNonTechniques = competences?.filter(c => !c.estCompetenceTechnique) || [];

        // Grouper les compétences techniques par catégorie
        const groupedCompetences = competencesTechniques.reduce((acc: Record<string, CompetenceDTO[]>, comp) => {
            const categorie = comp.categorie || 'Autre';
            if (!acc[categorie]) acc[categorie] = [];
            acc[categorie].push(comp);
            return acc;
        }, {});

        return (
            <div 
                ref={ref} 
                style={{
                    backgroundColor: '#ffffff',
                    padding: '35px 40px',
                    maxWidth: '794px',
                    margin: '0 auto',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    color: '#1a1a1a',
                    lineHeight: '1.5',
                    fontSize: '11px'
                }}
            >
                {/* ============================================================
                    EN-TÊTE - Titre principal
                    ============================================================ */}
                <div style={{
                    textAlign: 'center',
                    marginBottom: '20px',
                    borderBottom: '2px solid #1a56db',
                    paddingBottom: '12px'
                }}>
                    <h1 style={{
                        fontSize: '24px',
                        fontWeight: '700',
                        margin: '0',
                        color: '#1a1a1a',
                        letterSpacing: '0.5px'
                    }}>
                        {user.prenom} {user.nom}
                    </h1>
                    <p style={{
                        fontSize: '14px',
                        color: '#1a56db',
                        fontWeight: '600',
                        margin: '4px 0 0 0'
                    }}>
                        {user.poste || 'Élève Ingénieur'}
                    </p>
                </div>

                {/* ============================================================
                    COORDONNÉES
                    ============================================================ */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: '6px 18px',
                    fontSize: '10.5px',
                    color: '#4b5563',
                    marginBottom: '16px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid #e5e7eb'
                }}>
                    {user.localisation && <span>📍 {user.localisation}</span>}
                    {user.telephone && <span>📱 {user.telephone}</span>}
                    {user.email && <span>✉️ {user.email}</span>}
                    {user.website && <span>🔗 {user.website}</span>}
                    {user.disponibilite && <span>📅 {user.disponibilite}</span>}
                </div>

                {/* ============================================================
                    PROFIL
                    ============================================================ */}
                {user.bio && (
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Profil
                        </h2>
                        <p style={{
                            fontSize: '11px',
                            color: '#374151',
                            lineHeight: '1.6',
                            margin: 0,
                            textAlign: 'justify'
                        }}>
                            {user.bio}
                        </p>
                    </div>
                )}

                {/* ============================================================
                    COMPÉTENCES TECHNIQUES
                    ============================================================ */}
                {competencesTechniques.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Compétences Techniques
                        </h2>
                        <div style={{ fontSize: '11px' }}>
                            {Object.entries(groupedCompetences).map(([categorie, comps]) => (
                                <div key={categorie} style={{ marginBottom: '2px' }}>
                                    <span style={{ fontWeight: '600', color: '#1f2937' }}>
                                        {categorie} 
                                    </span>
                                    <span style={{ color: '#4b5563' }}>
                                        {comps.map((c, i) => (
                                            <span key={c.id}>
                                                {c.nom}{i < comps.length - 1 ? ', ' : ''}
                                            </span>
                                        ))}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ============================================================
                    EXPÉRIENCE PROFESSIONNELLE
                    ============================================================ */}
                {experiences.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Expérience Professionnelle
                        </h2>
                        {experiences.map((exp) => (
                            <div key={exp.id} style={{ marginBottom: '10px' }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'baseline',
                                    flexWrap: 'wrap'
                                }}>
                                    <span style={{
                                        fontWeight: '700',
                                        fontSize: '12px',
                                        color: '#1a1a1a'
                                    }}>
                                        {exp.titre}
                                    </span>
                                    <span style={{
                                        fontSize: '10.5px',
                                        color: '#6b7280',
                                        fontStyle: 'italic'
                                    }}>
                                        {exp.dateDebut ? formatDateLong(exp.dateDebut) : ''} - {exp.enCours ? 'Présent' : (exp.dateFin ? formatDateLong(exp.dateFin) : '')}
                                    </span>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'baseline',
                                    flexWrap: 'wrap',
                                    marginTop: '-2px'
                                }}>
                                    <span style={{
                                        fontWeight: '600',
                                        fontSize: '11px',
                                        color: '#1a56db'
                                    }}>
                                        {exp.entreprise}
                                    </span>
                                    {exp.lieu && (
                                        <span style={{
                                            fontSize: '10px',
                                            color: '#6b7280'
                                        }}>
                                            {exp.lieu}
                                        </span>
                                    )}
                                </div>
                                {exp.description && (
                                    <ul style={{
                                        margin: '4px 0 0 0',
                                        paddingLeft: '16px',
                                        fontSize: '10.5px',
                                        color: '#374151',
                                        lineHeight: '1.5'
                                    }}>
                                        {exp.description.split('\n').map((item, i) => (
                                            <li key={i} style={{ marginBottom: '1px' }}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* ============================================================
                    PROJETS ACADÉMIQUES
                    ============================================================ */}
                {projets.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Projets Académiques
                        </h2>
                        {projets.map((projet) => (
                            <div key={projet.id} style={{ marginBottom: '8px' }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'baseline',
                                    flexWrap: 'wrap'
                                }}>
                                    <span style={{
                                        fontWeight: '700',
                                        fontSize: '12px',
                                        color: '#1a1a1a'
                                    }}>
                                        {projet.titre}
                                    </span>
                                    <span style={{
                                        fontSize: '10.5px',
                                        color: '#6b7280',
                                        fontStyle: 'italic'
                                    }}>
                                        {projet.dateDebut ? formatDateLong(projet.dateDebut) : ''} - {projet.enCours ? 'Présent' : (projet.dateFin ? formatDateLong(projet.dateFin) : '')}
                                    </span>
                                </div>
                                {projet.description && (
                                    <p style={{
                                        fontSize: '10.5px',
                                        color: '#374151',
                                        margin: '2px 0 0 0',
                                        lineHeight: '1.4'
                                    }}>
                                        {projet.description}
                                    </p>
                                )}
                                {projet.technologies && (
                                    <p style={{
                                        fontSize: '10px',
                                        color: '#6b7280',
                                        margin: '1px 0 0 0',
                                        fontStyle: 'italic'
                                    }}>
                                        {projet.technologies}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* ============================================================
                    CERTIFICATIONS
                    ============================================================ */}
                {certifications.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Certifications
                        </h2>
                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px 16px',
                            fontSize: '10.5px',
                            color: '#374151'
                        }}>
                            {certifications.map((cert) => (
                                <span key={cert.id}>
                                    {cert.nom}
                                    {cert.identifiantCredential && (
                                        <span style={{ color: '#6b7280', fontSize: '9px', marginLeft: '4px' }}>
                                            ({cert.identifiantCredential})
                                        </span>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* ============================================================
                    FORMATIONS
                    ============================================================ */}
                {formations.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Formation
                        </h2>
                        {formations.map((formation) => (
                            <div key={formation.id} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'baseline',
                                flexWrap: 'wrap',
                                marginBottom: '2px'
                            }}>
                                <span style={{
                                    fontWeight: '600',
                                    fontSize: '11px',
                                    color: '#1a1a1a'
                                }}>
                                    {formation.etablissement}
                                </span>
                                <span style={{
                                    fontSize: '10.5px',
                                    color: '#6b7280',
                                    fontStyle: 'italic'
                                }}>
                                    {formation.dateDebut ? formatDateLong(formation.dateDebut) : ''} - {formation.enCours ? 'en cours' : (formation.dateFin ? formatDateLong(formation.dateFin) : '')}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* ============================================================
                    LANGUES
                    ============================================================ */}
                {langues.length > 0 && (
                    <div>
                        <h2 style={{
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#1a56db',
                            textTransform: 'uppercase',
                            margin: '0 0 4px 0',
                            letterSpacing: '0.5px'
                        }}>
                            Langues
                        </h2>
                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px 16px',
                            fontSize: '10.5px',
                            color: '#374151'
                        }}>
                            {langues.map((langue) => (
                                <span key={langue.id}>
                                    {langue.nom}
                                    <span style={{ color: '#6b7280', marginLeft: '4px' }}>
                                        ({getNiveauLabel(langue.niveau)})
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* ============================================================
                    PIED DE PAGE
                    ============================================================ */}
                <div style={{
                    marginTop: '20px',
                    paddingTop: '10px',
                    borderTop: '1px solid #e5e7eb',
                    textAlign: 'center',
                    fontSize: '9px',
                    color: '#9ca3af'
                }}>
                    CV généré depuis TalentAI - {new Date().toLocaleDateString('fr-FR')}
                </div>
            </div>
        );
    }
);

CVTemplate.displayName = 'CVTemplate';