// src/components/layout/UserDropdown.tsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { useAuth } from "@/context/AuthContext";
import { useProfilePhoto } from "@/context/ProfilePhotoContext";
import { useUserInfo } from "@/context/UserInfoContext";  // ✅ AJOUTER
import { profileApi } from "@/api/profileApi";
import { fileApi } from "@/api/fileApi";

export default function UserDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const { logout } = useAuth();
    const navigate = useNavigate();

    const { photoUrl, setPhotoUrl, triggerRefresh: photoTriggerRefresh } = useProfilePhoto();
    const { userInfo, setUserInfo, triggerRefresh: userTriggerRefresh } = useUserInfo();
    const [loading, setLoading] = useState(true);

    // ✅ Utiliser userInfo du context
    const fullName = `${userInfo.prenom ?? ''} ${userInfo.nom ?? ''}`.trim();

    // ✅ Charger les infos utilisateur au montage ET quand refresh est déclenché
    useEffect(() => {
        const loadUserInfo = async () => {
            try {
                setLoading(true);
                const profile = await profileApi.getMyProfile();
                
                // ✅ Mettre à jour le context avec les infos
                setUserInfo({
                    nom: profile.nom || '',
                    prenom: profile.prenom || '',
                    email: profile.email || '',
                    role: profile.role || ''
                });

                // ✅ Charger la photo
                if (profile.photoProfilFileId) {
                    const url = await fileApi.getFileHttpUrl(profile.photoProfilFileId);
                    setPhotoUrl(url);
                } else {
                    setPhotoUrl(null);
                }
            } catch (error) {
                console.error('Erreur chargement profil:', error);
            } finally {
                setLoading(false);
            }
        };

        loadUserInfo();
    }, [photoTriggerRefresh, userTriggerRefresh]); // ✅ Se recharge quand refresh est appelé

    const handleLogout = async () => {
        await logout();
        navigate("/connexion", { replace: true });
    };

    const avatarUrl = photoUrl || 
        `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=4f46e5&color=fff&size=128&bold=true&rounded=true`;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-gray-700 dark:text-gray-400"
            >
                <div className="relative w-10 h-10 flex-shrink-0">
                    {loading ? (
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    ) : (
                        <img 
                            src={avatarUrl} 
                            alt={fullName} 
                            className="w-10 h-10 rounded-full object-cover" 
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = 
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=4f46e5&color=fff&size=128&bold=true&rounded=true`;
                            }}
                        />
                    )}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
                </div>
                <span className="hidden lg:block font-medium text-sm">{fullName}</span>
                <svg
                    className={`stroke-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    width="18" height="20" viewBox="0 0 18 20" fill="none"
                >
                    <path d="M4.3125 8.65625L9 13.3437L13.6875 8.65625" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            </button>

            <Dropdown
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                className="absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-800 dark:bg-gray-900"
            >
                <div className="flex items-center gap-3 pb-3 border-b border-gray-200 dark:border-gray-800">
                    {loading ? (
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse flex-shrink-0" />
                    ) : (
                        <img 
                            src={avatarUrl} 
                            alt={fullName} 
                            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = 
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=4f46e5&color=fff&size=128&bold=true&rounded=true`;
                            }}
                        />
                    )}
                    <div>
                        <span className="block font-medium text-gray-800 text-sm dark:text-white">
                            {fullName}
                        </span>
                        <span className="block text-xs text-gray-500 dark:text-gray-400">
                            {userInfo.email}
                        </span>
                    </div>
                </div>

                <Link
                    to="/profil"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 mt-2 font-medium text-gray-700 rounded-lg text-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 3.5C7.30558 3.5 3.5 7.30558 3.5 12C3.5 14.1526 4.3002 16.1184 5.61936 17.616C6.17279 15.3096 8.24852 13.5955 10.7246 13.5955H13.2746C15.7509 13.5955 17.8268 15.31 18.38 17.6167C19.6996 16.119 20.5 14.153 20.5 12C20.5 7.30558 16.6944 3.5 12 3.5ZM17.0246 18.8566V18.8455C17.0246 16.7744 15.3457 15.0955 13.2746 15.0955H10.7246C8.65354 15.0955 6.97461 16.7744 6.97461 18.8455V18.856C8.38223 19.8895 10.1198 20.5 12 20.5C13.8798 20.5 15.6171 19.8898 17.0246 18.8566ZM2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 22ZM11.9991 7.25C10.8847 7.25 9.98126 8.15342 9.98126 9.26784C9.98126 10.3823 10.8847 11.2857 11.9991 11.2857C13.1135 11.2857 14.0169 10.3823 14.0169 9.26784C14.0169 8.15342 13.1135 7.25 11.9991 7.25ZM8.48126 9.26784C8.48126 7.32499 10.0563 5.75 11.9991 5.75C13.9419 5.75 15.5169 7.32499 15.5169 9.26784C15.5169 11.2107 13.9419 12.7857 11.9991 12.7857C10.0563 12.7857 8.48126 11.2107 8.48126 9.26784Z" fill="currentColor"/>
                    </svg>
                    Mon profil
                </Link>

                <div className="border-t border-gray-200 dark:border-gray-800 mt-2" />

                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-3 py-2 mt-2 font-medium text-gray-700 rounded-lg text-sm hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path fillRule="evenodd" clipRule="evenodd" d="M15.1007 19.247C14.6865 19.247 14.3507 18.9112 14.3507 18.497L14.3507 14.245H12.8507V18.497C12.8507 19.7396 13.8581 20.747 15.1007 20.747H18.5007C19.7434 20.747 20.7507 19.7396 20.7507 18.497L20.7507 5.49609C20.7507 4.25345 19.7433 3.24609 18.5007 3.24609H15.1007C13.8581 3.24609 12.8507 4.25345 12.8507 5.49609V9.74501L14.3507 9.74501V5.49609C14.3507 5.08188 14.6865 4.74609 15.1007 4.74609L18.5007 4.74609C18.9149 4.74609 19.2507 5.08188 19.2507 5.49609L19.2507 18.497C19.2507 18.9112 18.9149 19.247 18.5007 19.247H15.1007ZM3.25073 11.9984C3.25073 12.2144 3.34204 12.4091 3.48817 12.546L8.09483 17.1556C8.38763 17.4485 8.86251 17.4487 9.15549 17.1559C9.44848 16.8631 9.44863 16.3882 9.15583 16.0952L5.81116 12.7484L16.0007 12.7484C16.4149 12.7484 16.7507 12.4127 16.7507 11.9984C16.7507 11.5842 16.4149 11.2484 16.0007 11.2484L5.81528 11.2484L9.15585 7.90554C9.44864 7.61255 9.44847 7.13767 9.15547 6.84488C8.86248 6.55209 8.3876 6.55226 8.09481 6.84525L3.52309 11.4202C3.35673 11.5577 3.25073 11.7657 3.25073 11.9984Z" fill="currentColor"/>
                    </svg>
                    Se déconnecter
                </button>
            </Dropdown>
        </div>
    );
}