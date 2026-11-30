// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// ✅ Polyfill pour global (nécessaire pour sockjs-client)
if (typeof global === 'undefined') {
    (window as any).global = window;
}

// ✅ Polyfill pour process
if (typeof process === 'undefined') {
    (window as any).process = { env: {}, browser: true };
}

// ✅ Polyfill pour Buffer (si nécessaire)
if (typeof Buffer === 'undefined') {
    (window as any).Buffer = {
        from: (str: string) => new TextEncoder().encode(str),
        isBuffer: () => false,
    };
}

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);