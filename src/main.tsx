import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register service worker for installable PWA support with dynamic path detection
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Resolve sw.js relative to the current window path to prevent 404 errors on GitHub Pages
    const baseHref = document.querySelector('base')?.getAttribute('href') || './';
    const swUrl = new URL('sw.js', new URL(baseHref, window.location.href).href).pathname;
    
    navigator.serviceWorker.register(swUrl)
      .then((reg) => {
        console.log('Clara-Shield Offline ServiceWorker active:', reg.scope);
      })
      .catch((err) => {
        console.warn('ServiceWorker registration omitted:', err);
      });
  });
}
