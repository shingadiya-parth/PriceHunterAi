import React, { useState } from 'react';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Toast } from './components/ui/Toast';
import { OverviewPage } from './pages/OverviewPage';
import { StrategiesPage } from './pages/StrategiesPage';
import { SignalsPage } from './pages/SignalsPage';
import { UsersPage } from './pages/UsersPage';
import { MarketsPage } from './pages/MarketsPage';
import { MembershipsPage } from './pages/MembershipsPage';
import { AffiliatesPage } from './pages/AffiliatesPage';
import { SettingsPage } from './pages/SettingsPage';

function AdminShell() {
  const { activePage, setActivePage, resetDemoData, toast, dismissToast } = useDashboard();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return <OverviewPage />;
      case 'strategies':
        return <StrategiesPage />;
      case 'signals':
        return <SignalsPage />;
      case 'users':
        return <UsersPage />;
      case 'markets':
        return <MarketsPage />;
      case 'memberships':
        return <MembershipsPage />;
      case 'affiliates':
        return <AffiliatesPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-[#F8FAFC]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopBar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onResetDemo={resetDemoData}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <AdminShell />
    </DashboardProvider>
  );
}
