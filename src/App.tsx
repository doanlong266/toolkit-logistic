import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { useMemo, useState } from 'react';
import { AppShell } from './components/app-shell/app-shell';
import type { ToolkitRouteKey } from './components/app-shell/app-shell__sidebar';
import { CargoInsurance } from './components/cargo-insurance/cargo-insurance';
import { ContainerPlanner } from './components/container-planner/container-planner';
import { DemurrageCalc } from './components/demurrage-calc/demurrage-calc';
import { DgLithium } from './components/dg-lithium/dg-lithium';
import { EcusHelper } from './components/ecus-helper/ecus-helper';
import { FreightCalculator } from './components/freight-calculator/freight-calculator';
import { IncotermsMatrix } from './components/incoterms-matrix/incoterms-matrix';
import { LogisticsGlossary } from './components/logistics-glossary/logistics-glossary';
import { OpsTracker } from './components/ops-tracker/ops-tracker';
import { PortLookup } from './components/port-lookup/port-lookup';
import { ShipmentChecklist } from './components/shipment-checklist/shipment-checklist';
import { UldGuide } from './components/uld-guide/uld-guide';
import { UnitConverter } from './components/unit-converter/unit-converter';
import type { CargoPackage } from './core/contracts/freight.contract';
import { createToolkitServices, ToolkitContext } from './core/di/toolkit-context';

const ROUTE_HEADER_META: Record<
  ToolkitRouteKey,
  { title: string; subtitle: string; modeTag: 'air' | 'sea' | 'both' }
> = {
  'freight-calc': {
    title: 'Tính Cước Air, Sea LCL & Báo Giá Nguyên Cont FCL',
    subtitle: 'Tính Chargeable Weight, CBM W/M, báo giá FCL, điểm hòa vốn LCL/FCL & in phiếu báo giá PDF',
    modeTag: 'both',
  },
  'container-planner': {
    title: 'Hoạch Định Đóng Container Đường Biển (FCL)',
    subtitle: 'Kiểm tra tỷ lệ lấp đầy thể tích, tải trọng, giới hạn xếp kiện 6 hướng và thông số ISO Container',
    modeTag: 'sea',
  },
  'uld-guide': {
    title: 'Tra Cứu Mâm & Thùng Hàng Không (Air ULD)',
    subtitle: 'Thông số kỹ thuật AKE (LD3), AKH, PMC, AMA và khả năng tương thích tàu bay',
    modeTag: 'air',
  },
  'demurrage-calc': {
    title: 'Tính Phí Lưu Bãi, Lưu Vỏ (DEM/DET) & Lưu Kho Sân Bay',
    subtitle: 'Tính phí lũy tiến theo bậc quá hạn sau Free Time (hỗ trợ trừ T7/CN cho Working Days)',
    modeTag: 'both',
  },
  'cargo-insurance': {
    title: 'Tính Phí Bảo Hiểm Hàng Hóa (ICC A / ICC C) & Bồi Thường',
    subtitle: 'Tính phí bảo hiểm 110% CIF và đối chiếu giới hạn trách nhiệm hãng tàu/hãng bay theo SDR',
    modeTag: 'both',
  },
  'ops-tracker': {
    title: 'Theo Dõi Mốc Cut-off & Free Time Lô Hàng (OPS Tracker)',
    subtitle: 'Đếm ngược hạn SI, VGM, CY/Air Cut-off, ETD/ETA và hạn Free Time DEM/DET',
    modeTag: 'both',
  },
  'dg-lithium': {
    title: 'Kiểm Tra Hàng Nguy Hiểm & Pin Lithium (IATA DGR / IMDG)',
    subtitle: 'Phân loại UN3480/UN3481/UN3090/UN3091, kiểm tra PAX vs Freighter (CAO), nhãn và chứng từ',
    modeTag: 'both',
  },
  'ecus-helper': {
    title: 'Chuẩn Bị Tờ Khai Hải Quan ECUS5 / VNACCS',
    subtitle: 'Tính trị giá tính thuế XNK, thuế NK/TTĐB/BVMT/VAT, tra mã chi cục/loại hình & xuất CSV nhập ECUS5',
    modeTag: 'both',
  },
  'incoterms-matrix': {
    title: 'Ma Trận Incoterms 2020',
    subtitle: 'Phân định rõ điểm chuyển giao rủi ro, chi phí, hải quan xuất/nhập và bảo hiểm cho 11 điều kiện',
    modeTag: 'both',
  },
  'port-lookup': {
    title: 'Tra Cứu Cảng Biển (UN/LOCODE) & Sân Bay (IATA)',
    subtitle: 'Danh bạ cảng biển và sân bay trọng điểm kèm lưu ý Cut-off, ISF, ACAS, ICS2',
    modeTag: 'both',
  },
  'shipment-checklist': {
    title: 'Checklist Vận Hành & Chứng Từ Xuất Nhập Khẩu',
    subtitle: 'Theo dõi các mốc Cut-off, chứng từ B/L, AWB, hải quan và tự động lưu tiến độ',
    modeTag: 'both',
  },
  'unit-converter': {
    title: 'Quy Đổi Đơn Vị Nhanh (Length / Weight / CBM / CW)',
    subtitle: 'Chuyển đổi cm/inch, kg/lbs, CBM/CFT và quy đổi nhanh hệ số hàng không/hàng hải',
    modeTag: 'both',
  },
  'logistics-glossary': {
    title: 'Từ Điển Thuật Ngữ Ngành Logistics (Sea / Air / Customs)',
    subtitle: 'Giải thích nhanh các viết tắt, phụ phí, chứng từ và nghiệp vụ xuất nhập khẩu thực tế',
    modeTag: 'both',
  },
};

