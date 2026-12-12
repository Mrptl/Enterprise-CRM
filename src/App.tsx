import React, { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { CrmProvider, useCrm } from './context/CrmContext';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { AccountsPage } from './pages/AccountsPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { OrdersPage } from './pages/OrdersPage';
import { QualityPage } from './pages/QualityPage';
import { ReportsPage } from './pages/ReportsPage';
import { SamplesPage } from './pages/SamplesPage';
import { TeamPage } from './pages/TeamPage';
import { VisitsPage } from './pages/VisitsPage';
import { ModuleId } from './types/crm';

const CrmRouter: React.FC = () => {
  const { roleDef, session, authLoading } = useCrm();
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: 'var(--bg-app)',
          color: 'var(--text-secondary)',
          fontSize: 14,
        }}
      >
        Verifying Century Pharma session...
      </div>
    );
  }

  if (isSupabaseConfigured && !session) {
    return <AuthPage />;
  }

  const safeModule: ModuleId = roleDef.allowedModules.includes(activeModule)
    ? activeModule
    : 'dashboard';

  const renderModule = () => {
    switch (safeModule) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActiveModule} />;
      case 'accounts':
        return <AccountsPage globalSearch={globalSearch} />;
      case 'leads':
        return <LeadsPage globalSearch={globalSearch} />;
      case 'opportunities':
        return <OpportunitiesPage globalSearch={globalSearch} />;
      case 'visits':
        return <VisitsPage globalSearch={globalSearch} />;
      case 'samples':
        return <SamplesPage globalSearch={globalSearch} />;
      case 'orders':
        return <OrdersPage globalSearch={globalSearch} />;
      case 'quality':
        return <QualityPage globalSearch={globalSearch} />;
      case 'reports':
        return <ReportsPage />;
      case 'team':
        return <TeamPage />;
      default:
        return <DashboardPage onNavigate={setActiveModule} />;
    }
  };

  return (
    <AppShell
      activeModule={safeModule}
      onSelectModule={setActiveModule}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {renderModule()}
    </AppShell>
  );
};

export function App() {
  return (
    <CrmProvider>
      <CrmRouter />
    </CrmProvider>
  );
}

export default App;
