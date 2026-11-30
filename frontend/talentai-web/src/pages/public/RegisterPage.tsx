import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Shield, Lock, User, Building2, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useToast } from '@/context/ToastContext'
import { authApi } from '@/api/authApi'
import { extraireMessageErreur } from '@/api/client'
import type { Role } from '@/types/auth.types'

export function RegisterPage() {
    const [role, setRole] = useState<Role>('CANDIDAT')
    const [nom, setNom] = useState('')
    const [prenom, setPrenom] = useState('')
    const [email, setEmail] = useState('')
    const [telephone, setTelephone] = useState('')
    const [nomEntreprise, setNomEntreprise] = useState('')
    const [motDePasse, setMotDePasse] = useState('')
    const [confirmationMotDePasse, setConfirmationMotDePasse] = useState('')
    const [erreur, setErreur] = useState<string | null>(null)
    const [chargement, setChargement] = useState(false)
    const [succes, setSucces] = useState(false)

    const { notifier } = useToast()

    const motDePasseValide = motDePasse.length >= 8
    const motsDePasseCorrespondent = motDePasse === confirmationMotDePasse

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErreur(null)

        if (!motDePasseValide) {
            setErreur('Le mot de passe doit contenir au moins 8 caractères.')
            return
        }
        if (!motsDePasseCorrespondent) {
            setErreur('Les deux mots de passe ne correspondent pas.')
            return
        }

        setChargement(true)
        try {
            await authApi.register({
                email,
                password: motDePasse,
                nom,
                prenom,
                telephone: telephone || undefined,
                role,
                entrepriseNom: role === 'RECRUTEUR' ? nomEntreprise : undefined
            })

            setSucces(true)
            notifier('succes', 'Votre dossier a été créé. Vérifiez votre boîte mail.')
        } catch (err) {
            setErreur(extraireMessageErreur(err))
        } finally {
            setChargement(false)
        }
    }

    if (succes) {
        return (
            <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B1120] font-sans">
                <div className="bg-[#0B1120] text-white flex flex-col p-12 relative overflow-hidden border-r border-slate-800/50">
                    <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-700/10 rounded-full blur-3xl pointer-events-none" />

                    {/* Logo en haut */}
                    <Link to="/" className="inline-flex items-center gap-3 relative z-10 w-fit">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-2xl font-black text-white tracking-tight">
                            Talent <span className="text-blue-500">AI</span>
                        </span>
                    </Link>

                    {/* Contenu centré verticalement */}
                    <div className="flex-1 flex flex-col justify-center relative z-10 -mt-6">
                        <div className="space-y-2 max-w-lg">
                            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight">
                                Bienvenue sur la plateforme de recrutement <span className="text-blue-400">nouvelle génération</span>
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                                Rejoignez des milliers de candidats et de recruteurs qui font confiance à notre pipeline IA transparent.
                            </p>
                        </div>

                        <div className="space-y-4 pt-2 max-w-lg">
                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Shield className="w-3.5 h-3.5 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-white">Anonymisation à la source</h3>
                                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                        Vos données sensibles sont protégées pour un recrutement sans biais.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-white">Matching explicable (XAI)</h3>
                                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                        Chaque recommandation est accompagnée d'une justification claire.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Lock className="w-3.5 h-3.5 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-white">Sécurité JWT & RGPD</h3>
                                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                        Authentification sécurisée et conformité aux normes européennes.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Écran de succès */}
                <div className="bg-white flex flex-col justify-center px-12 lg:px-20 py-12">
                    <div className="max-w-md w-full mx-auto text-center space-y-6">
                        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-slate-900">Vérifiez votre boîte mail</h2>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                Un email de vérification a été envoyé à <strong className="text-slate-900">{email}</strong>. Cliquez sur le lien qu'il contient pour activer votre compte.
                            </p>
                        </div>
                        <Link
                            to="/connexion"
                            className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-sm transition-all shadow-md shadow-blue-500/20"
                        >
                            Retour à la connexion
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B1120] font-sans">

            {/* Panneau gauche (centré verticalement, aligné à gauche) */}
            <div className="bg-[#0B1120] text-white flex flex-col p-12 relative overflow-hidden border-r border-slate-800/50">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-700/10 rounded-full blur-3xl pointer-events-none" />

                <Link to="/" className="inline-flex items-center gap-3 relative z-10 w-fit">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-2xl font-black text-white tracking-tight">
                        Talent <span className="text-blue-500">AI</span>
                    </span>
                </Link>

                {/* Contenu centré verticalement */}
                <div className="flex-1 flex flex-col justify-center relative z-10 -mt-6">
                    <div className="space-y-2 max-w-lg">
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight">
                            Bienvenue sur la plateforme de recrutement <span className="text-blue-400">nouvelle génération</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                            Rejoignez des milliers de candidats et de recruteurs qui font confiance à notre pipeline IA transparent.
                        </p>
                    </div>

                    <div className="space-y-4 pt-2 max-w-lg">
                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Shield className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Anonymisation à la source</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Vos données sensibles sont protégées pour un recrutement sans biais.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Matching explicable (XAI)</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Chaque recommandation est accompagnée d'une justification claire.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Lock className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Sécurité JWT & RGPD</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Authentification sécurisée et conformité aux normes européennes.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulaire d'inscription (inchangé) */}
            <div className="bg-white flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12 overflow-y-auto">

                <div className="flex justify-end items-center mb-6">
                    <p className="text-sm text-slate-500">
                        Déjà inscrit ?{' '}
                        <Link to="/connexion" className="text-blue-600 font-semibold hover:underline">
                            Se connecter
                        </Link>
                    </p>
                </div>

                <div className="max-w-md w-full mx-auto space-y-6">

                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Créer un compte</h2>
                    </div>

                    {/* Toggle rôle */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => setRole('CANDIDAT')}
                            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                                role === 'CANDIDAT'
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            <User className="w-4 h-4" />
                            Je suis candidat
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('RECRUTEUR')}
                            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                                role === 'RECRUTEUR'
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            <Building2 className="w-4 h-4" />
                            Je suis recruteur
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-900 mb-1.5">Prénom</label>
                                <input
                                    type="text"
                                    value={prenom}
                                    onChange={(e) => setPrenom(e.target.value)}
                                    required
                                    placeholder="Jean"
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-900 mb-1.5">Nom</label>
                                <input
                                    type="text"
                                    value={nom}
                                    onChange={(e) => setNom(e.target.value)}
                                    required
                                    placeholder="Dupont"
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Adresse e-mail</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                                placeholder="nom@exemple.com"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                                Téléphone <span className="text-slate-400 font-normal">(optionnel)</span>
                            </label>
                            <input
                                type="tel"
                                value={telephone}
                                onChange={(e) => setTelephone(e.target.value)}
                                placeholder="+212 6 00 00 00 00"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                        </div>

                        {role === 'RECRUTEUR' && (
                            <div>
                                <label className="block text-sm font-semibold text-slate-900 mb-1.5">Nom de l'entreprise</label>
                                <input
                                    type="text"
                                    value={nomEntreprise}
                                    onChange={(e) => setNomEntreprise(e.target.value)}
                                    required
                                    placeholder="Mon Entreprise"
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Mot de passe</label>
                            <input
                                type="password"
                                value={motDePasse}
                                onChange={(e) => setMotDePasse(e.target.value)}
                                required
                                autoComplete="new-password"
                                minLength={8}
                                placeholder="8 caractères minimum"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                            {motDePasse.length > 0 && !motDePasseValide && (
                                <p className="mt-1.5 text-xs text-amber-600 flex items-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Au moins 8 caractères requis.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-900 mb-1.5">Confirmer le mot de passe</label>
                            <input
                                type="password"
                                value={confirmationMotDePasse}
                                onChange={(e) => setConfirmationMotDePasse(e.target.value)}
                                required
                                autoComplete="new-password"
                                placeholder="••••••••"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                            {confirmationMotDePasse.length > 0 && !motsDePasseCorrespondent && (
                                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Les mots de passe ne correspondent pas.
                                </p>
                            )}
                        </div>

                        {erreur && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>{erreur}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={chargement}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-2.5 rounded-lg font-semibold text-sm transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {chargement ? (
                                <span>Création en cours...</span>
                            ) : (
                                <>
                                    <span>Créer mon compte</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>

                        <p className="text-xs text-slate-400 text-center leading-relaxed">
                            Un e-mail de vérification vous sera envoyé pour activer votre compte.
                        </p>

                    </form>
                </div>
            </div>
        </div>
    )
}

export default RegisterPage