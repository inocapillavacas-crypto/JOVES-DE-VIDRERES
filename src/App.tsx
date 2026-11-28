import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { SiteProvider } from './context/SiteContext';
import { Layout } from './components/Layout';
import { ClubPage } from './pages/ClubPage';
import { PalmaresPage } from './pages/PalmaresPage';
import { HistoriaPage } from './pages/HistoriaPage';
import { VidreresPage } from './pages/VidreresPage';
import { SocisPage } from './pages/SocisPage';
import { LegalPage } from './pages/LegalPage';

const AdminPage = React.lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.25 }}
  >
    {children}
  </motion.div>
);

const AppRoutes: React.FC = () => {
  const location = useLocation();

  // Admin panel renders its own dedicated full-screen workspace (not inside public menu)
  if (location.pathname.startsWith('/admin')) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-black" />}>
        <Routes>
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </React.Suspense>
    );
  }

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageWrapper>
                <ClubPage />
              </PageWrapper>
            }
          />
          <Route
            path="/palmares"
            element={
              <PageWrapper>
                <PalmaresPage />
              </PageWrapper>
            }
          />
          <Route
            path="/historia"
            element={
              <PageWrapper>
                <HistoriaPage />
              </PageWrapper>
            }
          />
          <Route
            path="/vidreres"
            element={
              <PageWrapper>
                <VidreresPage />
              </PageWrapper>
            }
          />
          <Route
            path="/socis"
            element={
              <PageWrapper>
                <SocisPage />
              </PageWrapper>
            }
          />
          <Route
            path="/avis-legal"
            element={
              <PageWrapper>
                <LegalPage mode="legal" />
              </PageWrapper>
            }
          />
          <Route
            path="/privacitat"
            element={
              <PageWrapper>
                <LegalPage mode="privacy" />
              </PageWrapper>
            }
          />
          <Route
            path="/cookies"
            element={
              <PageWrapper>
                <LegalPage mode="cookies" />
              </PageWrapper>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
};

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SiteProvider>
  );
}
