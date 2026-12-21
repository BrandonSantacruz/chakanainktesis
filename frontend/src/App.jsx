import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar.jsx';
import { Hero } from './components/Hero.jsx';
import { StudioConcept } from './components/StudioConcept.jsx';
import { PortfolioGallery } from './components/PortfolioGallery.jsx';
import { ArtistsSection } from './components/ArtistsSection.jsx';
import { ContactSection } from './components/ContactSection.jsx';
import { FaqSection } from './components/FaqSection.jsx';
import { QuoteForm } from './components/QuoteForm.jsx';
import { TrackingView } from './components/TrackingView.jsx';
import { ArtistDashboard } from './components/ArtistDashboard.jsx';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { Footer } from './components/Footer.jsx';
import { StaffLoginModal } from './components/StaffLoginModal.jsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.jsx';
import { IntroSplash } from './components/IntroSplash.jsx';
import { api } from './services/api.js';
import { INITIAL_STYLES, INITIAL_ARTISTS, INITIAL_PORTFOLIO } from './data/initialData.js';

const publicViews = ['inicio', 'portafolio', 'artistas', 'cotizar', 'rastreo'];

function viewFromHash() {
  const view = window.location.hash.slice(1);
  return publicViews.includes(view) ? view : null;
}

export function App() {
  const [introVisible, setIntroVisible] = useState(() => {
    try { return !sessionStorage.getItem('chakana_entered'); } catch { return true; }
  });
  const [staffSession, setStaffSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('chakana.staffSession') || 'null'); } catch { return null; }
  });
  const [activeView, setActiveView] = useState(() => viewFromHash() || (staffSession?.user?.rol === 'ADMIN' ? 'admin' : staffSession?.user?.rol === 'TATUADOR' ? 'tatuador' : 'inicio'));

  useEffect(() => {
    const onHashChange = () => {
      const view = viewFromHash();
      if (view) setActiveView(view);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (publicViews.includes(activeView) && window.location.hash !== `#${activeView}`) {
      window.history.replaceState(null, '', `#${activeView}`);
    }
  }, [activeView]);
  const [staffLoginOpen, setStaffLoginOpen] = useState(false);
  const [styles, setStyles] = useState(INITIAL_STYLES);
  const [artists, setArtists] = useState(INITIAL_ARTISTS);
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO);
  
  // Datos prellenados para el formulario de cotización cuando se selecciona desde galería o artistas
  const [prefilledQuoteData, setPrefilledQuoteData] = useState(null);
  // Código prellenado para el rastreo
  const [trackingCodeToSearch, setTrackingCodeToSearch] = useState('');

  const [isLoadingData, setIsLoadingData] = useState(true);

  // Carga inicial de datos de la API (con fallback transparente)
  useEffect(() => {
    const loadData = async () => {
      setIsLoadingData(true);
      try {
        const [fetchedStyles, fetchedArtists, fetchedPortfolio] = await Promise.all([
          api.getStyles(),
          api.getArtists(),
          api.getPortfolio(),
        ]);
        if (Array.isArray(fetchedStyles)) setStyles(fetchedStyles);
        if (Array.isArray(fetchedArtists)) setArtists(fetchedArtists);
        if (Array.isArray(fetchedPortfolio)) setPortfolio(fetchedPortfolio);
      } catch (err) {
        console.warn('Cargando con datos locales de inicialización:', err);
      } finally {
        setIsLoadingData(false);
      }
    };
    loadData();
  }, []);

  // Al hacer clic en "Inspirarme" en una obra del portafolio
  const handleSelectPortfolioForQuote = (piece) => {
    setPrefilledQuoteData({
      titulo: piece.titulo,
      descripcion: piece.descripcion,
      estilo_id: piece.estilo_id,
      tatuador_id: piece.tatuador_id,
      imagen_url: piece.imagen_url,
      zona_cuerpo: piece.zona_cuerpo,
    });
    setActiveView('cotizar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Al hacer clic en "Cotizar con [Artista]"
  const handleSelectArtistForQuote = (artist) => {
    setPrefilledQuoteData({
      tatuador_id: artist.id,
      descripcion: `Deseo cotizar un tatuaje diseñado por ${artist.nombre}.`,
    });
    setActiveView('cotizar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Al navegar a rastreo desde el modal con un código específico
  const handleGoToTracking = (code = '') => {
    setTrackingCodeToSearch(code);
    setActiveView('rastreo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToQuote = () => {
    setPrefilledQuoteData(null);
    setActiveView('cotizar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-dark-950 text-slate-100 flex flex-col font-sans selection:bg-gold-500 selection:text-black">
      
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenTracking={() => handleGoToTracking()}
        onOpenStudio={() => staffSession ? setActiveView(staffSession.user.rol === 'ADMIN' ? 'admin' : 'tatuador') : setStaffLoginOpen(true)}
      />

      {/* 3. CONTENIDO PRINCIPAL SEGÚN VISTA ACTIVA */}
      <main className="flex-1">
        {/* VISTA HOME: EXCLUSIVAMENTE LANDING PRESENTATION (Hero + Studio Concept + CTA único) */}
        {activeView === 'inicio' && (
          <div className="animate-fadeIn">
            <Hero
              onGoToQuote={handleGoToQuote}
              onGoToTracking={() => handleGoToTracking()}
              onGoToPortfolio={() => { setActiveView('portafolio'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              portfolio={portfolio}
            />

            <StudioConcept
              portfolio={portfolio}
              onGoToQuote={handleGoToQuote}
              onGoToPortfolio={() => { setActiveView('portafolio'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onSelectForQuote={handleSelectPortfolioForQuote}
            />

            <ContactSection />

            <FaqSection />
          </div>
        )}

        {/* VISTA DEDICADA DE PORTAFOLIO (SOLO SE RENDERIZA AQUÍ) */}
        {activeView === 'portafolio' && (
          <div className="animate-fadeIn">
            <PortfolioGallery
              portfolio={portfolio}
              styles={styles}
              artists={artists}
              onSelectForQuote={handleSelectPortfolioForQuote}
              isLoading={isLoadingData}
              isStandaloneView={true}
            />
          </div>
        )}

        {/* VISTA DEDICADA DE ARTISTAS (SOLO SE RENDERIZA AQUÍ) */}
        {activeView === 'artistas' && (
          <div className="animate-fadeIn">
            <ArtistsSection
              artists={artists}
              portfolio={portfolio}
              onSelectArtistForQuote={handleSelectArtistForQuote}
              isLoading={isLoadingData}
              isStandaloneView={true}
            />
          </div>
        )}

        {/* COTIZADOR CON IA */}
        {activeView === 'cotizar' && (
          <div className="animate-fadeIn">
            <QuoteForm
              prefilledData={prefilledQuoteData}
              styles={styles}
              artists={artists}
              onGoToTracking={handleGoToTracking}
            />
          </div>
        )}

        {/* RASTREO DE CÓDIGO */}
        {activeView === 'rastreo' && (
          <div className="animate-fadeIn">
            <TrackingView
              initialCode={trackingCodeToSearch}
              onGoToQuote={handleGoToQuote}
            />
          </div>
        )}

        {/* PANELES INTERNOS */}
        {activeView === 'tatuador' && (
          <div className="animate-fadeIn">
            <ArtistDashboard
              artists={artists}
              token={staffSession?.token}
              user={staffSession?.user}
              onLogout={() => { sessionStorage.removeItem('chakana.staffSession'); setStaffSession(null); setActiveView('inicio'); }}
              onSwitchToPublic={() => {
                setActiveView('inicio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeView === 'admin' && (
          <div className="animate-fadeIn">
            <AdminDashboard
              styles={styles}
              artists={artists}
              token={staffSession?.token}
              user={staffSession?.user}
              onLogout={() => { sessionStorage.removeItem('chakana.staffSession'); setStaffSession(null); setActiveView('inicio'); }}
              onSwitchToPublic={() => {
                setActiveView('inicio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}
      </main>

      {/* FOOTER OFICIAL CON ENLACES A REDES */}
      <Footer
        onGoToQuote={handleGoToQuote}
        onGoToTracking={() => handleGoToTracking()}
      />

      {!['admin', 'tatuador'].includes(activeView) && <FloatingWhatsApp />}

      <StaffLoginModal
        isOpen={staffLoginOpen}
        onClose={() => setStaffLoginOpen(false)}
        onLogin={(session) => {
          sessionStorage.setItem('chakana.staffSession', JSON.stringify(session));
          setStaffSession(session);
          setActiveView(session.user.rol === 'ADMIN' ? 'admin' : 'tatuador');
        }}
      />

      {introVisible && <IntroSplash onEnter={() => {
        setIntroVisible(false);
      }} />}

    </div>
  );
}

export default App;
