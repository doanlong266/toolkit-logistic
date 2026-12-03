import { ContainerOutlined, RocketOutlined } from '@ant-design/icons';
import { Tabs } from 'antd';
import { useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { CargoPackage, TransportMode } from '../../core/contracts/freight.contract';
import { FreightCalculatorAirPanel } from './freight-calculator__air-panel';
import { FreightCalculatorCargoTable } from './freight-calculator__cargo-table';
import { FreightCalculatorSeaPanel } from './freight-calculator__sea-panel';
import './freight-calculator.css';

export interface FreightCalculatorProps {
  packages: CargoPackage[];
  onPackagesChange: (next: CargoPackage[]) => void;
  onOpenContainerPlanner: () => void;
}

export function FreightCalculator({
  packages,
  onPackagesChange,
  onOpenContainerPlanner,
}: FreightCalculatorProps) {
  const [activeMode, setActiveMode] = useState<TransportMode>('air');
  const sectionRef = useGsapSectionReveal(`freight-${activeMode}`);

  return (
    <div ref={sectionRef} className="freight-calculator">
      <FreightCalculatorCargoTable packages={packages} onChange={onPackagesChange} />

      <Tabs
        activeKey={activeMode}
        onChange={(key) => setActiveMode(key as TransportMode)}
        type="card"
        size="large"
        items={[
          {
            key: 'air',
            label: (
              <span>
                <RocketOutlined /> Tính Chargeable Weight & Cước Hàng Không (Air)
              </span>
            ),
            children: <FreightCalculatorAirPanel packages={packages} />,
          },
          {
            key: 'sea',
            label: (
              <span>
                <ContainerOutlined /> Tính CBM / W/M & Cước Hàng Hải (Sea LCL)
              </span>
            ),
            children: (
              <FreightCalculatorSeaPanel
                packages={packages}
                onSwitchToContainerPlanner={onOpenContainerPlanner}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
