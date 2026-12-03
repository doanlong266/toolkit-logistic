import { Card, Tag, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { ContainerPlannerFloorSvg } from './container-planner__floor-svg';
import { ContainerPlannerSpecsTable } from './container-planner__specs-table';
import { ContainerPlannerVisualizer } from './container-planner__visualizer';
import './container-planner.css';

export interface ContainerPlannerProps {
  packages: CargoPackage[];
}

export function ContainerPlanner({ packages }: ContainerPlannerProps) {
  const { referenceRepo, containerPlanner } = useToolkitServices();
  const containers = useMemo(() => referenceRepo.getContainers(), [referenceRepo]);

  const recommended = useMemo(
    () => containerPlanner.recommendBestContainer(containers, packages),
    [containerPlanner, containers, packages],
  );

  const [selectedCode, setSelectedCode] = useState<string>(
    recommended?.container.code ?? containers[0]?.code ?? "20'DC",
  );

  const selectedSpec =
    containers.find((c) => c.code === selectedCode) ?? containers[0];

  const activePlan = useMemo(
    () => containerPlanner.evaluateContainer(selectedSpec, packages),
    [containerPlanner, selectedSpec, packages],
  );

  const sectionRef = useGsapSectionReveal('container-planner');

  return (
    <div ref={sectionRef} className="container-planner">
      <div className="container-planner__top-grid">
        <Card
          size="small"
          title="Chọn Loại Container Để Kiểm Tra Tải"
          extra={
            recommended && (
              <Tag color="cyan">Đề xuất: {recommended.container.code}</Tag>
            )
          }
          data-gsap-stagger
        >
          <Typography.Paragraph type="secondary" style={{ fontSize: 12.5, marginBottom: 12 }}>
            Dữ liệu kiện hàng được đồng bộ trực tiếp từ tab <strong>Tính CW Air & CBM Sea</strong>. Chọn từng loại container bên dưới để xem độ lấp đầy và số kiện tối đa xếp được:
          </Typography.Paragraph>

          <div className="container-planner__selector-list">
            {containers.map((spec) => {
              const evalItem = containerPlanner.evaluateContainer(spec, packages);
              const isActive = spec.code === selectedSpec.code;
              return (
                <button
                  key={spec.code}
                  type="button"
                  onClick={() => setSelectedCode(spec.code)}
                  className={`container-planner__spec-pill ${
                    isActive ? 'container-planner__spec-pill--active' : ''
                  }`}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 4,
                    }}
                  >
                    <strong style={{ fontSize: 15, color: '#0f172a' }}>{spec.code}</strong>
                    <Tag
                      color={
                        evalItem.fitStatus === 'optimal'
                          ? 'green'
                          : evalItem.fitStatus === 'tight'
                            ? 'gold'
                            : 'red'
                      }
                      style={{ marginInlineEnd: 0 }}
                    >
                      {evalItem.volumeUtilizationPct.toFixed(0)}%
                    </Tag>
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {spec.practicalCapacityCbm} m³ • Max {(spec.maxPayloadKg / 1000).toFixed(1)}T
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <ContainerPlannerVisualizer
          plan={activePlan}
          recommendedCode={recommended?.container.code}
        />
      </div>

      <ContainerPlannerFloorSvg container={selectedSpec} packages={packages} />

      <ContainerPlannerSpecsTable
        containers={containers}
        selectedCode={selectedSpec.code}
        onSelect={setSelectedCode}
      />
    </div>
  );
}
