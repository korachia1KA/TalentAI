// src/pages/CalendrierPage.tsx
import { CalendrierEntretiens } from '@/components/entretien/CalendrierEntretiens';

export function CalendrierPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-6">
            <div className="max-w-7xl mx-auto">
                <CalendrierEntretiens />
            </div>
        </div>
    );
}