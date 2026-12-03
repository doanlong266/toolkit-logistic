import { Card, Input, Segmented, Space, Table, Tag } from 'antd';
import { useMemo, useState } from 'react';
import { useGsapSectionReveal } from '../../core/animations/use-gsap-entrance';
import type { IncotermGroup, IncotermRule, PartyResponsibility } from '../../core/contracts/reference.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { IncotermsMatrixDetailDrawer } from './incoterms-matrix__detail-drawer';
import './incoterms-matrix.css';

function partyBadge(party: PartyResponsibility) {
  return party === 'seller' ? (
    <Tag color="blue">Người Bán</Tag>
  ) : (
    <Tag color="orange">Người Mua</Tag>
  );
}

export function IncotermsMatrix() {
  const { referenceRepo } = useToolkitServices();
  const rules = useMemo(() => referenceRepo.getIncoterms(), [referenceRepo]);
  const [groupFilter, setGroupFilter] = useState<'all' | IncotermGroup>('all');
  const [search, setSearch] = useState('');
  const [selectedRule, setSelectedRule] = useState<IncotermRule | null>(null);

  const sectionRef = useGsapSectionReveal(`incoterms-${groupFilter}`);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rules.filter((r) => {
      if (groupFilter !== 'all' && r.group !== groupFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.summaryVi.toLowerCase().includes(q)
      );
    });
  }, [rules, groupFilter, search]);

  return (
    <div ref={sectionRef} className="incoterms-matrix">
      <Card size="small" data-gsap-stagger>
        <div className="incoterms-matrix__filter-bar">
          <Segmented<'all' | IncotermGroup>
            value={groupFilter}
            onChange={setGroupFilter}
            options={[
              { label: 'Tất cả 11 điều kiện', value: 'all' },
              { label: 'Mọi phương thức (Air / Multimodal)', value: 'any-mode' },
              { label: 'Chỉ Đường Biển (FAS/FOB/CFR/CIF)', value: 'sea-only' },
            ]}
          />
          <Input.Search
            allowClear
            placeholder="Tìm mã (FOB, CIF, FCA, DDP...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280, maxWidth: '100%' }}
          />
        </div>
      </Card>

      <Card size="small" title="Bảng So Sánh Trách Nhiệm Incoterms 2020 (Bấm vào dòng để xem chi tiết)" data-gsap-stagger>
        <Table<IncotermRule>
          rowKey="code"
          size="middle"
          pagination={false}
          dataSource={filtered}
          scroll={{ x: 960 }}
          onRow={(record) => ({
            onClick: () => setSelectedRule(record),
            style: { cursor: 'pointer' },
          })}
          columns={[
            {
              title: 'Mã',
              dataIndex: 'code',
              width: 78,
              render: (code: string, r) => (
                <Tag color={r.group === 'sea-only' ? 'cyan' : 'geekblue'} style={{ fontWeight: 700 }}>
                  {code}
                </Tag>
              ),
            },
            {
              title: 'Tên điều kiện',
              dataIndex: 'name',
              width: 240,
              render: (name: string) => <strong>{name}</strong>,
            },
            {
              title: 'HQ Xuất',
              dataIndex: 'exportCustoms',
              width: 110,
              align: 'center',
              render: partyBadge,
            },
            {
              title: 'Cước chính',
              dataIndex: 'mainCarriage',
              width: 110,
              align: 'center',
              render: partyBadge,
            },
            {
              title: 'Bảo hiểm',
              dataIndex: 'insurance',
              width: 120,
              align: 'center',
              render: (ins: IncotermRule['insurance']) =>
                ins === 'seller-all' ? (
                  <Tag color="green">Bán (ICC A)</Tag>
                ) : ins === 'seller-min' ? (
                  <Tag color="gold">Bán (ICC C)</Tag>
                ) : (
                  <Tag>Tự nguyện</Tag>
                ),
            },
            {
              title: 'HQ Nhập',
              dataIndex: 'importCustoms',
              width: 110,
              align: 'center',
              render: partyBadge,
            },
            {
              title: 'Điểm chuyển rủi ro',
              dataIndex: 'riskTransferPoint',
              render: (text: string) => (
                <Space>
                  <span style={{ fontSize: 13 }}>{text}</span>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <IncotermsMatrixDetailDrawer rule={selectedRule} onClose={() => setSelectedRule(null)} />
    </div>
  );
}
