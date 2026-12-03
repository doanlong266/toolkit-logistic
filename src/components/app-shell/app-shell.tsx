import { Drawer, Layout } from 'antd';
import { useState, type ReactNode } from 'react';
import { AppShellHeader, type AppShellHeaderProps } from './app-shell__header';
import { AppShellSidebar, type ToolkitRouteKey } from './app-shell__sidebar';
import './app-shell.css';

export interface AppShellProps {
  activeRoute: ToolkitRouteKey;
  onRouteChange: (key: ToolkitRouteKey) => void;
  headerMeta: Pick<AppShellHeaderProps, 'title' | 'subtitle' | 'modeTag' | 'extra'>;
  children: ReactNode;
}

export function AppShell({ activeRoute, onRouteChange, headerMeta, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectRoute = (key: ToolkitRouteKey) => {
    onRouteChange(key);
    setMobileMenuOpen(false);
  };

  return (
    <Layout className="app-shell">
      <Layout.Sider width={260} className="app-shell__sidebar">
        <AppShellSidebar activeKey={activeRoute} onSelect={handleSelectRoute} />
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
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <Layout.Content className="app-shell__content">{children}</Layout.Content>
      </Layout>
    </Layout>
  );
}
