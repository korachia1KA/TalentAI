import { AdminTemplatesPage } from '@/pages/admin/AdminTemplatesPage.tsx'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage.tsx'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '@/layout/AppLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { LoginPage } from '@/pages/public/LoginPage'
import { RegisterPage } from '@/pages/public/RegisterPage'
import { ForgotPasswordPage } from '@/pages/public/ForgotPasswordPage'
import  ProfilePage  from '../pages/ProfilePage'
import { CalendrierPage } from '@/pages/CalendrierPage';

import { RequireAuth } from '@/components/RequireAuth'
import { MessagingProvider } from '@/context/MessagingContext';
import { MessagingPage } from '@/pages/messaging/MessagingPage';
import { OffreGuard } from '@/components/OffreGuard'
import { UserProfilePage } from '@/pages/admin/UserProfilePage'
import { VectorIndexingPage } from '@/pages/admin/VectorIndexingPage'
              import { DashboardPage } from '@/pages/DashboardPage';
              import { RapportsPage } from '@/pages/RapportsPage';
import { FineTuningPage } from '@/pages/admin/FineTuningPage';

import { ResetPasswordPage } from '@/pages/public/ResetPasswordPage'
import { VerifyEmailPage } from '@/pages/public/VerifyEmailPage'
import { PostulerPage } from '@/pages/PostulerPage'
import { MesCandidaturesPage } from '@/pages/MesCandidaturesPage'
import { CandidaturesOffrePage } from '@/pages/CandidaturesOffrePage'
import { CandidatureDetailPage } from '@/pages/CandidatureDetailPage'
import { NotificationsPage } from '@/pages/NotificationsPage'
import { PreferencesPage } from '@/pages/PreferencesPage'
import { useAuth } from '@/context/AuthContext'
import GestionVillesPage from '@/pages/admin/GestionVillesPage'
import GestionCompetencesPage from '@/pages/admin/GestionCompetencesPage'
import GestionSecteursPage from '@/pages/admin/GestionSecteursPage'
import GestionOffresPage from '@/pages/recruiter/GestionOffresPage'
import CreerOffrePage from '@/pages/recruiter/CreerOffrePage'
import ModifierOffrePage from '@/pages/recruiter/ModifierOffrePage'
import ConsulterOffrePage from '@/pages/recruiter/ConsulterOffrePage'
import OffresPage from '@/pages/candidate/OffresPage'
import DetailOffrePage from '@/pages/candidate/DetailOffrePage'
import FavoritesPage from '@/pages/candidate/FavoritesPage'
import HomePage from '@/pages/public/HomePage'
import { PublicLayout } from '@/layout/PublicLayout'

export function AppRouter() {
    const { isAuthenticated, role, isLoading } = useAuth()

    // ✅ Afficher un loader pendant le chargement de l'authentification
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0B1120]">
                <div className="text-white text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-400">Chargement de votre session...</p>
                </div>
            </div>
        )
    }
      
    return (
      
        <Routes>
            {/* 1. Pages publiques avec navbar et footer */}
            <Route element={<PublicLayout />}>
                {/* Route racine */}
                <Route
                    path="/"
                    element={
                        isAuthenticated ? (
                            <Navigate
                                to="/dashboard"

                                replace
                            />
                        ) : (
                            <HomePage />
                        )
                    }
                />

                {/* Connexion : redirige si déjà authentifié */}
                <Route
                    path="/connexion"
                    element={
                        isAuthenticated ? (
                            <Navigate to="/dashboard" replace />
                        ) : (
                            <LoginPage />
                        )
                    }
                />

                {/* Inscription : redirige si déjà authentifié */}
                <Route
                    path="/inscription"
                    element={
                        isAuthenticated ? (
                            <Navigate to="/dashboard" replace />
                        ) : (
                            <RegisterPage />
                        )
                    }
                />

                {/* Pages publiques sans condition d'authentification */}
                <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
                <Route path="/reinitialiser-mot-de-passe" element={<ResetPasswordPage />} />
                <Route path="/verifier-email" element={<VerifyEmailPage />} />
            </Route>

            {/* 2. Pages protégées avec AppLayout (header + sidebar) */}
            <Route element={<AppLayout />}>
                {/* Routes candidat */}

// Remplacer la route existante
<Route
    path="/dashboard"
    element={
        <ProtectedRoute>
            <DashboardPage />
        </ProtectedRoute>
    }
/>


<Route
    path="/admin/rapports"
    element={
        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
            <RapportsPage />
        </ProtectedRoute>
    }
/>
                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />
                <Route  
                    path="/offres"
                    element={
                        <ProtectedRoute>
                            <OffresPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profil"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/fine-tuning"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <FineTuningPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/offres/:id"
                    element={
                        <ProtectedRoute>
                            <DetailOffrePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/postuler/:offreId"
                    element={
                        <ProtectedRoute>
                            <RequireAuth>
                                <OffreGuard>
                                    <PostulerPage />
                                </OffreGuard>
                            </RequireAuth>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/mes-candidatures"
                    element={
                        <ProtectedRoute>
                            <MesCandidaturesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/candidatures-recues"
                    element={
                        <ProtectedRoute>
                            <CandidaturesOffrePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/candidatures/:candidatureId"
                    element={
                        <ProtectedRoute>
                            <CandidatureDetailPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/notifications"
                    element={
                        <ProtectedRoute>
                            <NotificationsPage />
                        </ProtectedRoute>
                    }
                />
                
                <Route
                    path="/preferences"
                    element={
                        <ProtectedRoute>
                            <PreferencesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/offres/favorites"
                    element={
                        <ProtectedRoute>
                            <FavoritesPage />
                        </ProtectedRoute>
                    }
                />

                {/* Routes administrateur */}
                <Route
                    path="/admin/villes"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <GestionVillesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/competences"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <GestionCompetencesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/secteurs"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <GestionSecteursPage />
                        </ProtectedRoute>
                    }
                />
                <Route
  path="/admin/users/:userId"
  element={
      <UserProfilePage />
  }
/>
                <Route
                    path="/admin/templates"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <AdminTemplatesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <AdminUsersPage />
                        </ProtectedRoute>
                    }
                />
    <Route
                    path="/admin/vector-indexing"
                    element={
                        <ProtectedRoute requiredRoles={['ADMINISTRATEUR']}>
                            <VectorIndexingPage />
                        </ProtectedRoute>
                    }
                />
                {/* Routes recruteur */}
                <Route
                    path="/recruiter/offres"
                    element={
                        <ProtectedRoute requiredRoles={['RECRUTEUR']}>
                            <GestionOffresPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/recruiter/offres/nouvelle"
                    element={
                        <ProtectedRoute requiredRoles={['RECRUTEUR']}>
                            <CreerOffrePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/recruiter/offres/:id/modifier"
                    element={
                        <ProtectedRoute requiredRoles={['RECRUTEUR']}>
                            <ModifierOffrePage />
                        </ProtectedRoute>
                    }
                />


                <Route path="/messages" element={
                    <MessagingProvider>
                        <MessagingPage />
                    </MessagingProvider>
                } />

                <Route path="/calendrier" element={<CalendrierPage />} />
                <Route
                    path="/recruiter/offres/:id"
                    element={
                        <ProtectedRoute requiredRoles={['RECRUTEUR']}>
                            <ConsulterOffrePage />
                        </ProtectedRoute>
                    }
                />
            </Route>
        </Routes>
    )
}