import {
  AppstoreOutlined,
  BookOutlined,
  CalculatorOutlined,
  CheckSquareOutlined,
  ClockCircleOutlined,
  CompassOutlined,
  FileProtectOutlined,
  GlobalOutlined,
  InboxOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { Menu, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import appLogo from '../../assets/logo.png';

export type ToolkitRouteKey =
  | 'freight-calc'
  | 'container-planner'
  | 'uld-guide'
  | 'demurrage-calc'
  | 'ecus-helper'
  | 'incoterms-matrix'
  | 'port-lookup'
  | 'shipment-checklist'
  | 'unit-converter'
  | 'logistics-glossary';

export interface AppShellSidebarProps {
  activeKey: ToolkitRouteKey;
  collapsed?: boolean;
  onSelect: (key: ToolkitRouteKey) => void;
}

const OPS_CHILDREN: NonNullable<MenuProps['items']> = [
  {
    key: 'freight-calc',
    icon: <CalculatorOutlined />,
    label: 'Tính CW Air & CBM Sea',
  },
  {
    key: 'container-planner',
    icon: <InboxOutlined />,
    label: 'Xếp Container (FCL)',
  },
  {
    key: 'uld-guide',
    icon: <AppstoreOutlined />,
    label: 'Mâm / Thùng Air (ULD)',
  },
  {
    key: 'demurrage-calc',
    icon: <ClockCircleOutlined />,
    label: 'Phí DEM/DET & Lưu Kho',
  },
];

const REF_CHILDREN: NonNullable<MenuProps['items']> = [
  {
    key: 'ecus-helper',
    icon: <FileProtectOutlined />,
    label: 'Hải Quan ECUS5 / Thuế',
  },
  {
    key: 'incoterms-matrix',
    icon: <CompassOutlined />,
    label: 'Incoterms 2020',
  },
  {
    key: 'port-lookup',
    icon: <GlobalOutlined />,
    label: 'Cảng Biển & Sân Bay',
  },
  {
    key: 'shipment-checklist',
    icon: <CheckSquareOutlined />,
    label: 'Checklist Chứng Từ',
  },
  {
    key: 'unit-converter',
    icon: <SwapOutlined />,
    label: 'Quy Đổi Đơn Vị Nhanh',
  },
  {
    key: 'logistics-glossary',
    icon: <BookOutlined />,
    label: 'Thuật Ngữ Logistics',
  },
];

export function AppShellSidebar({
  activeKey,
  collapsed = false,
  onSelect,
}: AppShellSidebarProps) {
  const menuItems: MenuProps['items'] = collapsed
    ? [...OPS_CHILDREN, { type: 'divider' }, ...REF_CHILDREN]
    : [
        {
          type: 'group',
          label: 'Tính Cước & Đóng Hàng',
          children: OPS_CHILDREN,
        },
        {
          type: 'group',
          label: 'Hải Quan & Chứng Từ',
          children: REF_CHILDREN,
        },
      ];

  return (
    <div className="app-shell__sidebar-inner">
      <div
        className={`app-shell__brand ${collapsed ? 'app-shell__brand--collapsed' : ''}`}
      >
        <Tooltip title={collapsed ? 'LogiKit VN — Sea & Air Freight Toolkit' : undefined} placement="right">
          <div className="app-shell__brand-icon">
            <img src={appLogo} alt="LogiKit VN Logo" className="app-shell__brand-logo" />
          </div>
        </Tooltip>
        {!collapsed && (
          <div>
            <div className="app-shell__brand-title">LogiKit VN</div>
            <div className="app-shell__brand-sub">Sea & Air Freight Toolkit</div>
          </div>
        )}
      </div>

      <Menu
        theme="dark"
        mode="inline"
        inlineCollapsed={collapsed}
        selectedKeys={[activeKey]}
        items={menuItems}
        onClick={(info) => onSelect(info.key as ToolkitRouteKey)}
        className="app-shell__menu"
      />
    </div>
  );
}
