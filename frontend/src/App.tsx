import React, { useEffect, useState } from 'react';
import { StoreProvider } from './lib/store';
import { navigate, useRoute } from './lib/router';
import { ALL_NAV_ITEMS, DEFAULT_ROUTE } from './components/layout/nav';
import { MobileNav, Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Toasts } from './components/layout/Toasts';

import { RingkasanPage } from './pages/RingkasanPage';
import { SentimenPage } from './pages/SentimenPage';
import { ProteksiWebPage } from './pages/ProteksiWebPage';
import { PetaPage } from './pages/PetaPage';
import { AncamanPage } from './pages/AncamanPage';
import { SumberDataPage } from './pages/SumberDataPage';
import { SumberDetailPage } from './pages/SumberDetailPage';
import { AliranPage } from './pages/AliranPage';
import { KorelasiPage } from './pages/KorelasiPage';
import { SitrepPage } from './pages/SitrepPage';
import { KomandoPage } from './pages/KomandoPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { PanduanPage } from './pages/PanduanPage';

function Routes({ segments }: { segments: string[] }) {
  const [head, second] = segments;

  switch (head) {
    case 'ringkasan':
      return <RingkasanPage />;
    case 'sentimen':
      return <SentimenPage />;
    case 'webserver':
      return <ProteksiWebPage />;
    case 'peta':
      return <PetaPage />;
    case 'ancaman':
      return <AncamanPage />;
    case 'sumber':
      return second ? <SumberDetailPage id={second} /> : <SumberDataPage />;
    case 'aliran':
      return <AliranPage />;
    case 'korelasi':
      return <KorelasiPage />;
    case 'sitrep':
      return <SitrepPage />;
    case 'komando':
      return <KomandoPage />;
    case 'riwayat':
      return <RiwayatPage />;
    case 'panduan':
      return <PanduanPage />;
    default:
      return <RingkasanPage />;
  }
}

function Shell() {
  const route = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);

  // Unknown or empty hash resolves to the overview, keeping URLs honest.
  useEffect(() => {
    const head = route.segments[0];
    if (!head || !ALL_NAV_ITEMS.some((i) => i.path === head)) navigate(DEFAULT_ROUTE);
  }, [route.path]);

  const active = route.segments[0] ?? DEFAULT_ROUTE;

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-ink focus:text-white"
      >
        Lewati ke konten
      </a>

      <Sidebar activePath={active} />
      <MobileNav open={menuOpen} activePath={active} onClose={() => setMenuOpen(false)} />

      <div className="lg:pl-[244px] flex flex-col min-h-screen">
        <Topbar activePath={active} onOpenMenu={() => setMenuOpen(true)} />

        <main id="konten" className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-[88rem] mx-auto">
            <Routes segments={route.segments} />
          </div>
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-line text-xs text-ink-mute">
          <div className="max-w-[88rem] mx-auto">
            Kartika Nexus C5ISR &middot; Pusat Siber TNI Angkatan Darat &middot; 15 Kodam + Mabes Pussiberad
          </div>
        </footer>
      </div>

      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
