import { CopyOutlined, ThunderboltOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  InputNumber,
  message,
  Row,
  Segmented,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import type { AirRateBreakTier, CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import { FreightCalculatorKpiStrip, type KpiStripItem } from './freight-calculator__kpi-strip';

export interface FreightCalculatorAirPanelProps {
  packages: CargoPackage[];
}

const DEFAULT_TIERS: AirRateBreakTier[] = [
  { label: 'Min / <45 kg', minKg: 1, ratePerKg: 4.5 },
  { label: '+45 kg', minKg: 45, ratePerKg: 3.8 },
  { label: '+100 kg', minKg: 100, ratePerKg: 3.1 },
  { label: '+300 kg', minKg: 300, ratePerKg: 2.65 },
  { label: '+500 kg', minKg: 500, ratePerKg: 2.4 },
  { label: '+1000 kg', minKg: 1000, ratePerKg: 2.2 },
];

export function FreightCalculatorAirPanel({ packages }: FreightCalculatorAirPanelProps) {
  const { freightCalculator } = useToolkitServices();
  const [divisor, setDivisor] = useState<6000 | 5000 | 4000>(6000);
  const [ratePerKg, setRatePerKg] = useState<number>(3.1);
  const [fuelPerKg, setFuelPerKg] = useState<number>(0.45);
  const [securityPerKg, setSecurityPerKg] = useState<number>(0.15);
  const [awbFee, setAwbFee] = useState<number>(35);

  const result = useMemo(
    () =>
      freightCalculator.calculateAir({
        packages,
        divisor,
        ratePerKg,
        fuelSurchargePerKg: fuelPerKg,
        securitySurchargePerKg: securityPerKg,
        awbFee,
        rateTiers: DEFAULT_TIERS,
      }),
    [freightCalculator, packages, divisor, ratePerKg, fuelPerKg, securityPerKg, awbFee],
  );

  const kpiItems: KpiStripItem[] = [
    {
      key: 'gw',
      label: 'Tổng Trọng Lượng Thực (GW)',
      numericValue: result.totalGrossWeightKg,
      decimals: 1,
      unit: 'kg',
      subtitle: `${result.totalPackages} kiện • ${result.totalVolumeCbm.toFixed(3)} CBM`,
    },
    {
      key: 'vw',
      label: `Trọng Lượng Thể Tích (1:${divisor})`,
      numericValue: result.volumetricWeightKg,
      decimals: 1,
      unit: 'kg',
      subtitle:
        divisor === 6000
          ? 'Chuẩn IATA Air Freight (1 CBM ≈ 166.67 kg)'
          : divisor === 5000
            ? 'Chuẩn Chuyển phát nhanh Express (1 CBM = 200 kg)'
            : 'Hệ số đặc biệt 4000 (1 CBM = 250 kg)',
    },
    {
      key: 'cw',
      label: 'Chargeable Weight (CW)',
      numericValue: result.chargeableWeightKg,
      decimals: 1,
      unit: 'kg',
      subtitle: result.isVolumetricDominant
        ? 'Tính theo Thể tích (Hàng nhẹ / Cồng kềnh)'
        : 'Tính theo Trọng lượng thực (Hàng nặng)',
      variant: 'air',
    },
    {
      key: 'cost',
      label: 'Ước Tính Tổng Cước Air',
      numericValue: result.estimatedTotalCost,
      decimals: 2,
      unit: 'USD',
      subtitle: `Freight: $${result.estimatedFreightCost.toFixed(2)} + Phụ phí: $${result.estimatedSurcharges.toFixed(2)}`,
      variant: 'air',
    },
  ];

  const cheaperTier = result.rateBreakComparisons.find((t) => t.isCheaperThanCurrent);

  const handleCopySummary = async () => {
    const lines = [
      `[AIR FREIGHT CALCULATION - DIVISOR ${divisor}]`,
      `- Số kiện: ${result.totalPackages} pcs`,
      `- Tổng thể tích: ${result.totalVolumeCbm.toFixed(3)} CBM`,
      `- Gross Weight: ${result.totalGrossWeightKg.toFixed(1)} kg`,
      `- Volumetric Weight: ${result.volumetricWeightKg.toFixed(1)} kg`,
      `- Chargeable Weight (CW): ${result.chargeableWeightKg.toFixed(1)} kg (${result.isVolumetricDominant ? 'Volumetric' : 'Gross'})`,
      `- Air Freight (${result.chargeableWeightKg} kg × $${ratePerKg}): $${result.estimatedFreightCost.toFixed(2)}`,
      `- FSC/SSC/AWB: $${result.estimatedSurcharges.toFixed(2)}`,
      `- TỔNG ƯỚC TÍNH: $${result.estimatedTotalCost.toFixed(2)} USD`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy tóm tắt cước Air vào clipboard!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <FreightCalculatorKpiStrip items={kpiItems} />

      {cheaperTier && (
        <Alert
          type="success"
          showIcon
          icon={<ThunderboltOutlined />}
          message={`Gợi ý tối ưu cước (Rate Break): Book mức ${cheaperTier.tierLabel} (${cheaperTier.minKg} kg × $${cheaperTier.ratePerKg}/kg = $${cheaperTier.estimatedFreight.toFixed(2)}) rẻ hơn so với cước hiện tại ($${result.estimatedFreightCost.toFixed(2)})!`}
        />
      )}

      <div className="freight-calculator__panel-grid">
        <Card
          size="small"
          title="Tham Số Tính Cước & Phụ Phí Hàng Không"
          extra={
            <Button icon={<CopyOutlined />} size="small" onClick={handleCopySummary}>
              Copy Báo Giá
            </Button>
          }
          data-gsap-stagger
        >
          <Form layout="vertical" size="small">
            <Form.Item label="Hệ số quy đổi thể tích (Divisor)">
              <Segmented<6000 | 5000 | 4000>
                block
                value={divisor}
                onChange={setDivisor}
                options={[
                  { label: 'IATA Air (÷ 6000)', value: 6000 },
                  { label: 'Courier / Express (÷ 5000)', value: 5000 },
                  { label: 'Đặc biệt (÷ 4000)', value: 4000 },
                ]}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item label="Air Freight Rate (USD / kg CW)">
                  <InputNumber
                    min={0}
                    step={0.1}
                    value={ratePerKg}
                    onChange={(v) => setRatePerKg(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Phí AWB / Doc (USD / lô)">
                  <InputNumber
                    min={0}
                    step={5}
                    value={awbFee}
                    onChange={(v) => setAwbFee(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="FSC - Phụ phí xăng dầu (USD/kg)">
                  <InputNumber
                    min={0}
                    step={0.05}
                    value={fuelPerKg}
                    onChange={(v) => setFuelPerKg(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="SSC - Phụ phí an ninh (USD/kg)">
                  <InputNumber
                    min={0}
                    step={0.05}
                    value={securityPerKg}
                    onChange={(v) => setSecurityPerKg(v ?? 0)}
                    prefix="$"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider style={{ margin: '8px 0 12px' }} />
            <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
              Quy tắc làm tròn IATA: Trọng lượng tính cước được làm tròn lên bội số{' '}
              <strong>0.5 kg</strong>. Chi phí thực tế quy đổi trên 1 kg hàng thực (GW):{' '}
              <strong>${result.effectiveCostPerKg.toFixed(2)}/kg</strong>.
            </Typography.Text>
          </Form>
        </Card>

        <Card
          size="small"
          title="So Sánh Mức Giá Theo Nấc Trọng Lượng (Rate Break Check)"
          data-gsap-stagger
        >
          <Table
            size="small"
            pagination={false}
            rowKey="tierLabel"
            dataSource={result.rateBreakComparisons}
            rowClassName={(row) =>
              row.isCheaperThanCurrent ? 'freight-calculator__rate-break-row--cheaper' : ''
            }
            columns={[
              {
                title: 'Nấc (Tier)',
                dataIndex: 'tierLabel',
                render: (text: string, row) => (
                  <span>
                    {text}{' '}
                    {row.isCheaperThanCurrent && (
                      <Tag color="green" style={{ marginInlineStart: 4 }}>
                        Rẻ hơn!
                      </Tag>
                    )}
                  </span>
                ),
              },
              {
                title: 'Rate tham khảo',
                dataIndex: 'ratePerKg',
                align: 'right',
                render: (v: number) => `$${v.toFixed(2)}`,
              },
              {
                title: 'CW áp dụng',
                dataIndex: 'appliedWeightKg',
                align: 'right',
                render: (v: number) => `${v.toFixed(1)} kg`,
              },
              {
                title: 'Cước Air (Freight)',
                dataIndex: 'estimatedFreight',
                align: 'right',
                render: (v: number) => `$${v.toFixed(2)}`,
              },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
