import React, { StrictMode, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster, toast } from 'sonner';
import App from './App';
import { queryClient } from './lib/queryClient';
import { ThemeProvider } from './components/theme/ThemeProvider';
import './styles/globals.css';

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/src/sw.js', { scope: '/' })
        .catch((err) => {
          console.error('Service worker registration failed:', err);
        });
    });
  }
}

const OnlineStatusListener: React.FC = () => {
  useEffect(() => {
    const handleOffline = () => {
      toast.error('You are offline', {
        description: 'Some recipe data may be unavailable.'
      });
    };

    const handleOnline = () => {
      toast.success('Back online', {
        description: 'We will refresh recipes when needed.'
      });
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    if (!navigator.onLine) {
      handleOffline();
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return null;
};

registerServiceWorker();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="system" storageKey="recipes-theme">
          <OnlineStatusListener />
          <Toaster richColors position="top-right" />
          <App />
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);

