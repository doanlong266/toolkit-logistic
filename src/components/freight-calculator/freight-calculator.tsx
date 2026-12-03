import { ContainerOutlined, InboxOutlined, RocketOutlined } from '@ant-design/icons';
import { Tabs } from 'antd';
import { useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { CargoPackage } from '../../core/contracts/freight.contract';
import { FreightCalculatorAirPanel } from './freight-calculator__air-panel';
import { FreightCalculatorCargoTable } from './freight-calculator__cargo-table';
import { FreightCalculatorFclPanel } from './freight-calculator__fcl-panel';
import { FreightCalculatorSeaPanel } from './freight-calculator__sea-panel';
import './freight-calculator.css';

export interface FreightCalculatorProps {
  packages: CargoPackage[];
  onPackagesChange: (next: CargoPackage[]) => void;
  onOpenContainerPlanner: () => void;
}

type FreightTabMode = 'air' | 'sea-lcl' | 'sea-fcl';

export function FreightCalculator({
  packages,
  onPackagesChange,
  onOpenContainerPlanner,
}: FreightCalculatorProps) {
  const [activeMode, setActiveMode] = useState<FreightTabMode>('air');
  const sectionRef = useGsapSectionReveal(`freight-${activeMode}`);

  return (
    <div ref={sectionRef} className="freight-calculator">
      {activeMode !== 'sea-fcl' && (
        <FreightCalculatorCargoTable packages={packages} onChange={onPackagesChange} />
      )}

      <Tabs
        activeKey={activeMode}
        onChange={(key) => setActiveMode(key as FreightTabMode)}
        type="card"
        size="large"
        items={[
          {
            key: 'air',
            label: (
              <span>
                <RocketOutlined /> Cước Hàng Không (Air)
              </span>
            ),
            children: <FreightCalculatorAirPanel packages={packages} />,
          },
          {
            key: 'sea-lcl',
            label: (
              <span>
                <ContainerOutlined /> Hàng Lẻ Đường Biển (Sea LCL)
              </span>
            ),
            children: (
              <FreightCalculatorSeaPanel
                packages={packages}
                onSwitchToContainerPlanner={onOpenContainerPlanner}
              />
            ),
          },
          {
            key: 'sea-fcl',
            label: (
              <span>
                <InboxOutlined /> Báo Giá Nguyên Cont (Sea FCL)
              </span>
            ),
            children: <FreightCalculatorFclPanel />,
          },
        ]}
      />
    </div>
  );
}
