import { Drawer, Layout } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { AppShellHeader, type AppShellHeaderProps } from './app-shell__header';
import { AppShellSidebar, type ToolkitRouteKey } from './app-shell__sidebar';
import './app-shell.css';

const SIDEBAR_STORAGE_KEY = 'logikit-vn-sidebar-collapsed-v1';

export interface AppShellProps {
  activeRoute: ToolkitRouteKey;
  onRouteChange: (key: ToolkitRouteKey) => void;
  headerMeta: Pick<AppShellHeaderProps, 'title' | 'subtitle' | 'modeTag' | 'extra'>;
  children: ReactNode;
}

export function AppShell({ activeRoute, onRouteChange, headerMeta, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage quota errors
    }
  }, [collapsed]);

  const handleSelectRoute = (key: ToolkitRouteKey) => {
    onRouteChange(key);
    setMobileMenuOpen(false);
  };

  const toggleCollapsed = () => setCollapsed((prev) => !prev);

  return (
    <Layout className="app-shell">
      <Layout.Sider
        width={260}
        collapsedWidth={76}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        className="app-shell__sidebar"
      >
        <AppShellSidebar
          activeKey={activeRoute}
          collapsed={collapsed}
          onSelect={handleSelectRoute}
          onToggleCollapse={toggleCollapsed}
        />
      </Layout.Sider>

      <Drawer
        placement="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        styles={{
          body: { padding: 0, background: 'var(--logi-navy)' },
          header: { display: 'none' },
        }}
        size={260}
      >
        <AppShellSidebar activeKey={activeRoute} onSelect={handleSelectRoute} />
      </Drawer>

      <Layout>
        <AppShellHeader
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
          modeTag={headerMeta.modeTag}
          extra={headerMeta.extra}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapsed}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <Layout.Content className="app-shell__content">{children}</Layout.Content>
      </Layout>
    </Layout>
  );
}
