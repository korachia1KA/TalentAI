import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
    Sparkles, Briefcase, Users, TrendingUp, Award,
    Laptop, Landmark, HardHat, ShoppingBag,
    Megaphone, Factory, Radio,
    User, Building2, CheckCircle, Shield,
    ArrowRight, Zap, Target, Brain, Lock,
    Star, Quote, ChevronRight, Play,
    Globe, Crown, Flame, Rocket,
    BookOpen, Stethoscope, Scale, Truck,
    Palette, UserCheck, Building, MapPin
} from 'lucide-react';

// ============================================================
// HOOK : Intersection Observer
// ============================================================
function useInView(threshold: number = 0.1) {
    const ref = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) setInView(true);
            },
            { threshold }
        );

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [threshold]);

    return { ref, inView };
}

// ============================================================
// COMPOSANT : Statistique SANS NOMBRE
// ============================================================
function StatBadge({
    label,
    icon: Icon,
    gradient,
    delay = 0
}: {
    label: string;
    icon: any;
    gradient: string;
    delay?: number;
}) {
    const { ref, inView } = useInView(0.3);

    return (
        <div
            ref={ref}
            className={`group relative transition-all duration-700 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-violet-500 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-500" />
            <div className="relative bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-2xl p-6 hover:-translate-y-1 transition-all duration-500 hover:shadow-2xl text-center">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                    <Icon className="w-7 h-7 text-white" />
                </div>
                <p className="text-base font-bold text-slate-800 tracking-wide">
                    {label}
                </p>
            </div>
        </div>
    );
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export default function HomePage() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // Effet parallaxe
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // ============================================================
    // DONNÉES
    // ============================================================
    const stats = [
        { label: 'Offres actives', icon: Briefcase, gradient: 'from-blue-500 to-cyan-500' },
        { label: 'Candidats inscrits', icon: Users, gradient: 'from-violet-500 to-purple-500' },
        { label: 'Recruteurs actifs', icon: TrendingUp, gradient: 'from-emerald-500 to-teal-500' },
        { label: 'Taux matching', icon: Award, gradient: 'from-amber-500 to-orange-500' }
    ];

    const sectors = [
        { icon: Laptop, title: 'Informatique / IT', color: 'from-blue-500 to-cyan-500' },
        { icon: Landmark, title: 'Finance / Banque', color: 'from-emerald-500 to-teal-500' },
        { icon: HardHat, title: 'Énergie / BTP', color: 'from-amber-500 to-orange-500' },
        { icon: ShoppingBag, title: 'Vente / Distribution', color: 'from-pink-500 to-rose-500' },
        { icon: Megaphone, title: 'Marketing', color: 'from-purple-500 to-violet-500' },
        { icon: Factory, title: 'Industrie', color: 'from-slate-600 to-slate-800' },
        { icon: Radio, title: 'Télécom', color: 'from-indigo-500 to-blue-500' },
        { icon: Stethoscope, title: 'Santé', color: 'from-red-500 to-pink-500' },
        { icon: Scale, title: 'Juridique', color: 'from-yellow-500 to-amber-500' },
        { icon: Truck, title: 'Logistique', color: 'from-cyan-500 to-blue-500' },
        { icon: BookOpen, title: 'Éducation', color: 'from-green-500 to-emerald-500' },
        { icon: Palette, title: 'Design / Créatif', color: 'from-fuchsia-500 to-pink-500' },
    ];

    const testimonials = [
        {
            name: 'Sophie Martin',
            role: 'Talent Acquisition Manager',
            company: 'TechCorp',
            avatar: 'https://ui-avatars.com/api/?name=Sophie+Martin&background=6366f1&color=fff&size=128&bold=true',
            text: "TalentAI a révolutionné notre processus de recrutement. Le matching sémantique est bluffant de précision, et l'explicabilité de l'IA nous permet de justifier chaque décision.",
            rating: 5
        },
        {
            name: 'Karim Benali',
            role: 'Développeur Full Stack',
            company: 'Candidat',
            avatar: 'https://ui-avatars.com/api/?name=Karim+Benali&background=10b981&color=fff&size=128&bold=true',
            text: "J'ai trouvé mon emploi idéal en moins de 2 semaines. Le système de matching m'a proposé des offres vraiment adaptées à mon profil, sans spam.",
            rating: 5
        },
        {
            name: 'Marie Dubois',
            role: 'DRH',
            company: 'Innovatech',
            avatar: 'https://ui-avatars.com/api/?name=Marie+Dubois&background=f59e0b&color=fff&size=128&bold=true',
            text: "L'analyse comportementale et les guides d'entretien générés par l'IA nous font gagner un temps précieux. Nos recrutements sont plus pertinents et plus rapides.",
            rating: 5
        }
    ];

    const features = [
        { icon: Brain, title: 'IA Explicable', description: 'Chaque décision de matching est justifiée par des critères clairs et auditables.', gradient: 'from-violet-500 to-purple-600' },
        { icon: Shield, title: 'Sans Biais', description: 'Anonymisation intégrée et algorithmes équitables pour un recrutement juste.', gradient: 'from-emerald-500 to-teal-600' },
        { icon: Zap, title: 'Ultra Rapide', description: 'Analyse complète d\'un CV en quelques secondes grâce à nos agents IA.', gradient: 'from-amber-500 to-orange-600' },
        { icon: Target, title: 'Précision Chirurgicale', description: 'Score de compatibilité très élevé grâce au matching sémantique avancé.', gradient: 'from-blue-500 to-cyan-600' },
        { icon: Lock, title: 'RGPD Compliant', description: 'Vos données sont chiffrées et protégées selon les normes européennes.', gradient: 'from-red-500 to-rose-600' },
        { icon: Rocket, title: 'Scalable', description: 'Architecture microservices capable de gérer un très grand volume de candidatures.', gradient: 'from-indigo-500 to-blue-600' }
    ];

    // ============================================================
    // RENDU
    // ============================================================
    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden">

            <style>{`
                @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
                @keyframes float-slow { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-30px) rotate(5deg); } }
                @keyframes gradient-shift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
                @keyframes slide-up { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes shimmer { 0% { background-position: -1000px 0; } 100% { background-position: 1000px 0; } }
                @keyframes blob { 0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; } 50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; } }
                .animate-float { animation: float 6s ease-in-out infinite; }
                .animate-float-slow { animation: float-slow 8s ease-in-out infinite; }
                .animate-blob { animation: blob 10s ease-in-out infinite; }
                .animate-gradient { background-size: 200% 200%; animation: gradient-shift 5s ease infinite; }
                .animate-slide-up { animation: slide-up 0.8s ease-out forwards; }
                .shimmer { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); background-size: 1000px 100%; animation: shimmer 2s infinite; }
                .text-gradient { background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
            `}</style>

            {/* ============================================================
                HERO SECTION
                ============================================================ */}
            <section className="relative bg-gradient-to-b from-blue-50/50 via-white to-white py-20 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
                <div className="absolute top-20 -left-20 w-96 h-96 bg-blue-400/20 animate-blob blur-3xl" />
                <div className="absolute top-40 -right-20 w-96 h-96 bg-purple-400/20 animate-blob blur-3xl" style={{ animationDelay: '2s' }} />
                <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-400/10 animate-blob blur-3xl" style={{ animationDelay: '4s' }} />

                <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40" />

                <div className="relative max-w-5xl mx-auto text-center space-y-12">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-200 text-blue-700 font-semibold text-sm animate-slide-up shadow-lg shadow-blue-500/10">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        <Sparkles className="w-4 h-4" />
                        <span>Propulsé par GPT-4 + Mistral AI</span>
                        <ChevronRight className="w-4 h-4" />
                    </div>

                    <div className="space-y-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <h1 className="text-slate-900 text-5xl lg:text-7xl font-black tracking-tighter leading-[1.05]">
                            Trouvez votre{' '}
                            <span className="relative inline-block">
                                <span className="text-gradient">prochain emploi</span>
                                <svg className="absolute -bottom-2 left-0 w-full h-3" viewBox="0 0 200 12" fill="none">
                                    <path d="M2 10C50 4 150 4 198 10" stroke="url(#gradient)" strokeWidth="3" strokeLinecap="round"/>
                                    <defs>
                                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#3b82f6" />
                                            <stop offset="50%" stopColor="#8b5cf6" />
                                            <stop offset="100%" stopColor="#ec4899" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </span>
                            <br />
                            <span className="text-slate-900">avec l'IA</span>
                        </h1>

                        <p className="text-slate-500 text-xl leading-relaxed max-w-3xl mx-auto font-medium">
                            Chaque mois, <span className="font-bold text-slate-900">des milliers de candidats</span> trouvent le poste qui leur correspond grâce à notre matching sémantique <span className="font-bold text-blue-600">explicable et sans biais</span>.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <Link to="/inscription" className="group relative inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold rounded-2xl transition-all duration-300 shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/50 hover:-translate-y-1 overflow-hidden">
                            <span className="absolute inset-0 shimmer" />
                            <Rocket className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            <span>Commencer gratuitement</span>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <button className="group inline-flex items-center gap-2 px-8 py-4 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-2xl border-2 border-slate-200 hover:border-slate-300 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                                <Play className="w-3 h-3 text-blue-600 group-hover:text-white transition-colors ml-0.5" />
                            </div>
                            <span>Voir la démo</span>
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-sm text-slate-500 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            <span className="font-semibold">Sans carte bancaire</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            <span className="font-semibold">Setup en quelques minutes</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            <span className="font-semibold">RGPD compliant</span>
                        </div>
                    </div>
                </div>

                {/* ============================================================
                    ✅ STATISTIQUES SANS NOMBRES
                    ============================================================ */}

            </section>

            {/* ============================================================
                FEATURES SECTION
                ============================================================ */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center space-y-4 mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 font-semibold text-sm">
                            <Crown className="w-4 h-4" />
                            <span>Fonctionnalités Premium</span>
                        </div>
                        <h2 className="text-slate-900 text-4xl lg:text-5xl font-black tracking-tight">
                            Une technologie de <span className="text-gradient">pointe</span>
                        </h2>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
                            Tous les outils dont vous avez besoin pour un recrutement moderne et efficace
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div key={index} className="group relative bg-white border border-slate-200 rounded-3xl p-8 hover:border-transparent hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-500`} />
                                    <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                                        <Icon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                                    <p className="text-slate-500 leading-relaxed">{feature.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ============================================================
                SECTEURS
                ============================================================ */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-slate-50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center space-y-4 mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold text-sm">
                            <Globe className="w-4 h-4" />
                            <span>De nombreux secteurs d'activité</span>
                        </div>
                        <h2 className="text-slate-900 text-4xl lg:text-5xl font-black tracking-tight">
                            Explorez par <span className="text-gradient">secteur</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {sectors.map((sec, index) => {
                            const Icon = sec.icon;
                            return (
                                <Link key={index} to={`/offres?secteur=${encodeURIComponent(sec.title)}`} className="group relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-transparent transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl overflow-hidden">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${sec.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                                    <div className="relative">
                                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${sec.color} flex items-center justify-center mb-4 group-hover:bg-white/20 group-hover:scale-110 transition-all duration-500 shadow-lg`}>
                                            <Icon className="w-7 h-7 text-white" />
                                        </div>
                                        <h3 className="font-bold text-slate-900 text-base group-hover:text-white transition-colors">
                                            {sec.title}
                                        </h3>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="text-center mt-12">
                        <Link
                            to="/offres"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-xl"
                        >
                            <span>Voir tous les secteurs</span>
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* ============================================================
                COMMENT ÇA MARCHE
                ============================================================ */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center space-y-4 mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-sm">
                            <Zap className="w-4 h-4" />
                            <span>Simple & Rapide</span>
                        </div>
                        <h2 className="text-slate-900 text-4xl lg:text-5xl font-black tracking-tight">
                            Comment ça <span className="text-gradient">marche</span> ?
                        </h2>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
                            Des agents IA analysent les CV et offres pour un matching précis et sans biais
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* CANDIDAT */}
                        <div className="relative bg-gradient-to-br from-blue-50 via-white to-violet-50 border border-blue-100 rounded-3xl p-8 shadow-xl">
                            <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
                            <div className="relative flex items-center gap-3 mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                    <User className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Parcours</p>
                                    <h3 className="text-2xl font-black text-slate-900">Pour les candidats</h3>
                                </div>
                            </div>
                            <div className="space-y-6">
                                {[
                                    { num: '01', title: 'Créez votre profil', desc: 'Déposez votre CV en quelques clics. L\'IA analyse en profondeur vos compétences, expériences et formations.' },
                                    { num: '02', title: 'Recevez les offres pertinentes', desc: 'Notre agent de matching compare votre profil aux offres actives et vous propose les postes les mieux adaptés.' },
                                    { num: '03', title: 'Connectez-vous aux recruteurs', desc: 'Les recruteurs qualifiés vous contactent directement. Suivez l\'avancement de vos candidatures.' }
                                ].map((step) => (
                                    <div key={step.num} className="flex gap-5 group">
                                        <div className="relative flex-shrink-0">
                                            <div className="w-12 h-12 rounded-2xl bg-white border-2 border-blue-200 flex items-center justify-center font-black text-blue-600 text-sm shadow-md group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 group-hover:scale-110 transition-all duration-300">
                                                {step.num}
                                            </div>
                                            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-blue-300 to-transparent" />
                                        </div>
                                        <div className="pb-4">
                                            <h4 className="font-bold text-slate-900 text-lg mb-1">{step.title}</h4>
                                            <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link to="/inscription" className="mt-4 inline-flex items-center gap-2 text-blue-600 font-bold text-sm hover:gap-3 transition-all">
                                <span>Créer mon compte candidat</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* RECRUTEUR */}
                        <div className="relative bg-gradient-to-br from-emerald-50 via-white to-cyan-50 border border-emerald-100 rounded-3xl p-8 shadow-xl">
                            <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />
                            <div className="relative flex items-center gap-3 mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                    <Building2 className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Parcours</p>
                                    <h3 className="text-2xl font-black text-slate-900">Pour les recruteurs</h3>
                                </div>
                            </div>
                            <div className="space-y-6">
                                {[
                                    { num: '01', title: 'Publiez vos offres', desc: 'Créez et diffusez vos offres en quelques minutes. L\'IA analyse chaque poste pour en extraire les compétences clés.' },
                                    { num: '02', title: 'Découvrez les profils qualifiés', desc: 'L\'agent de matching analyse les CV des candidats et vous propose les profils les plus pertinents.' },
                                    { num: '03', title: 'Guide IA pour les échanges', desc: 'Pour chaque candidat retenu, l\'IA génère des questions d\'exemple et des points d\'attention pour préparer vos entretiens.' }
                                ].map((step) => (
                                    <div key={step.num} className="flex gap-5 group">
                                        <div className="relative flex-shrink-0">
                                            <div className="w-12 h-12 rounded-2xl bg-white border-2 border-emerald-200 flex items-center justify-center font-black text-emerald-600 text-sm shadow-md group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 group-hover:scale-110 transition-all duration-300">
                                                {step.num}
                                            </div>
                                            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-gradient-to-b from-emerald-300 to-transparent" />
                                        </div>
                                        <div className="pb-4">
                                            <h4 className="font-bold text-slate-900 text-lg mb-1">{step.title}</h4>
                                            <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link to="/inscription" className="mt-4 inline-flex items-center gap-2 text-emerald-600 font-bold text-sm hover:gap-3 transition-all">
                                <span>Créer mon compte recruteur</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ============================================================
                TÉMOIGNAGES
                ============================================================ */}
            <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 to-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center space-y-4 mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold text-sm">
                            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                            <span>Excellents retours utilisateurs</span>
                        </div>
                        <h2 className="text-slate-900 text-4xl lg:text-5xl font-black tracking-tight">
                            Ils <span className="text-gradient">adorent</span> TalentAI
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {testimonials.map((testimonial, index) => (
                            <div key={index} className="group relative bg-white border border-slate-200 rounded-3xl p-8 hover:border-transparent hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                                <Quote className="absolute top-6 right-6 w-10 h-10 text-slate-100 group-hover:text-blue-100 transition-colors" />
                                <div className="flex items-center gap-1 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                                    ))}
                                </div>
                                <p className="text-slate-700 leading-relaxed mb-6 relative">"{testimonial.text}"</p>
                                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                                    <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full ring-2 ring-blue-100" />
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm">{testimonial.name}</p>
                                        <p className="text-xs text-slate-500">{testimonial.role} • {testimonial.company}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================================
                CTA FINAL
                ============================================================ */}
            <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-violet-600 to-pink-600 animate-gradient" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
                <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-float-slow" />

                <div className="relative max-w-4xl mx-auto text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white font-semibold text-sm">
                        <Flame className="w-4 h-4" />
                        <span>Offre limitée</span>
                    </div>

                    <h2 className="text-white text-4xl lg:text-6xl font-black tracking-tight leading-tight">
                        Prêt à transformer<br />votre recrutement ?
                    </h2>

                    <p className="text-white/90 text-xl max-w-2xl mx-auto font-medium">
                        Rejoignez les talents et les recruteurs qui utilisent déjà TalentAI.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                        <Link to="/inscription" className="group inline-flex items-center gap-3 px-10 py-5 bg-white hover:bg-slate-50 text-slate-900 font-black rounded-2xl transition-all duration-300 shadow-2xl hover:-translate-y-2">
                            <Sparkles className="w-6 h-6 text-blue-600 group-hover:rotate-12 transition-transform" />
                            <span className="text-lg">Commencer gratuitement</span>
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-white/80 text-sm">
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-semibold">Aucune carte requise</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-semibold">Annulation à tout moment</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-semibold">Support 24/7</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ============================================================
                FOOTER
                ============================================================ */}
            <footer className="py-12 px-4 bg-slate-900 text-slate-400">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-white text-xl font-black">
                            Talent<span className="text-blue-400">AI</span>
                        </span>
                    </div>
                    <p className="text-sm">© 2024 TalentAI. Tous droits réservés.</p>
                    <div className="flex flex-wrap items-center justify-center gap-6 mt-4 text-sm">
                        <a href="#" className="hover:text-white transition-colors">Confidentialité</a>
                        <a href="#" className="hover:text-white transition-colors">Conditions</a>
                        <a href="#" className="hover:text-white transition-colors">Contact</a>
                        <a href="#" className="hover:text-white transition-colors">Blog</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}