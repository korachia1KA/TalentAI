// src/context/UserInfoContext.tsx
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface UserInfo {
    nom: string;
    prenom: string;
    email: string;
    role: string;
    titre: string;
}

interface UserInfoContextType {
    userInfo: UserInfo;
    setUserInfo: (info: UserInfo) => void;
    refreshUserInfo: () => void;
    triggerRefresh: number;
    updateUserInfo: (data: Partial<UserInfo>) => void;
}

const UserInfoContext = createContext<UserInfoContextType | undefined>(undefined);

export function UserInfoProvider({ children }: { children: ReactNode }) {
    const [userInfo, setUserInfo] = useState<UserInfo>({
        nom: '',
        prenom: '',
        email: '',
        role: '',
        titre: ''
    });
    const [triggerRefresh, setTriggerRefresh] = useState(0);

    const refreshUserInfo = useCallback(() => {
        setTriggerRefresh(prev => prev + 1);
    }, []);

    const updateUserInfo = useCallback((data: Partial<UserInfo>) => {
        setUserInfo(prev => ({ ...prev, ...data }));
        setTriggerRefresh(prev => prev + 1);
    }, []);

    const value = {
        userInfo,
        setUserInfo,
        refreshUserInfo,
        triggerRefresh,
        updateUserInfo,
    };

    return (
        <UserInfoContext.Provider value={value}>
            {children}
        </UserInfoContext.Provider>
    );
}

export function useUserInfo() {
    const context = useContext(UserInfoContext);
    if (!context) {
        throw new Error('useUserInfo must be used within a UserInfoProvider');
    }
    return context;
}