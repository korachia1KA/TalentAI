import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Sparkles, Shield, Lock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { authApi } from '@/api/authApi'
import { extraireMessageErreur } from '@/api/client'

export function LoginPage() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    })
    const [message, setMessage] = useState<string | null>(null)
    const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | null>(null)
    const [showVerificationMessage, setShowVerificationMessage] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [verificationEmailSent, setVerificationEmailSent] = useState(false)

    const { setSession, isAuthenticated, role, isLoading: authLoading } = useAuth()
    const { notifier } = useToast()
    const navigate = useNavigate()
    const location = useLocation()
    
    // ✅ REFS pour bloquer les appels multiples
    const hasRedirected = useRef(false)
    const isFirstRender = useRef(true)
    const isSubmitting = useRef(false)

    // ✅ Bloquer le premier rendu si déjà authentifié
    if (isFirstRender.current) {
        isFirstRender.current = false
        if (isAuthenticated && !authLoading) {
            const from = location.state?.from?.pathname
            if (from) {
                navigate(from, { replace: true })
                return null
            }
            navigate('/dashboard', { replace: true })
            return null

        }
    }

    // ✅ Effet pour les redirections suivantes (quand auth change)
    useEffect(() => {
        if (authLoading || hasRedirected.current) return
        
        if (isAuthenticated) {
            hasRedirected.current = true
            const from = location.state?.from?.pathname
            if (from) {
                navigate(from, { replace: true })
            } else {
                navigate('/dashboard', { replace: true })
            }
        }
    }, [authLoading, isAuthenticated, role, navigate, location.state])

    // ✅ Effet pour le message de confirmation
    useEffect(() => {
        const state = location.state as { message?: string; email?: string }
        if (state?.message) {
            setMessage(state.message)
            setMessageType('success')
            if (state.email) {
                setFormData(prev => ({ ...prev, email: state.email! }))
            }
            // Nettoyer le state
            window.history.replaceState({}, document.title)
        }
    }, [])

    // ✅ Afficher le loader
    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0B1120]">
                <div className="text-white text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-400">Chargement...</p>
                </div>
            </div>
        )
    }

    // ✅ Si authentifié, ne pas afficher
    if (isAuthenticated) {
        return null
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData({ ...formData, [name]: value })
        setShowVerificationMessage(false)
        setMessage(null)
        setMessageType(null)
        setVerificationEmailSent(false)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        if (isSubmitting.current || isLoading) return
        isSubmitting.current = true
        
        setIsLoading(true)
        setMessage(null)
        setMessageType(null)
        setShowVerificationMessage(false)
        setVerificationEmailSent(false)

        try {
            const response = await authApi.login({
                email: formData.email,
                password: formData.password
            })

            setSession(response)

            notifier('succes', `Bienvenue ${response.prenom || response.nom || 'sur Talent AI'} !`)

            navigate('/dashboard', { replace: true })


        } catch (error) {
            const errorMessage = extraireMessageErreur(error)
            const errorLower = errorMessage.toLowerCase()
            
            if (errorLower.includes('disabled') ||
                errorLower.includes('vérifié') ||
                errorLower.includes('verification') ||
                errorLower.includes('active') ||
                errorLower.includes('en attente')) {
                setShowVerificationMessage(true)
                setMessage('Votre compte n\'a pas encore été vérifié.')
                setMessageType('info')
            } else {
                setMessage(errorMessage)
                setMessageType('error')
                notifier('erreur', errorMessage)
            }
        } finally {
            setIsLoading(false)
            isSubmitting.current = false
        }
    }

    const handleResendVerification = async () => {
        if (!formData.email) {
            setMessage('Veuillez entrer votre adresse email.')
            setMessageType('error')
            return
        }

        if (isSubmitting.current || isLoading) return
        isSubmitting.current = true
        
        setIsLoading(true)
        try {
            await authApi.resendVerification(formData.email)
            setVerificationEmailSent(true)
            setMessage('Un nouvel email de vérification a été envoyé.')
            setMessageType('success')
            setShowVerificationMessage(false)
            notifier('succes', 'Email de vérification envoyé')
        } catch (error) {
            const errorMsg = extraireMessageErreur(error)
            setMessage(errorMsg)
            setMessageType('error')
            notifier('erreur', errorMsg)
        } finally {
            setIsLoading(false)
            isSubmitting.current = false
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
                                <h3 className="text-xs font-bold text-white">
                                    Anonymisation à la source
                                </h3>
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
                                <h3 className="text-xs font-bold text-white">
                                    Matching explicable (XAI)
                                </h3>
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
                                <h3 className="text-xs font-bold text-white">
                                    Sécurité JWT & RGPD
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                    Authentification sécurisée et conformité aux normes européennes.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ============ RIGHT FORM PANEL ============ */}
            <div className="bg-white flex flex-col justify-center px-12 lg:px-20 py-12">

                <div className="flex justify-end items-center mb-8">
                    <p className="text-sm text-slate-500">
                        Pas encore de compte ?{' '}
                        <Link to="/inscription" className="text-blue-600 font-semibold hover:underline">
                            S'inscrire
                        </Link>
                    </p>
                </div>

                <div className="max-w-md w-full mx-auto my-auto space-y-6">

                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-slate-900 mb-6">
                            Se connecter
                        </h2>
                        <p className="text-sm text-slate-500">
                            Saisissez vos identifiants pour accéder à votre espace Talent AI
                        </p>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-lg text-sm flex items-start gap-3 border ${
                            messageType === 'success'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : messageType === 'info'
                                    ? 'bg-blue-50 border-blue-200 text-blue-800'
                                    : 'bg-red-50 text-red-600 border border-red-200'
                        }`}>
                            {messageType === 'success' ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            ) : messageType === 'info' ? (
                                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                            ) : (
                                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                            )}
                            <span>{message}</span>
                        </div>
                    )}

                    {showVerificationMessage && (
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
                            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                                <AlertCircle className="w-5 h-5 text-amber-600" />
                                <span>Compte en attente de vérification</span>
                            </div>
                            <p className="text-xs text-amber-700 leading-relaxed">
                                Un email contenant votre lien de confirmation vous a été envoyé. Cliquez dessus pour activer votre compte.
                            </p>
                            <button
                                type="button"
                                onClick={handleResendVerification}
                                disabled={isLoading}
                                className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                            >
                                Renvoyer l'email de vérification
                            </button>
                        </div>
                    )}

                    {verificationEmailSent && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs font-medium">
                            ✅ Un nouvel email de vérification vous a été envoyé.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-slate-900">
                                Adresse e-mail
                            </label>
                            <input
                                type="email"
                                name="email"
                                required
                                placeholder="nom@exemple.com"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="block text-sm font-semibold text-slate-900">
                                    Mot de passe
                                </label>
                                <Link
                                    to="/mot-de-passe-oublie"
                                    className="text-xs font-semibold text-blue-600 hover:underline"
                                >
                                    Mot de passe oublié ?
                                </Link>
                            </div>
                            <input
                                type="password"
                                name="password"
                                required
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-lg transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {isLoading ? (
                                <span>Connexion en cours...</span>
                            ) : (
                                <>
                                    <span>Se connecter</span>
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>

                    </form>
                </div>

                <div />
            </div>

        </div>
    )
}

export default LoginPage