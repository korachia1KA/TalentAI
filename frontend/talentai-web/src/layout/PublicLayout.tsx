// src/components/Layout/PublicLayout.tsx
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Layout/Navbar';
import AppFooter from './AppFooter';

export const PublicLayout = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50/50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900/50">
    <Navbar />
    <main className="min-h-[calc(100vh-200px)]">
      <Outlet />
    </main>
    <AppFooter />
  </div>
);