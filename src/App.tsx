import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { DiscoveryHubPage } from './pages/DiscoveryHubPage';
import { ThemeMasterPage } from './pages/ThemeMasterPage';
import { DossierDetailPage } from './pages/DossierDetailPage';
import { AnchorsIndexPage } from './pages/AnchorsIndexPage';
import { ValidatorPage } from './pages/ValidatorPage';
import { AboutPage } from './pages/AboutPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('civils-dossier-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-[#FBF9F5] text-stone-900 transition-colors duration-150 dark:bg-slate-900 dark:text-slate-100">
        <Header
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<DiscoveryHubPage />} />
            <Route path="/themes" element={<ThemeMasterPage />} />
            <Route path="/themes/:themeSlug" element={<ThemeMasterPage />} />
            <Route
              path="/pyq/:slug"
              element={<DossierDetailPage isDark={isDark} />}
            />
            <Route path="/anchors" element={<AnchorsIndexPage />} />
            <Route path="/validator" element={<ValidatorPage isDark={isDark} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<DiscoveryHubPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
