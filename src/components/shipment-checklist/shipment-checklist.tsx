import {
  ContainerOutlined,
  CopyOutlined,
  ReloadOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Checkbox,
  message,
  Progress,
  Segmented,
  Space,
  Tag,
  Typography,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { TransportMode } from '../../core/contracts/freight.contract';
import type { ShipmentDirection } from '../../core/contracts/reference.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import './shipment-checklist.css';

const STORAGE_KEY = 'logikit-vn-checklist-checked-v1';

export function ShipmentChecklist() {
  const { referenceRepo } = useToolkitServices();
  const [mode, setMode] = useState<TransportMode>('sea');
  const [direction, setDirection] = useState<ShipmentDirection>('export');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const items = useMemo(
    () => referenceRepo.getChecklists(mode, direction),
    [referenceRepo, mode, direction],
  );

  const sectionRef = useGsapSectionReveal(`checklist-${mode}-${direction}`);

  const completedCount = items.filter((item) => checkedIds[item.id]).length;
  const percent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetCurrentList = () => {
    setCheckedIds((prev) => {
      const next = { ...prev };
      for (const item of items) {
        delete next[item.id];
      }
      return next;
    });
    message.info('Đã đặt lại checklist hiện tại.');
  };

  const handleCopyProgress = async () => {
    const modeLabel = mode === 'sea' ? 'SEA FREIGHT' : 'AIR FREIGHT';
    const dirLabel = direction === 'export' ? 'EXPORT' : 'IMPORT';
    const lines = [
      `[OPS CHECKLIST - ${modeLabel} ${dirLabel}] (${completedCount}/${items.length})`,
      ...items.map(
        (item) =>
          `${checkedIds[item.id] ? '[x]' : '[ ]'} ${item.title} (${item.owner})`,
      ),
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy tiến độ checklist vào clipboard!');
  };

  return (
    <div ref={sectionRef} className="shipment-checklist">
      <Card size="small" data-gsap-stagger>
        <div className="shipment-checklist__header-bar">
          <Space wrap>
            <Segmented<TransportMode>
              value={mode}
              onChange={setMode}
              options={[
                {
                  label: (
                    <span>
                      <ContainerOutlined /> Đường Biển (Sea)
                    </span>
                  ),
                  value: 'sea',
                },
                {
                  label: (
                    <span>
                      <RocketOutlined /> Đường Hàng Không (Air)
                    </span>
                  ),
                  value: 'air',
                },
              ]}
            />
            <Segmented<ShipmentDirection>
              value={direction}
              onChange={setDirection}
              options={[
                { label: 'Xuất Khẩu (Export)', value: 'export' },
                { label: 'Nhập Khẩu (Import)', value: 'import' },
              ]}
            />
          </Space>

          <Space>
            <Button size="small" icon={<CopyOutlined />} onClick={handleCopyProgress}>
              Copy Báo Cáo
            </Button>
            <Button size="small" icon={<ReloadOutlined />} onClick={resetCurrentList}>
              Làm Mới
            </Button>
          </Space>
        </div>
      </Card>

      <Card
        size="small"
        title={`Tiến Độ Thực Hiện (${completedCount}/${items.length} bước)`}
        data-gsap-stagger
      >
        <Progress
          percent={percent}
          status={percent === 100 ? 'success' : 'active'}
          strokeColor={mode === 'sea' ? '#0891b2' : '#2563eb'}
          style={{ marginBottom: 16 }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map((item) => {
            const isChecked = Boolean(checkedIds[item.id]);
            return (
              <div
                key={item.id}
                className={`shipment-checklist__item ${
                  isChecked ? 'shipment-checklist__item--checked' : ''
                }`}
              >
                <Checkbox checked={isChecked} onChange={() => toggleItem(item.id)}>
                  <div style={{ marginLeft: 4 }}>
                    <Space wrap size={6}>
                      <Tag color="default">{item.stage}</Tag>
                      <strong
                        style={{
                          textDecoration: isChecked ? 'line-through' : 'none',
                          color: isChecked ? '#64748b' : '#0f172a',
                        }}
                      >
                        {item.title}
                      </strong>
                      {item.critical && <Tag color="red">Bắt buộc / Cut-off</Tag>}
                    </Space>
                    <Typography.Paragraph
                      type="secondary"
                      style={{ margin: '4px 0 0', fontSize: 12.5 }}
                    >
                      {item.description}
                    </Typography.Paragraph>
                  </div>
                </Checkbox>

                <Tag color="geekblue" style={{ flexShrink: 0 }}>
                  {item.owner}
                </Tag>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