const INITIAL_PACKAGES: CargoPackage[] = [
  {
    id: 'init-1',
    label: 'Thùng Carton Tiêu Chuẩn',
    quantity: 12,
    length: 60,
    width: 40,
    height: 40,
    lengthUnit: 'cm',
    weightPerUnit: 12.5,
    weightUnit: 'kg',
    stackable: true,
  },
  {
    id: 'init-2',
    label: 'Pallet Linh Kiện',
    quantity: 2,
    length: 120,
    width: 100,
    height: 95,
    lengthUnit: 'cm',
    weightPerUnit: 280,
    weightUnit: 'kg',
    stackable: false,
  },
];

export function App() {
  const services = useMemo(() => createToolkitServices(), []);
  const [activeRoute, setActiveRoute] = useState<ToolkitRouteKey>('freight-calc');
  const [packages, setPackages] = useState<CargoPackage[]>(INITIAL_PACKAGES);

  const renderContent = () => {
    switch (activeRoute) {
      case 'freight-calc':
        return (
          <FreightCalculator
            packages={packages}
            onPackagesChange={setPackages}
            onOpenContainerPlanner={() => setActiveRoute('container-planner')}
          />
        );
      case 'container-planner':
        return <ContainerPlanner packages={packages} />;
      case 'uld-guide':
        return <UldGuide packages={packages} />;
      case 'demurrage-calc':
        return <DemurrageCalc />;
      case 'cargo-insurance':
        return <CargoInsurance />;
      case 'ops-tracker':
        return <OpsTracker />;
      case 'dg-lithium':
        return <DgLithium />;
      case 'ecus-helper':
        return <EcusHelper />;
      case 'incoterms-matrix':
        return <IncotermsMatrix />;
      case 'port-lookup':
        return <PortLookup />;
      case 'shipment-checklist':
        return <ShipmentChecklist />;
      case 'unit-converter':
        return <UnitConverter />;
      case 'logistics-glossary':
        return <LogisticsGlossary />;
    }
  };

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#0891b2',
          colorInfo: '#2563eb',
          borderRadius: 10,
          fontFamily:
            "'Momo Trust Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
        },
        components: {
          Layout: {
            siderBg: '#0f2942',
          },
          Menu: {
            darkItemBg: '#0f2942',
            darkSubMenuItemBg: '#0b1f33',
            darkItemSelectedBg: '#0891b2',
            darkItemSelectedColor: '#ffffff',
          },
        },
      }}
    >
      <ToolkitContext.Provider value={services}>
        <AppShell
          activeRoute={activeRoute}
          onRouteChange={setActiveRoute}
          headerMeta={ROUTE_HEADER_META[activeRoute]}
        >
          {renderContent()}
        </AppShell>
      </ToolkitContext.Provider>
    </ConfigProvider>
  );
}

export default App;
