import React, { useState } from 'react';
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarCheck,
  Database,
  FlaskConical,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { NAV_ITEMS } from '../../config/rbac';
import { useCrm } from '../../context/CrmContext';
import { ModuleId } from '../../types/crm';

interface AppShellProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  children: React.ReactNode;
}

const MODULE_ICONS: Record<ModuleId, React.ReactNode> = {
  dashboard: <LayoutDashboard size={17} />,
  accounts: <Building2 size={17} />,
  leads: <Sparkles size={17} />,
  opportunities: <Briefcase size={17} />,
  visits: <CalendarCheck size={17} />,
  samples: <FlaskConical size={17} />,
  orders: <PackageCheck size={17} />,
  quality: <ShieldCheck size={17} />,
  reports: <BarChart3 size={17} />,
  team: <Users size={17} />,
};

export const AppShell: React.FC<AppShellProps> = ({
  activeModule,
  onSelectModule,
  globalSearch,
  onGlobalSearchChange,
  children,
}) => {
  const {
    state,
    roleDef,
    userProfile,
    syncStatus,
    syncError,
    signOut,
    refreshFromSupabase,
    resetDemoData,
  } = useCrm();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingSamplesCount = state.samples.filter(
    (s) => s.status === 'Requested' || s.status === 'RM Approved' || s.status === 'QA Cleared'
  ).length;
  const openQualityAlertsCount =
    state.capas.filter((c) => c.status !== 'Closed').length +
    state.coas.filter((c) => c.status === 'Expired' || c.status === 'Expiring Soon').length;

  const badgeCount = (mod: ModuleId): number | undefined => {
    if (mod === 'samples' && pendingSamplesCount > 0) return pendingSamplesCount;
    if (mod === 'quality' && openQualityAlertsCount > 0) return openQualityAlertsCount;
    if (mod === 'visits') {
      const todayScheduled = state.visits.filter((v) => v.status === 'Scheduled').length;
      return todayScheduled > 0 ? todayScheduled : undefined;
    }
    return undefined;
  };

  const groups: Array<'Overview' | 'Commercial' | 'Fulfillment & QA' | 'Administration'> = [
    'Overview',
    'Commercial',
    'Fulfillment & QA',
    'Administration',
  ];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <FlaskConical size={18} />
          </div>
          <div>
            <div className="brand-title">Century Pharma</div>
            <div className="brand-subtitle">Enterprise API CRM</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {groups.map((group) => {
            const items = NAV_ITEMS.filter((i) => i.group === group);
            return (
              <React.Fragment key={group}>
                <div className="nav-section-label">{group}</div>
                {items.map((item) => {
                  const allowed = roleDef.allowedModules.includes(item.id);
                  const count = badgeCount(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!allowed}
                      title={!allowed ? `Restricted for ${roleDef.label}` : item.label}
                      className={`nav-item ${activeModule === item.id ? 'active' : ''}`}
                      onClick={() => {
                        if (!allowed) return;
                        onSelectModule(item.id);
                        setSidebarOpen(false);
                      }}
                    >
                      {MODULE_ICONS[item.id]}
                      <span>{item.label}</span>
                      {!allowed ? (
                        <span className="nav-badge" title="Restricted by role">
                          <Lock size={11} />
                        </span>
                      ) : count !== undefined ? (
                        <span className="nav-badge">{count}</span>
                      ) : null}
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="role-pill-box">
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {roleDef.personaName}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {userProfile?.email ?? roleDef.personaTitle}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--brand-primary)' }}>
              Role: {roleDef.label}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              {roleDef.id === 'commercial_director' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => void resetDemoData()}
                  title="Restore initial Century Pharma demo dataset"
                >
                  <RotateCcw size={12} />
                  Reset
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => void signOut()}
                title="Sign out of Century Pharma CRM"
              >
                <LogOut size={12} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              <Menu size={18} />
            </button>
            <div className="topbar-search">
              <Search size={15} />
              <input
                type="search"
                placeholder="Search accounts, APIs, batches, POs..."
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
              />
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className={`badge ${
                syncStatus === 'synced'
                  ? 'badge-success'
                  : syncStatus === 'error'
                  ? 'badge-danger'
                  : syncStatus === 'offline'
                  ? 'badge-neutral'
                  : 'badge-info'
              }`}
              style={{ cursor: 'pointer', padding: '5px 10px' }}
              onClick={() => void refreshFromSupabase()}
              title={syncError ?? 'Click to refresh records from Supabase'}
            >
              <Database size={12} />
              {syncStatus === 'synced' && 'Supabase Live'}
              {syncStatus === 'connecting' && 'Connecting...'}
              {syncStatus === 'saving' && 'Saving...'}
              {syncStatus === 'offline' && 'Local Mode'}
              {syncStatus === 'error' && 'Sync Error'}
              <RefreshCw size={11} />
            </button>

            <div
              className="role-switcher"
              title="Role is provisioned by an Administrator and bound to your employee email."
            >
              <span className="role-switcher-label">
                <ShieldCheck size={14} />
                {roleDef.label}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
                • {roleDef.personaName}
              </span>
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};
