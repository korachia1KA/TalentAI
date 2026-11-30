import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Sparkles, Shield, Lock, Key, ArrowRight, AlertCircle } from 'lucide-react'
import { authApi } from '@/api/authApi'
import { extraireMessageErreur } from '@/api/client'
import { useToast } from '@/context/ToastContext'

export function ResetPasswordPage() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token') ?? ''
    const navigate = useNavigate()
    const { notifier } = useToast()

    const [newPassword, setNewPassword] = useState('')
    const [confirmation, setConfirmation] = useState('')
    const [erreur, setErreur] = useState<string | null>(null)
    const [chargement, setChargement] = useState(false)

    const motDePasseValide = newPassword.length >= 8
    const correspondent = newPassword === confirmation

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErreur(null)

        if (!token) {
            setErreur('Le lien de réinitialisation est invalide ou incomplet.')
            return
        }
        if (!motDePasseValide) {
            setErreur('Le mot de passe doit contenir au moins 8 caractères.')
            return
        }
        if (!correspondent) {
            setErreur('Les deux mots de passe ne correspondent pas.')
            return
        }

        setChargement(true)
        try {
            await authApi.resetPassword({ token, nouveauMotDePasse: newPassword })
            notifier('succes', 'Mot de passe réinitialisé. Vous pouvez vous connecter.')
            navigate('/connexion')
        } catch (err) {
            setErreur(extraireMessageErreur(err))
        } finally {
            setChargement(false)
        }
    }

    // Si le token est manquant, on affiche une page d'erreur dans le même layout
    if (!token) {
        return (
            <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B1120] font-sans">
                {/* Panneau gauche */}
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
                    <div className="flex-1 flex flex-col justify-center relative z-10 -mt-6">
                        <div className="space-y-2 max-w-lg">
                            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight">
                                Lien invalide
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                                Le lien de réinitialisation est manquant ou a expiré.
                            </p>
                        </div>
                        <div className="space-y-4 pt-2 max-w-lg">
                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Shield className="w-3.5 h-3.5 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-white">Sécurité</h3>
                                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                        Les liens de réinitialisation expirent après 10 minutes pour votre sécurité.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                    <Lock className="w-3.5 h-3.5 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold text-white">Protection</h3>
                                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                        Nous vous protégeons contre les accès non autorisés.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panneau droit */}
                <div className="bg-white flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12">
                    <div className="max-w-md w-full mx-auto text-center space-y-6">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                            <AlertCircle className="w-8 h-8 text-red-600" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-slate-900">Lien expiré ou invalide</h2>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                Le lien que vous avez utilisé n'est plus valide. Vous pouvez en demander un nouveau.
                            </p>
                        </div>
                        <Link
                            to="/mot-de-passe-oublie"
                            className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-sm transition-all shadow-md shadow-blue-500/20"
                        >
                            Demander un nouveau lien
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            to="/connexion"
                            className="inline-block text-sm text-blue-600 font-semibold hover:underline"
                        >
                            Retour à la connexion
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // Formulaire de réinitialisation
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B1120] font-sans">

            {/* ============ LEFT PANEL ============ */}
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

                <div className="flex-1 flex flex-col justify-center relative z-10 -mt-6">
                    <div className="space-y-2 max-w-lg">
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight">
                            Choisissez un nouveau mot de passe
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                            Votre nouveau mot de passe doit comporter au moins 8 caractères.
                        </p>
                    </div>

                    <div className="space-y-4 pt-2 max-w-lg">
                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Shield className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Sécurité renforcée</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Un mot de passe fort protège vos données personnelles.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Key className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Chiffrement</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Votre mot de passe est stocké de manière sécurisée.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Lock className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Confidentialité</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Vos informations sont protégées et ne sont partagées avec personne.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ============ RIGHT PANEL ============ */}
            <div className="bg-white flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12">
                <div className="max-w-md w-full mx-auto space-y-6">

                    <div className="flex justify-end items-center mb-2">
                        <Link to="/connexion" className="text-sm text-blue-600 font-semibold hover:underline">
                            Retour à la connexion
                        </Link>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Nouveau mot de passe</h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Saisissez votre nouveau mot de passe.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Nouveau mot de passe */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-slate-900">
                                Nouveau mot de passe
                            </label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                                placeholder="8 caractères minimum"
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                            {newPassword.length > 0 && !motDePasseValide && (
                                <p className="text-xs text-amber-600 flex items-center gap-1">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Au moins 8 caractères requis.
                                </p>
                            )}
                        </div>

                        {/* Confirmation */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-slate-900">
                                Confirmer le mot de passe
                            </label>
                            <input
                                type="password"
                                value={confirmation}
                                onChange={(e) => setConfirmation(e.target.value)}
                                required
                                autoComplete="new-password"
                                placeholder="Confirmez votre mot de passe"
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                            {confirmation.length > 0 && !correspondent && (
                                <p className="text-xs text-red-600 flex items-center gap-1">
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
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 rounded-lg font-semibold text-sm transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {chargement ? 'Enregistrement...' : 'Réinitialiser le mot de passe'}
                        </button>
                    </form>

                    <div className="text-center">
                        <Link to="/mot-de-passe-oublie" className="text-sm text-blue-600 font-semibold hover:underline">
                            Demander un nouveau lien
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}