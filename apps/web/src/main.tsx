import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import "./index.css";

// Add error handling for ethereum property conflicts
window.addEventListener('error', (event) => {
  if (event.message && event.message.includes('Cannot redefine property: ethereum')) {
    console.warn('⚠️ Ethereum property conflict detected (likely from browser extension). Ignoring...');
    event.preventDefault();
    return false;
  }
});

// Add unhandled promise rejection handling
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && event.reason.message && event.reason.message.includes('Cannot redefine property: ethereum')) {
    console.warn('⚠️ Ethereum property conflict in promise (likely from browser extension). Ignoring...');
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);