import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { LandingPage } from './pages/LandingPage.tsx';
import { MarketplacePage } from './pages/MarketplacePage.tsx';
import { MentorDeskPage } from './pages/MentorDeskPage.tsx';
import { MySessionsPage } from './pages/MySessionsPage.tsx';
import { WalletPage } from './pages/WalletPage.tsx';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/sessions" element={<MySessionsPage />} />
            <Route path="/mentor" element={<MentorDeskPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AppProvider>
  );
}
