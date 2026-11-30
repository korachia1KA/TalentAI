// src/context/ProfilePhotoContext.tsx
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface ProfilePhotoContextType {
  photoUrl: string | null;
  setPhotoUrl: (url: string | null) => void;
  refreshPhoto: () => void;
  triggerRefresh: number;  // ✅ Pour forcer le re-render
}

const ProfilePhotoContext = createContext<ProfilePhotoContextType | undefined>(undefined);

export function ProfilePhotoProvider({ children }: { children: ReactNode }) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [triggerRefresh, setTriggerRefresh] = useState(0);

  const refreshPhoto = useCallback(() => {
    setTriggerRefresh(prev => prev + 1);
  }, []);

  const value = {
    photoUrl,
    setPhotoUrl,
    refreshPhoto,
    triggerRefresh,
  };

  return (
    <ProfilePhotoContext.Provider value={value}>
      {children}
    </ProfilePhotoContext.Provider>
  );
}

export function useProfilePhoto() {
  const context = useContext(ProfilePhotoContext);
  if (!context) {
    throw new Error('useProfilePhoto must be used within a ProfilePhotoProvider');
  }
  return context;
}