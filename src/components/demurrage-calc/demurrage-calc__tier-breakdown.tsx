import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, InputNumber, Table } from 'antd';
import type {
  DemurrageResult,
  DemurrageTier,
} from '../../core/contracts/demurrage.contract';
import type { CurrencyCode } from '../../core/services/currency-tax.service';

export interface DemurrageCalcTierBreakdownProps {
  tiers: DemurrageTier[];
  currency: CurrencyCode;
  result: DemurrageResult;
  onChangeTiers: (next: DemurrageTier[]) => void;
}

const formatVnd = (val: number) => `${Math.round(val).toLocaleString('en-US')} ₫`;

export function DemurrageCalcTierBreakdown({
  tiers,
  currency,
  result,
  onChangeTiers,
}: DemurrageCalcTierBreakdownProps) {
  const formatMoney = (val: number) =>
    currency === 'VND' ? formatVnd(val) : `$${val.toFixed(2)}`;

  const updateTier = (id: string, field: keyof DemurrageTier, value: number | null) => {
    onChangeTiers(tiers.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  };

  const handleAddTier = () => {
    const last = tiers[tiers.length - 1];
    const nextFrom = last && last.toDay !== null ? last.toDay + 1 : 10;
    onChangeTiers([
      ...tiers,
      {
        id: `tier-${Date.now()}`,
        fromDay: nextFrom,
        toDay: null,
        ratePerDay: last ? Math.round(last.ratePerDay * 1.4) : 60,
      },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card
        size="small"
        title="Biểu Phí Lũy Tiến Sau Free Time (Tiers)"
        extra={
          <Button size="small" icon={<PlusOutlined />} onClick={handleAddTier}>
            Thêm bậc
          </Button>
        }
        data-gsap-stagger
      >
        <Table<DemurrageTier>
          rowKey="id"
          size="small"
          pagination={false}
          dataSource={tiers}
          columns={[
            {
              title: 'Từ ngày (quá hạn)',
              dataIndex: 'fromDay',
              render: (v: number, row) => (
                <InputNumber
                  size="small"
                  min={1}
                  value={v}
                  onChange={(val) => updateTier(row.id, 'fromDay', val ?? 1)}
                  style={{ width: 82 }}
                />
              ),
            },
            {
              title: 'Đến ngày (trống = ∞)',
              dataIndex: 'toDay',
              render: (v: number | null, row) => (
                <InputNumber
                  size="small"
                  min={row.fromDay}
                  value={v}
                  placeholder="Trở đi"
                  onChange={(val) => updateTier(row.id, 'toDay', val)}
                  style={{ width: 96 }}
                />
              ),
            },
            {
              title: `Đơn giá / ngày (${currency})`,
              dataIndex: 'ratePerDay',
              render: (v: number, row) => (
                <InputNumber
                  size="small"
                  min={0}
                  value={v}
                  onChange={(val) => updateTier(row.id, 'ratePerDay', val ?? 0)}
                  style={{ width: 110 }}
                />
              ),
            },
            {
              title: '',
              width: 48,
              render: (_, row) => (
                <Button
                  type="text"
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  disabled={tiers.length <= 1}
                  onClick={() => onChangeTiers(tiers.filter((t) => t.id !== row.id))}
                />
              ),
            },
          ]}
        />
      </Card>

      <Card size="small" title="Chi Tiết Từng Bậc Quá Hạn & VAT" data-gsap-stagger>
        <Table
          size="small"
          pagination={false}
          rowKey="tierId"
          dataSource={result.breakdowns}
          locale={{ emptyText: 'Trong hạn Free Time — Không phát sinh phí lưu!' }}
          columns={[
            { title: 'Bậc quá hạn', dataIndex: 'dayRangeLabel' },
            { title: 'Số ngày tính phí', dataIndex: 'daysCharged', align: 'right' },
            {
              title: 'Đơn giá/ngày',
              dataIndex: 'ratePerDay',
              align: 'right',
              render: (v: number) => formatMoney(v),
            },
            {
              title: 'Thành tiền',
              dataIndex: 'subtotal',
              align: 'right',
              render: (v: number) => <strong>{formatMoney(v)}</strong>,
            },
          ]}
          footer={() => (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span>Quy đổi chưa VAT:</span>
                <span>{formatVnd(result.subtotalBeforeVatVnd)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span>Thuế VAT ({result.vatRate}%):</span>
                <span>{formatVnd(result.vatAmountVnd)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>Tổng thanh toán sau VAT:</span>
                <strong style={{ fontSize: 16, color: '#dc2626' }}>
                  {formatVnd(result.totalAfterVatVnd)}
                </strong>
              </div>
            </div>
          )}
        />
      </Card>
    </div>
  );
}
