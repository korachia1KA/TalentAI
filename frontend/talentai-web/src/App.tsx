// App.tsx
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { AppRouter } from '@/router/AppRouter'
import { ProfilePhotoProvider } from '@/context/ProfilePhotoContext'
import { UserInfoProvider } from '@/context/UserInfoContext'  // ✅ AJOUTER

function App() {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <ToastProvider>
                    <AuthProvider>
                        <UserInfoProvider>  {/* ✅ AJOUTER ICI */}
                            <ProfilePhotoProvider>
                                <AppRouter />
                            </ProfilePhotoProvider>
                        </UserInfoProvider>
                    </AuthProvider>
                </ToastProvider>
            </ThemeProvider>
        </BrowserRouter>
    )
}

export default App