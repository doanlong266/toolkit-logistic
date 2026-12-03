import {
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import { Button, Space, Tag, Tooltip, Typography } from 'antd';
import type { ReactNode } from 'react';

export interface AppShellHeaderProps {
  title: string;
  subtitle: string;
  modeTag?: 'air' | 'sea' | 'both';
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onOpenMobileMenu: () => void;
  extra?: ReactNode;
}

export function AppShellHeader({
  title,
  subtitle,
  modeTag = 'both',
  collapsed = false,
  onToggleCollapse,
  onOpenMobileMenu,
  extra,
}: AppShellHeaderProps) {
  return (
    <header className="app-shell__header">
      <div className="app-shell__header-left">
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={onOpenMobileMenu}
          className="app-shell__mobile-trigger"
          aria-label="Mở menu điều hướng"
        />
        {onToggleCollapse && (
          <Tooltip title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={onToggleCollapse}
              className="app-shell__desktop-trigger"
              aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            />
          </Tooltip>
        )}
        <div>
          <Typography.Title level={4} className="app-shell__header-title">
            {title}
          </Typography.Title>
          <span className="app-shell__header-desc">{subtitle}</span>
        </div>
      </div>

      <Space className="app-shell__header-actions" wrap>
        {modeTag === 'air' && <Tag color="blue">Hàng Không • Air Freight</Tag>}
        {modeTag === 'sea' && <Tag color="cyan">Hàng Hải • Sea Freight</Tag>}
        {modeTag === 'both' && (
          <Tag icon={<RocketOutlined />} color="geekblue">
            Sea & Air Ops Toolkit
          </Tag>
        )}
        {extra}
      </Space>
    </header>
  );
}
