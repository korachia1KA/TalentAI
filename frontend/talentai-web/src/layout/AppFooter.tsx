// src/components/Layout/AppFooter.tsx
const AppFooter = () => {
  return (
    <footer className="border-t border-slate-200/60 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm mt-8">
      <div className="max-w-[1600px] mx-auto px-6 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              TalentAI
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">|</span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} Tous droits réservés
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-400 dark:text-slate-500">
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Confidentialité</a>
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Conditions</a>
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;