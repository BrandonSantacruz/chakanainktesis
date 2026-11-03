import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar.jsx';
import { Hero } from './components/Hero.jsx';
import { PortfolioGallery } from './components/PortfolioGallery.jsx';
import { ArtistsSection } from './components/ArtistsSection.jsx';
import { ContactSection } from './components/ContactSection.jsx';
import { FaqSection } from './components/FaqSection.jsx';
import { QuoteForm } from './components/QuoteForm.jsx';
import { TrackingView } from './components/TrackingView.jsx';
import { ArtistDashboard } from './components/ArtistDashboard.jsx';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { Footer } from './components/Footer.jsx';
import { api } from './services/api.js';
import { INITIAL_STYLES, INITIAL_ARTISTS, INITIAL_PORTFOLIO } from './data/initialData.js';

export function App() {
  const [activeView, setActiveView] = useState('inicio'); // 'inicio' | 'cotizar' | 'rastreo' | 'tatuador' | 'admin'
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
        if (fetchedStyles?.length) setStyles(fetchedStyles);
        if (fetchedArtists?.length) setArtists(fetchedArtists);
        if (fetchedPortfolio?.length) setPortfolio(fetchedPortfolio);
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

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 flex flex-col font-sans selection:bg-gold-500 selection:text-black">
      
      {/* NAVBAR */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenTracking={() => handleGoToTracking()}
      />

      {/* CONTENIDO PRINCIPAL SEGÚN VISTA ACTIVA */}
      <main className="flex-1">
        {activeView === 'inicio' && (
          <>
            <Hero
              onGoToQuote={() => {
                setPrefilledQuoteData(null);
                setActiveView('cotizar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onGoToTracking={() => handleGoToTracking('CHK-8592')}
            />

            <PortfolioGallery
              portfolio={portfolio}
              styles={styles}
              artists={artists}
              onSelectForQuote={handleSelectPortfolioForQuote}
              isLoading={isLoadingData}
            />

            <ArtistsSection
              artists={artists}
              onSelectArtistForQuote={handleSelectArtistForQuote}
              isLoading={isLoadingData}
            />

            <ContactSection />

            <FaqSection />
          </>
        )}

        {/* VISTA DEDICADA DE PORTAFOLIO */}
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

        {/* VISTA DEDICADA DE ARTISTAS */}
        {activeView === 'artistas' && (
          <div className="animate-fadeIn">
            <ArtistsSection
              artists={artists}
              onSelectArtistForQuote={handleSelectArtistForQuote}
              isLoading={isLoadingData}
              isStandaloneView={true}
            />
          </div>
        )}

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

        {activeView === 'rastreo' && (
          <div className="animate-fadeIn">
            <TrackingView
              initialCode={trackingCodeToSearch}
              onGoToQuote={() => {
                setPrefilledQuoteData(null);
                setActiveView('cotizar');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeView === 'tatuador' && (
          <div className="animate-fadeIn">
            <ArtistDashboard
              artists={artists}
              onSwitchToAdmin={() => {
                setActiveView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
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
              onSwitchToArtist={() => {
                setActiveView('tatuador');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSwitchToPublic={() => {
                setActiveView('inicio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}
      </main>

      {/* FOOTER */}
      <Footer
        onGoToQuote={() => {
          setPrefilledQuoteData(null);
          setActiveView('cotizar');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoToTracking={() => handleGoToTracking()}
      />

    </div>
  );
}

export default App;

