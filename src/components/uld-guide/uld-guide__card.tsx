import { Card, Space, Tag, Typography } from 'antd';
import type { UldSpec } from '../../core/contracts/container.contract';

export interface UldGuideCardProps {
  uld: UldSpec;
  isSelected?: boolean;
  onSelect?: (code: string) => void;
}

export function UldGuideCard({ uld, isSelected, onSelect }: UldGuideCardProps) {
  return (
    <Card
      size="small"
      onClick={() => onSelect?.(uld.code)}
      className={`uld-guide__card ${isSelected ? 'uld-guide__card--selected' : ''}`}
      style={{ cursor: onSelect ? 'pointer' : undefined }}
      title={
        <Space>
          <Tag color="blue" style={{ fontWeight: 700, fontSize: 13 }}>
            {uld.code}
          </Tag>
          <span>{uld.iataCode}</span>
        </Space>
      }
      extra={
        <Tag color={uld.type === 'container' ? 'geekblue' : 'cyan'}>
          {uld.type === 'container' ? 'Thùng (Container)' : 'Mâm (Pallet)'}
        </Tag>
      }
      data-gsap-stagger
    >
      <Typography.Text strong style={{ display: 'block', marginBottom: 8 }}>
        {uld.name}
      </Typography.Text>

      <div className="uld-guide__meta-row">
        <span style={{ color: '#64748b' }}>Kích thước phủ bì:</span>
        <strong>{uld.dimensionsCm} cm</strong>
      </div>
      <div className="uld-guide__meta-row">
        <span style={{ color: '#64748b' }}>Kích thước đáy (Base):</span>
        <span>{uld.baseDimensionsCm} cm</span>
      </div>
      <div className="uld-guide__meta-row">
        <span style={{ color: '#64748b' }}>Thể tích hữu dụng:</span>
        <strong>{uld.internalVolumeCbm} m³</strong>
      </div>
      <div className="uld-guide__meta-row">
        <span style={{ color: '#64748b' }}>Tải trọng tối đa (Payload):</span>
        <strong>{uld.maxPayloadKg.toLocaleString()} kg</strong>
      </div>
      <div className="uld-guide__meta-row">
        <span style={{ color: '#64748b' }}>Max Gross / Tare:</span>
        <span>
          {uld.maxGrossWeightKg.toLocaleString()} / {uld.tareWeightKg} kg
        </span>
      </div>

      <div style={{ marginTop: 10, marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 4 }}>
          Tàu bay tương thích:
        </span>
        <Space wrap size={[4, 4]}>
          {uld.compatibleAircraft.map((ac) => (
            <Tag key={ac} style={{ marginInlineEnd: 0 }}>
              {ac}
            </Tag>
          ))}
        </Space>
      </div>

      <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
        {uld.notes}
      </Typography.Text>
    </Card>
  );
}
