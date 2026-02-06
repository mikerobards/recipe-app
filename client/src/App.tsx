import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Details } from './pages/Details';
import { Favorites } from './pages/Favorites';
import { Header } from './components/layout/Header';
import { ErrorBoundary } from './components/ErrorBoundary';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-slate-900 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <Header />

      <main
        id="main-content"
        className="mx-auto mt-4 max-w-6xl px-4 pb-10 sm:px-6 lg:px-8"
        aria-label="Main content"
      >
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/meal/:id" element={<Details />} />
            <Route path="/favorites" element={<Favorites />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  );
};

export default App;

