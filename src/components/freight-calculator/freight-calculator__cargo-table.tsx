import { CopyOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Input,
  InputNumber,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { CargoPackage, LengthUnit, WeightUnit } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';

export interface FreightCalculatorCargoTableProps {
  packages: CargoPackage[];
  onChange: (nextPackages: CargoPackage[]) => void;
}

const PRESET_SCENARIOS: Array<{ label: string; items: CargoPackage[] }> = [
  {
    label: 'Mẫu: May Mặc (Nhẹ, Cồng kềnh)',
    items: [
      {
        id: 'preset-garment-1',
        label: 'Thùng Carton Áo Khoác',
        quantity: 24,
        length: 60,
        width: 40,
        height: 45,
        lengthUnit: 'cm',
        weightPerUnit: 11.5,
        weightUnit: 'kg',
        stackable: true,
      },
    ],
  },
  {
    label: 'Mẫu: Linh Kiện Điện Tử (Pallet)',
    items: [
      {
        id: 'preset-elec-1',
        label: 'Pallet Linh Kiện',
        quantity: 4,
        length: 120,
        width: 100,
        height: 110,
        lengthUnit: 'cm',
        weightPerUnit: 320,
        weightUnit: 'kg',
        stackable: false,
      },
      {
        id: 'preset-elec-2',
        label: 'Thùng Phụ Kiện',
        quantity: 10,
        length: 50,
        width: 40,
        height: 35,
        lengthUnit: 'cm',
        weightPerUnit: 14,
        weightUnit: 'kg',
        stackable: true,
      },
    ],
  },
  {
    label: 'Mẫu: Máy Móc Nặng (Hàng Hải)',
    items: [
      {
        id: 'preset-mach-1',
        label: 'Kiện Gỗ Máy CNC',
        quantity: 2,
        length: 220,
        width: 140,
        height: 165,
        lengthUnit: 'cm',
        weightPerUnit: 2450,
        weightUnit: 'kg',
        stackable: false,
      },
    ],
  },
];

export function FreightCalculatorCargoTable({
  packages,
  onChange,
}: FreightCalculatorCargoTableProps) {
  const { unitConverter } = useToolkitServices();

  const updateRow = <K extends keyof CargoPackage>(
    id: string,
    field: K,
    value: CargoPackage[K],
  ) => {
    onChange(packages.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleAddRow = () => {
    const newRow: CargoPackage = {
      id: `pkg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: `Kiện hàng #${packages.length + 1}`,
      quantity: 1,
      length: 60,
      width: 40,
      height: 40,
      lengthUnit: 'cm',
      weightPerUnit: 15,
      weightUnit: 'kg',
      stackable: true,
    };
    onChange([...packages, newRow]);
  };

  const handleDuplicate = (record: CargoPackage) => {
    const copy: CargoPackage = {
      ...record,
      id: `pkg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: `${record.label} (Copy)`,
    };
    onChange([...packages, copy]);
  };

  const handleRemove = (id: string) => {
    onChange(packages.filter((p) => p.id !== id));
  };

  const columns: ColumnsType<CargoPackage> = [
    {
      title: 'Tên kiện / Mô tả',
      dataIndex: 'label',
      width: 180,
      render: (val: string, record) => (
        <Input
          size="small"
          value={val}
          onChange={(e) => updateRow(record.id, 'label', e.target.value)}
          placeholder="Tên kiện..."
        />
      ),
    },
    {
      title: 'SL',
      dataIndex: 'quantity',
      width: 78,
      render: (val: number, record) => (
        <InputNumber
          size="small"
          min={1}
          max={99999}
          value={val}
          onChange={(v) => updateRow(record.id, 'quantity', v ?? 1)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Dài × Rộng × Cao',
      key: 'dimensions',
      width: 315,
      render: (_, record) => (
        <Space.Compact size="small" style={{ width: '100%' }}>
          <InputNumber
            min={0.1}
            value={record.length}
            onChange={(v) => updateRow(record.id, 'length', v ?? 0)}
            placeholder="D"
            style={{ width: 74 }}
          />
          <InputNumber
            min={0.1}
            value={record.width}
            onChange={(v) => updateRow(record.id, 'width', v ?? 0)}
            placeholder="R"
            style={{ width: 74 }}
          />
          <InputNumber
            min={0.1}
            value={record.height}
            onChange={(v) => updateRow(record.id, 'height', v ?? 0)}
            placeholder="C"
            style={{ width: 74 }}
          />
          <Select<LengthUnit>
            value={record.lengthUnit}
            onChange={(v) => updateRow(record.id, 'lengthUnit', v)}
            style={{ width: 76 }}
            options={[
              { value: 'cm', label: 'cm' },
              { value: 'm', label: 'm' },
              { value: 'inch', label: 'in' },
            ]}
          />
        </Space.Compact>
      ),
    },
    {
      title: 'Trọng lượng / kiện',
      key: 'weight',
      width: 165,
      render: (_, record) => (
        <Space.Compact size="small" style={{ width: '100%' }}>
          <InputNumber
            min={0.01}
            step={0.5}
            value={record.weightPerUnit}
            onChange={(v) => updateRow(record.id, 'weightPerUnit', v ?? 0)}
            style={{ width: 92 }}
          />
          <Select<WeightUnit>
            value={record.weightUnit}
            onChange={(v) => updateRow(record.id, 'weightUnit', v)}
            style={{ width: 64 }}
            options={[
              { value: 'kg', label: 'kg' },
              { value: 'lbs', label: 'lbs' },
            ]}
          />
        </Space.Compact>
      ),
    },
    {
      title: 'Xếp chồng',
      dataIndex: 'stackable',
      width: 88,
      align: 'center',
      render: (val: boolean, record) => (
        <Switch
          size="small"
          checked={val}
          onChange={(checked) => updateRow(record.id, 'stackable', checked)}
        />
      ),
    },
    {
      title: 'Tổng CBM / GW',
      key: 'summary',
      width: 145,
      render: (_, record) => {
        const l = unitConverter.toCentimeters(record.length, record.lengthUnit);
        const w = unitConverter.toCentimeters(record.width, record.lengthUnit);
        const h = unitConverter.toCentimeters(record.height, record.lengthUnit);
        const cbm = unitConverter.calculateVolumeCbm(l, w, h) * record.quantity;
        const kg = unitConverter.toKilograms(record.weightPerUnit, record.weightUnit) * record.quantity;
        return (
          <Space direction="vertical" size={0}>
            <Tag color="cyan" style={{ marginInlineEnd: 0 }}>
              {cbm.toFixed(3)} m³
            </Tag>
            <span style={{ fontSize: 12, color: '#64748b' }}>{kg.toFixed(1)} kg</span>
          </Space>
        );
      },
    },
    {
      title: '',
      key: 'actions',
      width: 78,
      align: 'right',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Nhân bản dòng">
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => handleDuplicate(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa dòng">
            <Button
              type="text"
              danger
              size="small"
              icon={<DeleteOutlined />}
              disabled={packages.length <= 1}
              onClick={() => handleRemove(record.id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Card
      size="small"
      title="Danh Sách Kiện Hàng (Packing List Nhanh)"
      extra={
        <Space wrap size={6}>
          {PRESET_SCENARIOS.map((preset) => (
            <Button
              key={preset.label}
              size="small"
              onClick={() => onChange(preset.items.map((item) => ({ ...item })))}
            >
              {preset.label}
            </Button>
          ))}
          <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddRow}>
            Thêm kiện
          </Button>
        </Space>
      }
      data-gsap-stagger
    >
      <Table<CargoPackage>
        rowKey="id"
        size="small"
        pagination={false}
        dataSource={packages}
        columns={columns}
        scroll={{ x: 960 }}
      />
    </Card>
  );
}
