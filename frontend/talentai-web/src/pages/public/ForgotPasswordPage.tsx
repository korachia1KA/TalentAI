import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Shield, Lock, Mail, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import { authApi } from '@/api/authApi'
import { extraireMessageErreur } from '@/api/client'

export function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [erreur, setErreur] = useState<string | null>(null)
    const [chargement, setChargement] = useState(false)
    const [envoye, setEnvoye] = useState(false)

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErreur(null)
        setChargement(true)
        try {
            await authApi.forgotPassword({ email })
            setEnvoye(true)
        } catch (err) {
            setErreur(extraireMessageErreur(err))
        } finally {
            setChargement(false)
        }
    }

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
                            Récupérez l'accès à votre compte
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                            Nous vous enverrons un lien pour réinitialiser votre mot de passe.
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
                                    Les liens de réinitialisation expirent après 10 minutes.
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
                                    Nous ne divulguons pas l'existence des comptes pour protéger vos données.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Mail className="w-3.5 h-3.5 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold text-white">Vérification par email</h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Un email vous sera envoyé avec les instructions à suivre.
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
                        <p className="text-sm text-slate-500">
                            Retour à la connexion{' '}
                            <Link to="/connexion" className="text-blue-600 font-semibold hover:underline">
                                Se connecter
                            </Link>
                        </p>
                    </div>

                    {envoye ? (
                        <div className="text-center space-y-6">
                            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-2xl font-bold text-slate-900">Email envoyé</h2>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    Si un compte existe avec l'adresse <strong className="text-slate-900">{email}</strong>, un email contenant
                                    un lien de réinitialisation valable 10 minutes vient de lui être envoyé.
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
                    ) : (
                        <>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Mot de passe oublié</h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    Indiquez votre adresse email, nous vous enverrons un lien pour réinitialiser votre mot de passe.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">

                                <div className="space-y-1.5">
                                    <label className="block text-sm font-semibold text-slate-900">
                                        Adresse e-mail
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="nom@exemple.com"
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                                    />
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
                                    {chargement ? 'Envoi en cours...' : 'Envoyer le lien'}
                                </button>
                            </form>

                            <div className="text-center">
                                <Link to="/connexion" className="text-sm text-blue-600 font-semibold hover:underline">
                                    Retour à la connexion
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}