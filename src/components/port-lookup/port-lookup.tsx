import { ContainerOutlined, CopyOutlined, RocketOutlined } from '@ant-design/icons';
import { Button, Card, Input, message, Segmented, Space, Table, Tag } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { TransportMode } from '../../core/contracts/freight.contract';
import type { PortLocation } from '../../core/contracts/reference.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import './port-lookup.css';

export function PortLookup() {
  const { referenceRepo } = useToolkitServices();
  const [modeFilter, setModeFilter] = useState<'all' | TransportMode>('all');
  const [query, setQuery] = useState('');
  const sectionRef = useGsapSectionReveal(`ports-${modeFilter}`);

  const ports = useMemo(
    () => referenceRepo.getPorts(modeFilter === 'all' ? undefined : modeFilter),
    [referenceRepo, modeFilter],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return ports;
    }
    return ports.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q),
    );
  }, [ports, query]);

  const handleCopyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    message.success(`Đã copy mã ${code}`);
  };

  return (
    <div ref={sectionRef} className="port-lookup">
      <Card size="small" data-gsap-stagger>
        <div className="port-lookup__controls">
          <Segmented<'all' | TransportMode>
            value={modeFilter}
            onChange={setModeFilter}
            options={[
              { label: 'Tất cả (Sea & Air)', value: 'all' },
              {
                label: (
                  <span>
                    <ContainerOutlined /> Cảng Biển (UN/LOCODE)
                  </span>
                ),
                value: 'sea',
              },
              {
                label: (
                  <span>
                    <RocketOutlined /> Sân Bay (IATA)
                  </span>
                ),
                value: 'air',
              },
            ]}
          />
          <Input.Search
            allowClear
            placeholder="Tìm mã cảng/sân bay (VNSGN, SGN, USLAX, ICN, Rotterdam...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: 380, maxWidth: '100%' }}
          />
        </div>
      </Card>

      <Card
        size="small"
        title={`Danh Bạ Cảng Biển & Sân Bay Trọng Điểm (${filtered.length} địa điểm)`}
        data-gsap-stagger
      >
        <Table<PortLocation>
          rowKey="code"
          size="small"
          pagination={{ pageSize: 12, showSizeChanger: false }}
          dataSource={filtered}
          scroll={{ x: 920 }}
          columns={[
            {
              title: 'Mã Code',
              dataIndex: 'code',
              width: 115,
              render: (code: string, row) => (
                <Space size={4}>
                  <Tag color={row.mode === 'sea' ? 'cyan' : 'blue'} style={{ fontWeight: 700 }}>
                    {code}
                  </Tag>
                  <Button
                    type="text"
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => handleCopyCode(code)}
                  />
                </Space>
              ),
            },
            {
              title: 'Loại',
              dataIndex: 'mode',
              width: 96,
              render: (mode: TransportMode) =>
                mode === 'sea' ? (
                  <Tag icon={<ContainerOutlined />} color="cyan">
                    Sea
                  </Tag>
                ) : (
                  <Tag icon={<RocketOutlined />} color="blue">
                    Air
                  </Tag>
                ),
            },
            {
              title: 'Tên Cảng / Sân Bay',
              dataIndex: 'name',
              width: 260,
              render: (name: string) => <strong>{name}</strong>,
            },
            {
              title: 'Quốc Gia / Khu Vực',
              key: 'country',
              width: 170,
              render: (_, r) => `${r.country} (${r.region})`,
            },
            {
              title: 'Vai trò & Lưu ý vận hành (Cut-off / Security)',
              dataIndex: 'notes',
            },
          ]}
        />
      </Card>
    </div>
  );
}
