import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; 
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );

  // Register Service Worker for Offline Support (PWA)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Skip registration in preview environments like ai.studio to avoid origin errors
      if (window.location.hostname.includes('ai.studio') || window.location.hostname.includes('googleusercontent.com')) {
          console.warn('Service Worker registration skipped in preview environment.');
          return;
      }

      let swUrl = './sw.js';
      try {
          // Construct absolute URL to ensure origin matching
          // This might fail in some iframe/preview environments (e.g. about:blank)
          swUrl = new URL('./sw.js', window.location.href).href;
      } catch (e) {
          console.warn('Service Worker URL construction failed, falling back to relative path.');
      }

      navigator.serviceWorker.register(swUrl)
        .then(registration => {
          console.log('Digital Khata SW registered with scope:', registration.scope);
        })
        .catch(error => {
          console.warn('Digital Khata SW registration failed (likely environment issue):', error.message);
        });
    });
  }
} else {
  console.error("Critical Error: Root element not found in index.html");
}