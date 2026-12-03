import { CopyOutlined, PrinterOutlined, ThunderboltOutlined } from '@ant-design/icons';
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
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import type { AirRateBreakTier, CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';
import type { CurrencyCode, VatRate } from '../../core/services/currency-tax.service';
import { FreightCalculatorCurrencyVatBar } from './freight-calculator__currency-vat-bar';
import { FreightCalculatorKpiStrip, type KpiStripItem } from './freight-calculator__kpi-strip';
import {
  FreightCalculatorQuoteModal,
  type QuotePrintLine,
} from './freight-calculator__quote-modal';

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

const formatVnd = (amount: number) => `${Math.round(amount).toLocaleString('en-US')} ₫`;

export function FreightCalculatorAirPanel({ packages }: FreightCalculatorAirPanelProps) {
  const { freightCalculator } = useToolkitServices();
  const [divisor, setDivisor] = useState<6000 | 5000 | 4000>(6000);
  const [ratePerKg, setRatePerKg] = useState<number>(3.1);
  const [fuelPerKg, setFuelPerKg] = useState<number>(0.45);
  const [securityPerKg, setSecurityPerKg] = useState<number>(0.15);
  const [awbCurrency, setAwbCurrency] = useState<CurrencyCode>('VND');
  const [awbFee, setAwbFee] = useState<number>(850000);
  const [localHandlingPerKgVnd, setLocalHandlingPerKgVnd] = useState<number>(2500);
  const [exchangeRateVnd, setExchangeRateVnd] = useState<number>(25450);
  const [freightVatRate, setFreightVatRate] = useState<VatRate>(0);
  const [localVatRate, setLocalVatRate] = useState<VatRate>(8);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const handleAwbCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === awbCurrency) {
      return;
    }
    const safeRate = Math.max(1, exchangeRateVnd || 25450);
    if (nextCurrency === 'VND') {
      setAwbFee(Math.round(awbFee * safeRate));
    } else {
      setAwbFee(Number((awbFee / safeRate).toFixed(2)));
    }
    setAwbCurrency(nextCurrency);
  };

  const result = useMemo(
    () =>
      freightCalculator.calculateAir({
        packages,
        divisor,
        ratePerKg,
        fuelSurchargePerKg: fuelPerKg,
        securitySurchargePerKg: securityPerKg,
        awbFee,
        awbCurrency,
        localHandlingPerKgVnd,
        exchangeRateVnd,
        freightVatRate,
        localVatRate,
        rateTiers: DEFAULT_TIERS,
      }),
    [
      freightCalculator,
      packages,
      divisor,
      ratePerKg,
      fuelPerKg,
      securityPerKg,
      awbFee,
      awbCurrency,
      localHandlingPerKgVnd,
      exchangeRateVnd,
      freightVatRate,
      localVatRate,
    ],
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
      key: 'cw',
      label: `Chargeable Weight (1:${divisor})`,
      numericValue: result.chargeableWeightKg,
      decimals: 1,
      unit: 'kg',
      subtitle: result.isVolumetricDominant
        ? `Theo Thể tích (VW ${result.volumetricWeightKg.toFixed(1)} kg)`
        : 'Theo Trọng lượng thực (GW)',
      variant: 'air',
    },
    {
      key: 'cost-usd',
      label: 'Tổng Quy Đổi (Chưa VAT)',
      numericValue: result.estimatedTotalCost,
      decimals: 2,
      unit: 'USD',
      subtitle: `Freight: $${result.estimatedFreightCost.toFixed(2)} + Phụ phí/Local: $${(result.estimatedTotalCost - result.estimatedFreightCost).toFixed(2)}`,
    },
    {
      key: 'cost-vnd',
      label: 'Tổng Thanh Toán Sau VAT (VND)',
      numericValue: result.estimatedTotalVnd,
      decimals: 0,
      unit: '₫',
      subtitle: `Chưa VAT: ${formatVnd(result.totalBeforeVatVnd)} + VAT: ${formatVnd(result.totalVatVnd)}`,
      variant: 'air',
    },
  ];

  const cheaperTier = result.rateBreakComparisons.find((t) => t.isCheaperThanCurrent);

  const handleCopySummary = async () => {
    const lines = [
      `[AIR FREIGHT QUOTATION - DIVISOR ${divisor} | TỶ GIÁ ${exchangeRateVnd.toLocaleString('en-US')} ₫]`,
      `- Số kiện: ${result.totalPackages} pcs | Thể tích: ${result.totalVolumeCbm.toFixed(3)} CBM`,
      `- Gross Weight: ${result.totalGrossWeightKg.toFixed(1)} kg | Volumetric: ${result.volumetricWeightKg.toFixed(1)} kg`,
      `- Chargeable Weight (CW): ${result.chargeableWeightKg.toFixed(1)} kg`,
      `- Air Freight (${result.chargeableWeightKg} kg × $${ratePerKg}): $${result.estimatedFreightCost.toFixed(2)} (${formatVnd(result.freightCostVnd)})`,
      `- FSC/SSC ($${(fuelPerKg + securityPerKg).toFixed(2)}/kg): $${result.surchargesUsd.toFixed(2)} (${formatVnd(result.surchargesVnd)})`,
      `- Local Charges VN (AWB + Lao vụ/Soi chiếu): ${formatVnd(result.localChargesVnd)}`,
      `- Tổng chưa VAT: ${formatVnd(result.totalBeforeVatVnd)}`,
      `- Thuế VAT (Freight ${freightVatRate}% / Local ${localVatRate}%): ${formatVnd(result.totalVatVnd)}`,
      `- TỔNG THANH TOÁN SAU VAT: ${formatVnd(result.estimatedTotalVnd)}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    message.success('Đã copy báo giá Air (kèm VND & VAT) vào clipboard!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <FreightCalculatorKpiStrip items={kpiItems} />

      <FreightCalculatorCurrencyVatBar
        exchangeRateVnd={exchangeRateVnd}
        onExchangeRateChange={setExchangeRateVnd}
        freightVatRate={freightVatRate}
        onFreightVatChange={setFreightVatRate}
        localVatRate={localVatRate}
        onLocalVatChange={setLocalVatRate}
      />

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
          title="Tham Số Tính Cước & Phí Kho Sân Bay (VND / USD)"
          extra={
            <Space size={6}>
              <Button icon={<CopyOutlined />} size="small" onClick={handleCopySummary}>
                Copy Báo Giá
              </Button>
              <Button
                type="primary"
                icon={<PrinterOutlined />}
                size="small"
                onClick={() => setQuoteOpen(true)}
              >
                In / PDF
              </Button>
            </Space>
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
                  { label: 'Express (÷ 5000)', value: 5000 },
                  { label: 'Đặc biệt (÷ 4000)', value: 4000 },
                ]}
              />
            </Form.Item>

            <Row gutter={12}>
              <Col xs={24} sm={8}>
                <Form.Item label="Air Rate (USD/kg)">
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
              <Col xs={12} sm={8}>
                <Form.Item label="FSC xăng dầu ($/kg)">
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
              <Col xs={12} sm={8}>
                <Form.Item label="SSC an ninh ($/kg)">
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

              <Col xs={24} sm={12}>
                <Form.Item
                  label={
                    <span>
                      Phí AWB / Doc{' '}
                      <Segmented<CurrencyCode>
                        size="small"
                        value={awbCurrency}
                        onChange={handleAwbCurrencyChange}
                        options={['VND', 'USD']}
                        style={{ marginLeft: 6 }}
                      />
                    </span>
                  }
                >
                  <InputNumber
                    min={0}
                    step={awbCurrency === 'VND' ? 50000 : 5}
                    value={awbFee}
                    onChange={(v) => setAwbFee(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    prefix={awbCurrency === 'USD' ? '$' : undefined}
                    suffix={awbCurrency === 'VND' ? '₫' : undefined}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item label="Lao vụ + Soi chiếu kho (VND/kg CW)">
                  <InputNumber
                    min={0}
                    step={500}
                    value={localHandlingPerKgVnd}
                    onChange={(v) => setLocalHandlingPerKgVnd(v ?? 0)}
                    formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(val) => Number(val?.replace(/,/g, '') ?? 0)}
                    suffix="₫"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider style={{ margin: '8px 0 12px' }} />

            <Table
              size="small"
              pagination={false}
              rowKey="item"
              dataSource={[
                {
                  item: '1. Cước Air + FSC/SSC (USD quy đổi)',
                  netVnd: result.freightCostVnd + result.surchargesVnd,
                  vatRate: `${freightVatRate}%`,
                  vatVnd: result.freightVatVnd,
                },
                {
                  item: '2. Local VN (AWB + Lao vụ/Soi chiếu)',
                  netVnd: result.localChargesVnd,
                  vatRate: `${localVatRate}%`,
                  vatVnd: result.localVatVnd,
                },
              ]}
              columns={[
                { title: 'Hạng mục', dataIndex: 'item' },
                {
                  title: 'Trước VAT',
                  dataIndex: 'netVnd',
                  align: 'right',
                  render: (v: number) => formatVnd(v),
                },
                { title: 'VAT', dataIndex: 'vatRate', align: 'center', width: 65 },
                {
                  title: 'Tiền thuế',
                  dataIndex: 'vatVnd',
                  align: 'right',
                  render: (v: number) => formatVnd(v),
                },
              ]}
              footer={() => (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>Tổng thanh toán sau VAT:</span>
                  <span style={{ color: '#2563eb', fontSize: 15 }}>
                    {formatVnd(result.estimatedTotalVnd)}
                  </span>
                </div>
              )}
            />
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
          <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12.5 }}>
            Quy tắc làm tròn IATA: Trọng lượng tính cước làm tròn lên bội số <strong>0.5 kg</strong>. Chi phí quy đổi trên 1 kg thực (GW):{' '}
            <strong>${result.effectiveCostPerKg.toFixed(2)}/kg</strong> (chưa VAT).
          </Typography.Text>
        </Card>
      </div>

      <FreightCalculatorQuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        modeTitle={`Air Freight (Divisor 1:${divisor})`}
        cargoSummary={`${result.totalPackages} kiện • GW ${result.totalGrossWeightKg.toFixed(1)} kg • CW ${result.chargeableWeightKg.toFixed(1)} kg (${result.totalVolumeCbm.toFixed(3)} CBM)`}
        exchangeRateVnd={exchangeRateVnd}
        lines={
          [
            {
              key: 'air-freight',
              description: `Cước Air Freight + FSC/SSC (${result.chargeableWeightKg.toFixed(1)} kg CW)`,
              unit: `${result.chargeableWeightKg.toFixed(1)} kg`,
              netVnd: result.freightCostVnd + result.surchargesVnd,
              vatRate: `${freightVatRate}%`,
              vatVnd: result.freightVatVnd,
              grossVnd: result.freightCostVnd + result.surchargesVnd + result.freightVatVnd,
            },
            {
              key: 'air-local',
              description: 'Local Charges sân bay VN (AWB + Lao vụ & Soi chiếu)',
              unit: 'Lô',
              netVnd: result.localChargesVnd,
              vatRate: `${localVatRate}%`,
              vatVnd: result.localVatVnd,
              grossVnd: result.localChargesVnd + result.localVatVnd,
            },
          ] satisfies QuotePrintLine[]
        }
        totalBeforeVatVnd={result.totalBeforeVatVnd}
        totalVatVnd={result.totalVatVnd}
        totalAfterVatVnd={result.estimatedTotalVnd}
      />
    </div>
  );
}
