import { Card, Segmented, Table, Tag } from 'antd';
import { useState } from 'react';
import type { ContainerCategory, ContainerSpec } from '../../core/contracts/container.contract';

export interface ContainerPlannerSpecsTableProps {
  containers: ContainerSpec[];
  selectedCode: string;
  onSelect: (code: string) => void;
}

export function ContainerPlannerSpecsTable({
  containers,
  selectedCode,
  onSelect,
}: ContainerPlannerSpecsTableProps) {
  const [category, setCategory] = useState<'all' | ContainerCategory>('all');

  const filtered =
    category === 'all' ? containers : containers.filter((c) => c.category === category);

  return (
    <Card
      size="small"
      title="Bảng Thông Số Kỹ Thuật Container Đường Biển (ISO)"
      extra={
        <Segmented<'all' | ContainerCategory>
          size="small"
          value={category}
          onChange={setCategory}
          options={[
            { label: 'Tất cả', value: 'all' },
            { label: 'Thường (Dry)', value: 'dry' },
            { label: 'Cao (HC)', value: 'high-cube' },
            { label: 'Lạnh (Reefer)', value: 'reefer' },
            { label: 'Đặc biệt (OT/FR)', value: 'special' },
          ]}
        />
      }
      data-gsap-stagger
    >
      <Table<ContainerSpec>
        rowKey="code"
        size="small"
        pagination={false}
        dataSource={filtered}
        scroll={{ x: 860 }}
        onRow={(record) => ({
          onClick: () => onSelect(record.code),
          style: {
            cursor: 'pointer',
            background: record.code === selectedCode ? '#ecfeff' : undefined,
          },
        })}
        columns={[
          {
            title: 'Loại Cont',
            dataIndex: 'code',
            render: (code: string) => (
              <Tag color={code === selectedCode ? 'cyan' : 'default'} style={{ fontWeight: 700 }}>
                {code}
              </Tag>
            ),
          },
          { title: 'Tên chuẩn', dataIndex: 'name' },
          {
            title: 'Lọt lòng (D×R×C cm)',
            key: 'internal',
            render: (_, r) =>
              `${r.internalLengthCm} × ${r.internalWidthCm} × ${r.internalHeightCm}`,
          },
          {
            title: 'Cửa (R×C cm)',
            key: 'door',
            render: (_, r) => `${r.doorWidthCm} × ${r.doorHeightCm}`,
          },
          {
            title: 'CBM Tối đa / Thực tế',
            key: 'cbm',
            align: 'right',
            render: (_, r) => `${r.maxCapacityCbm} / ${r.practicalCapacityCbm} m³`,
          },
          {
            title: 'Max Payload',
            dataIndex: 'maxPayloadKg',
            align: 'right',
            render: (v: number) => `${(v / 1000).toFixed(2)} MT`,
          },
          {
            title: 'Vỏ (Tare)',
            dataIndex: 'tareWeightKg',
            align: 'right',
            render: (v: number) => `${v.toLocaleString()} kg`,
          },
        ]}
      />
    </Card>
  );
}
