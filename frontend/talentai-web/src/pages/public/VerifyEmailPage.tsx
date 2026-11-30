import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Sparkles, Shield, Lock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import { authApi } from '@/api/authApi'
import { profileApi } from '@/api/profileApi'
import { extraireMessageErreur } from '@/api/client'
import { Loader } from '@/components/Loader/Loader'

type Etat = 'verification' | 'succes' | 'echec'
type TypeVerification = 'inscription' | 'changement_email'

export function VerifyEmailPage() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token') ?? ''
    const type = searchParams.get('type') ?? 'inscription'
    const [etat, setEtat] = useState<Etat>('verification')
    const [erreur, setErreur] = useState<string | null>(null)
    const [typeVerif, setTypeVerif] = useState<TypeVerification>('inscription')

    useEffect(() => {
        if (!token) {
            setEtat('echec')
            setErreur('Le lien de vérification est invalide ou incomplet.')
            return
        }

        // ✅ Détecter le type de vérification
        const typeVerif = searchParams.get('type') === 'changement_email' 
            ? 'changement_email' 
            : 'inscription'
        setTypeVerif(typeVerif)

        if (typeVerif === 'changement_email') {
            // ✅ Appel pour le changement d'email
            profileApi.verifyEmailChange(token)
                .then(() => setEtat('succes'))
                .catch((err) => {
                    setEtat('echec')
                    setErreur(extraireMessageErreur(err))
                })
        } else {
            // ✅ Appel pour la vérification d'inscription
            authApi.verifyEmail(token)
                .then(() => setEtat('succes'))
                .catch((err) => {
                    setEtat('echec')
                    setErreur(extraireMessageErreur(err))
                })
        }
    }, [token, searchParams])

    const renderContent = () => {
        if (etat === 'verification') {
            return (
                <div className="flex flex-col items-center justify-center space-y-4">
                    <Loader label="Vérification en cours..." />
                </div>
            )
        }

        if (etat === 'succes') {
            return (
                <div className="text-center space-y-6">
                    <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-slate-900">
                            {typeVerif === 'changement_email' ? 'Email changé' : 'Email vérifié'}
                        </h2>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            {typeVerif === 'changement_email' 
                                ? 'Votre adresse email a été mise à jour avec succès.'
                                : 'Votre adresse email a bien été confirmée. Vous pouvez maintenant vous connecter.'
                            }
                        </p>
                    </div>
                    <Link
                        to={typeVerif === 'changement_email' ? '/profil' : '/connexion'}
                        className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-sm transition-all shadow-md shadow-blue-500/20"
                    >
                        {typeVerif === 'changement_email' ? 'Retour au profil' : 'Se connecter'}
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )
        }

        return (
            <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-slate-900">Lien invalide</h2>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        {erreur || 'Le lien de vérification est invalide ou a expiré.'}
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
        )
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B1120] font-sans">
            {/* LEFT PANEL */}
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
                            {typeVerif === 'changement_email' ? 'Changement d\'email' : 'Vérification de votre email'}
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                            {typeVerif === 'changement_email' 
                                ? 'Nous mettons à jour votre adresse email.'
                                : 'Nous vérifions votre adresse email pour activer votre compte.'
                            }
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
                                    {typeVerif === 'changement_email' 
                                        ? 'Votre compte reste protégé pendant ce changement.'
                                        : 'La vérification garantit que c\'est bien vous.'
                                    }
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
                                    Votre compte est sécurisé contre les accès non autorisés.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL */}
            <div className="bg-white flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-12">
                <div className="max-w-md w-full mx-auto">
                    {renderContent()}
                </div>
            </div>
        </div>
    )
}