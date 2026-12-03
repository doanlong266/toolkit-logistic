import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Input, InputNumber, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type {
  CustomsLineItem,
  CustomsLineTaxResult,
} from '../../core/contracts/customs.contract';
import { VNACCS_UNITS } from '../../core/data/customs.data';
import type { VatRate } from '../../core/services/currency-tax.service';

export interface EcusHelperItemsTableProps {
  items: CustomsLineItem[];
  lineResults: CustomsLineTaxResult[];
  invoiceCurrency: string;
  direction: 'import' | 'export';
  onChange: (next: CustomsLineItem[]) => void;
}

const formatVnd = (v: number) => `${Math.round(v).toLocaleString('en-US')} ₫`;

export function EcusHelperItemsTable({
  items,
  lineResults,
  invoiceCurrency,
  direction,
  onChange,
}: EcusHelperItemsTableProps) {
  const updateRow = <K extends keyof CustomsLineItem>(
    id: string,
    field: K,
    value: CustomsLineItem[K],
  ) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleAddLine = () => {
    onChange([
      ...items,
      {
        id: `ecus-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        description: `Mặt hàng #${items.length + 1} (mô tả quy cách...)`,
        hsCode: '84713020',
        originCountry: 'CN',
        quantity: 10,
        unit: 'PCE',
        unitPriceInvoice: 120,
        importExportTaxRate: 0,
        specialConsumptionTaxRate: 0,
        envTaxPerUnitVnd: 0,
        vatRate: 8,
      },
    ]);
  };

  const columns: ColumnsType<CustomsLineItem> = [
    {
      title: '#',
      width: 42,
      align: 'center',
      render: (_, __, idx) => idx + 1,
    },
    {
      title: 'Tên hàng & Quy cách (ECUS)',
      dataIndex: 'description',
      width: 220,
      render: (val: string, row) => (
        <Input
          size="small"
          value={val}
          onChange={(e) => updateRow(row.id, 'description', e.target.value)}
        />
      ),
    },
    {
      title: 'Mã HS (8 số)',
      dataIndex: 'hsCode',
      width: 112,
      render: (val: string, row) => (
        <Input
          size="small"
          maxLength={10}
          value={val}
          onChange={(e) => updateRow(row.id, 'hsCode', e.target.value)}
          status={val.replace(/\D/g, '').length === 8 ? undefined : 'error'}
        />
      ),
    },
    {
      title: 'XX',
      dataIndex: 'originCountry',
      width: 68,
      render: (val: string, row) => (
        <Input
          size="small"
          maxLength={2}
          value={val}
          onChange={(e) => updateRow(row.id, 'originCountry', e.target.value.toUpperCase())}
        />
      ),
    },
    {
      title: 'SL',
      dataIndex: 'quantity',
      width: 82,
      render: (val: number, row) => (
        <InputNumber
          size="small"
          min={0}
          value={val}
          onChange={(v) => updateRow(row.id, 'quantity', v ?? 0)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'ĐVT',
      dataIndex: 'unit',
      width: 90,
      render: (val: string, row) => (
        <Select
          size="small"
          value={val}
          onChange={(v) => updateRow(row.id, 'unit', v)}
          options={VNACCS_UNITS.map((u) => ({ value: u.code, label: u.code }))}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: `Đơn giá (${invoiceCurrency})`,
      dataIndex: 'unitPriceInvoice',
      width: 110,
      render: (val: number, row) => (
        <InputNumber
          size="small"
          min={0}
          step={5}
          value={val}
          onChange={(v) => updateRow(row.id, 'unitPriceInvoice', v ?? 0)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: direction === 'import' ? 'NK %' : 'XK %',
      dataIndex: 'importExportTaxRate',
      width: 78,
      render: (val: number, row) => (
        <InputNumber
          size="small"
          min={0}
          max={150}
          value={val}
          onChange={(v) => updateRow(row.id, 'importExportTaxRate', v ?? 0)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'TTĐB %',
      dataIndex: 'specialConsumptionTaxRate',
      width: 78,
      render: (val: number, row) => (
        <InputNumber
          size="small"
          min={0}
          max={150}
          value={val}
          onChange={(v) => updateRow(row.id, 'specialConsumptionTaxRate', v ?? 0)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'VAT %',
      dataIndex: 'vatRate',
      width: 82,
      render: (val: VatRate, row) => (
        <Select<VatRate>
          size="small"
          value={val}
          onChange={(v) => updateRow(row.id, 'vatRate', v)}
          options={[
            { value: 0, label: '0%' },
            { value: 8, label: '8%' },
            { value: 10, label: '10%' },
          ]}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Trị giá tính thuế / Thuế',
      key: 'tax',
      width: 165,
      align: 'right',
      render: (_, __, idx) => {
        const res = lineResults[idx];
        if (!res) return null;
        return (
          <div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              TG: {formatVnd(res.customsValueVnd)}
            </div>
            <Tag color="red" style={{ marginInlineEnd: 0, marginTop: 2 }}>
              Thuế: {formatVnd(res.totalLineTaxVnd)}
            </Tag>
          </div>
        );
      },
    },
    {
      title: '',
      width: 44,
      render: (_, row) => (
        <Button
          type="text"
          danger
          size="small"
          icon={<DeleteOutlined />}
          disabled={items.length <= 1}
          onClick={() => onChange(items.filter((i) => i.id !== row.id))}
        />
      ),
    },
  ];

  return (
    <Card
      size="small"
      title="Danh Sách Hàng Hóa & Biểu Thuế Từng Dòng (IDA01 / EDA01)"
      extra={
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddLine}>
          Thêm dòng hàng
        </Button>
      }
      data-gsap-stagger
    >
      <Table<CustomsLineItem>
        rowKey="id"
        size="small"
        pagination={false}
        dataSource={items}
        columns={columns}
        scroll={{ x: 1180 }}
      />
    </Card>
  );
}
